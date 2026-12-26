import { DEFAULT_LANG } from '@/content/ui';

/** { uz, en, ru } yoki oddiy satrdan kerakli tildagi matnni oladi. */
export function tr(value, lang) {
  if (value == null) return '';
  const raw = typeof value === 'string' || typeof value === 'number' ? String(value) : value[lang] || value[DEFAULT_LANG] || '';
  // Tire («—») hech qachon yangi qator boshida qolmasin.
  return raw.replace(/ (—|–) /g, '\u00a0$1 ');
}

/** '{n} yosh' kabi shablonga qiymat qoʻyadi. */
export function fill(template, vars) {
  return template.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}

const MONTHS = {
  uz: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
};

const MONTHS_SHORT = {
  uz: ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ru: ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
};

function parts(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  return { y, m, d };
}

/** '2026-08-10' → «2026-yil 10-avgust» / «August 10, 2026» / «10 августа 2026». */
export function formatDate(iso, lang) {
  const { y, m, d } = parts(iso);
  if (!m) return String(y);
  const mon = (MONTHS[lang] || MONTHS.uz)[m - 1];
  if (lang === 'en') return `${mon} ${d}, ${y}`;
  if (lang === 'ru') return `${d} ${mon} ${y}`;
  return `${y}-yil ${d}-${mon}`;
}

/** Vaqt chizigʻi uchun qisqa: «10 avg» / «Aug 10» / «10 авг». */
export function formatDay(iso, lang) {
  const { m, d } = parts(iso);
  const mon = (MONTHS_SHORT[lang] || MONTHS_SHORT.uz)[m - 1];
  return lang === 'en' ? `${mon} ${d}` : `${d} ${mon}`;
}

export function yearOf(iso) {
  return parts(iso).y;
}

/** 2024–2025, yoki 2026 — hozir. */
export function period(from, to, presentLabel) {
  if (!from && !to) return '';
  if (from && to && from !== to) return `${from} — ${to}`;
  if (from && to === null) return `${from} — ${presentLabel}`;
  return String(from || to);
}

/** Rus tilida «год / года / лет». */
export function ruYears(n) {
  const a = n % 10;
  const b = n % 100;
  if (a === 1 && b !== 11) return `${n} год`;
  if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return `${n} года`;
  return `${n} лет`;
}
