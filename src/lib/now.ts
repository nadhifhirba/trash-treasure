'use client';

import { useEffect, useState } from 'react';

const anchor = new Date('2026-12-10T03:00:00Z');

export function useNow() {
  const [now, setNow] = useState(anchor);

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  return now;
}

export const tpsClosed = (now: Date) => new Date(now.getTime() + 7 * 3600000).getUTCDay() === 0;
