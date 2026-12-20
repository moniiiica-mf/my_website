"use client";

import Link from "next/link";
import { useContent } from "@/components/admin/ContentContext";

export default function Overview() {
  const { content } = useContent();
  if (!content) return null;
  const count = (kind: "work" | "fun") => {
    const list = content.projects.filter((p) => p.kind === kind);
    return `${list.filter((p) => p.published).length} published · ${list.filter((p) => !p.published).length} draft`;
  };
  const cards = [
    { href: "/admin/profile", title: "Profile", text: "Name, tagline, contact, links, accent colour." },
    { href: "/admin/about", title: "About", text: "Your introduction and experience timeline." },
    { href: "/admin/work", title: "Work", text: count("work") },
    { href: "/admin/fun", title: "Fun", text: count("fun") },
    { href: "/admin/llm", title: content.llm.name, text: content.llm.enabled ? "On — answering visitors" : "Off" },
  ];
  return (
    <>
      <h1 className="page-title">Hi {content.profile.name.split(" ")[0]} 👋</h1>
      <p className="muted lead">
        Everything you edit here is private. Changes show up on your site after you press <b>Save</b>{" "}
        (or ⌘S). Drafts stay hidden from visitors and from {content.llm.name}.
      </p>
      <div className="overview-grid">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="overview-card">
            <h3>{c.title}</h3>
            <p className="muted">{c.text}</p>
          </Link>
        ))}
      </div>
      <p className="muted small">
        Last saved: {content.updatedAt && content.updatedAt !== new Date(0).toISOString() ? new Date(content.updatedAt).toLocaleString() : "never"}
      </p>
    </>
  );
}
