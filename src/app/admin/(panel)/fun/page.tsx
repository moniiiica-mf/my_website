"use client";

import { useState } from "react";
import ProjectList from "@/components/admin/ProjectList";
import { useContent } from "@/components/admin/ContentContext";
import { Section } from "@/components/admin/fields";

export default function FunAdmin() {
  const { content, update } = useContent();
  const [draft, setDraft] = useState("");
  if (!content) return null;
  const cats = content.funCategories;

  const add = () => {
    const v = draft.trim();
    if (v && !cats.includes(v)) update((c) => ({ ...c, funCategories: [...c.funCategories, v] }));
    setDraft("");
  };

  return (
    <>
      <h1 className="page-title">Fun</h1>
      <Section title="Filter categories" hint="The filter buttons above the Fun grid. Tag projects with them in each project.">
        <div className="chips">
          {cats.map((c) => (
            <span key={c} className="chip">
              {c}
              <button type="button" aria-label={`Remove ${c}`} onClick={() => update((x) => ({ ...x, funCategories: x.funCategories.filter((y) => y !== c), projects: x.projects.map((p) => ({ ...p, tags: p.tags.filter((t) => t !== c) })) }))}>✕</button>
            </span>
          ))}
          <input
            className="input w-md"
            placeholder="New category + Enter"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              }
            }}
          />
        </div>
      </Section>
      <ProjectList kind="fun" />
    </>
  );
}
