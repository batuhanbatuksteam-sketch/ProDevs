"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn, prefersReducedMotion } from "@/lib/utils";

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
    gsap.registerPlugin(ScrollTrigger);
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const targets = stagger ? Array.from(el.children) : el;

    const tween = gsap.from(targets, {
      opacity: 0,
      y: 34,
      duration: 1,
      delay,
      ease: "expo.out",
      stagger: stagger ? 0.09 : 0,
      scrollTrigger: { trigger: el, start: "top 86%", once: true },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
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
    gsap.registerPlugin(ScrollTrigger);
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const tween = gsap.from(el.querySelectorAll("[data-line-inner]"), {
      yPercent: 110,
      duration: 1.15,
      ease: "expo.out",
      stagger: 0.11,
      scrollTrigger: { trigger: el, start: "top 82%", once: true },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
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
    gsap.registerPlugin(ScrollTrigger);
    const el = ref.current;
    if (!el) return;

    if (prefersReducedMotion()) {
      el.textContent = value.toFixed(decimals) + suffix;
      return;
    }

    const obj = { n: 0 };
    const tween = gsap.to(obj, {
      n: value,
      duration: 1.9,
      ease: "power2.out",
      onUpdate: () => {
        el.textContent = obj.n.toFixed(decimals) + suffix;
      },
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [value, suffix, decimals]);

  return <span ref={ref}>0{suffix}</span>;
}
