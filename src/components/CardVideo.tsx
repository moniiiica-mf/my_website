"use client";

import { useEffect, useRef } from "react";

const W = 300; // preview width in px; height follows the video
const GAP = 28; // distance from the pointer

/**
 * A small floating window that plays a project's preview video next to the
 * mouse while its card is hovered. The cover itself stays as it is. Only on
 * devices with a mouse, and never for people who ask for reduced motion.
 */
export default function CardVideo({ src }: { src: string }) {
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const card = anchor.current?.closest(".card");
    if (!card) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const el = document.createElement("div");
    el.className = "hover-preview";
    el.style.width = W + "px";
    el.setAttribute("aria-hidden", "true");
    const v = document.createElement("video");
    Object.assign(v, { src, muted: true, loop: true, playsInline: true, preload: "metadata", tabIndex: -1 });
    // Match the window to the video's own shape, so nothing gets cropped.
    v.addEventListener("loadedmetadata", () => {
      if (v.videoWidth && v.videoHeight) el.style.aspectRatio = `${v.videoWidth} / ${v.videoHeight}`;
    });
    el.append(v);
    document.body.append(el);

    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, on = false;
    const target = (e: MouseEvent) => {
      const h = el.offsetHeight || W * 0.625;
      // Sit below-right of the pointer; flip when it would leave the window.
      tx = e.clientX + GAP + W > innerWidth ? e.clientX - GAP - W : e.clientX + GAP;
      ty = e.clientY + GAP + h > innerHeight ? e.clientY - GAP - h : e.clientY + GAP;
    };
    const tick = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (on || Math.abs(tx - x) > 0.5) raf = requestAnimationFrame(tick);
    };
    const enter = (e: Event) => {
      target(e as MouseEvent);
      x = tx;
      y = ty;
      on = true;
      v.preload = "auto";
      v.play().catch(() => {});
      el.classList.add("is-on");
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };
    const move = (e: Event) => target(e as MouseEvent);
    const leave = () => {
      on = false;
      el.classList.remove("is-on");
      v.pause();
    };
    card.addEventListener("mouseenter", enter);
    card.addEventListener("mousemove", move);
    card.addEventListener("mouseleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      card.removeEventListener("mouseenter", enter);
      card.removeEventListener("mousemove", move);
      card.removeEventListener("mouseleave", leave);
      v.pause();
      el.remove();
    };
  }, [src]);

  return <span ref={anchor} hidden />;
}
