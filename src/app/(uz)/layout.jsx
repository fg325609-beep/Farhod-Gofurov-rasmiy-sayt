import '@fontsource-variable/unbounded';
import '@fontsource-variable/commissioner';
import '../globals.css';
import RootDocument from '@/components/RootDocument';
import { buildMetadata, siteViewport } from '@/lib/seo';

export const metadata = buildMetadata('uz');
export const viewport = siteViewport;

export default function UzLayout({ children }) {
  return <RootDocument lang="uz">{children}</RootDocument>;
}
