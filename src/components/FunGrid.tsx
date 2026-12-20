"use client";

import { useState } from "react";
import ProjectCard from "./ProjectCard";
import type { Project } from "@/lib/types";

export default function FunGrid({ projects, categories }: { projects: Project[]; categories: string[] }) {
  const [active, setActive] = useState<string | null>(null);
  return (
    <>
      {categories.length > 0 && (
        <ul className="filters" aria-label="Filter projects">
          {[null, ...categories].map((c) => (
            <li key={c ?? "all"}>
              <button
                type="button"
                className={active === c ? "is-active" : undefined}
                aria-pressed={active === c}
                onClick={() => setActive(c)}
              >
                {c ?? "All"}
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="fun-grid">
        {projects.map((p) => (
          <ProjectCard key={p.id} project={p} hidden={!!active && !p.tags.includes(active)} />
        ))}
      </div>
    </>
  );
}
