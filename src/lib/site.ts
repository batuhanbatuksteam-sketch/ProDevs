/** Single source of truth for anything that appears in more than one place. */

export const site = {
  name: "ProDevs",
  tagline: "Web sitesi değil, deneyim kuruyoruz.",
  phone: "+905306145093",
  phoneDisplay: "+90 530 614 50 93",
  email: "merhaba@prodevs.com.tr",
  city: "İstanbul",
} as const;

/** Pre-fills the WhatsApp composer so the first message already has context. */
export function whatsappLink(message?: string) {
  const text =
    message ??
    "Merhaba ProDevs! Web sitesi projem için teklif almak istiyorum.";
  return `https://wa.me/${site.phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

export const nav = [
  { label: "Neler yapıyoruz", href: "#hizmetler" },
  { label: "Teknoloji", href: "#teknoloji" },
  { label: "Süreç", href: "#surec" },
  { label: "Teklif al", href: "#teklif" },
] as const;
