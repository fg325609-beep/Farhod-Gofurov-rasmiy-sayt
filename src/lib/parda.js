// Parda — sahifani ochadigan qorongʻi tavaqalar (src/components/Parda.jsx).
// Boshqa qismlar shu yerdan biladi: parda ochildimi, yoʻqmi.
let done = null;
const ready = typeof window === 'undefined' ? null : new Promise((r) => (done = r));

/** Parda ochilganda bajariladi (ochiq boʻlsa — darhol). */
export function ochilgach(f) {
  ready?.then(f);
}
export function ochildi() {
  done?.();
}
