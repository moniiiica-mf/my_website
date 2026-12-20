"use client";

import { useEffect, useRef } from "react";

const TEXT_TAGS = new Set([
  "P", "H1", "H2", "H3", "H4", "H5", "H6", "SPAN", "LI", "BLOCKQUOTE",
  "LABEL", "DD", "DT", "FIGCAPTION", "SMALL", "EM", "STRONG", "TIME",
]);

type Mode = "default" | "text" | "hover" | "hidden";

/**
 * Custom cursor: a small accent dot by default, a thin caret over text,
 * and a larger ring (optionally with a label) over links and buttons.
 * Only active on devices with a precise pointer.
 */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const el = ref.current!;
    const label = labelRef.current!;
    document.documentElement.classList.add("has-cursor");

    const target = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    let mode: Mode = "hidden";
    let caretH = 20;
    let raf = 0;

    const setMode = (m: Mode, text = "") => {
      if (m === mode && label.textContent === text) return;
      mode = m;
      el.dataset.mode = m;
      label.textContent = text;
      el.style.setProperty("--caret-h", `${caretH}px`);
    };

    const classify = (node: Element | null) => {
      if (!node) return setMode("default");
      const interactive = node.closest<HTMLElement>(
        "a, button, [role=button], [data-cursor=hover], select, summary",
      );
      if (interactive) return setMode("hover", interactive.dataset.cursorLabel ?? "");
      const field = node.closest("input, textarea, [contenteditable=true]");
      if (field) {
        caretH = Math.round(parseFloat(getComputedStyle(field).fontSize) * 1.25);
        return setMode("text");
      }
      const hasText = Array.from(node.childNodes).some(
        (n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim().length > 0,
      );
      if (hasText && TEXT_TAGS.has(node.tagName)) {
        caretH = Math.round(parseFloat(getComputedStyle(node).fontSize) * 1.2);
        return setMode("text");
      }
      setMode("default");
    };

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (mode === "hidden") {
        pos.x = target.x;
        pos.y = target.y;
      }
      classify(e.target as Element);
    };
    const onLeave = () => setMode("hidden");
    const onDown = () => el.classList.add("is-down");
    const onUp = () => el.classList.remove("is-down");

    const tick = () => {
      // Dot follows tightly; the ring trails a little for a softer feel.
      const k = mode === "hover" ? 0.22 : 0.5;
      pos.x += (target.x - pos.x) * k;
      pos.y += (target.y - pos.y) * k;
      el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return (
    <div ref={ref} className="cursor" data-mode="hidden" aria-hidden>
      <div className="cursor-shape" />
      <span ref={labelRef} className="cursor-label" />
    </div>
  );
}
