import Ishlarim from '@/components/ishlar/Ishlarim';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata('uz', 'ish');

export default function IshlarimUz() {
  return <Ishlarim lang="uz" />;
}
