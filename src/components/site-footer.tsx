import { ProDevsLogo } from "@/components/ui/prodevs-logo";
import { nav, site, whatsappLink } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-edge bg-surface/40">
      <div className="shell py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <ProDevsLogo className="mb-6 h-5 w-auto text-heading" />
            <p className="max-w-xs text-pretty text-sm leading-relaxed text-muted">
              {site.tagline} {site.city} merkezli, Türkiye'nin her yerinden
              markalarla uzaktan çalışıyoruz.
            </p>
          </div>

          <nav aria-label="Alt menü">
            <h2 className="tech-tag mb-5">Sayfa</h2>
            <ul className="space-y-3 text-sm">
              {nav.map((n) => (
                <li key={n.href}>
                  <a
                    href={n.href}
                    className="text-body transition-colors hover:text-signal"
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="tech-tag mb-5">İletişim</h2>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href={`tel:${site.phone}`}
                  className="font-mono text-body transition-colors hover:text-signal"
                >
                  {site.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${site.email}`}
                  className="font-mono text-body transition-colors hover:text-signal"
                >
                  {site.email}
                </a>
              </li>
              <li>
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-body transition-colors hover:text-signal"
                >
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-edge pt-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}. Tüm hakları saklıdır.
          </p>
          <p className="tech-tag">
            Next.js · TypeScript · Tailwind CSS · GSAP · Lenis
          </p>
        </div>
      </div>
    </footer>
  );
}
