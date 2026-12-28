import { ui } from '@/content/ui';
import { tr } from '@/lib/i18n';
import { personJsonLd } from '@/lib/seo';
import Parda from './Parda';
import MotionRoot from './MotionRoot';
import Stage from './Stage';
import Buyumlar from './Buyumlar';
import Magnet from './Magnet';
import Nav from './Nav';
import Hero from './hero/Hero';
import Story from './story/Story';
import About from './About';
import Fokus from './fokus/Fokus';
import Showcase from './showcase/Showcase';
import Work from './Work';
import Skills from './Skills';
import Contact from './Contact';
import Footer from './Footer';

export default function Site({ lang }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd(lang)) }} />
      <a className="skip-link" href="#main">
        {tr(ui.skip, lang)}
      </a>
      <Parda />
      <MotionRoot />
      <Stage />
      <Buyumlar />
      <Magnet />
      <Nav lang={lang} />
      <main id="main">
        <Hero lang={lang} />
        <Story lang={lang} />
        <Showcase lang={lang} />
        <About lang={lang} />
        <Fokus lang={lang} />
        <Work lang={lang} />
        <Skills lang={lang} />
        <Contact lang={lang} />
      </main>
      <Footer lang={lang} />
    </>
  );
}
