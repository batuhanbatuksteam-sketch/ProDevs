"use client";

import { useEffect, useRef } from "react";
import { loadMotion } from "@/lib/motion";
import { MaskedLines } from "@/components/ui/reveal";
import { prefersReducedMotion } from "@/lib/utils";

const COPY =
  "Çoğu web sitesi bilgi verir ve unutulur. Biz ziyaretçinin ilk on saniyesini tasarlıyoruz: sayfa açılırken ne hissettiğini, kaydırırken neyi fark ettiğini, hangi cümlede durup teklif formunu doldurduğunu. Tasarım, yazı ve hareket aynı anda çalıştığında site bir broşür olmaktan çıkar, satış yapan bir deneyime dönüşür.";

/** Word-by-word illumination: the paragraph brightens as it is read. */
export function Manifesto() {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    // Tween colour, not opacity: the "unread" state has to stay above 4.5:1
    // on its own, because a stalled animation must never leave text unreadable.
    let ctx: { revert(): void } | undefined;
    let off = false;
    loadMotion().then(({ gsap }) => {
      if (off) return;
      ctx = gsap.context(() => {
        gsap.fromTo(
          "[data-word]",
          { color: "#5a6d76" },
          {
            color: "#0b171c",
            ease: "none",
            stagger: 0.6,
            scrollTrigger: {
              trigger: el,
              start: "top 78%",
              end: "bottom 62%",
              scrub: 0.6,
            },
          },
        );
      }, el);
    });

    return () => {
      off = true;
      ctx?.revert();
    };
  }, []);

  return (
    <section className="relative py-28 lg:py-44" id="icerik">
      <div className="shell">
        <div className="mb-14 flex flex-wrap items-baseline justify-between gap-4">
          <p className="eyebrow">01 — Neden ProDevs</p>
          <p className="tech-tag">Scroll-linked opacity · GSAP scrub</p>
        </div>

        <MaskedLines
          className="display mb-12 text-[clamp(2.1rem,6.2vw,4.6rem)]"
          lines={[
            "Site yapmıyoruz.",
            <span key="2" className="text-signal">
              İlk izlenim kuruyoruz.
            </span>,
          ]}
        />

        <p
          ref={ref}
          className="max-w-4xl text-pretty text-lg leading-[1.75] text-body sm:text-2xl sm:leading-[1.7]"
        >
          {COPY.split(" ").map((w, i) => (
            <span key={i} data-word className="inline-block">
              {w}
              {" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
