# ProDevs

Tek sayfalık, animasyon odaklı ajans sitesi. Sayfanın kendisi portföy görevi
görüyor: her bölüm bir tekniği çalıştırıyor ve köşesinde o tekniğin adını
yazıyor.

## Çalıştırma

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Yığın

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · GSAP + ScrollTrigger ·
Lenis · lucide-react

## Klasörler

| Yol | İçerik |
| --- | --- |
| `src/app/globals.css` | Tasarım token'ları, tipografi rolleri, parallax ve expansion CSS'i |
| `src/components/ui/` | Yeniden kullanılabilir parçalar (parallax hero, scroll expansion, reveal, logo) |
| `src/components/sections/` | Sayfaya özel bölümler |
| `src/lib/site.ts` | Telefon, menü — tek kaynak |
| `public/media/` | Hero katmanları ve videolar |

## Görsel kaynaklar

| Dosya | Kaynak | Lisans |
| --- | --- | --- |
| `hero-far.webp`, `hero-mid.webp` | Unsplash `photo-1552152370-fb05b25ff17d` | Unsplash License |
| `hero-near.webp` | Unsplash `photo-1782771115889-a5aec6b27455` | Unsplash License |
| `alpine.mp4` | Mixkit klip 4396 | Mixkit License |
| `summit.mp4` | Mixkit klip 4283 | Mixkit License |

Hero katmanları tek fotoğraftan **luminans eşiği + sütun bazlı doldurma** ile
kesildi. Uzak sırtlar açık, yakın sırtlar koyu olduğu için parlaklık doğrudan
derinlik göstergesi olarak kullanılabiliyor.

Katmanları yeniden üretecek olursanız kritik nokta şu: doldurma **hem alfada
hem RGB'de** yapılmalı. Sadece alfayı doldurursanız yaprak aralarındaki
gökyüzü pikselleri opak hale gelir ve siluetin arkasında açık renkli
dikdörtgen bloklar belirir. RGB'yi yeniden renklendirirken de yumuşak
(eşiklenmemiş) maske kullanın; eşiklenmiş maske puslu geçişlerde dither
gürültüsü üretiyor. Alfa için eşiklenmiş, renk için yumuşak maske.

Logo, verilen yeşil zeminli PNG'den kanal bazlı unmix ile ayrıştırılıp
`potrace` ile vektöre çevrildi → `src/components/ui/prodevs-logo.tsx`.

## Ölçümler

`Kanıt` bölümündeki sayılar gerçek ölçüm: production build, Chrome, Fast 4G
(9 Mbps / 70 ms), üç koşunun medyanı.

```
FCP 0.43 sn · LCP 1.09 sn · toplam 4.2 MB · axe-core WCAG 2.1 AA ihlali 0
```

Sayfadaki "İlk görüntü" değeri 0.5 sn yazıyor: ölçüm 0.42–0.46 arasında
oynuyor, yukarı yuvarladım.

## Bağımlılıkları güncel tutun

Vercel, bilinen kritik açığı olan Next.js sürümlerinin **yayına alınmasını
engelliyor** — build başarıyla biter, `Deploying outputs...` satırından sonra
`Vulnerable version of Next.js detected` diyerek düşer. Yayına çıkmadan önce:

```bash
npm audit          # 0 vulnerabilities görmelisiniz
```

Bu sayıları değiştirmeden önce yeniden ölçün.

## Teklif formu

Form kurulum gerektirmeden çalışır. `/api/quote` yanıtında `delivered`
alanını döner ve arayüz buna göre davranır:

| Durum | Ne oluyor |
| --- | --- |
| İkisinden biri **yok** | Talep sunucuya loglanır, ziyaretçiye "Son bir adım kaldı" ekranı çıkar ve tüm form bilgileri doldurulmuş halde WhatsApp'a devredilir |
| `RESEND_API_KEY` + `QUOTE_TO_EMAIL` **var** | E-posta gönderilir (`reply_to` müşterinin adresi), normal teşekkür ekranı çıkar |

