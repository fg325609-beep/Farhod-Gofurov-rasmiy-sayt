import Ishlarim from '@/components/ishlar/Ishlarim';
import { buildMetadata } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'ru' }];
}

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return buildMetadata(lang, 'ish');
}

export default async function WorkIntl({ params }) {
  const { lang } = await params;
  return <Ishlarim lang={lang} />;
}
