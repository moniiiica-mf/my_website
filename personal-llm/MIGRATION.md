# MonicaLLM — migration notes

Copied from `moniiiica-mf/PersonalLLM` (main) as the starting point.
Kept as a **functional reference only**. Project content (the `Film/` images,
`Stockholm .mov`) was not copied; the bio/project text still hard-coded in
`server.js` and `app.js` will not be reused — all knowledge will come from the
admin's **LLM** page and the portfolio data Monica enters later.

## What exists today

| File | Role |
| --- | --- |
| `server.js` | Express server: serves the static page, `GET /api/health`, `POST /api/chat` → Claude. The whole bio is hard-coded in the system prompt. Adds tone hints (casual / formal / sad …). |
| `app.js` (~1300 lines) | Chat UI + a large rules-based fallback responder used when no API key is set. Duplicates the bio and Stockholm Dilemma text, hard-codes the Film gallery. |
| `index.html`, `styles.css` | Standalone full-page chat UI (landing with chips → chat screen). |

## Problems to fix

1. **Knowledge is hard-coded twice** (system prompt + fallback rules) and goes
   stale as soon as the portfolio changes.
2. **Full-page UI** — the site needs a collapsible side panel ("MonicaLLM")
   that lives next to Work / Fun / About.
3. **Fallback responder is large and brittle**; it should shrink to a short
   "AI is offline — here's how to reach Monica" message.
4. **No streaming** — replies arrive all at once.
5. **No guardrails** — the assistant should stay on Monica's work, never
   invent facts, and decline unrelated tasks politely.
6. Old model id; no rate limiting on `/api/chat`.

## Plan

1. Move the chat endpoint into the website's server (`/api/chat` route) so it
   shares one deployment and one `ANTHROPIC_API_KEY`.
2. Build the system prompt at request time from the admin's **LLM page**
   (background, Q&A, tone, rules, suggested questions) plus the published
   portfolio data (profile, about, experience, Work/Fun projects).
3. Rebuild the UI as a right-hand collapsible panel: title "MonicaLLM",
   reset + close buttons, "Ask me anything." with per-page suggested
   questions, input at the bottom. Collapsed state = a small toggle in the
   header.
4. Stream responses; keep tone adaptation as a prompt hint.
5. Keep this folder as the reference copy until the new panel replaces it.
