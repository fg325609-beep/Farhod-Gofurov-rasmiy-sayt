import { SITE_URL } from '@/lib/seo';
import { LANGS, LANG_META } from '@/content/ui';

export default function sitemap() {
  return ['path', 'ish'].flatMap((key) => {
    const languages = Object.fromEntries(LANGS.map((l) => [l, SITE_URL + LANG_META[l][key]]));
    return LANGS.map((l) => ({
      url: languages[l],
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: l === 'uz' ? (key === 'path' ? 1 : 0.9) : 0.8,
      alternates: { languages },
    }));
  });
}
