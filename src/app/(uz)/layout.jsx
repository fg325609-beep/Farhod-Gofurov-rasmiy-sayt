import '@fontsource-variable/onest';
import '@fontsource-variable/noto-serif-display/standard.css';
import '@fontsource-variable/noto-serif-display/standard-italic.css';
import '../globals.css';
import RootDocument from '@/components/RootDocument';
import { buildMetadata, siteViewport } from '@/lib/seo';

export const metadata = buildMetadata('uz');
export const viewport = siteViewport;

export default function UzLayout({ children }) {
  return <RootDocument lang="uz">{children}</RootDocument>;
}
