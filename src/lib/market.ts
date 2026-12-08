import { pointRates, type WasteType } from './store';
import { wasteLabels } from './utils';

type Material = {
  type: WasteType;
  code: string;
  name: string;
  rate: number;
  change: number;
  week: number[];
};

const codes: Record<WasteType, string> = {
  plastik: 'PET',
  kertas: 'PAP',
  logam: 'AL',
  kaca: 'GLS',
  elektronik: 'ELE',
};

const weeks: Record<WasteType, number[]> = {
  plastik: [43, 45, 44, 46, 47, 48, 50],
  kertas: [42, 42, 41, 41, 40, 41, 40],
  logam: [68, 70, 71, 73, 75, 76, 80],
  kaca: [29, 30, 31, 30, 31, 30, 30],
  elektronik: [84, 86, 88, 90, 92, 94, 100],
};

export const materials: Material[] = (Object.keys(weeks) as WasteType[]).map((type) => {
  const week = weeks[type];
  return {
    type,
    code: codes[type],
    name: wasteLabels[type],
    rate: pointRates[type],
    week,
    change: week[week.length - 1] - week[week.length - 2],
  };
});

export const changeOf = (week: number[]) => week[week.length - 1] - week[week.length - 2];

export const toneOf = (change: number) => (change > 0 ? 'up' : change < 0 ? 'down' : 'flat');

export const changeText = (change: number) => (change > 0 ? `+${change}` : `${change}`);

export const changeGlyph = (change: number) => (change > 0 ? '▲' : change < 0 ? '▼' : '=');

export const changeAria = (change: number) =>
  change > 0 ? `naik ${change} poin` : change < 0 ? `turun ${Math.abs(change)} poin` : 'tetap';

export const formatNumber = (value: number) => new Intl.NumberFormat('id-ID').format(value);

export const formatKg = (kg: number) =>
  `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(kg)} kg`;

export const codeOf = (type: WasteType) => codes[type];
