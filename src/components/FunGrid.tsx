"use client";

import { useState, useSyncExternalStore } from "react";
import ProjectCard from "./ProjectCard";
import type { Project } from "@/lib/types";

const NARROW = "(max-width: 860px)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(NARROW);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const useColumnCount = () =>
  useSyncExternalStore(subscribe, () => (window.matchMedia(NARROW).matches ? 2 : 3), () => 3);

/**
 * Fun projects in a masonry layout: they read left to right, and each one sits
 * right under the one above it in its column, so covers of any size leave no
 * gaps between rows.
 */
export default function FunGrid({ projects, categories }: { projects: Project[]; categories: string[] }) {
  const [active, setActive] = useState<string | null>(null);
  const count = useColumnCount();
  const shown = projects.filter((p) => !active || p.tags.includes(active));
  const columns = Array.from({ length: count }, (_, c) => shown.filter((_, i) => i % count === c));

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
        {columns.map((col, c) => (
          <div className="fun-col" key={c}>
            {col.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
