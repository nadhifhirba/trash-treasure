import { pointRates, type WasteType } from './store';
import { wasteLabels } from './utils';

type Material = {
  type: WasteType;
  name: string;
  rate: number;
  change: number;
  week: number[];
  accepts: string;
};

const accepts: Record<WasteType, string> = {
  plastik: 'Botol PET, gelas plastik, kresek bersih',
  kertas: 'Kardus, koran, kertas HVS',
  logam: 'Kaleng, besi, tembaga, aluminium',
  kaca: 'Botol kaca, toples, beling utuh',
  elektronik: 'HP rusak, kabel, charger, baterai',
};

const weeks: Record<WasteType, number[]> = {
  plastik: [44, 45, 44, 46, 47, 47, 50],
  kertas: [42, 41, 41, 42, 41, 41, 40],
  logam: [68, 70, 69, 73, 75, 76, 80],
  kaca: [29, 30, 31, 30, 31, 30, 30],
  elektronik: [84, 86, 86, 90, 92, 94, 100],
};

export const materials: Material[] = (Object.keys(weeks) as WasteType[]).map((type) => {
  const week = weeks[type];
  return {
    type,
    name: wasteLabels[type],
    rate: pointRates[type],
    week,
    accepts: accepts[type],
    change: week[week.length - 1] - week[week.length - 2],
  };
});

export const toneOf = (change: number) => (change > 0 ? 'up' : change < 0 ? 'down' : 'flat');

export const changeText = (change: number) => (change > 0 ? `+${change}` : change < 0 ? `−${Math.abs(change)}` : '0');

export const changeGlyph = (change: number) => (change > 0 ? '▲' : change < 0 ? '▼' : '=');

export const changeAria = (change: number) =>
  change > 0 ? `naik ${change} poin` : change < 0 ? `turun ${Math.abs(change)} poin` : 'tetap';

export const formatNumber = (value: number) => new Intl.NumberFormat('id-ID').format(value);

export const formatKg = (kg: number) =>
  `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(kg)}\u00a0kg`;
