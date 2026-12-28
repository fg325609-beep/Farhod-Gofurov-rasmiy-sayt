import { ui, LANG_META } from '@/content/ui';
import { profile } from '@/content/profile';
import { ish } from '@/content/ish';
import { tr } from '@/lib/i18n';

// Sayt manzili: Vercel'da avtomatik olinadi. Oʻz domeningiz boʻlsa,
// Vercel → Settings → Environment Variables → NEXT_PUBLIC_SITE_URL=https://domen.uz
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')
).replace(/\/$/, '');

// page: 'bosh' — bosh sahifa, 'ish' — «Ishlarim» sahifasi
export function buildMetadata(lang, page = 'bosh') {
  const work = page === 'ish';
  const title = tr(work ? ui.meta.ishTitle : ui.meta.title, lang);
  const description = tr(work ? ui.meta.ishDescription : ui.meta.description, lang);
  const key = work ? 'ish' : 'path';
  const path = LANG_META[lang][key];
  const image = work ? '/og-ish.jpg' : '/og.jpg';
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    applicationName: profile.name,
    authors: [{ name: profile.name }],
    creator: profile.name,
    alternates: {
      canonical: path,
      languages: { uz: LANG_META.uz[key], en: LANG_META.en[key], ru: LANG_META.ru[key], 'x-default': LANG_META.uz[key] },
    },
    openGraph: {
      type: work ? 'website' : 'profile',
      url: path,
      title,
      description,
      siteName: profile.name,
      locale: LANG_META[lang].locale,
      ...(work ? {} : { firstName: 'Farhod', lastName: 'Gʻofurov' }),
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
    icons: {
      icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
      apple: [{ url: '/apple-icon.png', sizes: '180x180' }],
    },
    robots: { index: true, follow: true },
    formatDetection: { telephone: false },
  };
}

export const siteViewport = {
  themeColor: '#0c1422',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

export function personJsonLd(lang) {
  const sameAs = Object.values(profile.links).filter((v) => v && v.startsWith('http'));
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    alternateName: ['Farhod Gofurov', 'Фарход Гафуров'],
    url: SITE_URL + LANG_META[lang].path,
    image: profile.photo ? SITE_URL + profile.photo.src : undefined,
    jobTitle: tr(profile.role, lang),
    description: tr(ui.meta.description, lang),
    address: { '@type': 'PostalAddress', addressLocality: tr(profile.city, lang), addressCountry: 'UZ' },
    sameAs,
    knowsAbout: ['Frontend development', 'React', 'Next.js', 'JavaScript', 'AI products'],
    worksFor: { '@type': 'Organization', name: 'ToshkentGPT', url: profile.featured.url },
  };
}

/** «Ishlarim» sahifasi uchun: ilova haqida maʼlumot. */
export function appJsonLd(lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: ish.name,
    url: ish.url,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Windows 10, Windows 11, macOS, Linux, Android, iOS',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'UZS' },
    description: tr(ui.meta.ishDescription, lang),
    inLanguage: 'uz',
    author: { '@type': 'Person', name: profile.name, url: SITE_URL + LANG_META[lang].path },
  };
}
