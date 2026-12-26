'use client';

import { useSyncExternalStore } from 'react';
import { profile } from '@/content/profile';

const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: profile.timeZone });
export const tashkentTime = () => fmt.format(new Date());

function subscribe(cb) {
  const id = setInterval(cb, 15000);
  return () => clearInterval(id);
}

// Toshkent vaqti — serverda «--:--», brauzerda jonli.
export default function Clock({ className }) {
  const time = useSyncExternalStore(subscribe, tashkentTime, () => '--:--');
  return <time className={className}>{time}</time>;
}
