"use client";

import { useEffect, useRef } from "react";
import { loadMotion } from "@/lib/motion";
import { prefersReducedMotion } from "@/lib/utils";

/* Numbered because this genuinely is a sequence — each step depends on the
   one before it, and the client needs to know where they are in it. */
const STEPS = [
  {
    n: "01",
    title: "Keşif",
    time: "2–3 gün",
    body: "Ne sattığınızı, kime sattığınızı ve rakiplerinizin nerede zayıf olduğunu konuşuruz. Buradan çıkan tek sayfalık özet, projenin geri kalanının ölçütü olur.",
    out: "Kapsam, hedef kitle, başarı ölçütü",
  },
  {
    n: "02",
    title: "Tasarım",
    time: "1–2 hafta",
    body: "Önce yapı, sonra görsel dil. Figma'da gerçek metinlerle, gerçek görsellerle tasarlarız — böylece onayladığınız şey yayına çıkacak şeydir.",
    out: "Figma tasarımı, tıklanabilir prototip",
  },
  {
    n: "03",
    title: "Geliştirme",
    time: "2–4 hafta",
    body: "Next.js ve TypeScript ile kodlanır, animasyonlar tek tek kurulur. Her hafta çalışan bir önizleme linki alırsınız; süreci kapalı kapı ardında yürütmüyoruz.",
    out: "Haftalık canlı önizleme",
  },
  {
    n: "04",
    title: "Yayın",
    time: "1–2 gün",
    body: "Alan adı, sertifika, analitik, form bildirimleri ve hız testleri. Siteyi teslim ederken yönetim panelini birlikte gezer, kaydını size bırakırız.",
    out: "Canlı site, eğitim kaydı, teknik doküman",
  },
  {
    n: "05",
    title: "Büyütme",
    time: "sürekli",
    body: "Yayından sonra veriye bakarız: hangi sayfa çalışıyor, nerede kopuyorlar. Aylık paketle içerik, kampanya sayfası ve iyileştirmeleri sürdürürüz.",
    out: "Aylık rapor ve iyileştirme",
  },
] as const;

/** Breathing room past the last card so it clears the viewport edge. */
const TAIL_GAP = 48;

export function Process() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const rail = track.current;
    if (!el || !rail) return;

    // Below `lg` the steps stack vertically and scroll normally — a pinned
    // horizontal rail on a phone fights the user's thumb.
    let mm: { revert(): void } | undefined;
    let off = false;
    loadMotion().then(({ gsap }) => {
      if (off) return;
      const m = gsap.matchMedia();
      mm = m;

      m.add(
        { desktop: "(min-width: 1024px)", reduce: "(prefers-reduced-motion: reduce)" },
        (ctx) => {
          const { desktop, reduce } = ctx.conditions as {
            desktop: boolean;
            reduce: boolean;
          };
          if (!desktop || reduce) return;

          /* The rail starts inside `.shell`, which is centred and max-width
             capped, so on wide screens its left edge is well right of the
             viewport. Ignoring that offset under-travelled by exactly that
             much and left the last card clipped at the end of the scroll.
             Measure from the rail's own untransformed position instead. */
          const distance = () => {
            const current = gsap.getProperty(rail, "x") as number;
            const left = rail.getBoundingClientRect().left - current;
            const travel = rail.scrollWidth - (window.innerWidth - left);
            return Math.max(0, travel + TAIL_GAP);
          };

          const tween = gsap.to(rail, {
            x: () => -distance(),
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top top",
              end: () => `+=${distance()}`,
              scrub: 0.7,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          return () => {
            tween.scrollTrigger?.kill();
            tween.kill();
          };
        },
      );
    });

    return () => {
      off = true;
      mm?.revert();
    };
  }, []);

  return (
    <section
      id="surec"
      ref={root}
      className="relative overflow-hidden border-t border-edge py-24 lg:h-screen lg:py-0"
    >
      <div className="lg:flex lg:h-full lg:flex-col lg:justify-center">
        <div className="shell mb-12 lg:mb-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow mb-5">04 — Süreç</p>
              <h2 className="display text-[clamp(1.9rem,5vw,3.4rem)]">
                Fikirden yayına, beş adım.
              </h2>
            </div>
            <p className="tech-tag hidden lg:block">
              ScrollTrigger pin + yatay scrub · masaüstü
            </p>
          </div>
        </div>

        <div className="shell lg:pr-0">
          <div
            ref={track}
            className="flex flex-col gap-4 lg:w-max lg:flex-row lg:gap-6"
          >
            {STEPS.map((s, i) => (
              <article
                key={s.n}
                className="group relative flex flex-col justify-between gap-8 rounded-2xl border border-edge bg-surface p-8 transition-colors duration-300 hover:border-signal/50 lg:h-[26rem] lg:w-[24rem] lg:shrink-0 lg:p-10"
              >
                <div>
                  <div className="mb-7 flex items-baseline justify-between">
                    <span className="font-mono text-5xl font-light text-muted-strong transition-colors duration-300 group-hover:text-signal lg:text-6xl">
                      {s.n}
                    </span>
                    <span className="tech-tag">{s.time}</span>
                  </div>

                  <h3 className="mb-4 font-display text-2xl font-semibold tracking-tight text-heading lg:text-3xl">
                    {s.title}
                  </h3>
                  <p className="text-pretty text-[0.95rem] leading-relaxed text-muted">
                    {s.body}
                  </p>
                </div>

                <p className="border-t border-edge pt-5 text-sm text-body">
                  <span className="text-signal">Çıktı: </span>
                  {s.out}
                </p>

                {/* Progress rail — only meaningful on the horizontal layout. */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-10 bottom-0 hidden h-px bg-edge lg:block"
                >
                  <span
                    className="block h-full bg-signal transition-[width] duration-500"
                    style={{ width: `${((i + 1) / STEPS.length) * 100}%` }}
                  />
                </span>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
