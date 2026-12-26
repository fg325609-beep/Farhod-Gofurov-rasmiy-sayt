import { ui, LANG_META } from '@/content/ui';
import { profile } from '@/content/profile';
import { tr } from '@/lib/i18n';

// Sayt manzili: Vercel'da avtomatik olinadi. Oʻz domeningiz boʻlsa,
// Vercel → Settings → Environment Variables → NEXT_PUBLIC_SITE_URL=https://domen.uz
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')
).replace(/\/$/, '');

export function buildMetadata(lang) {
  const title = tr(ui.meta.title, lang);
  const description = tr(ui.meta.description, lang);
  const path = LANG_META[lang].path;
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    applicationName: profile.name,
    authors: [{ name: profile.name }],
    creator: profile.name,
    alternates: {
      canonical: path,
      languages: { uz: '/', en: '/en', ru: '/ru', 'x-default': '/' },
    },
    openGraph: {
      type: 'profile',
      url: path,
      title,
      description,
      siteName: profile.name,
      locale: LANG_META[lang].locale,
      firstName: 'Farhod',
      lastName: 'Gʻofurov',
      images: [{ url: '/og.jpg', width: 1200, height: 630, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/og.jpg'] },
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
