import { promises as fs } from "fs";
import path from "path";
import { UPLOAD_DIR } from "@/lib/store";

const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
  mp4: "video/mp4",
  webm: "video/webm",
  pdf: "application/pdf",
};

export async function GET(req: Request, ctx: RouteContext<"/uploads/[file]">) {
  const { file } = await ctx.params;
  // Only plain generated names: uuid.ext — no path traversal.
  if (!/^[a-f0-9-]{36}\.(jpg|png|webp|gif|avif|mp4|webm|pdf)$/.test(file)) {
    return new Response("Not found", { status: 404 });
  }
  let data: Buffer;
  try {
    data = await fs.readFile(path.join(UPLOAD_DIR, file));
  } catch {
    return new Response("Not found", { status: 404 });
  }
  const headers = {
    "Content-Type": TYPES[file.split(".").pop()!],
    "Cache-Control": "public, max-age=31536000, immutable",
    "Accept-Ranges": "bytes",
    // PDFs (the résumé) open in the browser, and save with a readable name.
    ...(file.endsWith(".pdf") ? { "Content-Disposition": 'inline; filename="Resume.pdf"' } : {}),
  };
  // Safari only plays video when the server answers byte-range requests.
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") ?? "");
  if (range && (range[1] || range[2])) {
    const size = data.length;
    let start = range[1] ? Number(range[1]) : size - Number(range[2]);
    let end = range[1] && range[2] ? Number(range[2]) : size - 1;
    start = Math.max(0, start);
    end = Math.min(end, size - 1);
    if (start > end) {
      return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    }
    return new Response(new Uint8Array(data.subarray(start, end + 1)), {
      status: 206,
      headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) },
    });
  }
  return new Response(new Uint8Array(data), { headers: { ...headers, "Content-Length": String(data.length) } });
}
