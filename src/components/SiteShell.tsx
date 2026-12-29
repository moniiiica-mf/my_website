"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import Cursor from "./Cursor";
import ChatPanel from "./ChatPanel";
import LLMLauncher from "./LLMLauncher";
import type { PageKey } from "@/lib/types";

type Props = {
  name: string;
  tagline: string;
  accent: string;
  llm: {
    enabled: boolean;
    name: string;
    greeting: string;
    suggestions: Record<PageKey, string[]>;
  };
  children: ReactNode;
};

const NAV: { href: string; label: string; key: PageKey }[] = [
  { href: "/", label: "Work", key: "work" },
  { href: "/fun", label: "Fun", key: "fun" },
  { href: "/about", label: "About", key: "about" },
];

const STORAGE_KEY = "llm-panel-open";

function pageFor(pathname: string): PageKey {
  if (pathname.startsWith("/fun")) return "fun";
  if (pathname.startsWith("/about")) return "about";
  return "work";
}

export default function SiteShell({ name, tagline, accent, llm, children }: Props) {
  const pathname = usePathname();
  const page = pageFor(pathname);
  const [open, setOpen] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState<string | undefined>();

  // Open by default on wide screens; remember the visitor's choice.
  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch {}
    const initial = stored === null ? window.innerWidth >= 1280 : stored === "1";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading a browser-only preference after hydration
    setOpen(initial);
  }, []);

  const toggle = (next: boolean) => {
    setOpen(next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
    } catch {}
  };

  const showPanel = llm.enabled && open;

  return (
    <div
      className={`site ${showPanel ? "panel-open" : ""}`}
      style={{ "--accent": accent } as CSSProperties}
    >
      <Cursor />

      <header className="site-header">
        <Link href="/" className="site-name">{name}</Link>
        <span className="site-tagline">{tagline}</span>
      </header>

      <nav className="site-nav" aria-label="Primary">
        <ul>
          {NAV.map((item) => (
            <li key={item.key}>
              <Link
                href={item.href}
                className={page === item.key ? "is-active" : undefined}
                aria-current={page === item.key ? "page" : undefined}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <main className="site-main">{children}</main>

      {llm.enabled && !showPanel && (
        <LLMLauncher
          name={llm.name}
          subject={name.split(" ")[0] || name}
          suggestions={llm.suggestions[page]}
          onOpen={(question) => {
            setPendingQuestion(question);
            toggle(true);
          }}
        />
      )}

      {llm.enabled && (
        <aside className={`llm-panel ${showPanel ? "is-open" : ""}`} aria-hidden={!showPanel}>
          {showPanel && (
            <ChatPanel
              name={llm.name}
              greeting={llm.greeting}
              suggestions={llm.suggestions[page]}
              subject={name.split(" ")[0] || name}
              initialQuestion={pendingQuestion}
              onClose={() => {
                setPendingQuestion(undefined);
                toggle(false);
              }}
            />
          )}
        </aside>
      )}
    </div>
  );
}
