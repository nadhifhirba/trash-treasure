'use client';

import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Disclosure } from '@/components/Disclosure';
import { F } from '@/components/F';
import { Saldo } from '@/components/Saldo';
import { Spark } from '@/components/Spark';
import {
  changeAria,
  changeGlyph,
  changeText,
  formatKg,
  formatNumber,
  materials,
  toneOf,
} from '@/lib/market';
import { useNow } from '@/lib/now';
import { type WasteType, useTrashTreasureStore } from '@/lib/store';
import { MAX_KG, POINT_RUPIAH, useTicket } from '@/lib/ticket';
import { formatDateTime, formatDay, formatLongDate, wasteLabels } from '@/lib/utils';

const statusLabels = {
  menunggu: 'Belum ditimbang',
  diproses: 'Sedang ditimbang',
  selesai: 'Masuk saldo',
} as const;

export default function HargaPage() {
  const deposits = useTrashTreasureStore((state) => state.deposits);
  const saldo = useTrashTreasureStore((state) => state.userPoints);
  const waiting = deposits.filter((deposit) => deposit.status !== 'selesai').reduce((sum, deposit) => sum + deposit.points, 0);
  const [type, setType] = useState<WasteType>('logam');
  const ticket = useTicket(type);
  const [fresh, setFresh] = useState(false);
  const now = useNow();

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
    if (window.innerWidth <= 820) {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.getElementById('quote-heading')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <section className="grid quote" aria-labelledby="page-title">
        <h1 id="page-title" className="statement">
          Harga sampah Bandung, hari ini
        </h1>
        <p className="session">
          {formatLongDate(now)}
          <span className="sesi">
            Sesi <F>08.00</F> sampai <F>16.00</F>&nbsp;WIB
          </span>
        </p>

        <div className="quote-board">
          <h2 id="quote-heading" className="quote-name">
            {quote.name}
          </h2>
          <p className="quote-price" key={quote.type}>
            <span className="fig">{quote.rate}</span>
            <span className="quote-unit">poin per&nbsp;kg</span>
          </p>
          <p className="quote-meta">
            <span className={`fig ${tone}`} aria-label={changeAria(quote.change)}>
              {changeGlyph(quote.change)}&nbsp;{changeText(quote.change)}
            </span>{' '}
            poin dari kemarin. Setara <F>Rp&nbsp;{formatNumber(quote.rate * POINT_RUPIAH)}</F> per&nbsp;kg.
          </p>
          <div className="quote-trend">
            <Spark values={quote.week} tone={tone} className="quote-spark" />
            <p className="trend-axis">
              <span>
                <F>{formatDay(new Date('2026-12-04T03:00:00Z'))}</F>: <F>{quote.week[0]}</F>
              </span>
              <span>
                <F>{formatDay(new Date('2026-12-10T03:00:00Z'))}</F>: <F className={tone}>{quote.week[quote.week.length - 1]}</F>
              </span>
            </p>
          </div>
        </div>

        <form className="ticket" onSubmit={ticket.submit} noValidate aria-labelledby="ticket-heading">
          <h2 id="ticket-heading" className="ticket-head">
            Tiket jual {quote.name.toLowerCase()}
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
          <p id="kg-note" className={ticket.problem ? 'note note-bad' : 'note'} role={ticket.problem ? 'alert' : undefined}>
            {ticket.problem || (
              <>
                Maksimal <F>{MAX_KG}</F> kg sekali antar. Pakai koma: <F>2,5</F>.
              </>
            )}
          </p>
          <p className="ticket-total">
            <span>Poin setelah ditimbang</span>
            <span className="fig">+{formatNumber(ticket.estimate)}</span>
          </p>
          <button type="submit" className="go" disabled={!ticket.valid}>
            {ticket.valid ? `Buat tiket jual ${formatKg(ticket.kg)} ${quote.name.toLowerCase()}` : 'Isi berat yang benar dulu'}
          </button>
          <p className="made" role="status">
            {ticket.filled ? (
              <>
                <Check size={20} aria-hidden="true" />
                <span>
                  Tiket <F>{ticket.filled.no}</F> tercatat: <F>+{formatNumber(ticket.filled.points)}</F>&nbsp;poin menunggu timbang di TPS. Saldo tetap{' '}
                  <F>{formatNumber(saldo)}</F>&nbsp;poin sampai ditimbang.
                </span>
              </>
            ) : null}
          </p>
          <Disclosure title="Belum terkirim ke petugas.">
            Tiket hanya tersimpan di HP ini. Bawa sampah ke TPS; berat di tiket dicocokkan dengan timbangan, poin masuk saldo setelah ditimbang.
          </Disclosure>
          <Saldo saldo={saldo} waiting={waiting} />
        </form>
      </section>

      <section className="grid rows-block" aria-labelledby="board-heading">
        <div className="rail">
          <h2 id="board-heading">Papan harga</h2>
          <p>Poin per kg. Pilih baris untuk memuat tiket&nbsp;jual.</p>
        </div>
        <div className="rows chalk" role="group" aria-labelledby="board-heading">
          <div className="row row-head board-row" aria-hidden="true">
            <span>Material</span>
            <span className="r">Poin/kg</span>
            <span className="r">Dari kemarin</span>
            <span className="r">Sejak 4 Des</span>
            <span className="r">Tiket Anda</span>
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
                <span className="row-name">{material.name}</span>
                <span className="r fig price">{material.rate}</span>
                <span className={`r fig chg ${rowTone}`} aria-label={changeAria(material.change)}>
                  {changeGlyph(material.change)}&nbsp;{changeText(material.change)}
                </span>
                <span className="r fig ago">
                  {material.week[0]}
                </span>
                <span className="r held">
                  <span className="fig">{formatKg(kg)}</span>
                  <span className="fig">{formatNumber(Math.round(kg * material.rate))}&nbsp;poin</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid rows-block" aria-labelledby="book-heading">
        <div className="rail">
          <h2 id="book-heading">Buku tiket</h2>
          <p>Tiket jual dari HP ini. Poin masuk saldo setelah&nbsp;ditimbang.</p>
        </div>
        {book.length === 0 ? (
          <p className="rows empty">Belum ada tiket. Tiket jual pertama Anda muncul di sini.</p>
        ) : (
          <ol className="rows">
            {book.map((deposit, index) => (
              <li
                key={deposit.id}
                className={`row book-row${fresh && index === 0 && ticket.filled?.id === deposit.id ? ' is-new' : ''}`}
              >
                <span className="when fig">{formatDateTime(deposit.date)}</span>
                <span className="row-name">{wasteLabels[deposit.type]}</span>
                <span className="r fig kg">{formatKg(deposit.weight_kg)}</span>
                <span className="r fig pts">+{formatNumber(deposit.points)}</span>
                <span className={`r state state-${deposit.status}`}>{statusLabels[deposit.status]}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
