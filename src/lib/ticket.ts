'use client';

import { useState, type FormEvent } from 'react';
import { getEstimatedPoints, useTrashTreasureStore, type Deposit, type WasteType } from './store';

export const POINT_RUPIAH = 10;
export const REDEEM_MIN = 500;
export const MAX_KG = 200;

export const parseKg = (value: string) => {
  const kg = Number(value.replace(',', '.'));
  return Number.isFinite(kg) ? kg : 0;
};

export function useTicket(type: WasteType) {
  const addDeposit = useTrashTreasureStore((state) => state.addDeposit);
  const [weight, setWeightRaw] = useState('1');
  const [filled, setFilled] = useState<Deposit | null>(null);
  const [tried, setTried] = useState(false);

  const kg = parseKg(weight);
  const valid = kg > 0 && kg <= MAX_KG;
  const estimate = valid ? getEstimatedPoints(type, kg) : 0;
  const problem =
    kg > MAX_KG
      ? `Lebih dari ${MAX_KG} kg tidak bisa diantar sendiri. Pesan Jemput Sampah.`
      : kg > 0
        ? ''
        : 'Isi berat lebih dari 0 kg.';

  const setWeight = (value: string) => {
    setWeightRaw(value);
    setFilled(null);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTried(true);
    if (!valid) return;
    setFilled(addDeposit({ userId: 'user-001', type, weight_kg: kg, status: 'menunggu' }));
    setWeightRaw('1');
    setTried(false);
  };

  return {
    weight,
    setWeight,
    kg,
    valid,
    estimate,
    problem: tried || weight.trim() !== '' ? problem : '',
    filled,
    clear: () => setFilled(null),
    submit,
  };
}
