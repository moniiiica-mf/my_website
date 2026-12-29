"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { ContentProvider, useContent } from "./ContentContext";

const NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/profile", label: "Profile" },
  { href: "/admin/about", label: "About" },
  { href: "/admin/work", label: "Work" },
  { href: "/admin/fun", label: "Fun" },
  { href: "/admin/llm", label: "MonicaLLM" },
  { href: "/admin/import", label: "Import" },
];

function SaveBar() {
  const { dirty, saving, save, error, content } = useContent();
  const status = saving ? "Saving…" : dirty ? "Unsaved changes" : content ? "All changes saved" : "Loading…";
  return (
    <div className="savebar">
      <span className={`save-status ${dirty ? "is-dirty" : ""}`}>{status}</span>
      {error && <span className="error">{error}</span>}
      <button className="btn btn-primary" onClick={save} disabled={!dirty || saving}>
        Save
      </button>
    </div>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { content } = useContent();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
  }

  const isActive = (href: string) =>
    href === "/admin"
      ? pathname === "/admin"
      : pathname.startsWith(href) ||
        (href === "/admin/work" && pathname.startsWith("/admin/projects") && content?.projects.find((p) => pathname.endsWith(p.id))?.kind === "work") ||
        (href === "/admin/fun" && pathname.startsWith("/admin/projects") && content?.projects.find((p) => pathname.endsWith(p.id))?.kind === "fun");

  return (
    <div className="admin">
      <aside className="admin-side">
        <div className="admin-brand">
          Control room
          <small>Private — not on your site</small>
        </div>
        <nav>
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={isActive(n.href) ? "is-active" : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="admin-side-foot">
          <a href="/" target="_blank" rel="noreferrer">View site ↗</a>
          <button type="button" onClick={logout}>Sign out</button>
        </div>
      </aside>
      <div className="admin-main">
        <SaveBar />
        <div className="admin-content">{content ? children : <p className="muted">Loading…</p>}</div>
      </div>
    </div>
  );
}

export default function AdminShell({ children }: { children: ReactNode }) {
  return (
    <ContentProvider>
      <Shell>{children}</Shell>
    </ContentProvider>
  );
}
