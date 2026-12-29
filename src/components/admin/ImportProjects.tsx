"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useContent } from "./ContentContext";
import { slugify } from "./fields";
import { newProject } from "./ProjectList";
import type { Link, Project, ProjectKind } from "@/lib/types";

/** Friendly field names (matching the editor's labels) → project fields. */
type Incoming = {
  title?: string;
  slug?: string;
  context?: string;
  company?: string;
  subtitle?: string;
  type?: string;
  meta?: string;
  role?: string;
  year?: string | number;
  categories?: string[];
  tags?: string[];
  summary?: string;
  details?: string;
  body?: string;
  links?: Link[];
  notes?: string;
  aiNotes?: string;
};

const str = (v: unknown) => (typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : undefined);
const list = (v: unknown) => (Array.isArray(v) ? v.map(str).filter((x): x is string => !!x) : undefined);

function toFields(x: Incoming): Partial<Project> {
  const out: Partial<Project> = {};
  const set = <K extends keyof Project>(k: K, v: Project[K] | undefined) => {
    if (v !== undefined) out[k] = v;
  };
  set("title", str(x.title));
  set("subtitle", str(x.context ?? x.company ?? x.subtitle));
  set("meta", str(x.type ?? x.meta));
  set("role", str(x.role));
  set("year", str(x.year));
  set("tags", list(x.categories ?? x.tags));
  set("summary", str(x.summary));
  set("body", str(x.details ?? x.body));
  set("aiNotes", str(x.notes ?? x.aiNotes));
  if (Array.isArray(x.links)) {
    set(
      "links",
      x.links
        .map((l) => ({ label: str(l?.label) ?? "", url: str(l?.url) ?? "" }))
        .filter((l) => l.url),
    );
  }
  const slug = slugify(str(x.slug) ?? "");
  if (slug) out.slug = slug;
  return out;
}

/**
 * Paste text Claude prepared (one project or a list) to fill in projects in
 * one go. A project whose title already exists is updated in place: its
 * images, cover and published state are kept.
 */
export default function ImportProjects({ kind }: { kind: ProjectKind }) {
  const { content, update } = useContent();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  if (!content) return null;

  const run = () => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text.trim().replace(/^```(?:json)?\s*|```\s*$/g, ""));
    } catch {
      setMsg({ ok: false, text: "This doesn't look like the text Claude gave you. Copy the whole box, from { to }." });
      return;
    }
    const items = (Array.isArray(parsed) ? parsed : [parsed]).filter(
      (x): x is Incoming => !!x && typeof x === "object",
    );
    const valid = items.filter((x) => str(x.title));
    if (!valid.length) {
      setMsg({ ok: false, text: "Every project needs a title." });
      return;
    }

    let added = 0;
    let updated = 0;
    let firstId = "";
    update((c) => {
      let projects = [...c.projects];
      const newTags = new Set<string>();
      for (const item of valid) {
        const fields = toFields(item);
        fields.tags?.forEach((t) => newTags.add(t));
        const title = fields.title!.toLowerCase();
        const existing = projects.find((p) => p.kind === kind && p.title.trim().toLowerCase() === title);
        if (existing) {
          projects = projects.map((p) => (p.id === existing.id ? { ...p, ...fields } : p));
          updated++;
          firstId ||= existing.id;
        } else {
          const p = newProject(kind, 0);
          let slug = fields.slug ?? (slugify(fields.title!) || p.slug);
          while (projects.some((x) => x.kind === kind && x.slug === slug)) slug += "-2";
          projects = [
            ...projects.map((x) => (x.kind === kind ? { ...x, order: x.order + 1 } : x)),
            { ...p, ...fields, slug, order: 0 },
          ];
          added++;
          firstId ||= p.id;
        }
      }
      const funCategories =
        kind === "fun" ? [...c.funCategories, ...[...newTags].filter((t) => !c.funCategories.includes(t))] : c.funCategories;
      return { ...c, projects, funCategories };
    });

    setText("");
    setOpen(false);
    setMsg({
      ok: true,
      text: [added && `Added ${added}`, updated && `updated ${updated}`].filter(Boolean).join(", ") +
        ". Add a cover and images, switch on Published, then Save.",
    });
    if (valid.length === 1 && firstId) router.push(`/admin/projects/${firstId}`);
  };

  return (
    <div className="import">
      {!open ? (
        <button type="button" className="btn" onClick={() => { setOpen(true); setMsg(null); }}>
          Import text
        </button>
      ) : (
        <div className="import-box">
          <p className="muted">
            Paste the text Claude prepared for you. A project with the same title gets updated; its images stay as they are.
          </p>
          <textarea
            className="input"
            rows={10}
            value={text}
            autoFocus
            placeholder='{ "title": "…", "summary": "…" }'
            onChange={(e) => setText(e.target.value)}
          />
          <div className="row">
            <button type="button" className="btn btn-primary" onClick={run} disabled={!text.trim()}>Import</button>
            <button type="button" className="btn" onClick={() => { setOpen(false); setText(""); }}>Cancel</button>
          </div>
        </div>
      )}
      {msg && <p className={msg.ok ? "muted" : "error"}>{msg.text}</p>}
    </div>
  );
}