Yani anahtar eklenene kadar da hiçbir talep kaybolmaz. E-postayı açmak için
`.env.example`'daki değerleri Vercel > Settings > Environment Variables'a
girmek yeterli, kodda değişiklik gerekmez.

Sitede ProDevs'e ait bir e-posta adresi **görünmüyor**; iletişim telefon ve
WhatsApp üzerinden. Teklif formundaki e-posta alanı ziyaretçinin kendi
adresini toplar, o kalıyor.

Korumalar: honeypot alanı (`company`) ve IP başına dakikada 5 istek sınırı.
Sınır sunucu belleğinde tutulduğu için her serverless örneği kendi sayacını
tutar — kaba bir yavaşlatma, tam koruma değil.

## Yapılacak

- [ ] Alan adı ve `metadataBase` (`src/app/layout.tsx`) güncellemesi.
- [ ] İsteğe bağlı: Resend'de kendi alan adınızı doğrulayıp
      `QUOTE_FROM_EMAIL`'i `onboarding@resend.dev` yerine kendi adresinizle
      değiştirin.

## Erişilebilirlik notları

- `prefers-reduced-motion` her scroll bileşeninde JS tarafında da kontrol
  ediliyor; hareket kapalıyken içerik statik ve tam okunur kalıyor.
- Manifesto bölümü **opacity değil renk** animasyonu kullanıyor: animasyon hiç
  çalışmasa bile metin 4.5:1 kontrastın altına düşmüyor.
- `.display` / `.eyebrow` / `.tech-tag` sınıfları `@layer components` içinde.
  Katman dışına alınırlarsa Tailwind yardımcı sınıflarını (ör. `text-signal`)
  sessizce ezerler.
- Her iki paletin de kontrastı doğrulanmış. Renk değiştirecekseniz **ikisini
  birden** denetleyin; özellikle yeşil, açık zeminde kolayca 4.5:1'in altına
  düşüyor (koyu zeminde aynı yeşil rahatça geçiyor, bu yüzden tek temada
  test etmek yanıltıcı).

## Tema

Varsayılan açık. Gece modu başlıktaki güneş/ay düğmesiyle açılıyor ve
`localStorage` içinde saklanıyor.

İşletim sistemi ayarı **bilerek dikkate alınmıyor**: brief açık tema
istedi, dolayısıyla cihazı karanlık moddaki bir ziyaretçi de açık temayla
karşılaşıyor. Sistemi takip etmesini isterseniz `theme-toggle.tsx` içindeki
ilk değeri `matchMedia('(prefers-color-scheme: dark)')` ile besleyin.

Renkler `:root[data-theme="dark"]` altında geçersizleniyor. Renk olmayan
tema farkları (hero pozlaması, logo haresi, gölge) da CSS değişkeni:
`--hero-far-filter`, `--hero-mark-glow` gibi.

`layout.tsx` içindeki satır içi script, temayı ilk boyamadan önce uyguluyor
— yoksa kayıtlı gece modu bir kare açık tema gösterip sonra kararıyor.
`<html>` üzerindeki `suppressHydrationWarning` bunun içindir: script,
React hidrasyondan önce niteliği değiştiriyor.

## GSAP + React: temizlikte `revert()` kullanın

Scroll bileşenlerinin hepsi tween'leri `gsap.context()` içine alıp temizlikte
`ctx.revert()` çağırıyor. Düz `tween.kill()` **kullanmayın**: `gsap.from`
öldürüldüğünde uyguladığı başlangıç stilini geri almaz. React efekti yeniden
bağlandığında yeni `from` bu takılı kalmış değeri bitiş değeri sanar ve
`%110 → %110` animasyonu yapar — yani başlık `overflow-hidden` sargısının
içinde kırpılı kalır ve hiç gelmez. Bu hata sessizdir, konsola bir şey
düşmez.
