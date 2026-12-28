// Interfeys matnlari (menyu, tugmalar, sarlavhalar) — uch tilda.
export const LANGS = ['uz', 'en', 'ru'];
export const DEFAULT_LANG = 'uz';

export const LANG_META = {
  // path — bosh sahifa, ish — «Ishlarim» sahifasi
  uz: { label: 'Oʻzbekcha', short: 'UZ', path: '/', ish: '/ishlarim', locale: 'uz_UZ' },
  en: { label: 'English', short: 'EN', path: '/en', ish: '/en/work', locale: 'en_US' },
  ru: { label: 'Русский', short: 'RU', path: '/ru', ish: '/ru/work', locale: 'ru_RU' },
};

export const ui = {
  meta: {
    title: {
      uz: 'Farhod Gʻofurov — frontend dasturchi, ToshkentGPT asoschisi',
      en: 'Farhod Gʻofurov — frontend developer, founder of ToshkentGPT',
      ru: 'Фарход Гафуров — фронтенд-разработчик, основатель ToshkentGPT',
    },
    ishTitle: {
      uz: 'ToshkentGPT — sinab koʻring va oʻrnating | Farhod Gʻofurov',
      en: 'ToshkentGPT — try it and install it | Farhod Gʻofurov',
      ru: 'ToshkentGPT — попробуйте и установите | Фарход Гафуров',
    },
    ishDescription: {
      uz: 'Farhod Gʻofurov qurgan AI yordamchi: jonli namuna, Windows, macOS, Linux, Android va iPhoneʼga oʻrnatish, birinchi commitʼdan 3.0 gacha boʻlgan kundalik.',
      en: 'The AI assistant built by Farhod Gʻofurov: a live sample, installation for Windows, macOS, Linux, Android and iPhone, and the log from the first commit to 3.0.',
      ru: 'ИИ-ассистент Фархода Гафурова: живой пример, установка на Windows, macOS, Linux, Android и iPhone, дневник от первого коммита до версии 3.0.',
    },
    description: {
      uz: 'Farhod Gʻofurov — frontend dasturchi, AI agentlar quradi, ToshkentGPT asoschisi. Oyna romlaridan brauzer oynalarigacha boʻlgan yoʻli, loyihalari va aloqa.',
      en: 'Farhod Gʻofurov is a frontend developer, AI agent builder and the founder of ToshkentGPT. His road from window frames to browser windows, projects and contacts.',
      ru: 'Фарход Гафуров — фронтенд-разработчик, создатель ИИ-агентов и основатель ToshkentGPT. Путь от оконных рам до окон браузера, проекты и контакты.',
    },
  },
  skip: { uz: 'Asosiy qismga oʻtish', en: 'Skip to content', ru: 'Перейти к содержимому' },
  nav: {
    story: { uz: 'Yoʻlim', en: 'My road', ru: 'Мой путь' },
    about: { uz: 'Haqimda', en: 'About', ru: 'Обо мне' },
    project: { uz: 'ToshkentGPT', en: 'ToshkentGPT', ru: 'ToshkentGPT' },
    work: { uz: 'Tajriba', en: 'Experience', ru: 'Опыт' },
    page: { uz: 'Ishlarim', en: 'My work', ru: 'Мои работы' },
    demo: { uz: 'Sinab koʻrish', en: 'Try it', ru: 'Попробовать' },
    install: { uz: 'Oʻrnatish', en: 'Install', ru: 'Установить' },
    log: { uz: 'Kundalik', en: 'Log', ru: 'Дневник' },
    contact: { uz: 'Aloqa', en: 'Contact', ru: 'Контакты' },
  },
  menu: { uz: 'Menyu', en: 'Menu', ru: 'Меню' },
  close: { uz: 'Yopish', en: 'Close', ru: 'Закрыть' },
  language: { uz: 'Til', en: 'Language', ru: 'Язык' },
  home: { uz: 'Bosh sahifa', en: 'Home', ru: 'Главная' },
  sound: { uz: 'Tovush', en: 'Sound', ru: 'Звук' },

  hero: {
    ctaWork: { uz: 'Ishlarimni koʻrish', en: 'See my work', ru: 'Смотреть работы' },
    ctaContact: { uz: 'Bogʻlanish', en: 'Get in touch', ru: 'Связаться' },
    scroll: { uz: 'Pastga aylantiring', en: 'Scroll down', ru: 'Листайте вниз' },
    lightOn: { uz: 'Chiroqni yoqing', en: 'Turn the lights on', ru: 'Включите свет' },
    lightOff: { uz: 'Chiroqni oʻchiring', en: 'Turn the lights off', ru: 'Выключите свет' },
    lightHint: { uz: 'Oynalarni ham bosib koʻring', en: 'Try clicking the windows too', ru: 'Нажмите и на окна' },
    lightLabel: {
      uz: 'Uydagi chiroqlarni yoqish yoki oʻchirish',
      en: 'Turn the lights in the house on or off',
      ru: 'Включить или выключить свет в доме',
    },
  },

  story: {
    title: { uz: 'Oynadan oynaga', en: 'From window to window', ru: 'От окна к окну' },
  },

  about: {
    fullName: { uz: 'Toʻliq ism', en: 'Full name', ru: 'Полное имя' },
    course: { uz: 'Kurs', en: 'Course', ru: 'Курсы' },
    title: { uz: 'Men haqimda', en: 'About me', ru: 'Обо мне' },
    now: { uz: 'Hozir', en: 'Now', ru: 'Сейчас' },
    focus: { uz: 'Yoʻnalish', en: 'Focus', ru: 'Направление' },
    city: { uz: 'Shahar', en: 'City', ru: 'Город' },
    age: { uz: 'Yosh', en: 'Age', ru: 'Возраст' },
    ageValue: { uz: '{n} yosh', en: '{n} years old', ru: '{n}' },
    education: { uz: 'Taʼlim', en: 'Education', ru: 'Образование' },
    photoAlt: { uz: 'Farhod Gʻofurov surati', en: 'Portrait of Farhod Gʻofurov', ru: 'Фото Фархода Гафурова' },
    how: { uz: 'Qanday ishlayman', en: 'How I work', ru: 'Как я работаю' },
  },

  project: {
    started: { uz: 'Boshlangan', en: 'Started', ru: 'Начало' },
    version: { uz: 'Versiya', en: 'Version', ru: 'Версия' },
    platforms: { uz: 'Platformalar', en: 'Platforms', ru: 'Платформы' },
    role: { uz: 'Mening rolim', en: 'My role', ru: 'Моя роль' },
    stack: { uz: 'Nimalar bilan qurilgan', en: 'Built with', ru: 'На чём построен' },
    open: { uz: 'toshkentgpt.uz saytini ochish', en: 'Open toshkentgpt.uz', ru: 'Открыть toshkentgpt.uz' },
    page: { uz: 'Sinab koʻrish va oʻrnatish', en: 'Try it and install it', ru: 'Попробовать и установить' },
    stepOf: { uz: '{i} / {n}', en: '{i} / {n}', ru: '{i} / {n}' },
  },

  journey: {
    title: { uz: 'ToshkentGPT kundaligi', en: 'The ToshkentGPT log', ru: 'Дневник ToshkentGPT' },
    lead: {
      uz: 'Birinchi commitʼdan kompyuter ilovasigacha.',
      en: 'From the first commit to a desktop app.',
      ru: 'От первого коммита до приложения для компьютера.',
    },
    day: { uz: '-kun', en: ' days in', ru: '-й день' },
  },

  work: {
    title: { uz: 'Ish, oʻqish, gʻoyalar', en: 'Work, study, ideas', ru: 'Работа, учёба, идеи' },
    experience: { uz: 'Ish tajribasi', en: 'Experience', ru: 'Опыт работы' },
    education: { uz: 'Taʼlim', en: 'Education', ru: 'Образование' },
    startups: { uz: 'Startaplar', en: 'Startups', ru: 'Стартапы' },
    ideas: { uz: 'Startap gʻoyalarim', en: 'Startup ideas', ru: 'Идеи стартапов' },
    bots: { uz: 'Telegram botlar', en: 'Telegram bots', ru: 'Telegram-боты' },
    works: { uz: 'Boshqa ishlar', en: 'Other work', ru: 'Другие работы' },
    present: { uz: 'hozir', en: 'now', ru: 'сейчас' },
    open: { uz: 'Ochish', en: 'Open', ru: 'Открыть' },
  },

  skills: {
    title: { uz: 'Nimalar bilan ishlayman', en: 'What I work with', ru: 'С чем я работаю' },
    hint: { uz: 'Tugmalarni ushlab, otib koʻring', en: 'Grab a key and throw it', ru: 'Возьмите клавишу и бросьте' },
  },

  contact: {
    title: { uz: 'Keling, gaplashamiz', en: 'Let’s talk', ru: 'Давайте поговорим' },
    text: {
      uz: 'Hamkorlik, ish taklifi yoki yangi gʻoya boʻlsa — yozing.',
      en: 'Got a collaboration, a job offer or a new idea? Write to me.',
      ru: 'Есть идея, предложение о работе или сотрудничестве? Напишите мне.',
    },
    board: { uz: 'Devorga yozing', en: 'Write on the wall', ru: 'Напишите на стене' },
    boardHint: {
      uz: 'Yozganingiz devorda yonadi. Yoqsa, shu gapni menga yuboring.',
      en: 'Your words light up on the wall. If you like them, send them to me.',
      ru: 'Ваши слова загорятся на стене. Понравится — отправьте их мне.',
    },
    placeholder: { uz: 'Masalan: Salom, Farhod!', en: 'For example: Hi Farhod!', ru: 'Например: Привет, Фарход!' },
    send: { uz: 'Telegramda yuborish', en: 'Send on Telegram', ru: 'Отправить в Telegram' },
    idle: { uz: ['SALOM', '@time', 'YOZING'], en: ['HELLO', '@time', 'WRITE'], ru: ['ПРИВЕТ', '@time', 'ПИШИТЕ'] },
    copy: { uz: 'Nusxalash', en: 'Copy', ru: 'Скопировать' },
    copied: { uz: 'Nusxalandi', en: 'Copied', ru: 'Скопировано' },
    write: {
      telegram: { uz: 'Telegramda yozish', en: 'Message me on Telegram', ru: 'Написать в Telegram' },
      email: { uz: 'Email yozish', en: 'Send an email', ru: 'Написать на почту' },
      linkedin: { uz: 'LinkedInʼda yozish', en: 'Message me on LinkedIn', ru: 'Написать в LinkedIn' },
      instagram: { uz: 'Instagramda yozish', en: 'Message me on Instagram', ru: 'Написать в Instagram' },
    },
    elsewhere: { uz: 'Boshqa joylarda', en: 'Elsewhere', ru: 'Я в сети' },
  },

  footer: {
    time: { uz: 'Toshkent vaqti', en: 'Tashkent time', ru: 'Время в Ташкенте' },
    top: { uz: 'Yuqoriga', en: 'Back to top', ru: 'Наверх' },
  },
};
