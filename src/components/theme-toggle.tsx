"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

type Theme = "light" | "dark";

export const THEME_KEY = "prodevs-theme";

/**
 * Day/night switch.
 *
 * Light is the default and the OS setting is deliberately not consulted:
 * the brief asked for a light site, so a visitor whose laptop is in dark
 * mode should still land on the light one. Their explicit choice here is
 * remembered instead.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = document.documentElement.dataset.theme;
    setTheme(stored === "dark" ? "dark" : "light");
    setMounted(true);
    // Colour transitions stay off until after hydration, so restoring a
    // saved theme never animates on first paint.
    document.documentElement.setAttribute("data-theme-ready", "");
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    if (next === "dark") {
      document.documentElement.dataset.theme = "dark";
    } else {
      delete document.documentElement.dataset.theme;
    }
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Private mode or blocked storage — the toggle still works for
      // this page view, it just will not be remembered.
    }
  }

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Gündüz moduna geç" : "Gece moduna geç"}
      aria-pressed={isDark}
      title={isDark ? "Gündüz modu" : "Gece modu"}
      className={cn(
        "grid size-11 cursor-pointer place-items-center rounded-full border border-edge text-body transition-colors duration-200 hover:border-signal hover:text-signal",
        className,
      )}
    >
      {/* Both icons render; only one is visible. Swapping the element
          outright made the button flicker on click. */}
      <span className="relative block size-[18px]">
        <Sun
          className={cn(
            "absolute inset-0 size-[18px] transition-all duration-300",
            mounted && isDark
              ? "rotate-90 scale-0 opacity-0"
              : "rotate-0 scale-100 opacity-100",
          )}
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <Moon
          className={cn(
            "absolute inset-0 size-[18px] transition-all duration-300",
            mounted && isDark
              ? "rotate-0 scale-100 opacity-100"
              : "-rotate-90 scale-0 opacity-0",
          )}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </span>
    </button>
  );
}
