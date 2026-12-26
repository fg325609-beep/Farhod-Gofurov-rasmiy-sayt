// AOS (Animate On Scroll) uslubidagi yengil tizim — kutubxonasiz.
// Ishlatish: <div data-aos="fade-up" data-aos-delay="120">…</div>
// Turlari: fade, fade-up, fade-down, fade-left, fade-right, zoom-in, zoom-out,
// flip-up, clip-up, clip-right, blur, words (RevealText), line.
// Element ekranga kirganda `aos-in` klassi qoʻshiladi, qolgan ishni CSS qiladi.

let observer = null;

function reveal(el) {
  const delay = Number(el.getAttribute('data-aos-delay') || 0);
  if (delay) el.style.setProperty('--aos-delay', `${delay}ms`);
  el.classList.add('aos-in');
}

export function initAOS(root = document) {
  const items = Array.from(root.querySelectorAll('[data-aos]:not(.aos-in)'));
  if (!items.length) return () => {};

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('aos-in'));
    return () => {};
  }

  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            reveal(entry.target);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    );
  }

  items.forEach((el) => observer.observe(el));

  return () => {
    items.forEach((el) => observer && observer.unobserve(el));
  };
}
