'use client';

import { useState, type FormEvent } from 'react';
import { getEstimatedPoints, useTrashTreasureStore, type Deposit, type WasteType } from './store';

export const POINT_RUPIAH = 10;
export const REDEEM_MIN = 500;
export const MAX_KG = 200;
export const MIN_PICKUP_KG = 10;

export type KgCheck = { kg: number; problem: string };

export const checkKg = (value: string): KgCheck => {
  const text = value.trim();
  if (text === '') return { kg: 0, problem: 'Berat belum diisi. Ketik angka, contoh 2,5.' };
  if (/^-/.test(text)) return { kg: 0, problem: 'Berat tidak bisa minus. Isi angka di atas 0.' };
  if (/^\d+\.\d+$/.test(text)) return { kg: 0, problem: `Pakai koma, bukan titik: ${text.replace('.', ',')}.` };
  if (!/^\d+(,\d+)?$/.test(text)) return { kg: 0, problem: 'Hanya angka dan satu koma, contoh 2,5.' };
  const kg = Number(text.replace(',', '.'));
  if (kg <= 0) return { kg: 0, problem: 'Berat harus lebih dari 0 kg.' };
  if (kg > MAX_KG) return { kg: 0, problem: `Maksimal ${MAX_KG} kg sekali antar. Lebih dari itu, pakai tiket jemput.` };
  return { kg, problem: '' };
};

export const parseKg = (value: string) => {
  const kg = Number(value.trim().replace(',', '.'));
  return Number.isFinite(kg) ? kg : 0;
};

export function useTicket(type: WasteType) {
  const addDeposit = useTrashTreasureStore((state) => state.addDeposit);
  const [weight, setWeightRaw] = useState('1');
  const [filled, setFilled] = useState<Deposit | null>(null);

  const { kg, problem } = checkKg(weight);
  const valid = problem === '';
  const estimate = valid ? getEstimatedPoints(type, kg) : 0;

  const setWeight = (value: string) => {
    setWeightRaw(value);
    setFilled(null);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!valid) return;
    setFilled(addDeposit({ userId: 'user-001', type, weight_kg: kg, status: 'menunggu' }));
    setWeightRaw('1');
  };

  return {
    weight,
    setWeight,
    kg,
    valid,
    estimate,
    problem,
    filled,
    clear: () => setFilled(null),
    submit,
  };
}
