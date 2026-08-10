import { NextResponse } from "next/server";

type Payload = {
  name?: string;
  email?: string;
  phone?: string;
  type?: string;
  detail?: string;
};

/**
 * Quote intake.
 *
 * Mail delivery is not wired up yet (the user is handling that separately),
 * so this endpoint validates the payload and logs it. Swap the console call
 * for Resend/Nodemailer/a CRM webhook and the client needs no changes.
 */
export async function POST(req: Request) {
  let body: Payload;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
  }

  const name = body.name?.trim();
  const email = body.email?.trim();
  const phone = body.phone?.trim();

  if (!name || !email || !phone) {
    return NextResponse.json(
      { error: "Ad, e-posta ve telefon zorunlu." },
      { status: 422 },
    );
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ error: "E-posta geçersiz." }, { status: 422 });
  }

  // TODO(mail): replace with the real transport once credentials exist.
  console.info("[teklif]", {
    at: new Date().toISOString(),
    name,
    email,
    phone,
    type: body.type,
    detail: body.detail?.slice(0, 2000),
  });

  return NextResponse.json({ ok: true });
}
