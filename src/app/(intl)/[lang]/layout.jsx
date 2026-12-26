import '@fontsource-variable/unbounded';
import '@fontsource-variable/commissioner';
import '../../globals.css';
import RootDocument from '@/components/RootDocument';
import { buildMetadata, siteViewport } from '@/lib/seo';

export const dynamicParams = false;
export const viewport = siteViewport;

export function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'ru' }];
}

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return buildMetadata(lang);
}

export default async function IntlLayout({ children, params }) {
  const { lang } = await params;
  return <RootDocument lang={lang}>{children}</RootDocument>;
}
