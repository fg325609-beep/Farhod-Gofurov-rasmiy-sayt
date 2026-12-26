'use client';

import { useSyncExternalStore } from 'react';
import { ui } from '@/content/ui';
import { tr, fill, ruYears } from '@/lib/i18n';

const noop = () => () => {};

function ageOf(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const now = new Date();
  const had = now.getMonth() + 1 > m || (now.getMonth() + 1 === m && now.getDate() >= d);
  return now.getFullYear() - y - (had ? 0 : 1);
}

// Yosh brauzerda hisoblanadi: tugʻilgan kunda oʻzi bittaga oshadi.
export default function Age({ birthDate, lang }) {
  const n = useSyncExternalStore(
    noop,
    () => ageOf(birthDate),
    () => ageOf(birthDate),
  );
  return <span suppressHydrationWarning>{lang === 'ru' ? ruYears(n) : fill(tr(ui.about.ageValue, lang), { n })}</span>;
}
