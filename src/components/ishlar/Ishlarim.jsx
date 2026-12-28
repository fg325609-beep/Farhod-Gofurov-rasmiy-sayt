import { ui } from '@/content/ui';
import { tr } from '@/lib/i18n';
import { appJsonLd } from '@/lib/seo';
import Parda from '../Parda';
import MotionRoot from '../MotionRoot';
import Magnet from '../Magnet';
import Nav from '../Nav';
import Journey from '../Journey';
import Footer from '../Footer';
import Ochilish from './Ochilish';
import Ornatish from './Ornatish';
import Yakun from './Yakun';

// «Ishlarim» sahifasi: ToshkentGPTʼni koʻrsatadi, sinatib koʻradi va oʻrnatishga yordam beradi.
export default function Ishlarim({ lang }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd(lang)) }} />
      <a className="skip-link" href="#main">
        {tr(ui.skip, lang)}
      </a>
      <Parda />
      <MotionRoot />
      <Magnet />
      <Nav lang={lang} page="ish" />
      <main id="main">
        <Ochilish lang={lang} />
        <Ornatish lang={lang} />
        <Journey lang={lang} />
        <Yakun lang={lang} />
      </main>
      <Footer lang={lang} />
    </>
  );
}
