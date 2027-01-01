import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type { Content, Project } from "./types";
import { defaultContent } from "./defaults";

/**
 * Local file storage. Content lives in data/content.json and uploaded images
 * in data/uploads/. This is swapped for Supabase (database + storage) before
 * deploying, because hosted servers don't keep files written at runtime.
 */
const DATA_DIR = path.join(process.cwd(), "data");
const CONTENT_FILE = path.join(DATA_DIR, "content.json");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

export async function getContent(): Promise<Content> {
  try {
    const raw = await fs.readFile(CONTENT_FILE, "utf8");
    return mergeDefaults(JSON.parse(raw));
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return defaultContent();
    throw err;
  }
}

export async function saveContent(content: Content): Promise<Content> {
  const next = { ...mergeDefaults(content), updatedAt: new Date().toISOString() };
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = CONTENT_FILE + "." + randomUUID() + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(next, null, 2));
  await fs.rename(tmp, CONTENT_FILE);
  return next;
}

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};
const VIDEO_TYPES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
};
/** Documents, e.g. the résumé linked from About. */
const DOC_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
};
export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 40 * 1024 * 1024;

export async function saveUpload(file: File): Promise<string> {
  const video = VIDEO_TYPES[file.type];
  const doc = DOC_TYPES[file.type];
  const ext = IMAGE_TYPES[file.type] ?? video ?? doc;
  if (!ext) throw new Error("Only JPG, PNG, WebP, GIF, AVIF images, MP4, WebM videos or PDF files are allowed.");
  if (video && file.size > MAX_VIDEO_BYTES) throw new Error("Video is larger than 40 MB.");
  if (!video && file.size > MAX_UPLOAD_BYTES) throw new Error(`${doc ? "PDF" : "Image"} is larger than 15 MB.`);
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}

export function publishedProjects(content: Content, kind?: Project["kind"]) {
  return content.projects
    .filter((p) => p.published && (!kind || p.kind === kind))
    .sort((a, b) => a.order - b.order);
}

/** Fill in any fields added to the schema after content.json was written. */
function mergeDefaults(input: Partial<Content>): Content {
  const d = defaultContent();
  return {
    ...d,
    ...input,
    profile: { ...d.profile, ...input.profile },
    about: { ...d.about, ...input.about },
    llm: {
      ...d.llm,
      ...input.llm,
      suggestions: { ...d.llm.suggestions, ...input.llm?.suggestions },
    },
    projects: (input.projects ?? d.projects).map((p) => ({ ...emptyProject(p.kind), ...p })),
  };
}

export function emptyProject(kind: Project["kind"]): Project {
  return {
    id: randomUUID(),
    kind,
    slug: "",
    title: "",
    subtitle: "",
    meta: "",
    year: "",
    role: "",
    tags: [],
    summary: "",
    body: "",
    cover: "",
    coverBg: "#e6e4df",
    coverVideo: "",
    images: [],
    links: [],
    aiNotes: "",
    published: false,
    order: 0,
  };
}
