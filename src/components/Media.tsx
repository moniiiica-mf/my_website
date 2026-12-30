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

function LoopVideo({ src, label }: { src: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    const play = () => v.play().catch(() => {});
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : v.pause()));
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} src={src} aria-label={label || undefined} loop playsInline preload="metadata" data-loop-video="" />;
}
