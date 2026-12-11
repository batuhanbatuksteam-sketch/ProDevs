"use client";

import { useEffect } from "react";
import { loadMotion } from "@/lib/motion";
import { prefersReducedMotion } from "@/lib/utils";

/**
 * One Lenis instance for the whole document, driven by GSAP's ticker so
 * smooth scrolling and every ScrollTrigger read happen in the same frame.
 * Running two rAF loops is what makes scroll-linked animation jitter.
 * Both load after first paint, together with the rest of the motion code.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Reduced motion still scrolls — it just does so natively, with no easing.
    if (prefersReducedMotion()) return;

    let cleanup: (() => void) | undefined;
    let off = false;

    Promise.all([loadMotion(), import("@studio-freight/lenis")]).then(
      ([{ gsap, ScrollTrigger }, { default: Lenis }]) => {
        if (off) return;

        const lenis = new Lenis({
          duration: 1.1,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          touchMultiplier: 1.6,
        });

        lenis.on("scroll", ScrollTrigger.update);

        const raf = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);

        // Triggers are measured on mount, but web fonts swap in afterwards and
        // reflow every section below them. Without this, each trigger's start
        // point is off by however much the type shifted. The page may already
        // have finished loading by the time this runs, so refresh once now too.
        const refresh = () => ScrollTrigger.refresh();
        document.fonts?.ready.then(refresh);
        window.addEventListener("load", refresh);
        if (document.readyState === "complete") refresh();

        cleanup = () => {
          window.removeEventListener("load", refresh);
          gsap.ticker.remove(raf);
          lenis.destroy();
        };
      },
    );

    return () => {
      off = true;
      cleanup?.();
    };
  }, []);

  return <>{children}</>;
}
