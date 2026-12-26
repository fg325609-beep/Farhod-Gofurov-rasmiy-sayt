# Farhod Gʻofurov — shaxsiy sayt

Frontend dasturchi va **ToshkentGPT** asoschisi Farhod Gʻofurovning shaxsiy sayti (portfolio), 4.0 versiya.

**Gʻoya — DERAZA.** Farhod avval oyna romlari uchun xomashyo chiqargan, keyin uylarga tok tortgan, endi brauzer oynalarini quradi. Bosh ekran — shom payti olingan suratdek: gʻisht devor, besh deraza va devordagi yonadigan ism. Kalit bosilsa, harflar yonadi, xonalarda chiroq yoqilib, tavaqalar birin-ketin ochiladi. Skroll qilinsa, kamera ishxona derazasiga yaqinlashadi va hikoya boshlanadi: deraza romi, lampochka, klaviatura va AI chip koʻz oldingizda qismlardan yigʻiladi. Hammasini bitta kabel bogʻlaydi — u oxirida ToshkentGPT ochilgan telefonga ulanadi va orqasidagi chiroqni yoqadi.
Uch tilda: oʻzbekcha (`/`), inglizcha (`/en`), ruscha (`/ru`).

**Stack:** Next.js 16 (App Router, statik sahifalar) · React 19 · oddiy canvas (video karta shart emas) · GSAP + ScrollTrigger · Lenis (silliq skroll) · CSS Modules.
Shriftlar — Noto Serif Display (sarlavhalar) va Onest (matn): lotin va kirill, `@fontsource` orqali saytning oʻzida.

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
- `story` — bosh hikoya: Rom → Tok → Kod → AI matnlari. `notes` — buyum yonidagi ingichka izohlar.
- `links` — Telegram, telefon, email, LinkedIn, Instagram, GitHub. `null` — koʻrsatilmaydi.
- Menyu, tugmalar va sarlavhalar matni: `src/content/ui.js`.

### Rasmni almashtirish

`public/farhod.jpg` — «Men haqimda»dagi surat. Yangisini shu nom bilan qoʻysangiz kifoya; oʻlchami boshqacha boʻlsa, `src/content/profile.js` dagi `photo` qatorini ham yangilang.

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
public/sahna/          suratlar: w/ — keng ekran, t/ — telefon
    hero-off, hero-on  devor: chiroqsiz va chiroqli
    hero-0 … hero-7    tavaqalar ochilishining 8 kadri
    rom, tok, kod, ai  buyumlarning alohida suratga olingan qismlari (bitta varaqda)
    kabel, vilka, mis  kabel, uning uchi va havodagi mis qirindilar
    halo-0, halo-1     ToshkentGPT orqasidagi beton devor: chiroqsiz va chiroqli
    devor-0, devor-1   «Aloqa»dagi gʻisht devor: qorongʻi va harf nuri tushgan
    ish-1 … ish-3      «Ish tajribasi» surati (bitta stol, uch boʻlak)
    soya               «Nimalar bilan ishlayman» foni
src/
  app/                 sahifalar: (uz) → /, (intl)/[lang] → /en va /ru, 404, sitemap, robots
    globals.css        ranglar (.t-tun — qorongʻi, .t-kun — yorugʻ), tipografiya, tugmalar, AOS animatsiyalari
  content/
    profile.js         ← BARCHA MAʼLUMOT
    ui.js              interfeys matnlari (3 til)
  lib/oyna/
    sahna.js           bosh ekran va «Aloqa» devori: chiroqlar, tavaqalar, kamera, yonadigan harflar
    shots.js           bosh ekran suratlarining oʻlchami va derazalarning oʻrni
    buyum.js           hikoyadagi buyumlar: qismlarni yigʻadi, kabelni tortadi, klaviatura va lampochka
    parts.js           qismlarning varaqdagi oʻrni (skript yasagan, qoʻlda oʻzgartirilmaydi)
    stage.js           komponentlar va sahna orasidagi «pult»
  components/
    Stage              butun sahifa ortidagi suratlar, skroll va sichqoncha
    Buyumlar           hikoya ustidagi shaffof canvas (buyumlar va kabel)
    hero/              matn va chiroq kaliti
    story/             Rom → Tok → Kod → AI: yirik harflar, matn va izohlar
    showcase/          ToshkentGPT telefon/noutbuk ekranlari (toʻliq HTML/CSS)
    About, Journey, Work, Skills, Contact, Footer, Nav …
  lib/                 aos.js, motion.js, i18n.js, seo.js
```

## Sahna qanday ishlaydi

- Hamma manzara va buyumlar oldindan tayyorlangan surat. Sayt ularni ustma-ust qoʻyadi va siljitadi. Hisob-kitob juda yengil, shuning uchun eski kompyuterda ham brauzer qotmaydi.
- **Chiroq kaliti** bosh ekrandagi hammasini oʻchirib-yoqadi. Har bir derazani alohida bossa ham boʻladi.
- **Tok:** lampochka yigʻilgach oʻzi yonadi, bosilsa oʻchadi.
- **Kod:** klaviatura ishlaydi — tugma bosilsa (sichqoncha, barmoq yoki haqiqiy klaviatura), yozilgan soʻz orqadagi yirik harflarga chiqadi.
- **Aloqada** yozilgan gap devorda yonadi, tugma uni Telegramʼga tayyor xabar qilib ochadi.
- Birinchi surat JS yuklanmasdan ham koʻrinadi. Qolgan suratlar navbat bilan, keyin yuklanadi.
- Sekin qurilmada aniqlik bir pogʻona pasayadi; sahna koʻrinmayotganda chizish toʻxtaydi.
- «Kamroq harakat» yoqilgan boʻlsa animatsiyalar oʻchadi.

## Suratlar

Suratlar shu sayt uchun Blender (Cycles) dasturida yasalgan. Gʻisht, beton, mebel va asboblarning skanerlangan modellari — [Poly Haven](https://polyhaven.com) (CC0, erkin litsenziya).
