"use client";

import { useRef } from "react";
import {
  Blocks,
  Gauge,
  MonitorSmartphone,
  Search,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { Reveal, MaskedLines } from "@/components/ui/reveal";

const SERVICES = [
  {
    icon: Blocks,
    title: "Kurumsal web sitesi",
    body: "Şirketinizi ciddiye alınacak şekilde anlatan, hızlı ve yönetimi kolay siteler. İçeriği kendiniz güncellersiniz, kod bilmenize gerek yok.",
    stack: "Next.js · TypeScript · Headless CMS",
  },
  {
    icon: ShoppingBag,
    title: "E-ticaret",
    body: "Ürün sayfasından ödeme adımına kadar tek tek hızlandırılmış mağazalar. Sepette kaybettiğiniz müşteriyi geri kazanmak için tasarlanır.",
    stack: "Shopify Hydrogen · Stripe · iyzico",
  },
  {
    icon: Sparkles,
    title: "Animasyon ve etkileşim",
    body: "Bu sayfadaki her hareket elle kurgulandı. Aynı seviyede kaydırma animasyonlarını, geçişleri ve 3B sahneleri sizin siteniz için de kuruyoruz.",
    stack: "GSAP · Lenis · Three.js",
  },
  {
    icon: Gauge,
    title: "Hız ve Core Web Vitals",
    body: "Yavaş site, ziyaretçinin kapattığı sitedir. Görsel boyutundan sunucu yanıtına kadar ölçer, düzeltir ve raporlarız.",
    stack: "Lighthouse · Edge caching · AVIF/WebP",
  },
  {
    icon: Search,
    title: "SEO ve içerik yapısı",
    body: "Google'ın anlayacağı işaretleme, doğru başlık hiyerarşisi ve gerçekten aranan kelimeler. Teknik SEO en baştan kurulur, sonradan yamalanmaz.",
    stack: "SSR · Schema.org · Sitemap",
  },
  {
    icon: MonitorSmartphone,
    title: "Bakım ve büyütme",
    body: "Yayına almak bitiş değil başlangıç. Aylık güncelleme, yedekleme, yeni sayfa ve kampanya işlerinizi biz üstleniriz.",
    stack: "Vercel · Analytics · Uptime",
  },
] as const;

export function Services() {
  return (
    <section id="hizmetler" className="relative border-t border-edge py-28 lg:py-40">
      <div className="shell">
        <div className="mb-16 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow mb-6">02 — Hizmetler</p>
            <MaskedLines
              className="display text-[clamp(1.9rem,5vw,3.6rem)]"
              lines={["Ne yapıyoruz?", "Sizin için ne kurabiliriz?"]}
            />
          </div>
          <p className="max-w-sm text-pretty text-sm leading-relaxed text-muted">
            Her proje aynı yerden başlar: ne sattığınızı ve kimin satın aldığını
            anlamak. Teknoloji ondan sonra seçilir.
          </p>
        </div>

        <Reveal as="ul" stagger className="grid gap-px overflow-hidden rounded-2xl border border-edge bg-edge sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s) => (
            <ServiceCard key={s.title} {...s} />
          ))}
        </Reveal>
      </div>
    </section>
  );
}

function ServiceCard({
  icon: Icon,
  title,
  body,
  stack,
}: (typeof SERVICES)[number]) {
  const ref = useRef<HTMLLIElement>(null);

  /** A light that follows the cursor — cheap, and it makes the grid feel alive. */
  const onMove = (e: React.MouseEvent<HTMLLIElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <li
      ref={ref}
      onMouseMove={onMove}
      className="group relative isolate flex flex-col gap-5 bg-surface p-8 transition-colors duration-300 lg:p-10"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-400 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(22rem 22rem at var(--mx) var(--my), rgba(23,201,100,0.10), transparent 70%)",
        }}
      />

      <Icon
        className="size-6 text-signal transition-transform duration-300 group-hover:-translate-y-0.5"
        strokeWidth={1.5}
        aria-hidden="true"
      />

      <h3 className="font-display text-xl font-semibold tracking-tight text-heading">
        {title}
      </h3>

      <p className="text-pretty text-[0.95rem] leading-relaxed text-muted">{body}</p>

      <p className="tech-tag mt-auto pt-2">{stack}</p>
    </li>
  );
}
