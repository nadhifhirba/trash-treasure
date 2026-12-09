'use client';

import { useEffect, useState } from 'react';
import { Spark } from '@/components/Spark';
import {
  changeAria,
  changeGlyph,
  changeText,
  codeOf,
  formatKg,
  formatNumber,
  materials,
  toneOf,
} from '@/lib/market';
import { type WasteType, useTrashTreasureStore } from '@/lib/store';
import { MAX_KG, POINT_RUPIAH, REDEEM_MIN, useTicket } from '@/lib/ticket';
import { formatDateTime, wasteLabels } from '@/lib/utils';

const statusLabels = {
  menunggu: 'Menunggu timbang',
  diproses: 'Ditimbang',
  selesai: 'Selesai',
} as const;

export default function HargaPage() {
  const deposits = useTrashTreasureStore((state) => state.deposits);
  const saldo = useTrashTreasureStore((state) => state.userPoints);
  const [type, setType] = useState<WasteType>('logam');
  const ticket = useTicket(type);
  const [fresh, setFresh] = useState(false);

  const quote = materials.find((material) => material.type === type) ?? materials[0];
  const tone = toneOf(quote.change);
  const held = (kind: WasteType) =>
    deposits.filter((deposit) => deposit.type === kind).reduce((sum, deposit) => sum + deposit.weight_kg, 0);
  const book = [...deposits]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6);

  useEffect(() => {
    if (!ticket.filled) return;
    setFresh(true);
    const timer = window.setTimeout(() => setFresh(false), 2400);
    return () => window.clearTimeout(timer);
  }, [ticket.filled]);

  const pick = (kind: WasteType) => {
    setType(kind);
    ticket.clear();
  };

  return (
    <>
      <section className="grid quote" aria-labelledby="quote-heading">
        <h1 className="statement">
          <span>Sampah punya harga.</span>
          <span>Harganya bergerak.</span>
        </h1>
        <p className="session">
          Rabu, 9 Desember 2026
          <br />
          Sesi 08.00 sampai 16.00 WIB, Bandung
        </p>

        <div className="quote-board">
          <h2 id="quote-heading" className="quote-name">
            <span className="code">{quote.code}</span> {quote.name}
          </h2>
          <p className="quote-price" key={quote.type}>
            <span className="fig">{quote.rate}</span>
            <span className="quote-unit">poin/kg</span>
          </p>
          <p className="quote-meta">
            <span className={`fig ${tone}`} aria-label={changeAria(quote.change)}>
              {changeGlyph(quote.change)} {changeText(quote.change)}
            </span>{' '}
            dari kemarin. Setara <span className="fig">Rp {formatNumber(quote.rate * POINT_RUPIAH)}</span> per kg.
          </p>
          <Spark values={quote.week} tone={tone} className="quote-spark" />
        </div>

        <form className="ticket" onSubmit={ticket.submit} noValidate aria-labelledby="ticket-heading">
          <h2 id="ticket-heading" className="ticket-head">
            Jual {quote.name}
          </h2>
          <label htmlFor="kg" className="field-label">
            Berat, dalam kg
          </label>
          <input
            id="kg"
            className="field fig"
            inputMode="decimal"
            autoComplete="off"
            value={ticket.weight}
            onChange={(event) => ticket.setWeight(event.target.value)}
            aria-invalid={ticket.problem ? true : undefined}
            aria-describedby="kg-note"
          />
          <p id="kg-note" className={ticket.problem ? 'note note-bad' : 'note'}>
            {ticket.problem || `Maksimal ${MAX_KG} kg sekali antar. Pakai koma: 2,5.`}
          </p>
          <p className="ticket-total">
            <span>Masuk saldo</span>
            <span className="fig">+{formatNumber(ticket.estimate)}</span>
          </p>
          <button type="submit" className="go" disabled={!ticket.valid}>
            Jual {ticket.valid ? formatKg(ticket.kg) : ''}
          </button>
          <p className="note" role="status">
            {ticket.filled
              ? `Tercatat. +${formatNumber(ticket.filled.points)} poin, menunggu timbang di TPS. Saldo sekarang ${formatNumber(saldo)}.`
              : saldo >= REDEEM_MIN
                ? `Saldo ${formatNumber(saldo)} poin bisa ditukar Rp ${formatNumber(saldo * POINT_RUPIAH)} tunai di TPS.`
                : `Tukar tunai di TPS mulai ${REDEEM_MIN} poin. 1 poin = Rp ${POINT_RUPIAH}.`}
          </p>
        </form>
      </section>

      <section className="grid rows-block" aria-labelledby="board-heading">
        <div className="rail">
          <h2 id="board-heading">Papan harga</h2>
          <p>Poin per kg. Pilih baris untuk memuat tiket.</p>
        </div>
        <div className="rows" role="group" aria-labelledby="board-heading">
          <div className="row row-head board-row" aria-hidden="true">
            <span>Material</span>
            <span className="r">Harga</span>
            <span className="r">Hari ini</span>
            <span>7 hari</span>
            <span className="r">Milik Anda</span>
          </div>
          {materials.map((material) => {
            const rowTone = toneOf(material.change);
            const kg = held(material.type);
            return (
              <button
                type="button"
                key={material.type}
                className="row board-row"
                aria-pressed={material.type === type}
                onClick={() => pick(material.type)}
              >
                <span className="row-name">
                  <span className="code">{material.code}</span>
                  {material.name}
                </span>
                <span className="r fig price">{material.rate}</span>
                <span className={`r fig chg ${rowTone}`} aria-label={changeAria(material.change)}>
                  {changeGlyph(material.change)} {changeText(material.change)}
                </span>
                <Spark values={material.week} tone={rowTone} className="row-spark" />
                <span className="r held">
                  {formatKg(kg)} <span className="fig">{formatNumber(Math.round(kg * material.rate))}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid rows-block" aria-labelledby="book-heading">
        <div className="rail">
          <h2 id="book-heading">Buku order</h2>
          <p>Setoran terakhir dari perangkat ini.</p>
        </div>
        <ol className="rows">
          {book.map((deposit, index) => (
            <li
              key={deposit.id}
              className={`row book-row${fresh && index === 0 && ticket.filled?.id === deposit.id ? ' is-new' : ''}`}
            >
              <span className="when">{formatDateTime(deposit.date)}</span>
              <span className="row-name">
                <span className="code">{codeOf(deposit.type)}</span>
                {wasteLabels[deposit.type]}
              </span>
              <span className="r kg">{formatKg(deposit.weight_kg)}</span>
              <span className="r fig up pts">+{formatNumber(deposit.points)}</span>
              <span className={`r state state-${deposit.status}`}>{statusLabels[deposit.status]}</span>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
