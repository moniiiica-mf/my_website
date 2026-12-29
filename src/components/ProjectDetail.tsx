import Link from "next/link";
import type { CSSProperties } from "react";
import Paragraphs from "./Paragraphs";
import type { Project } from "@/lib/types";

export default function ProjectDetail({ project, next }: { project: Project; next?: Project }) {
  const back = project.kind === "work" ? { href: "/", label: "Work" } : { href: "/fun", label: "Fun" };
  const facts = [
    project.subtitle && { k: project.kind === "work" ? "Company" : "Context", v: project.subtitle },
    project.role && { k: "Role", v: project.role },
    project.meta && { k: "Type", v: project.meta },
    project.year && { k: "Year", v: project.year },
  ].filter(Boolean) as { k: string; v: string }[];

  return (
    <article className="project" style={{ "--card-bg": project.coverBg } as CSSProperties}>
      <Link href={back.href} className="project-back">← {back.label}</Link>
      <header className="project-head">
        <h1 className="project-title">{project.title}</h1>
        {project.summary && <p className="project-summary">{project.summary}</p>}
      </header>

      {facts.length > 0 && (
        <dl className="project-facts">
          {facts.map((f) => (
            <div key={f.k}>
              <dt>{f.k}</dt>
              <dd>{f.v}</dd>
            </div>
          ))}
        </dl>
      )}

      <figure className="project-hero">
        {project.cover ? (
          <img src={project.cover} alt={project.title} />
        ) : (
          <div className="card-placeholder">{project.title}</div>
        )}
      </figure>

      {project.body && (
        <div className="project-body">
          <Paragraphs text={project.body} />
        </div>
      )}

      {project.images.length > 0 && (
        <div className="project-gallery">
          {project.images.map((img) => (
            <figure key={img.id}>
              <img src={img.url} alt={img.caption || project.title} loading="lazy" />
              {img.caption && <figcaption>{img.caption}</figcaption>}
            </figure>
          ))}
        </div>
      )}

      {project.links.length > 0 && (
        <div className="project-links">
          {project.links.filter((l) => l.url).map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noreferrer">{l.label || l.url} ↗</a>
          ))}
        </div>
      )}

      <nav className="project-next" aria-label="More projects">
        <Link href={back.href}>All {back.label.toLowerCase()}</Link>
        {next && <Link href={`/${next.kind}/${next.slug}`}>Next: {next.title} →</Link>}
      </nav>
    </article>
  );
}
