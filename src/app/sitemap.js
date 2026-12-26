import { SITE_URL } from '@/lib/seo';

export default function sitemap() {
  const languages = { uz: `${SITE_URL}/`, en: `${SITE_URL}/en`, ru: `${SITE_URL}/ru` };
  return ['/', '/en', '/ru'].map((path) => ({
    url: SITE_URL + (path === '/' ? '/' : path),
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: path === '/' ? 1 : 0.8,
    alternates: { languages },
  }));
}
