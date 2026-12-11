'use client';

import { useEffect } from 'react';
import { useTrashTreasureStore } from '@/lib/store';

export function Hydrate() {
  useEffect(() => {
    void useTrashTreasureStore.persist.rehydrate();
  }, []);

  return null;
}
