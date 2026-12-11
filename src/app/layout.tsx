import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SmoothScroll } from "@/components/smooth-scroll";
import { site } from "@/lib/site";
import "./globals.css";

/* Display face: squared terminals and a width axis that echoes the
   geometry of the ProDevs wordmark. */
const archivo = localFont({
  /* Archivo, cut to what the site sets: weights 600–800, widths 100–112,
     Latin + Turkish characters. 38 KB instead of two 90 KB files. */
  src: "./fonts/archivo-prodevs.woff2",
  variable: "--font-archivo",
  weight: "600 800",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "100% 112%" }],
});

const instrument = localFont({
  /* Instrument Sans, weights 400–700, Latin + Turkish. */
  src: "./fonts/instrument-prodevs.woff2",
  variable: "--font-instrument",
  weight: "400 700",
  display: "swap",
});

/* Utility voice — the code vernacular the brand already speaks. */
const jetbrains = localFont({
  /* JetBrains Mono, weights 300–700, Latin + Turkish. Small labels only,
     so it is not preloaded. */
  src: "./fonts/jetbrains-prodevs.woff2",
  variable: "--font-jetbrains",
  weight: "300 700",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://prodevs.com.tr"),
  title: {
    default: "ProDevs — Web sitesi değil, deneyim kuruyoruz",
    template: "%s · ProDevs",
  },
  description:
    "ProDevs, markanız için yüksek performanslı, animasyonlu web siteleri tasarlar ve geliştirir. React, Next.js, TypeScript ve GSAP ile kurulan deneyimler.",
  keywords: [
    "web tasarım",
    "web sitesi yapımı",
    "Next.js ajans",
    "React geliştirme",
    "kurumsal web sitesi",
    "e-ticaret sitesi",
    "GSAP animasyon",
  ],
  openGraph: {
    title: "ProDevs — Web sitesi değil, deneyim kuruyoruz",
    description:
      "Yüksek performanslı, animasyonlu web siteleri. React, Next.js, TypeScript, GSAP.",
    locale: "tr_TR",
    type: "website",
  },
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#eef2f3",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="tr"
      // The inline script below writes data-theme before hydration, so the
      // server HTML and the client DOM legitimately differ on this element.
      suppressHydrationWarning
      className={`${archivo.variable} ${instrument.variable} ${jetbrains.variable}`}
    >
      <head>
        {/* Restores a saved night mode before first paint. Inline and
            synchronous on purpose — anything deferred would let the light
            theme flash first. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('prodevs-theme')==='dark'){document.documentElement.dataset.theme='dark'}}catch(e){}`,
          }}
        />
      </head>
      <body>
        <a
          href="#icerik"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-signal focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-bg"
        >
          İçeriğe geç
        </a>
        <SmoothScroll>{children}</SmoothScroll>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ProfessionalService",
              name: site.name,
              description: site.tagline,
              telephone: site.phone,
              areaServed: "TR",
              address: {
                "@type": "PostalAddress",
                addressLocality: site.city,
                addressCountry: "TR",
              },
            }),
          }}
        />
      </body>
    </html>
  );
}
