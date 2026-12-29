"use client";

import { useEffect, useRef } from "react";

/**
 * A muted preview video laid over a project card's cover. With a mouse it
 * plays while the card is hovered; on touch screens it plays while the card
 * is on screen. It never plays for people who ask for reduced motion.
 */
export default function CardVideo({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    const card = video?.closest(".card");
    if (!video || !card) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const play = () => {
      video.preload = "auto";
      video.play().then(
        () => card.classList.add("is-playing"),
        () => {},
      );
    };
    const stop = () => {
      video.pause();
      card.classList.remove("is-playing");
    };

    if (window.matchMedia("(hover: hover)").matches) {
      card.addEventListener("mouseenter", play);
      card.addEventListener("mouseleave", stop);
      return () => {
        card.removeEventListener("mouseenter", play);
        card.removeEventListener("mouseleave", stop);
      };
    }
    const io = new IntersectionObserver(([e]) => (e.intersectionRatio > 0.6 ? play() : stop()), { threshold: [0, 0.6] });
    io.observe(card);
    return () => io.disconnect();
  }, []);

  return <video ref={ref} className="card-video" src={src} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />;
}
