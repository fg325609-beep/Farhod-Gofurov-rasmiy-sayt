// «Ishlarim» sahifasi: ToshkentGPT — namuna, oʻrnatish va kundalik matnlari.
// Yangi versiya chiqsa hech narsa oʻzgartirish shart emas: sayt versiya va hajmni
// GitHubʼdan oʻzi oladi. Pastdagi raqamlar internet boʻlmagan holat uchun.
const RELEASE = 'https://github.com/fg325609-beep/toshkent-gpt/releases/latest/download/';

export const ish = {
  name: 'ToshkentGPT',
  url: 'https://toshkentgpt.uz',
  // Savolni shu manzilga qoʻshib ochsa, u saytning yozish maydonida tayyor turadi
  ask: 'https://toshkentgpt.uz/?text=',
  release: {
    api: 'https://api.github.com/repos/fg325609-beep/toshkent-gpt/releases/latest',
    version: '1.0.0',
  },

  hero: {
    lead: {
      uz: 'Oʻzbekcha gaplashadigan AI yordamchi. Birinchi qatorini 2026-yil 10-avgustda yozganman, bugun u saytda, Telegramda va kompyuterda ishlaydi.',
      en: 'An AI assistant that speaks Uzbek. I wrote its first line on August 10, 2026. Today it runs on the web, in Telegram and on the desktop.',
      ru: 'ИИ-ассистент, который говорит по-узбекски. Первую строку я написал 10 августа 2026 года, сегодня он работает на сайте, в Telegram и на компьютере.',
    },
    install: { uz: 'Oʻrnatish', en: 'Install it', ru: 'Установить' },
    open: { uz: 'Saytini ochish', en: 'Open the website', ru: 'Открыть сайт' },
    scroll: { uz: 'Ekran ichiga kiring', en: 'Step into the screen', ru: 'Войдите в экран' },
  },

  // ---------- Sinab koʻrish ----------
  demo: {
    title: { uz: 'Sinab koʻring', en: 'Try it', ru: 'Попробуйте' },
    note: {
      uz: 'Bu namuna: javoblar oldindan yozilgan. Oʻz savolingiz toshkentgpt.uz saytida ochiladi.',
      en: 'This is a sample with prepared answers. Your own question opens on toshkentgpt.uz.',
      ru: 'Это пример с готовыми ответами. Ваш вопрос откроется на toshkentgpt.uz.',
    },
    // Mahsulot oʻzbekcha: boshqa tillarda nima boʻlayotgani shu izohda aytiladi
    captions: {
      sayt: {
        en: 'Asked for a teahouse website with a menu and booking. The site on the right works, try ordering.',
        ru: 'Попросили сайт для чайханы с меню и бронью. Сайт справа рабочий, попробуйте заказать.',
      },
      ilon: {
        en: 'Asked for a snake game. Play it with the arrow keys or by swiping.',
        ru: 'Попросили игру «Змейка». Играйте стрелками или свайпом.',
      },
      imtihon: {
        en: 'Asked how to prepare for a maths exam in one day. Then it makes practice questions.',
        ru: 'Спросили, как за день подготовиться к экзамену по математике. Затем он составит задания.',
      },
    },
  },

  // ---------- Oʻrnatish ----------
  install: {
    title: { uz: 'Oʻrnating', en: 'Install it', ru: 'Установите' },
    lead: {
      uz: 'Bepul. Kompyuterda ham, telefonda ham bitta hisob ishlaydi.',
      en: 'Free. One account works on your computer and your phone.',
      ru: 'Бесплатно. Один аккаунт работает и на компьютере, и на телефоне.',
    },
    pick: { uz: 'Qurilmangizni tanlang', en: 'Pick your device', ru: 'Выберите устройство' },
    yours: { uz: 'sizniki', en: 'yours', ru: 'ваше' },
    download: { uz: 'Yuklab olish', en: 'Download', ru: 'Скачать' },
    openSite: { uz: 'toshkentgpt.uz ni ochish', en: 'Open toshkentgpt.uz', ru: 'Открыть toshkentgpt.uz' },
    version: { uz: 'Versiya', en: 'Version', ru: 'Версия' },
    size: { uz: 'MB', en: 'MB', ru: 'МБ' },
    copy: { uz: 'Nusxalash', en: 'Copy', ru: 'Скопировать' },
    copied: { uz: 'Nusxalandi', en: 'Copied', ru: 'Скопировано' },
    qr: {
      uz: 'Telefon kamerasini shu kodga tuting: sayt telefonda ochiladi.',
      en: 'Point your phone camera at the code to open the site there.',
      ru: 'Наведите камеру телефона на код: сайт откроется на нём.',
    },
    steps: { uz: 'Qadamlar', en: 'Steps', ru: 'Шаги' },
  },
  os: [
    {
      key: 'win',
      name: 'Windows',
      device: 'laptop',
      need: { uz: 'Windows 10 va 11, 64-bit', en: 'Windows 10 and 11, 64-bit', ru: 'Windows 10 и 11, 64-бит' },
      files: [{ file: 'ToshkentGPT-Setup.exe', mb: 117 }],
      steps: [
        {
          title: { uz: 'Faylni oching', en: 'Open the file', ru: 'Откройте файл' },
          text: {
            uz: 'Yuklab olingan ToshkentGPT-Setup.exe ustiga ikki marta bosing.',
            en: 'Double-click the downloaded ToshkentGPT-Setup.exe.',
            ru: 'Дважды нажмите на скачанный ToshkentGPT-Setup.exe.',
          },
        },
        {
          title: { uz: 'Koʻk oyna chiqsa', en: 'If a blue window appears', ru: 'Если появится синее окно' },
          text: {
            uz: '«Batafsil»ni, keyin «Baribir ishga tushirish»ni bosing. Ilovada hali Microsoft imzosi yoʻq, shuning uchun Windows bir marta soʻraydi.',
            en: 'Click “More info”, then “Run anyway”. The app has no Microsoft signature yet, so Windows asks once.',
            ru: 'Нажмите «Подробнее», затем «Выполнить в любом случае». У приложения пока нет подписи Microsoft, поэтому Windows спросит один раз.',
          },
        },
        {
          title: { uz: 'Tayyor', en: 'Done', ru: 'Готово' },
          text: {
            uz: 'Ilova oʻzi ochiladi. Belgisi ish stolida va «Start» menyusida turadi.',
            en: 'The app opens by itself. Its icon stays on the desktop and in Start.',
            ru: 'Приложение откроется само. Значок появится на рабочем столе и в меню «Пуск».',
          },
        },
      ],
    },
    {
      key: 'mac',
      name: 'macOS',
      device: 'laptop',
      need: { uz: 'Apple M seriyasi yoki Intel', en: 'Apple M series or Intel', ru: 'Apple серии M или Intel' },
      files: [
        { file: 'ToshkentGPT-mac-arm64.dmg', mb: 117, label: { uz: 'M1 va yangisi', en: 'M1 and newer', ru: 'M1 и новее' } },
        { file: 'ToshkentGPT-mac-x64.dmg', mb: 124, label: { uz: 'Intel', en: 'Intel', ru: 'Intel' } },
      ],
      steps: [
        {
          title: { uz: 'Applicationsʼga torting', en: 'Drag it to Applications', ru: 'Перетащите в Applications' },
          text: {
            uz: '.dmg faylni oching va ToshkentGPT belgisini Applications papkasi ustiga olib boring.',
            en: 'Open the .dmg and drag the ToshkentGPT icon onto the Applications folder.',
            ru: 'Откройте .dmg и перетащите значок ToshkentGPT на папку Applications.',
          },
        },
        {
          title: { uz: 'Birinchi marta ruxsat bering', en: 'Allow it once', ru: 'Разрешите один раз' },
          text: {
            uz: 'macOS toʻxtatsa: System Settings, Privacy & Security boʻlimiga kiring va «Open Anyway»ni bosing.',
            en: 'If macOS stops it, open System Settings, Privacy & Security, and click “Open Anyway”.',
            ru: 'Если macOS остановит запуск: System Settings, Privacy & Security, кнопка «Open Anyway».',
          },
        },
        {
          title: { uz: 'Tayyor', en: 'Done', ru: 'Готово' },
          text: {
            uz: 'Keyingi safar odatdagidek, bitta bosishda ochiladi.',
            en: 'From now on it opens with one click, like any other app.',
            ru: 'Дальше открывается одним нажатием, как любое приложение.',
          },
        },
      ],
    },
    {
      key: 'linux',
      name: 'Linux',
      device: 'laptop',
      need: { uz: 'Ubuntu, Debian va boshqalar, 64-bit', en: 'Ubuntu, Debian and others, 64-bit', ru: 'Ubuntu, Debian и другие, 64-бит' },
      files: [
        { file: 'ToshkentGPT-linux-x64.deb', mb: 97, label: { uz: 'Ubuntu, Debian', en: 'Ubuntu, Debian', ru: 'Ubuntu, Debian' } },
        { file: 'ToshkentGPT-linux-x64.AppImage', mb: 120, label: { uz: 'Boshqalar', en: 'Others', ru: 'Остальные' } },
      ],
      steps: [
        {
          title: { uz: 'Ubuntu va Debian', en: 'Ubuntu and Debian', ru: 'Ubuntu и Debian' },
          text: {
            uz: 'Fayl turgan papkada terminal oching va shu buyruqni yozing:',
            en: 'Open a terminal where the file is and run:',
            ru: 'Откройте терминал в папке с файлом и выполните:',
          },
          code: 'sudo apt install ./ToshkentGPT-linux-x64.deb',
        },
        {
          title: { uz: 'AppImage', en: 'AppImage', ru: 'AppImage' },
          text: {
            uz: 'Oʻrnatish shart emas: faylga ruxsat bering va ishga tushiring.',
            en: 'Nothing to install: make the file executable and run it.',
            ru: 'Устанавливать не нужно: дайте файлу разрешение и запустите.',
          },
          code: 'chmod +x ToshkentGPT-linux-x64.AppImage && ./ToshkentGPT-linux-x64.AppImage',
        },
        {
          title: { uz: 'Tayyor', en: 'Done', ru: 'Готово' },
          text: {
            uz: 'Ubuntu 24.04 da AppImage ochilmasa, libfuse2t64 paketini oʻrnating.',
            en: 'If the AppImage does not start on Ubuntu 24.04, install the libfuse2t64 package.',
            ru: 'Если AppImage не запускается на Ubuntu 24.04, установите пакет libfuse2t64.',
          },
        },
      ],
    },
    {
      key: 'android',
      name: 'Android',
      device: 'phone',
      need: { uz: 'Chrome brauzeri', en: 'Chrome browser', ru: 'Браузер Chrome' },
      files: [],
      steps: [
        {
          title: { uz: 'Saytni oching', en: 'Open the site', ru: 'Откройте сайт' },
          text: {
            uz: 'Chromeʼda toshkentgpt.uz manziliga kiring.',
            en: 'Go to toshkentgpt.uz in Chrome.',
            ru: 'Зайдите на toshkentgpt.uz в Chrome.',
          },
        },
        {
          title: { uz: 'Menyudan oʻrnating', en: 'Install from the menu', ru: 'Установите из меню' },
          text: {
            uz: 'Yuqoridagi uch nuqtani, keyin «Ilovani oʻrnatish»ni bosing.',
            en: 'Tap the three dots at the top, then “Install app”.',
            ru: 'Нажмите три точки вверху, затем «Установить приложение».',
          },
        },
        {
          title: { uz: 'Tayyor', en: 'Done', ru: 'Готово' },
          text: {
            uz: 'Belgi bosh ekranda. Bossangiz, brauzersiz, toʻliq ekranda ochiladi.',
            en: 'The icon is on your home screen. It opens full screen, without the browser.',
            ru: 'Значок на главном экране. Открывается на весь экран, без браузера.',
          },
        },
      ],
    },
    {
      key: 'ios',
      name: 'iPhone',
      device: 'phone',
      need: { uz: 'Safari brauzeri', en: 'Safari browser', ru: 'Браузер Safari' },
      files: [],
      steps: [
        {
          title: { uz: 'Saytni oching', en: 'Open the site', ru: 'Откройте сайт' },
          text: {
            uz: 'Safariʼda toshkentgpt.uz manziliga kiring.',
            en: 'Go to toshkentgpt.uz in Safari.',
            ru: 'Зайдите на toshkentgpt.uz в Safari.',
          },
        },
        {
          title: { uz: 'Bosh ekranga qoʻshing', en: 'Add it to Home Screen', ru: 'Добавьте на экран «Домой»' },
          text: {
            uz: 'Pastdagi «Ulashish» belgisini, keyin «Bosh ekranga qoʻshish»ni bosing.',
            en: 'Tap the Share icon at the bottom, then “Add to Home Screen”.',
            ru: 'Нажмите «Поделиться» внизу, затем «На экран „Домой“».',
          },
        },
        {
          title: { uz: 'Tayyor', en: 'Done', ru: 'Готово' },
          text: {
            uz: 'Belgi bosh ekranda. Bossangiz, ilova kabi ochiladi.',
            en: 'The icon is on your home screen and opens like an app.',
            ru: 'Значок на главном экране и открывается как приложение.',
          },
        },
      ],
    },
  ],

  // ---------- Oxiri ----------
  end: {
    title: { uz: 'Sizga ham quraymi?', en: 'Shall I build yours?', ru: 'Сделать и вам?' },
    text: {
      uz: 'Sayt, AI agent yoki yangi gʻoya boʻlsa, Telegramda yozing.',
      en: 'If you need a website, an AI agent or have a new idea, message me on Telegram.',
      ru: 'Нужен сайт, ИИ-агент или есть новая идея? Напишите мне в Telegram.',
    },
    write: { uz: 'Telegramda yozish', en: 'Message me on Telegram', ru: 'Написать в Telegram' },
    home: { uz: 'Bosh sahifa', en: 'Home page', ru: 'На главную' },
  },
};

export const fileUrl = (file) => RELEASE + file;
