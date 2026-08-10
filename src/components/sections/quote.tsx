"use client";

import { useState } from "react";
import { ArrowRight, Check, Loader2, MessageCircle } from "lucide-react";
import { MaskedLines } from "@/components/ui/reveal";
import { site, whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";

const PROJECT_TYPES = [
  "Kurumsal site",
  "E-ticaret",
  "Landing page",
  "Yenileme",
  "Emin değilim",
] as const;

type Status = "idle" | "sending" | "sent" | "error";

/** Restates the whole form in the WhatsApp composer, so a handed-off lead
 *  carries exactly what an emailed one would. */
function summaryMessage(d: Record<string, string>, type: string) {
  return [
    "Merhaba ProDevs, teklif talebim:",
    "",
    `Ad soyad: ${d.name}`,
    `E-posta: ${d.email}`,
    `Telefon: ${d.phone}`,
    `Proje türü: ${type}`,
    d.detail?.trim() ? `Detay: ${d.detail.trim()}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

export function Quote() {
  const [type, setType] = useState<string>(PROJECT_TYPES[0]);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  /** False when the server has no mail transport configured. */
  const [delivered, setDelivered] = useState(true);
  const [handoff, setHandoff] = useState<string>(whatsappLink());

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;

    const next: Record<string, string> = {};
    if (!data.name?.trim()) next.name = "Size nasıl hitap edelim?";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email ?? ""))
      next.email = "Geçerli bir e-posta yazın, teklifi oraya gönderelim.";
    if ((data.phone ?? "").replace(/\D/g, "").length < 10)
      next.phone = "Telefonu alan koduyla birlikte yazın.";

    setErrors(next);
    if (Object.keys(next).length) {
      form.querySelector<HTMLElement>(`[name="${Object.keys(next)[0]}"]`)?.focus();
      return;
    }

    const link = whatsappLink(summaryMessage(data, type));
    setHandoff(link);
    setStatus("sending");

    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, type }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus("error");
        return;
      }
      setDelivered(json.delivered !== false);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <section id="teklif" className="border-t border-edge py-28 lg:py-40">
        <div className="shell">
          <div className="mx-auto max-w-xl rounded-2xl border border-signal/30 bg-signal-soft p-10 text-center lg:p-14">
            <div className="mx-auto mb-6 grid size-14 place-items-center rounded-full bg-signal text-bg">
              <Check className="size-7" strokeWidth={2.5} />
            </div>

            {delivered ? (
              <>
                <h2 className="display mb-4 text-3xl">Talebiniz bize ulaştı.</h2>
                <p className="mb-8 text-pretty leading-relaxed text-body">
                  En geç bir iş günü içinde e-posta ile dönüş yapıyoruz. Daha
                  hızlı ilerlemek isterseniz WhatsApp'tan yazın, aynı gün
                  konuşalım.
                </p>
              </>
            ) : (
              <>
                <h2 className="display mb-4 text-3xl">Son bir adım kaldı.</h2>
                <p className="mb-8 text-pretty leading-relaxed text-body">
                  Bilgilerinizi hazırladık. Aşağıdaki düğme WhatsApp'ı
                  doldurulmuş mesajla açar — göndermeniz yeterli, aynı gün
                  dönüş yapıyoruz.
                </p>
              </>
            )}

            <a
              href={handoff}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-signal px-6 py-3.5 font-semibold text-bg transition-transform duration-200 hover:scale-[1.03] active:scale-95"
            >
              <MessageCircle className="size-5" />
              {delivered ? "WhatsApp'tan yaz" : "WhatsApp'tan gönder"}
            </a>

            {!delivered && (
              <p className="tech-tag mt-6">
                Ya da doğrudan arayın: {site.phoneDisplay}
              </p>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="teklif" className="relative border-t border-edge py-28 lg:py-40">
      <div className="shell grid gap-16 lg:grid-cols-[0.85fr_1fr] lg:gap-24">
        <div>
          <p className="eyebrow mb-6">06 — Teklif</p>
          <MaskedLines
            className="display mb-8 text-[clamp(2rem,5vw,3.6rem)]"
            lines={["Projenizi anlatın,", <span key="b" className="text-signal">fiyatı konuşalım.</span>]}
          />
          <p className="mb-10 max-w-md text-pretty leading-relaxed text-muted">
            Formu doldurmanız iki dakika sürer. Kapsamı netleştirmek için tek bir
            görüşme yapar, ardından sabit fiyatlı ve tarihli bir teklif
            göndeririz. Sürpriz kalem çıkmaz.
          </p>

          <dl className="space-y-5 border-t border-edge pt-8 text-sm">
            <div className="flex items-baseline justify-between gap-6">
              <dt className="text-muted">Telefon</dt>
              <dd>
                <a
                  href={`tel:${site.phone}`}
                  className="font-mono text-heading transition-colors hover:text-signal"
                >
                  {site.phoneDisplay}
                </a>
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-6">
              <dt className="text-muted">E-posta</dt>
              <dd>
                <a
                  href={`mailto:${site.email}`}
                  className="font-mono text-heading transition-colors hover:text-signal"
                >
                  {site.email}
                </a>
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-6">
              <dt className="text-muted">Dönüş süresi</dt>
              <dd className="text-heading">1 iş günü</dd>
            </div>
          </dl>

          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-signal/40 px-5 py-3 text-sm font-medium text-signal transition-colors duration-200 hover:bg-signal hover:text-bg"
          >
            <MessageCircle className="size-4" />
            WhatsApp'tan hemen yaz
          </a>
        </div>

        <form onSubmit={onSubmit} noValidate className="space-y-7">
          {/* Honeypot — off-screen rather than display:none, which some bots
              check for. Never focusable, never announced. */}
          <div aria-hidden="true" className="absolute left-[-9999px] top-0 h-0 overflow-hidden">
            <label htmlFor="f-company">Şirket (boş bırakın)</label>
            <input id="f-company" name="company" tabIndex={-1} autoComplete="off" />
          </div>

          <Field
            label="Ad soyad"
            name="name"
            autoComplete="name"
            placeholder="Batuhan Batuk"
            error={errors.name}
          />
          <Field
            label="E-posta"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="ad@sirket.com"
            hint="Teklifi bu adrese gönderiyoruz."
            error={errors.email}
          />
          <Field
            label="Telefon"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+90 5xx xxx xx xx"
            hint="Sadece kapsamı netleştirmek için arıyoruz."
            error={errors.phone}
          />

          <ChipGroup
            legend="Ne yaptırmak istiyorsunuz?"
            options={PROJECT_TYPES}
            value={type}
            onChange={setType}
          />

          <div>
            <label htmlFor="detail" className="mb-2.5 block text-sm font-medium text-heading">
              Kısaca projeniz{" "}
              <span className="font-normal text-muted">(isteğe bağlı)</span>
            </label>
            <textarea
              id="detail"
              name="detail"
              rows={4}
              placeholder="Ne sattığınızı, varsa mevcut sitenizi ve aklınızdaki tarihi yazın."
              className="w-full resize-y rounded-xl border border-edge bg-surface px-4 py-3.5 text-[0.95rem] text-heading placeholder:text-muted/60 transition-colors focus:border-signal focus:outline-none"
            />
          </div>

          {status === "error" && (
            <p role="alert" className="rounded-xl border border-ember/40 bg-ember-soft px-4 py-3 text-sm text-ember">
              Gönderemedik. Lütfen tekrar deneyin ya da {site.phoneDisplay}{" "}
              numarasından WhatsApp'tan yazın.
            </p>
          )}

          <button
            type="submit"
            disabled={status === "sending"}
            className="group inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-signal px-8 py-4 font-semibold text-bg transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] disabled:cursor-wait disabled:opacity-70 sm:w-auto"
          >
            {status === "sending" ? (
              <>
                <Loader2 className="size-5 animate-spin" />
                Gönderiliyor
              </>
            ) : (
              <>
                Teklif iste
                <ArrowRight className="size-5 transition-transform duration-200 group-hover:translate-x-1" />
              </>
            )}
          </button>

          <p className="tech-tag">
            Bilgileriniz yalnızca teklif için kullanılır, üçüncü tarafla paylaşılmaz.
          </p>
        </form>
      </div>
    </section>
  );
}

function Field({
  label,
  name,
  hint,
  error,
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
  hint?: string;
  error?: string;
}) {
  const id = `f-${name}`;
  return (
    <div>
      <label htmlFor={id} className="mb-2.5 block text-sm font-medium text-heading">
        {label}
      </label>
      <input
        id={id}
        name={name}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
        className={cn(
          "w-full rounded-xl border bg-surface px-4 py-3.5 text-[0.95rem] text-heading placeholder:text-muted/60 transition-colors focus:outline-none",
          error ? "border-ember focus:border-ember" : "border-edge focus:border-signal",
        )}
        {...rest}
      />
      {error ? (
        <p id={`${id}-err`} role="alert" className="mt-2 text-sm text-ember">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-2 text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function ChipGroup({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: readonly string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium text-heading">{legend}</legend>
      <div className="flex flex-wrap gap-2.5">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => onChange(o)}
            aria-pressed={value === o}
            className={cn(
              "cursor-pointer rounded-full border px-4 py-2.5 text-sm transition-colors duration-200",
              value === o
                ? "border-signal bg-signal text-bg"
                : "border-edge text-body hover:border-signal/50 hover:text-heading",
            )}
          >
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
