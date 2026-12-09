'use client';

import { useEffect, useState } from 'react';
import { Nota } from '@/components/Nota';
import { formatKg, formatNumber, materials } from '@/lib/market';
import { type WasteType, useTrashTreasureStore } from '@/lib/store';
import { MAX_KG, POINT_RUPIAH, REDEEM_MIN, parseKg, useTicket } from '@/lib/ticket';

const prep = [
  {
    title: 'Bilas dan keringkan',
    text: 'Botol dan kaleng yang masih berisi sisa minuman ditolak di meja timbang. Bilas sekali, angin-anginkan semalam.',
  },
  {
    title: 'Satu karung, satu material',
    text: 'Plastik campur kertas ditimbang dengan harga yang lebih rendah. Pisahkan sejak di rumah.',
  },
  {
    title: 'Timbang dulu di rumah',
    text: 'Berat yang Anda isi di tiket dicocokkan dengan timbangan TPS. Selisih di bawah 0,2 kg dibulatkan ke angka TPS.',
  },
];

const step = (value: string, delta: number) => {
  const next = Math.max(0, Math.round((parseKg(value) + delta) * 10) / 10);
  return String(next).replace('.', ',');
};

export default function JualPage() {
  const saldo = useTrashTreasureStore((state) => state.userPoints);
  const deposits = useTrashTreasureStore((state) => state.deposits);
  const waiting = deposits.filter((deposit) => deposit.status === 'menunggu').reduce((sum, deposit) => sum + deposit.points, 0);
  const [type, setType] = useState<WasteType>('plastik');
  const ticket = useTicket(type);
  const material = materials.find((item) => item.type === type) ?? materials[0];

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('material');
    const match = materials.find((item) => item.type === requested);
    if (match) setType(match.type);
  }, []);

  return (
    <>
      <form className="grid order" onSubmit={ticket.submit} noValidate>
        <div className="order-side">
          <h1 className="page-title">Tiket jual</h1>
          <fieldset className="mat-keys">
            <legend className="field-label">Material</legend>
            {materials.map((item) => (
              <button
                type="button"
                key={item.type}
                className="mat-key"
                aria-pressed={item.type === type}
                onClick={() => {
                  setType(item.type);
                  ticket.clear();
                }}
              >
                <span className="code">{item.code}</span>
                <span>{item.name}</span>
                <span className="fig r">{item.rate}</span>
              </button>
            ))}
          </fieldset>
        </div>

        <div className="order-main">
          <p className="order-total" aria-live="polite">
            <span className="fig">+{formatNumber(ticket.estimate)}</span>
            <span className="quote-unit">poin</span>
          </p>
          <p className="quote-meta">
            <span className="fig">{ticket.valid ? formatKg(ticket.kg) : '0 kg'}</span> {material.name} ×{' '}
            <span className="fig">{material.rate}</span> poin/kg, setara{' '}
            <span className="fig">Rp {formatNumber(ticket.estimate * POINT_RUPIAH)}</span>.
          </p>

          <div className="weigh">
            <label htmlFor="weight" className="field-label">
              Berat, dalam kg
            </label>
            <div className="weigh-row">
              <button
                type="button"
                className="nudge"
                aria-label="Kurangi 0,5 kg"
                disabled={ticket.kg <= 0}
                onClick={() => ticket.setWeight(step(ticket.weight, -0.5))}
              >
                −
              </button>
              <input
                id="weight"
                className="field field-big fig"
                inputMode="decimal"
                autoComplete="off"
                value={ticket.weight}
                onChange={(event) => ticket.setWeight(event.target.value)}
                aria-invalid={ticket.problem ? true : undefined}
                aria-describedby="weight-note"
              />
              <button
                type="button"
                className="nudge"
                aria-label="Tambah 0,5 kg"
                disabled={ticket.kg >= MAX_KG}
                onClick={() => ticket.setWeight(step(ticket.weight, 0.5))}
              >
                +
              </button>
            </div>
            <p id="weight-note" className={ticket.problem ? 'note note-bad' : 'note'}>
              {ticket.problem || `Maksimal ${MAX_KG} kg sekali antar. Pakai koma: 2,5.`}
            </p>
          </div>

          <p className="note note-above">Pesanan belum terkirim ke petugas, hanya tercatat di HP ini.</p>
          <button type="submit" className="go go-wide" disabled={!ticket.valid}>
            Buat tiket {ticket.valid ? formatKg(ticket.kg) : ''} {material.name.toLowerCase()}
          </button>

          <p className={ticket.filled ? 'filled' : 'note'} role="status">
            {ticket.filled
              ? `Tiket tercatat. +${formatNumber(ticket.filled.points)} poin masuk saldo setelah ditimbang di TPS. Saldo tetap ${formatNumber(saldo)} poin sampai saat itu.`
              : `Saldo ${formatNumber(saldo)} poin${waiting ? `, ${formatNumber(waiting)} poin menunggu timbang` : ''}. Tukar tunai di TPS mulai ${REDEEM_MIN} poin.`}
          </p>
          <Nota
            code={material.code}
            name={material.name}
            kg={ticket.filled ? ticket.filled.weight_kg : ticket.valid ? ticket.kg : 0}
            rate={material.rate}
            points={ticket.filled ? ticket.filled.points : ticket.estimate}
            stamped={Boolean(ticket.filled)}
            no={ticket.filled ? `No. ${ticket.filled.id.slice(-5).toUpperCase()}` : 'No. -----'}
            when="9 Des 2026"
          />
        </div>
      </form>

      <section className="grid rows-block at-main" aria-labelledby="prep-heading">
        <div className="rail">
          <h2 id="prep-heading">Sebelum ke TPS</h2>
        </div>
        <ul className="rows">
          {prep.map((item) => (
            <li className="row prose-row" key={item.title}>
              <span className="row-name">{item.title}</span>
              <span>{item.text}</span>
            </li>
          ))}
          <li className="row prose-row">
            <span className="row-name">Tempat setor</span>
            <span>TPS Bank Sampah Bursa Sampah, Jl. Hijau Lestari No. 21, Bandung. Senin sampai Sabtu, 08.00 sampai 16.00 WIB.</span>
          </li>
        </ul>
      </section>
    </>
  );
}
