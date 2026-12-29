"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  name: string;
  subject: string;
  onOpen: () => void;
};

const FIRST_DELAY = 2500;
/** A new pop-up every 20 seconds… */
const EVERY = 20000;
/** …each staying on screen this long. */
const SHOW_FOR = 6000;
const DISMISS_KEY = "llm-bubble-dismissed";

/**
 * The collapsed state of the chat: a link-like item in the header row with a
 * breathing dot, and a speech bubble that drops down every 20 seconds and
 * types out "Ask about Monica here". It stays pinned to the top-right corner
 * while the page scrolls.
 */
export default function LLMLauncher({ name, subject, onOpen }: Props) {
  const text = `Ask about ${subject} here`;
  const [visible, setVisible] = useState(false);
  const [typed, setTyped] = useState("");
  const [hopping, setHopping] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dismissed = useRef(false);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Once the page scrolls, the launcher gets a backing so it stays legible.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Pop the bubble up every 20 seconds while the panel is collapsed.
  useEffect(() => {
    try {
      dismissed.current = sessionStorage.getItem(DISMISS_KEY) === "1";
    } catch {}
    if (dismissed.current) return;

    const timers: ReturnType<typeof setTimeout>[] = [];
    const pop = () => {
      if (dismissed.current) return;
      setVisible(true);
      setHopping(true);
      timers.push(setTimeout(() => setHopping(false), 700));
      timers.push(setTimeout(() => setVisible(false), SHOW_FOR));
    };
    timers.push(setTimeout(pop, FIRST_DELAY));
    const interval = setInterval(pop, EVERY);

    return () => {
      clearInterval(interval);
      timers.forEach(clearTimeout);
    };
  }, []);

  // Typewriter effect each time the bubble appears.
  useEffect(() => {
    if (!visible) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- no animation: show the whole text at once
      setTyped(text);
      return;
    }
    setTyped("");
    let i = 0;
    const id = setInterval(() => {
      i++;
      setTyped(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, 32);
    return () => clearInterval(id);
  }, [visible, text]);

  const dismiss = () => {
    dismissed.current = true;
    setVisible(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {}
  };

  const done = typed.length >= text.length;

  return (
    <div className={`launcher ${scrolled ? "is-scrolled" : ""}`}>
      <button
        type="button"
        className={`launcher-btn ${hopping ? "is-hopping" : ""}`}
        onClick={onOpen}
        onMouseEnter={() => {
          if (hoverTimer.current) clearTimeout(hoverTimer.current);
          if (!dismissed.current) setVisible(true);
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
        <button type="button" className="bubble-text" tabIndex={visible ? 0 : -1} onClick={onOpen}>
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
