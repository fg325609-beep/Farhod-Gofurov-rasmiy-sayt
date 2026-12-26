# Farhod Gʻofurov — shaxsiy sayt

Frontend dasturchi va **ToshkentGPT** asoschisi Farhod Gʻofurovning shaxsiy sayti (portfolio), 2.0 versiya.

**Gʻoya — OYNA.** Farhod avval oyna romlari uchun xomashyo chiqargan, keyin uylarga tok tortgan, endi brauzer oynalarini quradi. Butun sayt shu yoʻlni bitta jonli 3D bino orqali aytib beradi.
Uch tilda: oʻzbekcha (`/`), inglizcha (`/en`), ruscha (`/ru`).

**Stack:** Next.js 16 (App Router, statik sahifalar) · React 19 · WebGL2 (oʻz shaderi, 3D kutubxonasiz) · GSAP + ScrollTrigger · Lenis (silliq skroll) · CSS Modules.
Shriftlar — Unbounded va Commissioner (oʻzgaruvchan, `@fontsource` orqali saytning oʻzida).

---

## Maʼlumotni oʻzgartirish — faqat bitta fayl

Barcha matnlar, havolalar, loyihalar va roʻyxatlar: **`src/content/profile.js`**.

- Har bir matn uch tilda: `{ uz: '…', en: '…', ru: '…' }`. `en`/`ru` yozilmasa, oʻzbekchasi chiqadi.
- Roʻyxat boʻsh boʻlsa (`[]`), saytda oʻsha boʻlim **umuman koʻrinmaydi**. Toʻldirsangiz — oʻzi paydo boʻladi:
  - `experience` — ish tajribasi (qayerda, kim boʻlib, nima qilgan)
  - `education` — taʼlim
  - `startups` — startaplar
  - `ideas` — startap gʻoyalari (boʻsh paytda `ideasNote` izohi chiqadi)
  - `bots` — Telegram botlar (`handle` yozilsa, `t.me/…` havolasi oʻzi yasaladi)
  - `works` — boshqa ishlar
- `birthDate` — tugʻilgan sana (`'2006-01-24'`); saytda faqat yosh chiqadi va oʻzi yangilanadi.
- `story` — bosh hikoya: Rom → Tok → Kod → AI matnlari.
- `links` — Telegram, telefon, email, LinkedIn, Instagram, GitHub. `null` — koʻrsatilmaydi.
- Menyu, tugmalar va sarlavhalar matni: `src/content/ui.js`.

### Rasmni almashtirish

Rasm — `public/farhod.jpg`, oyna ichida atlas pardalar ortidan ochiladi. Yangisini shu nom bilan qoʻying (tik, kamida 1000×1250 px)
va `src/content/profile.js` dagi `photo` qatorida `width`/`height` ni yangilang. `photo: null` boʻlsa, oʻrnida «Fʻ» belgisi turadi.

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
src/
  app/                 sahifalar: (uz) → /, (intl)/[lang] → /en va /ru, 404, sitemap, robots
    globals.css        ranglar, tipografiya, tugmalar, AOS animatsiyalari, kunduzgi (.day) mavzu
  content/
    profile.js         ← BARCHA MAʼLUMOT
    ui.js              interfeys matnlari (3 til)
  lib/oyna/            3D bino
    shader.js          bino, xonalar, osmon, suvdagi aks (GLSL)
    engine.js          kamera yoʻli, chiroqlar, sifatni moslash
    patterns.js        naqshlar: atlas, panjara, toʻlqin, AI / ▶ / </> belgilari
    font.js            5×7 pikselli shrift (lotin, kirill, oʻ/gʻ)
    screens.js         oynalardagi 8 ta brauzer ekrani
    stage.js           komponentlar va bino orasidagi «pult»
  components/
    OynaStage          butun sahifa ortidagi canvas
    hero/              ism, matn, chiroq kaliti
    story/             Rom → Tok → Kod → AI va jonli kod paneli
    showcase/          ToshkentGPT telefon/noutbuk ekranlari (toʻliq HTML/CSS)
    About, Journey, Work, Skills, Contact, Footer, Nav …
  lib/                 aos.js, motion.js, i18n.js, seo.js
```

## Bino qanday ishlaydi

- 3D model ham, surat ham yoʻq: har bir piksel uchun nur hisoblanadi. Har bir oynaning ichida haqiqiy chuqurlikdagi xona bor (gilam, parda, javon, noutbuk oldidagi odam).
- 40×22 ta oyna — ekran pikseli. Shu sabab bino atlas naqshini, belgilarni va mehmon yozgan matnni koʻrsata oladi.
- **Skroll:** rom perimetr boʻylab yigʻiladi → kabel koʻtarilib chiroqlar yonadi → oynalar brauzerga aylanadi → AI belgilari.
- **Kod boʻlimida** rangli qiymatlar bosiladi va bino shu zahoti oʻzgaradi.
- **Aloqada** yozilgan gap oynalarda yonadi, tugma uni Telegramʼga tayyor xabar qilib ochadi.
- **Bosh ekrandagi kalit** binodagi chiroqlarni oʻchirib-yoqadi; sichqoncha yaqinlashgan oyna yonadi, bosilsa toʻlqin tarqaladi.

## Tezlik va qulaylik

- Sekin qurilmada sifat oʻzi pasayadi; bino koʻrinmayotganda chizish toʻxtaydi. `?sifat=yuqori` — avtomatik pasaytirishni oʻchiradi.
- WebGL2 boʻlmasa — oʻrniga tayyor surat (`public/bino.jpg`) chiqadi.
- «Kamroq harakat» yoqilgan boʻlsa animatsiyalar oʻchadi, hamma narsa darhol koʻrinadi. JS ishlamasa ham matn oʻqiladi.
