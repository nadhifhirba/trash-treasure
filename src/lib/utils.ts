import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { pointRates, type WasteType } from './store';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const wasteLabels: Record<WasteType, string> = {
  plastik: 'Plastik',
  kertas: 'Kertas',
  logam: 'Logam',
  kaca: 'Kaca',
  elektronik: 'Elektronik',
};

const zone = 'Asia/Jakarta';

const part = (parts: Intl.DateTimeFormatPart[], type: string) => parts.find((item) => item.type === type)?.value ?? '';

export const formatDay = (value: string | Date) => {
  const parts = new Intl.DateTimeFormat('id-ID', { timeZone: zone, day: 'numeric', month: 'short' }).formatToParts(new Date(value));
  return `${part(parts, 'day')}\u00a0${part(parts, 'month')}`;
};

export const formatTime = (value: string | Date) => {
  const parts = new Intl.DateTimeFormat('id-ID', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(value));
  return `${part(parts, 'hour')}.${part(parts, 'minute')}`;
};

export const formatDateTime = (value: string) => `${formatDay(value)}, ${formatTime(value)}`;

export const formatLongDate = (value: Date) =>
  new Intl.DateTimeFormat('id-ID', { timeZone: zone, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    .format(value)
    .replace(/ (\d{4})$/, '\u00a0$1');

export const formatShortDate = (value: Date) =>
  `${formatDay(value)}\u00a0${new Intl.DateTimeFormat('id-ID', { timeZone: zone, year: 'numeric' }).format(value)}`;

export const isoDay = (value: Date) => {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(value);
  return `${part(parts, 'year')}-${part(parts, 'month')}-${part(parts, 'day')}`;
};

export const getEstimatedPoints = (type: WasteType, weightKg: number) =>
  Math.round(weightKg * pointRates[type]);
