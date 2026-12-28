// Har bir til uchun umumiy <html> qobigʻi. <head>dagi kichik skript sahifa
// chizilishidan OLDIN ishlaydi: animatsiyalar faqat JS bor va «kamroq harakat»
// yoqilmagan boʻlsa yashiriladi — aks holda kontent darhol koʻrinadi.
// Birinchi kirish (yuk) va sahifadan sahifaga oʻtish (otish) ham shu yerda aniqlanadi: parda
// birinchi kadrdayoq yopiq turishi kerak (src/components/Parda.jsx).
const BOOT = `(function(){try{var d=document.documentElement,c=d.classList;c.add('js');if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){c.add('motion-ok');try{var s=sessionStorage;if(s.getItem('otish')){s.removeItem('otish');c.add('otish')}else if(!s.getItem('kirdi'))c.add('yuk');s.setItem('kirdi','1')}catch(e){}}setTimeout(function(){if(d.getAttribute('data-motion')!=='ready')c.add('aos-fallback')},5000)}catch(e){}})();`;

// Havola ustiga borilganda keyingi sahifa oldindan olinadi (brauzer bilmasa — eʼtibor bermaydi)
const OLDINDAN = JSON.stringify({
  prefetch: [
    { source: 'document', where: { and: [{ href_matches: '/*' }, { not: { selector_matches: '[target]' } }] }, eagerness: 'moderate' },
  ],
});

export default function RootDocument({ lang, children }) {
  return (
    <html lang={lang} suppressHydrationWarning>
      {/* App Router root layout'ida <head> ishlatish toʻgʻri; bu qoida eski pages/ uchun. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>
        {children}
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: OLDINDAN }} />
      </body>
    </html>
  );
}
