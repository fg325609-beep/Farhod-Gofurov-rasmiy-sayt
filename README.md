# Farhod Gʻofurov — shaxsiy sayt

Frontend dasturchi va **ToshkentGPT** asoschisi Farhod Gʻofurovning shaxsiy sayti (portfolio), 5.0 versiya.

**Gʻoya — DERAZA.** Farhod avval oyna romlari uchun xomashyo chiqargan, keyin uylarga tok tortgan, endi brauzer oynalarini quradi. Sayt ham deraza kabi ochiladi: tavaqalar orasidan nur sizadi, keyin gʻisht devorli uy koʻrinadi. Skroll qilinsa, oʻsha uyning derazasi devordan ajralib chiqadi va qismlarga ajraladi, uning profilidan chiqqan kabel lampochkaga, klaviaturaga va AI chipga boradi, oxirida ToshkentGPT ochilgan telefonga ulanadi.

Ikki sahifa, uch til:

|                                                     | oʻzbekcha   | inglizcha  | ruscha     |
| --------------------------------------------------- | ----------- | ---------- | ---------- |
| Bosh sahifa                                         | `/`         | `/en`      | `/ru`      |
| Ishlarim: ToshkentGPTʼni sinab koʻrish va oʻrnatish | `/ishlarim` | `/en/work` | `/ru/work` |

**Stack:** Next.js 16 (App Router, statik sahifalar) · React 19 · oddiy canvas (video karta shart emas) · GSAP + ScrollTrigger · Lenis (silliq skroll) · Matter.js (qalpoqchalar fizikasi, faqat kerak boʻlganda yuklanadi) · CSS Modules.
Shriftlar — Noto Serif Display (sarlavhalar) va Onest (matn): lotin va kirill, `@fontsource` orqali saytning oʻzida.

---

## Maʼlumotni oʻzgartirish

Barcha shaxsiy matnlar, havolalar, loyihalar va roʻyxatlar: **`src/content/profile.js`**.

- Har bir matn uch tilda: `{ uz: '…', en: '…', ru: '…' }`. `en`/`ru` yozilmasa, oʻzbekchasi chiqadi.
- Roʻyxat boʻsh boʻlsa (`[]`), saytda oʻsha boʻlim **umuman koʻrinmaydi**. Toʻldirsangiz — oʻzi paydo boʻladi:
  - `experience` — ish tajribasi (qayerda, kim boʻlib, nima qilgan)
  - `education` — taʼlim
  - `startups` — startaplar
  - `ideas` — startap gʻoyalari (boʻsh paytda `ideasNote` izohi chiqadi)
  - `bots` — Telegram botlar (`handle` yozilsa, `t.me/…` havolasi oʻzi yasaladi)
  - `works` — boshqa ishlar
- `birthDate` — tugʻilgan sana (`'2006-01-24'`); saytda faqat yosh chiqadi va oʻzi yangilanadi.
- `story` — bosh hikoya: Rom → Tok → Kod → AI. `text` — boshidagi matn, `gap` — oxirida yirik chiqadigan gap, `notes` — buyum qismlariga ingichka izohlar.
- `skills` — koʻnikmalar: har biri bitta klaviatura qalpoqchasi. `accent: true` — toʻq sariq.
- `journey` — ToshkentGPT kundaligi («Ishlarim» sahifasida).
- `links` — Telegram, telefon, email, LinkedIn, Instagram, GitHub. `null` — koʻrsatilmaydi.

«Ishlarim» sahifasi matnlari va oʻrnatish qadamlari: **`src/content/ish.js`**. Ilovaning yangi versiyasi chiqsa hech narsa oʻzgartirilmaydi: versiya va fayl hajmini sayt GitHubʼdan oʻzi oladi.
Menyu, tugmalar va sarlavhalar matni: `src/content/ui.js`.

### Rasmni almashtirish

`public/farhod.jpg` — «Men haqimda»dagi surat. Yangisini shu nom bilan qoʻysangiz kifoya; oʻlchami boshqacha boʻlsa, `src/content/profile.js` dagi `photo` qatorini ham yangilang.

`public/men/1.webp` … `5.webp` — «Fokus» boʻlimidagi suratlar (foni olib tashlangan, shaffof). Soʻzlar, gaplar va yuzning oʻrni `profile.js` dagi `fokus` roʻyxatida.

---

## Ishga tushirish

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint     # ESLint
```

Node.js 20.9 yoki yangirogʻi kerak.

## Vercel'ga joylash

1. GitHub'dagi repozitoriyni Vercel'da **Add New → Project → Import** qiling.
2. Framework avtomatik **Next.js** deb aniqlanadi — hech narsa sozlash shart emas.
3. Oʻz domeningiz boʻlsa: Vercel → Settings → Domains, keyin Environment Variables'ga
   `NEXT_PUBLIC_SITE_URL=https://domeningiz.uz` (sitemap va ijtimoiy tarmoq kartalari uchun).

