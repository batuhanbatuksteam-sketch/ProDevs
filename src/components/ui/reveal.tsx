"use client";

import { useEffect, useRef } from "react";
import { loadMotion } from "@/lib/motion";
import { cn, prefersReducedMotion } from "@/lib/utils";

/*
 * Every effect here wraps its tweens in gsap.context() and cleans up with
 * ctx.revert(), never a bare kill().
 *
 * Killing a `from` tween leaves its start values applied. When React
 * re-runs the effect, the new `from` reads that stuck value as the end
 * state and animates 110% -> 110% — a heading that never arrives, clipped
 * by its own overflow-hidden wrapper. revert() puts the DOM back first.
 */

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  /** Seconds added before this element starts. */
  delay?: number;
  /** Stagger direct children instead of moving the wrapper as one block. */
  stagger?: boolean;
  as?: "div" | "section" | "ul" | "header" | "footer";
};

/** Scroll-triggered entrance. Renders its children untouched when the
 *  visitor has asked for reduced motion. */
export function Reveal({
  children,
  className,
  delay = 0,
  stagger = false,
  as: Tag = "div",
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    let ctx: { revert(): void } | undefined;
    let off = false;
    loadMotion().then(({ gsap }) => {
      if (off) return;
      ctx = gsap.context(() => {
        gsap.from(stagger ? Array.from(el.children) : el, {
          opacity: 0,
          y: 34,
          duration: 1,
          delay,
          ease: "expo.out",
          stagger: stagger ? 0.09 : 0,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      }, el);
    });

    return () => {
      off = true;
      ctx?.revert();
    };
  }, [delay, stagger]);

  return (
    <Tag ref={ref as never} className={cn(className)}>
      {children}
    </Tag>
  );
}

/**
 * Line-by-line mask reveal for a headline. Each line is clipped by its own
 * wrapper, so the text slides up from behind a hard edge.
 */
export function MaskedLines({
  lines,
  className,
  lineClassName,
}: {
  lines: React.ReactNode[];
  className?: string;
  lineClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    let ctx: { revert(): void } | undefined;
    let off = false;
    loadMotion().then(({ gsap }) => {
      if (off) return;
      ctx = gsap.context(() => {
        gsap.from("[data-line-inner]", {
          yPercent: 110,
          duration: 1.15,
          ease: "expo.out",
          stagger: 0.11,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      }, el);
    });

    return () => {
      off = true;
      ctx?.revert();
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em]">
          <span data-line-inner className={cn("block", lineClassName)}>
            {line}
          </span>
        </span>
      ))}
    </div>
  );
}

/** Counts to `value` when scrolled into view. */
export function Counter({
  value,
  suffix = "",
  decimals = 0,
}: {
  value: number;
  suffix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const settled = value.toFixed(decimals) + suffix;
    if (prefersReducedMotion()) {
      el.textContent = settled;
      return;
    }

    let ctx: { revert(): void } | undefined;
    let off = false;
    loadMotion().then(({ gsap }) => {
      if (off) return;
      ctx = gsap.context(() => {
      const obj = { n: 0 };
      gsap.to(obj, {
        n: value,
        duration: 1.9,
        ease: "power2.out",
        onUpdate: () => {
          el.textContent = obj.n.toFixed(decimals) + suffix;
        },
        // Text content is not a style, so revert() cannot restore it.
        // Settle on the real number explicitly.
        onComplete: () => {
          el.textContent = settled;
        },
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      });
      }, el);
    });

    return () => {
      off = true;
      ctx?.revert();
      el.textContent = settled;
    };
  }, [value, suffix, decimals]);

  return <span ref={ref}>{value.toFixed(decimals) + suffix}</span>;
}
