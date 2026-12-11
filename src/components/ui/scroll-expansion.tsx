"use client";

import { useEffect, useRef, useState } from "react";
import { loadMotion } from "@/lib/motion";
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
  const [ready, setReady] = useState(false);
  /* Video and poster load only as the section approaches: the first screen
     must not wait behind 1.6 MB of footage it cannot see yet. */
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "250px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* Playback is kept separate from the scroll rig. The card used to sit
     there as a dark rectangle because `preload="metadata"` fetched no
     frames and a rejected autoplay promise was swallowed silently. Now the
     poster covers the gap, and playback is retried whenever the browser
     hands us a chance. */
  useEffect(() => {
    const v = video.current;
    if (!v) return;

    const markReady = () => setReady(true);
    const attempt = () => {
      v.play()
        .then(markReady)
        .catch(() => {
          // Autoplay refused (battery saver, iOS low-power). The poster
          // stays up and we try again on the next user gesture.
          if (v.readyState >= 2) markReady();
        });
    };

    if (!near) return;
    if (v.readyState >= 2) attempt();
    v.addEventListener("loadeddata", attempt);
    v.addEventListener("canplay", attempt);
    document.addEventListener("touchstart", attempt, { once: true, passive: true });
    document.addEventListener("click", attempt, { once: true });

    return () => {
      v.removeEventListener("loadeddata", attempt);
      v.removeEventListener("canplay", attempt);
      document.removeEventListener("touchstart", attempt);
      document.removeEventListener("click", attempt);
    };
  }, [near]);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;

    let ctx: { revert(): void } | undefined;
    let off = false;
    loadMotion().then(({ gsap }) => {
      if (off) return;
      ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top top",
            // Was +=170%, which made the growth feel like it dragged.
            end: "+=95%",
            scrub: 0.55,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // Explicit durations: with GSAP's 0.5s default the media finished long
        // before the copy started, leaving a dead stretch of scroll.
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
          .to(
            "[data-expand-backdrop]",
            { scale: 1, opacity: 0, duration: 0.8, ease: "power1.inOut" },
            0,
          )
          .fromTo(
            "[data-expand-tag]",
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" },
            0.6,
          );
      }, el);
    });

    return () => {
      off = true;
      ctx?.revert();
    };
  }, []);

  return (
    <section ref={root} className="expand__stage" id="deneyim">
      {/* Ambient still behind the plate; dissolves as the video takes over. */}
      <div
        data-expand-backdrop
        aria-hidden="true"
        className="absolute inset-0 scale-110 bg-cover bg-center opacity-25"
        style={near ? { backgroundImage: `url(${poster})` } : undefined}
      />
      <div aria-hidden="true" className="absolute inset-0 bg-bg/55" />

      <div data-expand-media className="expand__media z-20">
        {/* Holds the frame until the first video frame can be decoded. */}
        <div
          aria-hidden="true"
          className="expand__poster"
          style={{
            backgroundImage: near ? `url(${poster})` : undefined,
            opacity: ready ? 0 : 1,
          }}
        />

        <video
          ref={video}
          src={near ? src : undefined}
          poster={near ? poster : undefined}
          muted
          loop
          playsInline
          preload={near ? "auto" : "none"}
          data-ready={ready}
          aria-label={label}
        />

        {/* Just enough scrim to keep the caption legible on any frame. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/45 to-transparent"
        />

        <p
          data-expand-tag
          className="tech-tag absolute bottom-6 left-6 !text-white/80 lg:bottom-10 lg:left-12"
        >
          {techTag}
        </p>
      </div>
    </section>
  );
}