Saytda hech qanday maxfiy kalit yoki token yoʻq — `.env` shart emas.

---

## Tuzilishi

```
public/
  kadr/                kinolar: rom, tok, kod, ai (hikoya) va qurilma (Ishlarim) — har biri 68–88 surat
    poza/              har kinoning tiniq oxirgi surati (t- — telefon uchun)
  men/                 «Fokus» boʻlimidagi beshta surat (shaffof fon)
  qurilma/             telefon va noutbuk ramkasi, qalpoqchalar, ToshkentGPT ekranlari
  sahna/               bosh ekran suratlari: w/ — keng ekran, t/ — telefon; kabel, vilka, devor va boshqalar
src/
  app/                 sahifalar: (uz) → / va /ishlarim, (intl)/[lang] → /en, /ru, …/work, 404, sitemap, robots
    globals.css        ranglar (.t-tun — qorongʻi, .t-kun — yorugʻ), tipografiya, tugmalar, AOS animatsiyalari
  content/
    profile.js         ← SHAXSIY MAʼLUMOT
    ish.js             ← «ISHLARIM» SAHIFASI
    ui.js              interfeys matnlari (3 til)
    qalpoq.js, qr.js   skript yasagan, qoʻlda oʻzgartirilmaydi
  lib/
    oyna/
      buyum.js         hikoya: kinolarni skroll bilan aylantiradi, kabelni tortadi, lampochka va klaviatura
      kadr.js          kadrlarni navbat bilan yuklaydi, faqat keraklisini xotirada ushlaydi
      kadr-data.js     buyum qismlarining kadrlardagi oʻrni (skript yasagan, qoʻlda oʻzgartirilmaydi)
      sahna.js         bosh ekran va «Aloqa» devori: chiroqlar, tavaqalar, kamera, yonadigan harflar
      shots.js, stage.js
    parda.js, tovush.js, motion.js, aos.js, i18n.js, seo.js
  components/
    Parda              birinchi kirish va sahifadan sahifaga oʻtish: deraza tavaqalari
    Stage, Buyumlar    bosh ekran surati va hikoya ustidagi shaffof canvas
    hero/, story/, showcase/, fokus/, About, Work, Skills, Contact, Nav, Footer …
    ishlar/            «Ishlarim» sahifasi:
      Ochilish         noutbuk ochiladi, kamera ekraniga kiradi
      Namuna           ToshkentGPTʼning ishlaydigan namunasi (Choyxona, Ilon, Mashq)
      Ornatish         oʻrnatish: qurilma tanlash, fayllar, qadamlar (Sahnalar — ekrandagi koʻrinishi)
      Yakun
```

## Qanday ishlaydi

- **Kino.** Har buyum oldindan suratga olingan 68–88 kadr. Skroll kadrlarni oldinga-orqaga aylantiradi, shuning uchun buyum haqiqiy suratdek koʻrinadi, video karta esa kerak emas. Kadrlar avval siyrak (har 8-chi), keyin zich yuklanadi; telefonga har ikkinchisi, sekin internet yoki trafik tejash rejimida har toʻrtinchisi.
- **Chiroq kaliti** bosh ekrandagi hammasini oʻchirib-yoqadi. Har bir derazani alohida bossa ham boʻladi.
- **Tok:** lampochka yigʻilgach yonadi, bosilsa oʻchadi. **Kod:** klaviatura ishlaydi — yozilgan soʻz orqadagi yirik harflarga chiqadi. **Koʻnikmalar:** qalpoqchalarni ushlab otsa boʻladi.
- **Fokus:** har qadamda avval yirik soʻz tiniq turadi, keyin kamera fokusi Farhodga koʻchadi. Oxirgi qadamda chiroq yonadi: fon toʻq sariqqa toʻladi.
- **Aloqada** yozilgan gap devorda yonadi, tugma uni Telegramʼga tayyor xabar qilib ochadi.
- **Tovush** jim turadi, menyudagi tugma bilan yoqiladi. Fayl yoʻq: hammasini brauzer oʻzi yaratadi.
- **Namuna** (Ishlarim) oldindan yozilgan javoblar bilan ishlaydi va buni ochiq aytadi. Mehmonning oʻz savoli toshkentgpt.uz saytida ochiladi.
- Sekin qurilmada aniqlik bir pogʻona pasayadi; sahna koʻrinmayotganda chizish toʻxtaydi.
- «Kamroq harakat» yoqilgan yoki JavaScript oʻchiq boʻlsa, hamma matn va tayyor suratlar baribir koʻrinadi.

## Suratlar

Buyumlar, uy va qurilmalar shu sayt uchun Blender (Cycles) dasturida yasalgan. Yorugʻlik xaritalari, gʻisht, beton, mebel va asboblarning skanerlangan modellari — [Poly Haven](https://polyhaven.com) (CC0, erkin litsenziya). ToshkentGPT ekranlari — mahsulotning haqiqiy suratlari.
