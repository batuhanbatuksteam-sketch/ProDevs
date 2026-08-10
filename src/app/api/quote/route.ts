import { NextResponse } from "next/server";

type Payload = {
  name?: string;
  email?: string;
  phone?: string;
  type?: string;
  detail?: string;
  /** Honeypot. Real people never see this field, so anything in it is a bot. */
  company?: string;
};

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Crude in-memory throttle. Resets on cold start, which is fine — it only
 *  needs to blunt a burst, not be an audit trail. */
const hits = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

async function sendEmail(body: Required<Pick<Payload, "name" | "email" | "phone">> & Payload) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.QUOTE_TO_EMAIL;
  const from = process.env.QUOTE_FROM_EMAIL ?? "ProDevs <onboarding@resend.dev>";
  // No inbox configured means no send — the caller then hands the
  // visitor to WhatsApp, so the lead still arrives.
  if (!key || !to) return false;

  const rows = [
    ["Ad soyad", body.name],
    ["E-posta", body.email],
    ["Telefon", body.phone],
    ["Proje türü", body.type ?? "—"],
    ["Detay", body.detail?.trim() || "—"],
  ];

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: body.email,
      subject: `Yeni teklif talebi — ${body.name}`,
      html: `<h2 style="font:600 18px system-ui">Yeni teklif talebi</h2>
<table style="font:14px system-ui;border-collapse:collapse">
${rows
  .map(
    ([k, v]) =>
      `<tr><td style="padding:6px 16px 6px 0;color:#666;vertical-align:top">${k}</td><td style="padding:6px 0">${String(
        v,
      ).replace(/</g, "&lt;")}</td></tr>`,
  )
  .join("")}
</table>`,
    }),
  });

  if (!res.ok) {
    console.error("[teklif] resend failed", res.status, await res.text());
    return false;
  }
  return true;
}

/**
 * Quote intake.
 *
 * Returns `delivered` so the client knows whether the lead actually reached
 * an inbox. When no RESEND_API_KEY is configured it is false, and the form
 * hands the visitor to WhatsApp instead — that way a missing env var costs
 * nobody a lead.
 */
export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "Çok fazla deneme. Biraz sonra tekrar deneyin." },
      { status: 429 },
    );
  }

  let body: Payload;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
  }

  // Silently accept bot submissions so they get no signal to adapt.
  if (body.company) return NextResponse.json({ ok: true, delivered: true });

  const name = body.name?.trim();
  const email = body.email?.trim();
  const phone = body.phone?.trim();

  if (!name || !email || !phone) {
    return NextResponse.json(
      { error: "Ad, e-posta ve telefon zorunlu." },
      { status: 422 },
    );
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "E-posta geçersiz." }, { status: 422 });
  }

  const clean = {
    ...body,
    name,
    email,
    phone,
    detail: body.detail?.slice(0, 2000),
  };

  let delivered = false;
  try {
    delivered = await sendEmail(clean);
  } catch (err) {
    console.error("[teklif] mail hatası", err);
  }

  // Always keep a server-side record, delivered or not.
  console.info("[teklif]", {
    at: new Date().toISOString(),
    delivered,
    name,
    email,
    phone,
    type: body.type,
    detail: clean.detail,
  });

  return NextResponse.json({ ok: true, delivered });
}
