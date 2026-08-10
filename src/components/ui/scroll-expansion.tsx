"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "@/lib/utils";

type Props = {
  src: string;
  poster: string;
  /** Accessible description of the footage — it carries no on-screen copy. */
  label: string;
  techTag: string;
};

/**
 * The section pins, then scroll scrubs a small rounded video card open until
 * it is full-bleed. Deliberately wordless: the footage is the whole payload.
 */
export function ScrollExpansion({ src, poster, label, techTag }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    if (!el) return;

    // Autoplay is best-effort: a rejected promise here is normal on
    // battery-saver and must not break the rest of the section.
    video.current?.play().catch(() => {});

    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "+=170%",
          scrub: 0.8,
          pin: true,
          anticipatePin: 1,
          // Web fonts swap in after this runs and reflow everything above,
          // which otherwise leaves start/end measured against a stale layout.
          invalidateOnRefresh: true,
        },
      });

      // Starts from the size .expand__media already carries in CSS, so the
      // card is never briefly full-screen before the trigger takes over.
      tl.to(
        "[data-expand-media]",
        {
          width: "100vw",
          height: "100svh",
          borderRadius: 0,
          duration: 1,
          ease: "power2.inOut",
        },
        0,
      )
        .fromTo(
          "[data-expand-backdrop]",
          { scale: 1.12, opacity: 0.55 },
          { scale: 1, opacity: 0, duration: 0.8, ease: "power1.inOut" },
          0,
        )
        .fromTo(
          "[data-expand-tag]",
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" },
          0.66,
        );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="expand__stage bg-ink" id="deneyim">
      {/* Ambient still behind the plate; dissolves as the video takes over. */}
      <div
        data-expand-backdrop
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${poster})` }}
      />
      <div aria-hidden="true" className="absolute inset-0 bg-ink/70" />

      <div data-expand-media className="expand__media z-20">
        <video
          ref={video}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={label}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-ink/25"
        />

        {/* The only mark on the frame, and only once it owns the viewport. */}
        <p
          data-expand-tag
          className="tech-tag absolute bottom-6 left-6 lg:bottom-10 lg:left-12"
        >
          {techTag}
        </p>
      </div>
    </section>
  );
}
