"use client";

import { useEffect, useRef, useState } from "react";
import { INTRO_SEEN_KEY, INTRO_SKIP_ATTR } from "@/lib/intro";

const TYPE_MS = 95; // per letter, with a little randomness so it feels typed
const HOLD_MS = 450; // pause once the name is complete
const MOVE_MS = 850; // name flies to the header

type Phase = "typing" | "moving" | "done";

/**
 * Opening animation: on a blank page the visitor's first sight is the name being
 * typed, letter by letter. It then shrinks into place as the "Monica Fang" in the
 * header while the site fades in. Plays once per browser session; a click, key or
 * scroll skips it, and it never plays with reduced motion turned on.
 */
export default function Intro({ name }: { name: string }) {
  const [phase, setPhase] = useState<Phase>("typing");
  const [shown, setShown] = useState(0);
  const textRef = useRef<HTMLSpanElement>(null);
  const [move, setMove] = useState<{ x: number; y: number; s: number } | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (root.getAttribute(INTRO_SKIP_ATTR) === "skip") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- decided by the pre-paint script
      setPhase("done");
      return;
    }
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {}

    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));

    const flyToHeader = () => {
      const target = document.querySelector<HTMLElement>(".site-name");
      const text = textRef.current;
      if (target && text) {
        const a = text.getBoundingClientRect();
        const b = target.getBoundingClientRect();
        const s = parseFloat(getComputedStyle(target).fontSize) / parseFloat(getComputedStyle(text).fontSize);
        setMove({ x: b.left - a.left, y: b.top - a.top, s });
      }
      setPhase("moving");
      later(finish, MOVE_MS + 250);
    };
    const finish = () => {
      setPhase("done");
    };

    // Type the name.
    let t = 350;
    for (let i = 1; i <= name.length; i++) {
      later(() => setShown(i), t);
      t += TYPE_MS + Math.random() * 60 - 20 + (name[i - 1] === " " ? 90 : 0);
    }
    later(flyToHeader, t + HOLD_MS);

    // Let the visitor skip straight to the site. Scrolling skips too, so the page
    // is never scroll-locked: hiding the scrollbar would shift the layout and the
    // name would land a few pixels off.
    const skip = () => {
      timers.forEach(clearTimeout);
      setShown(name.length);
      setPhase("moving");
      setMove(null);
      later(finish, 300);
    };
    const opts = { once: true } as const;
    window.addEventListener("pointerdown", skip, opts);
    window.addEventListener("keydown", skip, opts);
    window.addEventListener("wheel", skip, opts);
    window.addEventListener("touchmove", skip, opts);

    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
    };
  }, [name]);

  if (phase === "done") return null;

  return (
    <div className={`intro is-${phase}`} aria-hidden>
      <span
        ref={textRef}
        className="intro-name"
        style={
          move
            ? { transform: `translate(${move.x}px, ${move.y}px) scale(${move.s})`, transitionDuration: `${MOVE_MS}ms` }
            : undefined
        }
      >
        {Array.from(name).map((ch, i) => (
          <span key={i}>
            {i === shown && <span className="intro-caret" />}
            <span className={i < shown ? undefined : "intro-hidden"}>{ch}</span>
          </span>
        ))}
        {shown >= name.length && <span className="intro-caret" />}
      </span>
    </div>
  );
}
