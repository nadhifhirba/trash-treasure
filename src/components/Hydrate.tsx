'use client';

import { useEffect } from 'react';
import { useTrashTreasureStore } from '@/lib/store';

export function Hydrate() {
  useEffect(() => {
    const settle = () => useTrashTreasureStore.getState().settlePickups(new Date());
    void Promise.resolve(useTrashTreasureStore.persist.rehydrate()).then(settle);
    const timer = window.setInterval(settle, 60000);
    return () => window.clearInterval(timer);
  }, []);

  return null;
}
