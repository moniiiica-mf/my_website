"use client";

import { useEffect, useRef, useState } from "react";

type Teaser = { text: string; question?: string };

type Props = {
  name: string;
  subject: string;
  /** Suggested questions for the current page. */
  suggestions: string[];
  onOpen: (question?: string) => void;
};

const FIRST_DELAY = 2500;
const SHOW_FOR = 7000;
const GAP = 16000;
const MAX_SHOWS = 4;
const DISMISS_KEY = "llm-bubble-dismissed";

/**
 * The collapsed state of the chat: a link-like item in the header row with a
 * breathing dot, and a speech bubble that drops down and types out a teaser.
 * It stays pinned to the top-right corner while the page scrolls.
 */
export default function LLMLauncher({ name, subject, suggestions, onOpen }: Props) {
  const [visible, setVisible] = useState(false);
  const [teaser, setTeaser] = useState<Teaser | null>(null);
  const [typed, setTyped] = useState("");
  const [hopping, setHopping] = useState(false);
  const dismissed = useRef(false);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [scrolled, setScrolled] = useState(false);

  // Once the page scrolls, the launcher gets a backing so it stays legible.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const teasers: Teaser[] = [
    { text: `Ask about ${subject} here` },
    ...suggestions.filter(Boolean).map((q) => ({ text: q, question: q })),
  ];
  const teasersKey = teasers.map((t) => t.text).join("|");

  // Cycle through teasers while the panel is collapsed.
  useEffect(() => {
    try {
      dismissed.current = sessionStorage.getItem(DISMISS_KEY) === "1";
    } catch {}
    if (dismissed.current) return;

    const list = teasersKey.split("|");
    const timers: ReturnType<typeof setTimeout>[] = [];
    let shows = 0;

    const show = (i: number) => {
      if (dismissed.current || shows >= MAX_SHOWS) return;
      shows++;
      const t = teasers.find((x) => x.text === list[i % list.length]) ?? teasers[0];
      setTeaser(t);
      setVisible(true);
      setHopping(true);
      timers.push(setTimeout(() => setHopping(false), 700));
      timers.push(setTimeout(() => setVisible(false), SHOW_FOR));
      timers.push(setTimeout(() => show(i + 1), SHOW_FOR + GAP));
    };
    timers.push(setTimeout(() => show(0), FIRST_DELAY));

    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- restart only when the teaser list changes
  }, [teasersKey]);

  // Typewriter effect for the bubble text.
  useEffect(() => {
    if (!visible || !teaser) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- no animation: show the whole text at once
      setTyped(teaser.text);
      return;
    }
    setTyped("");
    let i = 0;
    const id = setInterval(() => {
      i++;
      setTyped(teaser.text.slice(0, i));
      if (i >= teaser.text.length) clearInterval(id);
    }, 32);
    return () => clearInterval(id);
  }, [visible, teaser]);

  const dismiss = () => {
    dismissed.current = true;
    setVisible(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {}
  };

  const done = teaser ? typed.length >= teaser.text.length : false;

  return (
    <div className={`launcher ${scrolled ? "is-scrolled" : ""}`}>
      <button
        type="button"
        className={`launcher-btn ${hopping ? "is-hopping" : ""}`}
        onClick={() => onOpen()}
        onMouseEnter={() => {
          if (hoverTimer.current) clearTimeout(hoverTimer.current);
          if (!dismissed.current && !visible) {
            setTeaser(teasers[0]);
            setVisible(true);
          }
        }}
        onMouseLeave={() => {
          hoverTimer.current = setTimeout(() => setVisible(false), 2500);
        }}
        data-cursor-label="Chat"
        aria-label={`Open ${name}`}
      >
        <span className="launcher-dot" aria-hidden>
          <span className="launcher-ring" />
        </span>
        <span className="launcher-label">{name}</span>
      </button>
      <div
        className={`bubble ${visible ? "is-visible" : ""}`}
        aria-hidden={!visible}
        onMouseEnter={() => hoverTimer.current && clearTimeout(hoverTimer.current)}
      >
        <button
          type="button"
          className="bubble-text"
          tabIndex={visible ? 0 : -1}
          onClick={() => onOpen(teaser?.question)}
        >
          {typed}
          <span className={`bubble-caret ${done ? "is-done" : ""}`} aria-hidden />
        </button>
        <button
          type="button"
          className="bubble-close"
          tabIndex={visible ? 0 : -1}
          aria-label="Hide hint"
          onClick={dismiss}
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden>
            <path d="M2 2l6 6M8 2L2 8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
