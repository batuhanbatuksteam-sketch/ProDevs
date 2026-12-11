"use client";

import { useEffect, useRef } from "react";
import { loadMotion } from "@/lib/motion";
import { Counter, MaskedLines, Reveal } from "@/components/ui/reveal";
import { prefersReducedMotion } from "@/lib/utils";

/* Measured on this page's production build, Chrome, "Fast 4G" throttling
   (9 Mbps / 70 ms). Median of three runs. Re-measure before editing. */
const METRICS = [
  { value: 0.5, suffix: " sn", decimals: 1, label: "İlk görüntü", note: "FCP · Fast 4G" },
  { value: 1.1, suffix: " sn", decimals: 1, label: "Ana görsel yüklendi", note: "LCP · Fast 4G" },
  { value: 4.2, suffix: " MB", decimals: 1, label: "Tüm sayfa ağırlığı", note: "Video ve görseller dahil" },
  { value: 0, suffix: "", label: "Erişilebilirlik ihlali", note: "axe-core · WCAG 2.1 AA" },
];

/**
 * A clip-path curtain: the video is revealed through a widening aperture as
 * you scroll, then the numbers land on top of it.
 */
export function Showcase() {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    /* Footage starts loading only when the curtain is close to view. */
    const v = video.current;
    let io: IntersectionObserver | undefined;
    if (v) {
      io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          io?.disconnect();
          v.poster = "/media/alpine-poster.webp";
          v.src = "/media/summit.mp4";
          v.play().catch(() => {});
        },
        { rootMargin: "250px 0px" },
      );
      io.observe(v);
    }
    if (prefersReducedMotion()) return () => io?.disconnect();

    let ctx: { revert(): void } | undefined;
    let off = false;
    loadMotion().then(({ gsap }) => {
      if (off) return;
      ctx = gsap.context(() => {
        gsap.fromTo(
          "[data-curtain]",
          { clipPath: "inset(22% 26% round 28px)" },
          {
            clipPath: "inset(0% 0% round 0px)",
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top 72%",
              end: "top 6%",
              scrub: 0.7,
            },
          },
        );

        gsap.to("[data-curtain-inner]", {
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.7,
          },
        });
      }, el);
    });

    return () => {
      off = true;
      io?.disconnect();
      ctx?.revert();
    };
  }, []);

  return (
    <section ref={root} className="relative border-t border-edge py-24 lg:py-32">
      <div className="shell mb-14">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow mb-6">05 — Kanıt</p>
            <MaskedLines
              className="display text-[clamp(1.9rem,5vw,3.6rem)]"
              lines={["Güzel görünmesi yetmez.", "Ölçülebilir de olmalı."]}
            />
          </div>
          <p className="tech-tag">CSS clip-path · scroll scrub</p>
        </div>
      </div>

      <div data-curtain className="relative h-[70svh] min-h-[26rem] w-full overflow-hidden">
        <video
          ref={video}
          data-curtain-inner
          muted
          loop
          playsInline
          preload="none"
          aria-label="Sisin içindeki karlı zirveler"
          className="size-full scale-115 object-cover brightness-110"
        />
        {/* Edge fades only — the footage stays clear through the middle
            instead of sitting under a full-frame wash. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-bg to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-bg via-bg/88 to-transparent"
        />

        <div className="absolute inset-0 grid items-end">
          <div className="shell pb-10 lg:pb-16">
            <Reveal
              as="ul"
              stagger
              className="grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-4"
            >
              {METRICS.map((m) => (
                <li key={m.label}>
                  <p className="display mb-2 text-[clamp(2.2rem,5.5vw,4rem)] text-signal">
                    <Counter
                      value={m.value}
                      suffix={m.suffix}
                      decimals={m.decimals ?? 0}
                    />
                  </p>
                  <p className="text-sm font-medium text-heading">{m.label}</p>
                  <p className="tech-tag mt-1">{m.note}</p>
                </li>
              ))}
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
