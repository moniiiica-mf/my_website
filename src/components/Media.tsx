"use client";

import { useEffect, useRef } from "react";
import { isVideoUrl } from "@/lib/types";

/**
 * An image, or a muted looping video when the file is an mp4/webm. React
 * doesn't render the `muted` attribute into HTML, so browsers would block
 * autoplay; instead the video is muted here and played only while on screen.
 */
export default function Media({ src, alt }: { src: string; alt: string }) {
  if (isVideoUrl(src)) return <LoopVideo src={src} label={alt} />;
  return <img src={src} alt={alt} loading="lazy" />;
}

export function LoopVideo({ src, label, poster }: { src: string; label: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    // Respect "reduce motion": keep the first frame (or poster) still.
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const play = () => v.play().catch(() => {});
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : v.pause()));
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} src={src} poster={poster || undefined} aria-label={label || undefined} loop playsInline preload="metadata" />;
}

/**
 * A Work card's cover video: the cover image stays still until the card is
 * hovered (or focused), then the video fades in and plays from the start.
 * Leaving the card fades back to the cover, so scrolling the home page never
 * has several videos playing at once.
 */
export function HoverVideo({ src, label, poster }: { src: string; label: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    const card = v?.closest(".card");
    if (!v || !card) return;
    v.muted = true;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Load the video once the card is near the screen, so hovering can
    // start it right away instead of waiting for the download.
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        v.preload = "auto";
        v.load();
      },
      { rootMargin: "400px" },
    );
    io.observe(v);
    const start = () => {
      v.classList.add("is-playing");
      v.play().catch(() => v.classList.remove("is-playing"));
    };
    const stop = () => {
      v.classList.remove("is-playing");
      v.pause();
      v.currentTime = 0;
    };
    card.addEventListener("mouseenter", start);
    card.addEventListener("mouseleave", stop);
    card.addEventListener("focusin", start);
    card.addEventListener("focusout", stop);
    return () => {
      io.disconnect();
      card.removeEventListener("mouseenter", start);
      card.removeEventListener("mouseleave", stop);
      card.removeEventListener("focusin", start);
      card.removeEventListener("focusout", stop);
    };
  }, []);
  return (
    <>
      {poster ? <img src={poster} alt={label} loading="lazy" /> : null}
      <video
        ref={ref}
        className={poster ? "hover-video" : "hover-video no-poster"}
        src={src}
        aria-hidden={poster ? "true" : undefined}
        aria-label={poster ? undefined : label || undefined}
        loop
        playsInline
        preload={poster ? "none" : "metadata"}
      />
    </>
  );
}
