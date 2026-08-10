"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { ProDevsLogo } from "@/components/ui/prodevs-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { nav } from "@/lib/site";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The mobile sheet owns the viewport while it is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500",
        scrolled
          ? "border-b border-edge/70 bg-bg/80 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <div className="shell flex h-16 items-center justify-between gap-6 lg:h-20">
        <a
          href="#"
          className="shrink-0 transition-opacity hover:opacity-70"
          aria-label="ProDevs — ana sayfa"
        >
          <ProDevsLogo className="h-[1.15rem] w-auto text-heading sm:h-[1.35rem]" />
        </a>

        <nav className="hidden items-center gap-9 md:flex" aria-label="Ana menü">
          {nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="group relative py-1 text-sm text-body transition-colors hover:text-heading"
            >
              {item.label}
              <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-signal transition-transform duration-300 group-hover:scale-x-100" />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          <a
            href="#teklif"
            className="hidden cursor-pointer rounded-full bg-signal px-5 py-2.5 text-sm font-semibold text-bg transition-transform duration-200 hover:scale-[1.03] active:scale-95 sm:inline-flex"
          >
            Teklif al
          </a>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="grid size-11 cursor-pointer place-items-center rounded-full border border-edge text-heading transition-colors hover:border-signal md:hidden"
            aria-expanded={open}
            aria-label={open ? "Menüyü kapat" : "Menüyü aç"}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile sheet */}
      <div
        className={cn(
          "grid overflow-hidden border-edge bg-bg/95 backdrop-blur-xl transition-[grid-template-rows,border-width] duration-400 md:hidden",
          open ? "grid-rows-[1fr] border-t" : "grid-rows-[0fr] border-t-0",
        )}
      >
        <div className="min-h-0">
          <nav className="shell flex flex-col gap-1 py-5" aria-label="Mobil menü">
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-3 text-lg text-body transition-colors hover:bg-surface-2/60 hover:text-heading"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#teklif"
              onClick={() => setOpen(false)}
              className="mt-3 rounded-full bg-signal px-5 py-3.5 text-center font-semibold text-bg"
            >
              Ücretsiz teklif al
            </a>
          </nav>
        </div>
      </div>
    </header>
  );
}
