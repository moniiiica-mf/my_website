"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const SELECTOR = ".project-hero img, .project-body img, .project-gallery img";

type Shot = { src: string; alt: string; caption: string };

/**
 * Click any image on a project page to see it full screen. Click the image
 * again to view it at full size and scroll around (for text-heavy boards),
 * use ← → to move between images, and Esc or the background to close.
 */
export default function ImageZoom() {
  const [shots, setShots] = useState<Shot[]>([]);
  const [index, setIndex] = useState<number | null>(null);
  const [full, setFull] = useState(false);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const imgs = Array.from(document.querySelectorAll<HTMLImageElement>(SELECTOR));
    imgs.forEach((img) => {
      img.dataset.cursor = "hover";
      img.dataset.cursorLabel = "Zoom";
      img.tabIndex = 0;
      img.setAttribute("role", "button");
    });
    const open = (img: HTMLImageElement) => {
      const all = Array.from(document.querySelectorAll<HTMLImageElement>(SELECTOR));
      setShots(
        all.map((i) => ({
          src: i.currentSrc || i.src,
          alt: i.alt,
          caption: i.closest("figure")?.querySelector("figcaption")?.textContent ?? "",
        })),
      );
      opener.current = img;
      setFull(false);
      setIndex(all.indexOf(img));
    };
    const onClick = (e: MouseEvent) => {
      const img = (e.target as Element).closest?.(SELECTOR) as HTMLImageElement | null;
      if (img) open(img);
    };
    const onKey = (e: KeyboardEvent) => {
      const img = (e.target as Element).closest?.(SELECTOR) as HTMLImageElement | null;
      if (img && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        open(img);
      }
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const close = useCallback(() => {
    setIndex(null);
    opener.current?.focus();
  }, []);
  const step = useCallback(
    (d: number) => {
      setFull(false);
      setIndex((i) => (i === null ? i : (i + d + shots.length) % shots.length));
    },
    [shots.length],
  );

  useEffect(() => {
    if (index === null) return;
    closeBtn.current?.focus();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [index, close, step]);

  if (index === null || !shots[index]) return null;
  const shot = shots[index];
  const many = shots.length > 1;

  return (
    <div className={`zoom ${full ? "is-full" : ""}`} role="dialog" aria-modal="true" aria-label="Image viewer" onClick={close}>
      <div className="zoom-stage">
        <img
          src={shot.src}
          alt={shot.alt}
          data-cursor="hover"
          data-cursor-label={full ? "Fit" : "Enlarge"}
          onClick={(e) => {
            e.stopPropagation();
            setFull((f) => !f);
          }}
        />
      </div>
      <div className="zoom-bar" onClick={(e) => e.stopPropagation()}>
        <span className="zoom-caption">{shot.caption}</span>
        {many && (
          <span className="zoom-nav">
            <button type="button" onClick={() => step(-1)} aria-label="Previous image">←</button>
            <span>
              {index + 1} / {shots.length}
            </span>
            <button type="button" onClick={() => step(1)} aria-label="Next image">→</button>
          </span>
        )}
        <button ref={closeBtn} type="button" className="zoom-close" onClick={close}>
          Close
        </button>
      </div>
    </div>
  );
}
