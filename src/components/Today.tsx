'use client';

import { useNow } from '@/lib/now';
import { formatShortDate } from '@/lib/utils';

export function Today() {
  return <>{formatShortDate(useNow())}</>;
}
