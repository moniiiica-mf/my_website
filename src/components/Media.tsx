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
