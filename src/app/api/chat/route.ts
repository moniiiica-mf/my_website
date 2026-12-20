import Anthropic from "@anthropic-ai/sdk";
import { getContent } from "@/lib/store";
import { buildSystemPrompt } from "@/lib/llm-prompt";
import { isAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";

const MODEL = "claude-opus-5-5";
const MAX_MESSAGES = 24;
const MAX_CHARS = 2000;

// Simple per-IP rate limit (per server instance).
const hits = new Map<string, number[]>();
function rateLimited(ip: string, limit = 20, windowMs = 60_000) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > limit;
}

type InMessage = { role: "user" | "assistant"; content: string };

function textResponse(text: string, status = 200) {
  return new Response(text, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) return textResponse("You're sending messages quickly — give me a moment.", 429);

  const body = (await request.json().catch(() => null)) as { messages?: InMessage[] } | null;
  const messages = (body?.messages ?? [])
    .filter(
      (m) =>
        (m?.role === "user" || m?.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim(),
    )
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));

  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return textResponse("Please send a question.", 400);
  }
  // The API expects the conversation to start with a user turn.
  while (messages.length && messages[0].role !== "user") messages.shift();

  const content = await getContent();
  if (!content.llm.enabled && !(await isAdmin())) {
    return textResponse(`${content.llm.name} is taking a break right now.`, 503);
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    const contact = content.profile.email ? ` You can reach Monica at ${content.profile.email}.` : "";
    return textResponse(`${content.llm.name} isn't connected yet (no API key on the server).${contact}`);
  }

  const client = new Anthropic();
  const stream = client.beta.messages.stream({
    model: MODEL,
    // Deliberately short, chatty replies.
    max_tokens: 2048,
    output_config: { effort: "low" },
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    cache_control: { type: "ephemeral" },
    system: buildSystemPrompt(content),
    messages,
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") {
          controller.enqueue(encoder.encode("Sorry, I can't help with that one."));
        }
      } catch (err) {
        console.error("MonicaLLM error:", err);
        controller.enqueue(encoder.encode("\n\nSorry, something went wrong. Please try again."));
      } finally {
        controller.close();
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(readable, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
