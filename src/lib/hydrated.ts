'use client';

import { useSyncExternalStore } from 'react';
import { useTrashTreasureStore } from './store';

const onHydrated = (callback: () => void) => useTrashTreasureStore.persist.onFinishHydration(callback);

export const useHydrated = () =>
  useSyncExternalStore(
    onHydrated,
    () => useTrashTreasureStore.persist.hasHydrated(),
    () => false,
  );
