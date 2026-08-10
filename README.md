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
| `src/lib/site.ts` | Telefon, e-posta, menü — tek kaynak |
| `public/media/` | Hero katmanları ve videolar |

## Görsel kaynaklar

| Dosya | Kaynak | Lisans |
| --- | --- | --- |
| `hero-far.webp`, `hero-mid.webp` | Unsplash `photo-1552152370-fb05b25ff17d` | Unsplash License |
| `hero-near.webp` | Unsplash `photo-1782771115889-a5aec6b27455` | Unsplash License |
| `clouds.mp4` | Mixkit klip 4695 | Mixkit License |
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
FCP 0.42 sn · LCP 1.04 sn · toplam 4.1 MB · axe-core WCAG 2.1 AA ihlali 0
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

## Yapılacak

- [ ] **E-posta gönderimi.** `src/app/api/quote/route.ts` şu an doğrulama yapıp
      `console.info` ile logluyor. Resend / Nodemailer / CRM webhook'u
      `TODO(mail)` satırının yerine koyun — istemci tarafında değişiklik
      gerekmiyor.
- [ ] Alan adı ve `metadataBase` (`src/app/layout.tsx`) güncellemesi.

## Erişilebilirlik notları

- `prefers-reduced-motion` her scroll bileşeninde JS tarafında da kontrol
  ediliyor; hareket kapalıyken içerik statik ve tam okunur kalıyor.
- Manifesto bölümü **opacity değil renk** animasyonu kullanıyor: animasyon hiç
  çalışmasa bile metin 4.5:1 kontrastın altına düşmüyor.
- `.display` / `.eyebrow` / `.tech-tag` sınıfları `@layer components` içinde.
  Katman dışına alınırlarsa Tailwind yardımcı sınıflarını (ör. `text-signal`)
  sessizce ezerler.
