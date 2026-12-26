// ============================================================================
// FARHODNING BARCHA MAʼLUMOTLARI SHU BITTA FAYLDA.
//
// • Har bir matn uch tilda: { uz, en, ru }. en yoki ru yozilmasa — uz koʻrinadi.
// • Roʻyxat boʻsh boʻlsa ([]), saytda oʻsha boʻlim umuman chiqmaydi.
//   Masalan, `ideas: []` — «Gʻoyalarim» boʻlimi yashirin turadi.
// • Sana formati: 'YYYY-MM-DD' (masalan '2026-08-10') yoki faqat yil: 2024.
// • Oʻzbekcha harflar: oʻ, gʻ uchun ʻ (U+02BB), tutuq belgisi uchun ʼ (U+02BC).
// ============================================================================

export const profile = {
  // Ism — bosh ekranda doim lotincha koʻrinadi.
  name: 'Farhod Gʻofurov',
  nameLocal: { uz: 'Farhod Gʻofurov', en: 'Farhod Gʻofurov', ru: 'Фарход Гафуров' },
  firstName: { uz: 'Farhod', en: 'Farhod', ru: 'Фарход' },

  // RASM: public/farhod.jpg. Almashtirilsa, oʻlchamini ham shu yerda yangilang.
  photo: { src: '/farhod.jpg', width: 1098, height: 1371 },

  // Toʻliq ism («Men haqimda» boʻlimida).
  fullName: { uz: 'Farhod Gʻofurov Bahodir oʻgʻli', en: 'Farhod Gʻofurov Bahodir oʻgʻli', ru: 'Гафуров Фарход Баходир угли' },

  // Tugʻilgan sana. Saytda faqat yosh koʻrinadi va har yili oʻzi yangilanadi. null — koʻrsatilmaydi.
  birthDate: '2006-01-24',

  city: { uz: 'Toshkent', en: 'Tashkent', ru: 'Ташкент' },
  timeZone: 'Asia/Tashkent',

  role: {
    uz: 'Frontend dasturchi va ToshkentGPT asoschisi',
    en: 'Frontend developer and founder of ToshkentGPT',
    ru: 'Фронтенд-разработчик и основатель ToshkentGPT',
  },

  // Bosh ekrandagi matn — Farhodning yoʻli bir nafasda.
  intro: {
    uz: 'Avval oyna romlari uchun xomashyo chiqardim. Keyin qurilayotgan uylarga elektr tortdim. Endi brauzer oynalarini va AI agentlarni quraman.',
    en: 'First I made the raw material for window frames. Then I wired apartment blocks. Now I build browser windows and AI agents.',
    ru: 'Сначала делал сырьё для оконных рам. Потом тянул электрику в новостройках. Теперь делаю окна в браузере и ИИ-агентов.',
  },

  // Yoʻl hikoyasi: har boʻlimda bitta buyum qismlardan yigʻiladi. Tartibi: rom → tok → kod → ai.
  // notes — buyum yonidagi izohlar: x, y — buyum markazidan (surat pikselida), l — chiziq uzunligi.
  story: [
    {
      key: 'rom',
      title: { uz: 'Rom', en: 'Frame', ru: 'Рама' },
      place: { uz: 'Birinchi ish: Imkon Plast', en: 'First job: Imkon Plast', ru: 'Первая работа: Imkon Plast' },
      notes: [
        { x: -372, y: -300, text: { uz: 'PVX profil', en: 'PVC profile', ru: 'ПВХ-профиль' } },
        { x: 366, y: -190, text: { uz: 'shisha paket', en: 'glass unit', ru: 'стеклопакет' }, l: 90 },
        { x: -372, y: 210, text: { uz: 'rezina zichlagich', en: 'rubber seal', ru: 'уплотнитель' }, l: 90 },
        { x: 372, y: 70, text: { uz: 'tutqich', en: 'handle', ru: 'ручка' } },
      ],
      text: {
        uz: 'Imkon Plast xususiy korxonasida oyna romlari uchun xomashyo ishlab chiqarardik. Oyna nimadan boshlanishini oʻsha yerda koʻrdim.',
        en: 'At Imkon Plast, a private company, we produced the raw material for window frames. That is where I saw what a window starts from.',
        ru: 'В частной компании Imkon Plast мы производили сырьё для оконных рам. Там я увидел, с чего начинается окно.',
      },
    },
    {
      key: 'tok',
      title: { uz: 'Tok', en: 'Current', ru: 'Ток' },
      place: { uz: 'Qurilish: elektrik', en: 'Construction: electrician', ru: 'Стройка: электрик' },
      notes: [
        { x: 130, y: -470, text: { uz: 'patron', en: 'lamp holder', ru: 'патрон' } },
        { x: -84, y: -190, text: { uz: 'sokol', en: 'screw base', ru: 'цоколь' }, l: 190 },
        { x: 176, y: 130, text: { uz: 'volfram tola', en: 'tungsten filament', ru: 'вольфрамовая нить' }, l: 150 },
      ],
      hint: { uz: 'Lampochkani bosib koʻring', en: 'Try clicking the bulb', ru: 'Нажмите на лампочку' },
      text: {
        uz: 'Keyin qurilishga oʻtdim: koʻp qavatli uylarda elektrik boʻlib ishladim. Kabel yetib borgan joyda chiroq yonadi.',
        en: 'Then I moved to construction and worked as an electrician in apartment blocks. Where the cable reaches, the lights come on.',
        ru: 'Потом я ушёл на стройку и работал электриком в многоэтажных домах. Куда дошёл кабель, там загорается свет.',
      },
    },
    {
      key: 'kod',
      title: { uz: 'Kod', en: 'Code', ru: 'Код' },
      place: { uz: 'Oʻqish: IT Time Academy', en: 'Study: IT Time Academy', ru: 'Учёба: IT Time Academy' },
      hint: { uz: 'Harflarni bosib, yozib koʻring', en: 'Press the keys and type something', ru: 'Нажимайте клавиши и пишите' },
      text: {
        uz: 'IT Time Academyʼda frontendni oʻqidim. Endi oynalarni brauzerda, kod bilan quraman.',
        en: 'I studied frontend at IT Time Academy. Now I build windows in the browser, with code.',
        ru: 'Я изучил фронтенд в IT Time Academy. Теперь собираю окна в браузере, кодом.',
      },
    },
    {
      key: 'ai',
      title: { uz: 'AI', en: 'AI', ru: 'ИИ' },
      place: { uz: 'Hozir: AI agentlar', en: 'Now: AI agents', ru: 'Сейчас: ИИ-агенты' },
      notes: [
        { x: 440, y: -96, text: { uz: 'AI agentlar', en: 'AI agents', ru: 'ИИ-агенты' }, l: 80 },
        { x: -440, y: 10, text: { uz: 'AI montaj', en: 'AI video editing', ru: 'ИИ-монтаж' }, l: 80 },
        { x: 560, y: 150, text: { uz: 'vibe coding', en: 'vibe coding', ru: 'вайб-кодинг' } },
      ],
      text: {
        uz: 'Hozir franshiza yoʻnalishida ishlayman: AI agentlar quraman, AI bilan video montaj va vibe coding qilaman.',
        en: 'Today I work in franchising: I build AI agents, edit video with AI and do vibe coding.',
        ru: 'Сейчас я работаю в сфере франшизы: создаю ИИ-агентов, монтирую видео с помощью ИИ и занимаюсь вайб-кодингом.',
      },
    },
  ],

  // «Men haqimda» — skroll qilganda soʻzma-soʻz yonadigan katta matn.
  statement: {
    uz: 'Men qoʻl mehnatidan boshlaganman: ishlab chiqarishda xomashyo tayyorladim, qurilishda tok tortdim. Frontendni oʻrgangach, 2026-yil avgustida ToshkentGPTʼni boshladim. Bugun u saytda, Telegramda va kompyuter ilovasida ishlaydi.',
    en: 'I started with my hands: making raw material in production and running cables on construction sites. After learning frontend, I began ToshkentGPT in August 2026. Today it runs on the web, in Telegram and as a desktop app.',
    ru: 'Я начинал с ручного труда: готовил сырьё на производстве, тянул кабель на стройке. Изучив фронтенд, в августе 2026 года я начал ToshkentGPT. Сегодня он работает на сайте, в Telegram и как приложение для компьютера.',
  },

  now: {
    uz: 'Franshiza yoʻnalishida: AI agentlar, AI montaj, vibe coding',
    en: 'In franchising: AI agents, AI video editing, vibe coding',
    ru: 'В сфере франшизы: ИИ-агенты, ИИ-монтаж, вайб-кодинг',
  },
  focus: { uz: 'Frontend va AI mahsulotlar', en: 'Frontend and AI products', ru: 'Фронтенд и ИИ-продукты' },

  // Aloqa. null — koʻrsatilmaydi. Telegram: 'https://t.me/USERNAME'.
  links: {
    telegram: 'https://t.me/Farhod00111',
    phone: '+998 77 076 83 43',
    email: 'fg325609@gmail.com',
    linkedin: 'https://linkedin.com/in/farhod-gofurov-frontend-aa45a63b7',
    instagram: 'https://instagram.com/code.farhod',
    github: 'https://github.com/fg325609-beep',
  },

  // ---------------------------------------------------------------------------
  // Asosiy loyiha — ToshkentGPT (skroll bilan oʻzgaradigan telefon/noutbuk).
  // ---------------------------------------------------------------------------
  featured: {
    name: 'ToshkentGPT',
    url: 'https://toshkentgpt.uz',
    logo: '/toshkentgpt.png',
    started: '2026-08-10',
    version: '3.0',
    lead: {
      uz: 'Oʻzbekcha, koʻcha uslubida gaplashadigan AI yordamchi. Bitta hisob — veb-sayt, Telegram bot va kompyuter ilovasi.',
      en: 'An AI assistant that speaks everyday street Uzbek. One account across the website, the Telegram bot and the desktop app.',
      ru: 'ИИ-ассистент, который говорит на живом уличном узбекском. Один аккаунт — сайт, Telegram-бот и приложение для компьютера.',
    },
    role: { uz: 'Asoschi, mahsulot va frontend', en: 'Founder, product and frontend', ru: 'Основатель, продукт и фронтенд' },
    platforms: {
      uz: 'Veb (PWA), Telegram, Windows, macOS, Linux',
      en: 'Web (PWA), Telegram, Windows, macOS, Linux',
      ru: 'Веб (PWA), Telegram, Windows, macOS, Linux',
    },
    stack: [
      'Next.js 16',
      'React 19',
      'Tailwind CSS 4',
      'Google Gemini',
      'Upstash Redis',
      'NextAuth',
      'Vercel',
      'Electron',
      'Telegram Bot API',
    ],
    steps: [
      {
        key: 'chat',
        title: { uz: 'Suhbat', en: 'Chat', ru: 'Чат' },
        text: {
          uz: 'Rasmiy, quruq javob emas — xuddi jigaringiz bilan gaplashgandek. Internetdan qidiradi, manbasini koʻrsatadi, fikrlash jarayonini ham ochiq koʻrsatadi.',
          en: 'No stiff, formal answers — it talks like a close friend. It searches the web, shows its sources and lets you see how it’s thinking.',
          ru: 'Никаких сухих официальных ответов — общается как близкий друг. Ищет в интернете, показывает источники и даёт увидеть ход мыслей.',
        },
      },
      {
        key: 'files',
        title: { uz: 'Fayl va video', en: 'Files and video', ru: 'Файлы и видео' },
        text: {
          uz: '5 GB gacha video yoki podkastni tashlaysiz — AI koʻradi, eshitadi va uzun suhbatdan subtitrli 9:16 kliplar kesib beradi. PDF, Word va Excelʼni ham tushunadi.',
          en: 'Drop a video or podcast up to 5 GB — the AI watches, listens and cuts subtitled 9:16 clips out of a long conversation. It reads PDF, Word and Excel too.',
          ru: 'Загрузите видео или подкаст до 5 ГБ — ИИ посмотрит, послушает и нарежет из длинного разговора вертикальные клипы 9:16 с субтитрами. Понимает и PDF, Word, Excel.',
        },
      },
      {
        key: 'voice',
        title: { uz: 'Ovoz', en: 'Voice', ru: 'Голос' },
        text: {
          uz: 'Matnni erkak yoki ayol ovozida, maʼnosiga qarab hissiyot bilan oʻqiydi. Bir daqiqalik yozuvdan oʻz ovozingizni klonlash ham mumkin.',
          en: 'Reads text aloud in a male or female voice, with emotion that matches the meaning. One minute of recording is enough to clone your own voice.',
          ru: 'Озвучивает текст мужским или женским голосом, с эмоцией по смыслу. По минутной записи можно клонировать собственный голос.',
        },
      },
      {
        key: 'code',
        title: { uz: 'Code rejimi', en: 'Code mode', ru: 'Режим Code' },
        text: {
          uz: 'Gʻoyani yozasiz — AI kodini yozadi. 3D video sizning kompyuteringizda render boʻladi, mini-oʻyin va saytlar brauzerning oʻzida ishlaydi.',
          en: 'Describe an idea and the AI writes the code. 3D videos render on your own computer, and mini-games and sites run right in the browser.',
          ru: 'Опишите идею — ИИ напишет код. 3D-видео рендерится на вашем компьютере, а мини-игры и сайты работают прямо в браузере.',
        },
      },
      {
        key: 'desktop',
        title: { uz: 'Kompyuter ilovasi', en: 'Desktop app', ru: 'Приложение для компьютера' },
        text: {
          uz: 'Windows, macOS va Linux uchun. AI kompyuterni tekshiradi, ilovalarni ochadi, fayllarni tartiblaydi — har bir amaldan oldin «Ruxsat berasizmi?» deb soʻraydi.',
          en: 'For Windows, macOS and Linux. The AI checks your computer, opens apps and tidies files — and asks “Allow this?” before every action.',
          ru: 'Для Windows, macOS и Linux. ИИ проверяет компьютер, открывает приложения, наводит порядок в файлах — и перед каждым действием спрашивает «Разрешить?».',
        },
      },
      {
        key: 'telegram',
        title: { uz: 'Telegram bot', en: 'Telegram bot', ru: 'Telegram-бот' },
        text: {
          uz: 'Sayt bilan bitta hisob. /rasm, /ovoz, /klip buyruqlari va Telegram Stars bilan toʻlov — hammasi chatning ichida.',
          en: 'Same account as the website. /rasm, /ovoz and /klip commands plus Telegram Stars payments — all inside the chat.',
          ru: 'Один аккаунт с сайтом. Команды /rasm, /ovoz, /klip и оплата через Telegram Stars — всё прямо в чате.',
        },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // Bosib oʻtilgan yoʻl (vaqt chizigʻi). Sanalar — ToshkentGPT GitHub tarixidan.
  // Oldingi voqealarni (masalan, frontend kursini tamomlash) boshiga qoʻshing.
  // ---------------------------------------------------------------------------
  journey: [
    {
      date: '2026-08-10',
      title: { uz: 'Birinchi commit', en: 'First commit', ru: 'Первый коммит' },
      text: {
        uz: 'ToshkentGPT boshlandi. Ertasiga Google orqali kirish va suhbat xotirasi qoʻshildi.',
        en: 'ToshkentGPT begins. Google sign-in and chat memory land the next day.',
        ru: 'Старт ToshkentGPT. На следующий день появились вход через Google и память диалогов.',
      },
    },
    {
      date: '2026-09-04',
      title: { uz: 'Versiya 2.0', en: 'Version 2.0', ru: 'Версия 2.0' },
      text: {
        uz: 'Rasm chizish, haqiqiy PowerPoint yaratish, PDF tahlili va Telegram bot.',
        en: 'Image generation, real PowerPoint files, PDF analysis and the Telegram bot.',
        ru: 'Генерация изображений, настоящие файлы PowerPoint, анализ PDF и Telegram-бот.',
      },
    },
    {
      date: '2026-11-03',
      title: { uz: 'Versiya 2.4', en: 'Version 2.4', ru: 'Версия 2.4' },
      text: {
        uz: '5 GB gacha video, podkastdan klip, internetdan qidiruv va jonli admin panel.',
        en: 'Videos up to 5 GB, podcast-to-clip, web search and a live admin panel.',
        ru: 'Видео до 5 ГБ, нарезка клипов из подкастов, поиск в интернете и живая админ-панель.',
      },
    },
    {
      date: '2026-12-01',
      title: { uz: 'Versiya 2.5', en: 'Version 2.5', ru: 'Версия 2.5' },
      text: {
        uz: 'Yangi dizayn, bulutda saqlanadigan suhbatlar, Payme va Click orqali toʻlov.',
        en: 'A new design, conversations synced in the cloud, Payme and Click payments.',
        ru: 'Новый дизайн, синхронизация чатов в облаке, оплата через Payme и Click.',
      },
    },
    {
      date: '2026-12-11',
      title: { uz: 'Versiya 2.6', en: 'Version 2.6', ru: 'Версия 2.6' },
      text: {
        uz: 'Ovoz studiyasi, ovoz klonlash va Telegram Stars bilan toʻlov.',
        en: 'Voice studio, voice cloning and Telegram Stars payments.',
        ru: 'Голосовая студия, клонирование голоса и оплата через Telegram Stars.',
      },
    },
    {
      date: '2026-12-14',
      title: { uz: 'Versiya 2.9', en: 'Version 2.9', ru: 'Версия 2.9' },
      text: {
        uz: 'Code rejimi: AI kod yozadi, 3D video foydalanuvchining kompyuterida render boʻladi.',
        en: 'Code mode: the AI writes code, and 3D videos render on the user’s own computer.',
        ru: 'Режим Code: ИИ пишет код, а 3D-видео рендерится на компьютере пользователя.',
      },
    },
    {
      date: '2026-12-15',
      title: { uz: 'Versiya 3.0', en: 'Version 3.0', ru: 'Версия 3.0' },
      text: {
        uz: 'Windows, macOS va Linux uchun kompyuter ilovasi, kompyuter yordamchisi va agentlar.',
        en: 'A desktop app for Windows, macOS and Linux, a computer assistant and scheduled agents.',
        ru: 'Приложение для Windows, macOS и Linux, помощник по компьютеру и агенты по расписанию.',
      },
    },
  ],

  // ---------------------------------------------------------------------------
  // Ish tajribasi (yangisi tepada). `when` — davr matni; yillar maʼlum boʻlsa
  // uning oʻrniga from/to yozing: { from: 2024, to: 2025, … }, to: null — «hozir».
  // ---------------------------------------------------------------------------
  experience: [
    {
      when: { uz: 'Hozir', en: 'Now', ru: 'Сейчас' },
      role: { uz: 'AI agentlar va AI montaj', en: 'AI agents and AI video editing', ru: 'ИИ-агенты и ИИ-монтаж' },
      org: { uz: 'Franshiza yoʻnalishi', en: 'Franchising', ru: 'Сфера франшизы' },
      text: {
        uz: 'AI agentlar quraman, videolarni AI bilan montaj qilaman, vibe coding bilan mahsulot yasayman.',
        en: 'I build AI agents, edit video with AI and make products through vibe coding.',
        ru: 'Создаю ИИ-агентов, монтирую видео с помощью ИИ, делаю продукты через вайб-кодинг.',
      },
    },
    {
      when: { uz: 'Undan oldin', en: 'Before that', ru: 'До этого' },
      role: { uz: 'Elektrik', en: 'Electrician', ru: 'Электрик' },
      org: { uz: 'Koʻp qavatli uylar qurilishi', en: 'Apartment block construction', ru: 'Строительство многоэтажных домов' },
      text: {
        uz: 'Qurilayotgan uylarda elektr ishlarini bajardim.',
        en: 'I did the electrical work in buildings under construction.',
        ru: 'Выполнял электромонтажные работы в строящихся домах.',
      },
    },
    {
      when: { uz: 'Birinchi ish', en: 'First job', ru: 'Первая работа' },
      role: { uz: 'Xomashyo ishlab chiqarish', en: 'Raw material production', ru: 'Производство сырья' },
      org: 'Imkon Plast',
      text: {
        uz: 'Oyna romlari uchun xomashyo chiqaradigan xususiy korxona.',
        en: 'A private company that makes the raw material for window frames.',
        ru: 'Частная компания, выпускающая сырьё для оконных рам.',
      },
    },
  ],

  // Taʼlim (yangisi tepada). place — oʻquv yurti nomi.
  education: [
    {
      when: { uz: 'Hozir, 3-kurs', en: 'Now, 3rd year', ru: 'Сейчас, 3 курс' },
      place: { uz: 'Dasturiy injiniring', en: 'Software engineering', ru: 'Программная инженерия' },
      field: { uz: 'Institut, sirtqi taʼlim', en: 'Institute, part-time', ru: 'Институт, заочно' },
      text: {
        uz: 'Ish bilan birga oʻqiyman.',
        en: 'I study alongside work.',
        ru: 'Учусь без отрыва от работы.',
      },
    },
    {
      when: { uz: 'Tamomlagan', en: 'Completed', ru: 'Окончил' },
      place: 'IT Time Academy',
      field: { uz: 'Frontend dasturlash', en: 'Frontend development', ru: 'Фронтенд-разработка' },
      text: {
        uz: 'Frontend kursini oʻqib tugatganman.',
        en: 'I finished the frontend course here.',
        ru: 'Окончил здесь курс по фронтенду.',
      },
    },
  ],

  // Startaplar (oʻzi asos solgan yoki qatnashgan).
  startups: [
    {
      name: 'ToshkentGPT',
      from: 2026,
      to: null,
      role: { uz: 'Asoschi', en: 'Founder', ru: 'Основатель' },
      text: {
        uz: 'Oʻzbek tilidagi AI yordamchi: veb, Telegram va kompyuter ilovasi. Pullik tariflar — Payme, Click va Telegram Stars orqali.',
        en: 'An Uzbek-language AI assistant on the web, Telegram and desktop. Paid plans through Payme, Click and Telegram Stars.',
        ru: 'ИИ-ассистент на узбекском: сайт, Telegram и приложение для компьютера. Платные тарифы через Payme, Click и Telegram Stars.',
      },
      url: 'https://toshkentgpt.uz',
    },
  ],

  // Startap gʻoyalari (bergan yoki ishlab chiqqan). Namuna:
  // { name: 'Gʻoya nomi', year: 2025, text: { uz: 'Qisqa tavsif' }, status: { uz: 'Prototip' } }
  ideas: [],
  // Gʻoyalar roʻyxati boʻsh paytda shu izoh chiqadi (null — boʻlim yashirin).
  ideasNote: {
    uz: 'Boshqa startaplarga ham gʻoyalar berganman. Ular hali ishga tushmagan: chiqqani shu yerda paydo boʻladi.',
    en: 'I have given ideas to other startups too. None has launched yet: the ones that do will appear here.',
    ru: 'Я давал идеи и другим стартапам. Они пока не запущены: те, что выйдут, появятся здесь.',
  },

  // Telegram botlar. handle: 'BotUsername' (@ belgisisiz) — havola avtomatik yasaladi.
  bots: [
    {
      name: 'ToshkentGPT bot',
      handle: null,
      text: {
        uz: 'Saytdagi hisob bilan bogʻlanadi: suhbat, /rasm, /ovoz, /klip, fayllar tahlili va Telegram Stars bilan toʻlov.',
        en: 'Linked to your website account: chat, /rasm, /ovoz, /klip, file analysis and Telegram Stars payments.',
        ru: 'Связан с аккаунтом на сайте: чат, /rasm, /ovoz, /klip, анализ файлов и оплата через Telegram Stars.',
      },
    },
  ],

  // Boshqa ishlar (saytlar, dizaynlar, kurs loyihalari). Namuna:
  // { name: 'Loyiha', year: 2025, text: { uz: 'Tavsif' }, url: 'https://…', tags: ['React'] }
  works: [],

  // Koʻnikmalar — guruhlab.
  skills: [
    {
      group: { uz: 'Frontend', en: 'Frontend', ru: 'Фронтенд' },
      items: ['HTML', 'CSS', 'JavaScript', 'React', 'Next.js', 'Tailwind CSS'],
    },
    {
      group: { uz: 'Interfeys', en: 'Interface', ru: 'Интерфейс' },
      items: [
        { uz: 'Moslashuvchan dizayn', en: 'Responsive design', ru: 'Адаптивная вёрстка' },
        { uz: 'Animatsiyalar', en: 'Animation', ru: 'Анимации' },
        'PWA',
      ],
    },
    {
      group: { uz: 'Server va infratuzilma', en: 'Backend and infra', ru: 'Сервер и инфраструктура' },
      items: ['Node.js', 'Upstash Redis', 'NextAuth', 'Vercel'],
    },
    {
      group: { uz: 'Sunʼiy intellekt', en: 'AI', ru: 'Искусственный интеллект' },
      items: [
        { uz: 'AI agentlar', en: 'AI agents', ru: 'ИИ-агенты' },
        { uz: 'AI video montaj', en: 'AI video editing', ru: 'ИИ-монтаж видео' },
        'Vibe coding',
        'Google Gemini',
        'ElevenLabs',
      ],
    },
    { group: { uz: 'Platformalar', en: 'Platforms', ru: 'Платформы' }, items: ['Telegram Bot API', 'Electron', 'GitHub'] },
  ],
};
