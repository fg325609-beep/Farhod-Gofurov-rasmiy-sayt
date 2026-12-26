import Site from '@/components/Site';

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'ru' }];
}

export default async function HomeIntl({ params }) {
  const { lang } = await params;
  return <Site lang={lang} />;
}
