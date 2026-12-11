"use client";

import { useEffect, useRef } from "react";
import { loadMotion } from "@/lib/motion";
import { MaskedLines } from "@/components/ui/reveal";
import { prefersReducedMotion } from "@/lib/utils";

const STACK = [
  "React",
  "Next.js",
  "TypeScript",
  "Tailwind CSS",
  "GSAP",
  "Three.js",
  "Framer Motion",
  "Node.js",
  "PostgreSQL",
  "Prisma",
  "Vercel",
  "Figma",
  "Sanity",
  "Stripe",
];

/* Commitments for client projects — not measurements. The measured numbers
   for this page live in the Kanıt section, deliberately kept separate. */
const PROOF = [
  { k: "Lighthouse performans", v: "95+" },
  { k: "En büyük içerik (LCP)", v: "< 2 sn" },
  { k: "Mobil uyum", v: "375px'ten 4K'ya" },
  { k: "Teslim süresi", v: "2–6 hafta" },
];

export function TechStack() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    // Counter-drift: the two rails slide against each other as you scroll,
    // which reads as depth without another pinned section.
    let ctx: { revert(): void } | undefined;
    let off = false;
    loadMotion().then(({ gsap }) => {
      if (off) return;
      ctx = gsap.context(() => {
        gsap.to("[data-rail='a']", {
          xPercent: -8,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.5 },
        });
        gsap.to("[data-rail='b']", {
          xPercent: 8,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.5 },
        });
      }, el);
    });

    return () => {
      off = true;
      ctx?.revert();
    };
  }, []);

  return (
    <section
      id="teknoloji"
      ref={ref}
      className="relative overflow-hidden border-t border-edge py-28 lg:py-40"
    >
      <div className="shell mb-16">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow mb-6">03 — Teknoloji</p>
            <MaskedLines
              className="display text-[clamp(1.9rem,5vw,3.6rem)]"
              lines={["Modaya göre değil,", "işe göre seçiyoruz."]}
            />
          </div>
          <p className="max-w-sm text-pretty text-sm leading-relaxed text-muted">
            Kullandığımız araçların tamamı üretimde kanıtlanmış, dokümantasyonu
            güçlü ve devri kolay teknolojiler. Siteniz bize bağımlı kalmaz.
          </p>
        </div>
      </div>

      {/* Two marquee rails, second one reversed. */}
      <div className="marquee relative select-none" aria-hidden="true">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-bg to-transparent lg:w-40" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-bg to-transparent lg:w-40" />

        <div data-rail="a" className="marquee__track">
          {[...STACK, ...STACK].map((t, i) => (
            <Chip key={`a${i}`} label={t} />
          ))}
        </div>
        <div
          data-rail="b"
          className="marquee__track mt-3"
          style={{ animationDirection: "reverse", animationDuration: "54s" }}
        >
          {[...STACK, ...STACK].reverse().map((t, i) => (
            <Chip key={`b${i}`} label={t} muted />
          ))}
        </div>
      </div>

      {/* Accessible, non-decorative restatement of the same list. */}
      <p className="sr-only">
        Kullandığımız teknolojiler: {STACK.join(", ")}.
      </p>

      <div className="shell mt-20">
        <h3 className="eyebrow mb-6">Her projede taahhüdümüz</h3>
        <dl className="grid gap-px overflow-hidden rounded-2xl border border-edge bg-edge sm:grid-cols-2 lg:grid-cols-4">
          {PROOF.map((p) => (
            <div key={p.k} className="bg-surface px-7 py-8">
              <dt className="tech-tag mb-3">{p.k}</dt>
              <dd className="font-display text-3xl font-bold tracking-tight text-heading lg:text-4xl">
                {p.v}
              </dd>
            </div>
          ))}
        </dl>
        <p className="tech-tag mt-6">CSS keyframes + scroll-linked counter-drift</p>
      </div>
    </section>
  );
}

function Chip({ label, muted = false }: { label: string; muted?: boolean }) {
  return (
    <span
      className={`mx-1.5 shrink-0 rounded-full border px-6 py-3 font-display text-lg font-medium tracking-tight lg:text-2xl ${
        muted
          ? "border-edge/70 text-muted"
          : "border-edge bg-surface text-heading"
      }`}
    >
      {label}
    </span>
  );
}
