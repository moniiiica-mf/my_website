"use client";

import { useState } from "react";
import Link from "next/link";
import { useContent } from "@/components/admin/ContentContext";
import { Section, slugify, uid } from "@/components/admin/fields";
import { newProject } from "@/components/admin/ProjectList";
import type { Content, Experience, Link as SiteLink, Project, ProjectKind } from "@/lib/types";

/**
 * Paste a block of JSON (usually prepared by Claude) to create or update
 * projects, fun categories and the About page in one go. Nothing is written
 * until you press Save, so you can review the result first.
 */

type ProjectInput = Partial<Omit<Project, "id" | "images" | "order">> & { kind?: ProjectKind };
type ImportInput = {
  projects?: ProjectInput[];
  funCategories?: { add?: string[]; remove?: string[] };
  about?: { intro?: string; experience?: Partial<Experience>[] };
};

const TEXT_FIELDS = ["title", "subtitle", "meta", "year", "role", "summary", "body", "aiNotes", "coverBg"] as const;

function str(v: unknown) {
  return typeof v === "string" ? v : undefined;
}

function strings(v: unknown): string[] | undefined {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.trim() !== "").map((x) => x.trim()) : undefined;
}

function links(v: unknown): SiteLink[] | undefined {
  if (!Array.isArray(v)) return undefined;
  return v
    .filter((l): l is SiteLink => !!l && typeof l.label === "string" && typeof l.url === "string")
    .map((l) => ({ label: l.label.trim(), url: l.url.trim() }));
}

function apply(c: Content, input: ImportInput): { next: Content; report: string[] } {
  const report: string[] = [];
  let next = { ...c, projects: [...c.projects] };

  const cats = input.funCategories;
  if (cats) {
    const remove = strings(cats.remove) ?? [];
    const add = (strings(cats.add) ?? []).filter((x) => !next.funCategories.includes(x));
    if (remove.length) {
      next.funCategories = next.funCategories.filter((x) => !remove.includes(x));
      next.projects = next.projects.map((p) => ({ ...p, tags: p.tags.filter((t) => !remove.includes(t)) }));
      report.push(`Removed categories: ${remove.join(", ")}`);
    }
    if (add.length) {
      next.funCategories = [...next.funCategories, ...add];
      report.push(`Added categories: ${add.join(", ")}`);
    }
  }

  for (const raw of input.projects ?? []) {
    if (!raw || typeof raw !== "object") continue;
    const kind: ProjectKind = raw.kind === "work" ? "work" : "fun";
    const slug = slugify(str(raw.slug) || str(raw.title) || "");
    if (!slug) {
      report.push("Skipped a project with no title or slug.");
      continue;
    }

    const patch: Partial<Project> = { slug };
    for (const f of TEXT_FIELDS) {
      const v = str(raw[f]);
      if (v !== undefined) patch[f] = v.trim();
    }
    const tags = strings(raw.tags);
    if (tags) patch.tags = tags;
    const l = links(raw.links);
    if (l) patch.links = l;
    if (typeof raw.published === "boolean") patch.published = raw.published;
    // Covers and images are uploaded in the editor, not imported.

    if (patch.tags && kind === "fun") {
      const missing = patch.tags.filter((t) => !next.funCategories.includes(t));
      if (missing.length) {
        next.funCategories = [...next.funCategories, ...missing];
        report.push(`Added categories: ${missing.join(", ")}`);
      }
    }

    const existing = next.projects.find((p) => p.kind === kind && p.slug === slug);
    if (existing) {
      next.projects = next.projects.map((p) => (p.id === existing.id ? { ...p, ...patch } : p));
      report.push(`Updated “${patch.title ?? existing.title}”`);
    } else {
      const p = { ...newProject(kind, 0), ...patch };
      next.projects = [...next.projects.map((x) => (x.kind === kind ? { ...x, order: x.order + 1 } : x)), p];
      report.push(`Added “${p.title}” to ${kind === "work" ? "Work" : "Fun"} (as a draft unless marked published)`);
    }
  }

  if (input.about) {
    const about = { ...next.about };
    const intro = str(input.about.intro);
    if (intro !== undefined) {
      about.intro = intro.trim();
      report.push("Replaced the About intro");
    }
    if (Array.isArray(input.about.experience)) {
      about.experience = input.about.experience.map((e) => ({
        id: uid(),
        period: str(e?.period)?.trim() ?? "",
        company: str(e?.company)?.trim() ?? "",
        role: str(e?.role)?.trim() ?? "",
        highlight: e?.highlight === true,
      }));
      report.push(`Replaced experience (${about.experience.length} entries)`);
    }
    next = { ...next, about };
  }

  return { next, report };
}

export default function ImportPage() {
  const { content, update, dirty } = useContent();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [report, setReport] = useState<string[]>([]);
  const [added, setAdded] = useState<{ id: string; title: string }[]>([]);
  if (!content) return null;

  const run = () => {
    setError("");
    setReport([]);
    let input: ImportInput;
    try {
      input = JSON.parse(text.trim().replace(/^```(?:json)?\s*|\s*```$/g, ""));
    } catch {
      setError("This doesn't look like a complete import block. Copy the whole thing, from the first { to the last }.");
      return;
    }
    if (!input || typeof input !== "object" || Array.isArray(input)) {
      setError("This doesn't look like an import block.");
      return;
    }
    const before = new Set(content.projects.map((p) => p.id));
    const { next, report } = apply(content, input);
    if (report.length === 0) {
      setError("Nothing to import in this block.");
      return;
    }
    update(() => next);
    setReport(report);
    const touched = (input.projects ?? []).map((r) => slugify(str(r?.slug) || str(r?.title) || ""));
    setAdded(
      next.projects
        .filter((p) => touched.includes(p.slug) || !before.has(p.id))
        .map((p) => ({ id: p.id, title: p.title })),
    );
    setText("");
  };

  return (
    <>
      <h1 className="page-title">Import</h1>
      <Section
        title="Paste an import block"
        hint="Paste the block Claude prepared for you, or choose the .json file, then press Import. Projects with the same URL are updated; new ones are added. Covers and images are still uploaded in each project."
      >
        <textarea
          className="input mono"
          rows={16}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder='{ "projects": [ … ] }'
          spellCheck={false}
        />
        <div className="row">
          <button type="button" className="btn btn-primary" onClick={run} disabled={!text.trim()}>
            Import
          </button>
          <label className="btn">
            Choose .json file
            <input
              type="file"
              accept=".json,application/json,text/plain"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) setText(await f.text());
                e.target.value = "";
              }}
            />
          </label>
          {error && <small className="error">{error}</small>}
        </div>
      </Section>

      {report.length > 0 && (
        <Section title="Imported" hint={dirty ? "Review it, then press Save (top right) to keep it." : undefined}>
          <ul className="import-report">
            {report.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
          {added.length > 0 && (
            <p className="muted">
              Open to add a cover and images:{" "}
              {added.map((p, i) => (
                <span key={p.id}>
                  {i > 0 && ", "}
                  <Link href={`/admin/projects/${p.id}`}>{p.title}</Link>
                </span>
              ))}
            </p>
          )}
        </Section>
      )}
    </>
  );
}
