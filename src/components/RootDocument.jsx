// Har bir til uchun umumiy <html> qobigʻi. <head>dagi kichik skript sahifa
// chizilishidan OLDIN ishlaydi: animatsiyalar faqat JS bor va «kamroq harakat»
// yoqilmagan boʻlsa yashiriladi — aks holda kontent darhol koʻrinadi.
const BOOT = `(function(){try{var d=document.documentElement;d.classList.add('js');if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('motion-ok');setTimeout(function(){if(d.getAttribute('data-motion')!=='ready')d.classList.add('aos-fallback')},5000)}catch(e){}})();`;

export default function RootDocument({ lang, children }) {
  return (
    <html lang={lang} suppressHydrationWarning>
      {/* App Router root layout'ida <head> ishlatish toʻgʻri; bu qoida eski pages/ uchun. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
