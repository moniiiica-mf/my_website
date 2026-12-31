import Link from "next/link";
import type { CSSProperties } from "react";
import type { Project } from "@/lib/types";
import CardVideo from "./CardVideo";
import { HoverVideo } from "./Media";

export default function ProjectCard({ project, hidden }: { project: Project; hidden?: boolean }) {
  const href = `/${project.kind}/${project.slug}`;
  return (
    <Link
      href={href}
      className={`card ${hidden ? "is-hidden" : ""}`}
      data-cursor-label="View"
      style={{ "--card-bg": project.coverBg } as CSSProperties}
    >
      <div className="card-media">
        {/* Work cards play their video in the card on hover; Fun cards pop it up on hover. */}
        {project.kind === "work" && project.coverVideo ? (
          <HoverVideo src={project.coverVideo} label={project.title} poster={project.cover} />
        ) : project.cover ? (
          <img src={project.cover} alt={project.title} loading="lazy" />
        ) : (
          <div className="card-placeholder">{project.title}</div>
        )}
        {project.kind !== "work" && project.coverVideo && <CardVideo src={project.coverVideo} />}
      </div>
      {project.kind === "work" ? (
        <div className="card-caption">
          <span className="card-title">{project.subtitle || project.title}</span>
          {project.meta && (
            <>
              <span className="sep">/</span>
              <span className="meta">{project.meta}</span>
            </>
          )}
        </div>
      ) : (
        <div className="card-caption">
          <span className="card-title">{project.title}</span>
          {project.subtitle && <span className="meta">{project.subtitle}</span>}
        </div>
      )}
    </Link>
  );
}
