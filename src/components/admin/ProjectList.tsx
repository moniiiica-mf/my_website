"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useContent } from "./ContentContext";
import { RowActions, uid } from "./fields";
import ImportProjects from "./ImportProjects";
import type { Project, ProjectKind } from "@/lib/types";

export function newProject(kind: ProjectKind, order: number): Project {
  const id = uid();
  return {
    id, kind, slug: `untitled-${id.slice(0, 6)}`, title: "Untitled project", subtitle: "", meta: "", year: "",
    role: "", tags: [], summary: "", body: "", cover: "", coverBg: "#e6e4df", coverVideo: "", images: [], links: [],
    aiNotes: "", published: false, order,
  };
}

export default function ProjectList({ kind }: { kind: ProjectKind }) {
  const { content, update } = useContent();
  const router = useRouter();
  if (!content) return null;
  const list = content.projects.filter((p) => p.kind === kind).sort((a, b) => a.order - b.order);

  const reorder = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    const ids = list.map((p) => p.id);
    [ids[i], ids[j]] = [ids[j], ids[i]];
    update((c) => ({
      ...c,
      projects: c.projects.map((p) => (p.kind === kind ? { ...p, order: ids.indexOf(p.id) } : p)),
    }));
  };

  const add = () => {
    const p = newProject(kind, -1);
    update((c) => ({
      ...c,
      // New projects go to the top.
      projects: [...c.projects.map((x) => (x.kind === kind ? { ...x, order: x.order + 1 } : x)), { ...p, order: 0 }],
    }));
    router.push(`/admin/projects/${p.id}`);
  };

  return (
    <>
      <div className="list-head">
        <p className="muted">Order here = order on your site. Drafts are hidden from visitors.</p>
        <button type="button" className="btn btn-primary" onClick={add}>+ New project</button>
      </div>
      <ImportProjects kind={kind} />
      <div className="project-list">
        {list.length === 0 && <p className="muted">No projects yet.</p>}
        {list.map((p, i) => (
          <div key={p.id} className="project-row">
            <div className="thumb" style={{ background: p.coverBg }}>
              {p.cover && <img src={p.cover} alt="" />}
            </div>
            <Link href={`/admin/projects/${p.id}`} className="project-row-main">
              <strong>{p.title || "Untitled"}</strong>
              <span className="muted">{[p.subtitle, p.meta].filter(Boolean).join(" / ") || "—"}</span>
            </Link>
            <button
              type="button"
              className={`pill ${p.published ? "pill-on" : ""}`}
              onClick={() => update((c) => ({ ...c, projects: c.projects.map((x) => (x.id === p.id ? { ...x, published: !x.published } : x)) }))}
            >
              {p.published ? "Published" : "Draft"}
            </button>
            <RowActions
              onUp={i > 0 ? () => reorder(i, -1) : undefined}
              onDown={i < list.length - 1 ? () => reorder(i, 1) : undefined}
              onRemove={() => {
                if (confirm(`Delete “${p.title}”? This can't be undone after you save.`)) {
                  update((c) => ({ ...c, projects: c.projects.filter((x) => x.id !== p.id) }));
                }
              }}
            />
          </div>
        ))}
      </div>
    </>
  );
}
