"use client";

import { useEffect, useRef } from "react";
import { loadMotion } from "@/lib/motion";
import { ArrowDown } from "lucide-react";
import { ProDevsLogo } from "@/components/ui/prodevs-logo";
import { prefersReducedMotion } from "@/lib/utils";

/**
 * Four plates cut from two photographs at different depths. Scroll drives
 * each one at a different rate, so the wordmark — layer 3 — sits *inside*
 * the landscape: the ridge in front of it eventually swallows it.
 */
export function ParallaxHero() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const el = root.current;
    if (!el) return;

    // The entrance (wordmark out of the haze, lines rising) is CSS — see
    // the hero-mark / hero-line keyframes in globals.css — so it starts with first paint instead of
    // waiting for the animation chunk. Only the scroll rig needs GSAP.
    let ctx: { revert(): void } | undefined;
    let off = false;
    loadMotion().then(({ gsap }) => {
      if (off) return;
      ctx = gsap.context(() => {
        const stage = el.querySelector("[data-parallax-layers]");
        if (!stage) return;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: "0% 0%",
            end: "100% 0%",
            scrub: 0,
          },
        });

        // Farther plates travel further — that difference *is* the depth cue.
        const layers = [
          { layer: "1", yPercent: 70 },
          { layer: "2", yPercent: 55 },
          { layer: "3", yPercent: 40 },
          { layer: "4", yPercent: 10 },
        ];

        layers.forEach((l, i) => {
          tl.to(
            stage.querySelectorAll(`[data-parallax-layer="${l.layer}"]`),
            { yPercent: l.yPercent, ease: "none" },
            i === 0 ? undefined : "<",
          );
        });
      }, el);
    });

    return () => {
      off = true;
      ctx?.revert();
    };
  }, []);

  return (
    <div ref={root} className="relative">
      <section className="parallax__header grain">
        <div className="parallax__visuals">
          <div data-parallax-layers className="parallax__layers">
            {/* 1 — sky and the farthest snow line */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <picture>
              {/* Phones get a 1600 px plate: the hero never shows more than that there. */}
              <source media="(max-width: 767px)" srcSet="/media/hero-far-1600.webp" />
              <img
                src="/media/hero-far.webp"
                alt=""
                width={2600}
                height={1146}
                loading="eager"
                fetchPriority="high"
                data-parallax-layer="1"
                className="parallax__layer-img parallax__layer--far"
              />
            </picture>

            {/* 2 — the middle ridges */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <picture>
              <source media="(max-width: 767px)" srcSet="/media/hero-mid-1600.webp" />
              <img
                src="/media/hero-mid.webp"
                alt=""
                width={2600}
                height={1042}
                loading="eager"
                fetchPriority="auto"
                data-parallax-layer="2"
                className="parallax__layer-img parallax__layer--mid"
              />
            </picture>

            {/* 3 — the brand, living at mid-depth */}
            <div data-parallax-layer="3" className="parallax__layer-title">
              {/* The halo lives on the wrapper: the entrance tween animates
                  `filter` on the mark itself, and two filters on one element
                  fight each other. */}
              <div className="w-full max-w-[min(88vw,58rem)] [filter:drop-shadow(0_10px_36px_var(--hero-mark-glow))]">
                <ProDevsLogo
                  data-hero-mark
                  title="ProDevs"
                  className="w-full text-heading"
                />
              </div>
            </div>

            {/* 4 — the near ridge, with the figure that reads the scale */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <picture>
              <source media="(max-width: 767px)" srcSet="/media/hero-near-1600.webp" />
              <img
                src="/media/hero-near.webp"
                alt="Bir dağ sırtında duran ve uzaktaki zirvelere bakan kişinin silueti"
                width={2600}
                height={1358}
                loading="eager"
                fetchPriority="auto"
                data-parallax-layer="4"
                className="parallax__layer-img parallax__layer--near"
              />
            </picture>
          </div>

          <div aria-hidden="true" className="parallax__vignette" />
          <div aria-hidden="true" className="parallax__sky-scrim" />
          <div className="parallax__fade" />
        </div>

        {/* Foreground copy — outside the parallax rig so it stays readable. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10">
          <div className="shell pb-10 lg:pb-14">
            <div className="flex flex-col gap-6 border-t border-edge/60 pt-6 sm:flex-row sm:items-end sm:justify-between">
              <p
                data-hero-line
                className="max-w-md text-balance text-sm leading-relaxed text-body sm:text-base"
              >
                Markanızı ilk saniyede anlatan, hızlı ve akılda kalıcı web
                siteleri kuruyoruz.{" "}
                <span className="text-muted">
                  Tasarım, geliştirme ve animasyon tek elden.
                </span>
              </p>

              <div
                data-hero-line
                className="flex items-center gap-3 text-muted"
                aria-hidden="true"
              >
                <ArrowDown className="size-4 animate-bounce text-signal" />
                <span className="tech-tag">
                  GSAP ScrollTrigger · 4 derinlik katmanı
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
