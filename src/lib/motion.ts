import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";

type Motion = {
  gsap: typeof import("gsap").default;
  ScrollTrigger: typeof ScrollTriggerType;
};

let loading: Promise<Motion> | null = null;

/**
 * GSAP and ScrollTrigger arrive in their own chunk, after first paint.
 * Every animation on the page waits on this one promise, so the first
 * screen never queues behind ~50 KB of animation code it does not need
 * to draw. Callbacks run in the order effects asked, same as before.
 */
export function loadMotion(): Promise<Motion> {
  loading ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
    ([g, s]) => {
      g.default.registerPlugin(s.ScrollTrigger);
      return { gsap: g.default, ScrollTrigger: s.ScrollTrigger };
    },
  );
  return loading;
}
