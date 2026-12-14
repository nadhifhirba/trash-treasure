'use client';

import Link from 'next/link';
import { useState } from 'react';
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
import { Mark, Wordmark } from '@/components/logo';
import { tpsClosed, useNow } from '@/lib/now';
import { type WasteType, useTrashTreasureStore } from '@/lib/store';
import { POINT_RUPIAH } from '@/lib/ticket';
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
  const now = useNow();

  const quote = materials.find((material) => material.type === type) ?? materials[0];
  const tone = toneOf(quote.change);
  const held = (kind: WasteType) =>
    deposits.filter((deposit) => deposit.type === kind).reduce((sum, deposit) => sum + deposit.weight_kg, 0);
  const book = [...deposits]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6);
  const latest = book[0];
  const weekStart = new Date(now.getTime() - 6 * 86400000);
  const closed = tpsClosed(now);

  const pick = (kind: WasteType) => {
    setType(kind);
    if (window.innerWidth <= 820) {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.getElementById('quote-heading')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <section className="grid quote" aria-labelledby="page-title">
        <h1 id="page-title" className="page-title statement">
          Harga sampah Bandung, hari ini
        </h1>
        <div className="session">
          <p className="session-day">
            {formatLongDate(now)}
            {closed ? (
              <span className="sesi">
                Tutup hari ini, buka Senin <F>08.00</F>&nbsp;WIB
              </span>
            ) : (
              <span className="sesi">
                Sesi <F>08.00</F> sampai <F>16.00</F>&nbsp;WIB
              </span>
            )}
          </p>
          <figure className="quote-art">
            <img
              src="/hero-1600.webp"
              srcSet="/hero-800.webp 800w, /hero-1600.webp 1600w"
              sizes="(min-width: 821px) 50vw, 150vw"
              width={1600}
              height={900}
              loading="eager"
              decoding="async"
              alt="Tiga peti kayu berisi botol kaca, kaleng, dan tumpukan kertas, dengan kantong kertas di sampingnya."
            />
          </figure>
        </div>

        <div className="quote-board">
          <div className="quote-top">
            <h2 id="quote-heading" className="quote-name">
              {quote.name}
            </h2>
            <p className="sack-tag" aria-label={`Label karung ${quote.name}: ${quote.accepts}`}>
              <span className="sack-hole" aria-hidden="true" />
              <b>Karung {quote.name.toLowerCase()}</b>
              <span>{quote.accepts}</span>
            </p>
          </div>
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
          <div className="quote-trend" key={`trend-${quote.type}`}>
            <Spark
              values={quote.week}
              tone={tone}
              className="quote-spark"
              marks={[
                { index: quote.week.length - 2, label: String(quote.week[quote.week.length - 2]) },
                { index: quote.week.length - 1, label: String(quote.week[quote.week.length - 1]) },
              ]}
            />
            <p className="trend-axis">
              <span>
                Kemarin: <F>{quote.week[quote.week.length - 2]}</F>
              </span>
              <span>
                Hari ini, <F>{formatDay(now)}</F>: <F className={tone}>{quote.week[quote.week.length - 1]}</F>
              </span>
            </p>
            <details className="trend-days">
              <summary>Harga {quote.name.toLowerCase()} 7 hari terakhir</summary>
              <ol>
                {quote.week.map((value, index) => {
                  const day = new Date(now.getTime() - (quote.week.length - 1 - index) * 86400000);
                  return (
                    <li key={index}>
                      <span>{index === quote.week.length - 1 ? 'Hari ini' : formatDay(day)}</span>
                      <span className="fig">{value}</span>
                    </li>
                  );
                })}
              </ol>
            </details>
          </div>
          <p className="quote-act">
            <Link className="go quote-sell" href={`/setor?material=${quote.type}`}>
              Jual {quote.name.toLowerCase()}, <span className="fig">{quote.rate}</span>&nbsp;poin/kg
            </Link>
            {closed ? (
              <span className="tps-open">
                TPS buka Senin <F>08.00</F>
              </span>
            ) : null}
          </p>
        </div>

        <aside className="ticket" aria-labelledby="latest-heading">
          <h2 id="latest-heading" className="ticket-head">
            Tiket jual terakhir
          </h2>
          {latest ? (
            <>
              <div className="nota nota-mini" role="group" aria-label="Slip timbang tiket jual terakhir">
                <p className="nota-brand">
                  <Mark className="nota-mark" />
                  <Wordmark className="nota-word" title="Bursa Sampah" />
                </p>
                <p className="nota-head">
                  <span>SLIP TIMBANG</span>
                  <span>{latest.no}</span>
                </p>
                <p className="nota-line">
                  <span>Tgl</span>
                  <span>{formatDateTime(latest.date)}</span>
                </p>
                <p className="nota-line">
                  <span>Jenis</span>
                  <span>{wasteLabels[latest.type].toUpperCase()}</span>
                </p>
                <p className="nota-line">
                  <span>Berat</span>
                  <span>{formatKg(latest.weight_kg)}</span>
                </p>
                <p className="nota-total">
                  <span>{statusLabels[latest.status].toUpperCase()}</span>
                  <span>+{formatNumber(latest.points)}&nbsp;poin</span>
                </p>
              </div>
              <Link className="quote-go" href={`/setor?material=${latest.type}`}>
                Jual {wasteLabels[latest.type].toLowerCase()} lagi
              </Link>
            </>
          ) : (
            <>
              <p className="note">Belum ada tiket jual dari HP ini.</p>
              <Link className="quote-go" href="/setor">
                Buat tiket jual pertama
              </Link>
            </>
          )}
          <Saldo saldo={saldo} waiting={waiting} />
        </aside>
      </section>

      <section className="grid rows-block" aria-labelledby="board-heading">
        <div className="rail">
          <h2 id="board-heading">Papan harga</h2>
          <p>Poin per kg. Pilih baris untuk melihat harga dan&nbsp;grafiknya.</p>
        </div>
        <div className="rows chalk" role="group" aria-labelledby="board-heading">
          <div className="row row-head board-row" aria-hidden="true">
            <span>Material</span>
            <span className="r">Poin/kg</span>
            <span className="r">Dari kemarin</span>
            <span className="r">Sejak {formatDay(weekStart)}</span>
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
                <span className="r fig ago" data-since={formatDay(weekStart)}>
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

      <section className="grid rows-block" id="buku-tiket" aria-labelledby="book-heading">
        <div className="rail">
          <h2 id="book-heading">Buku tiket</h2>
          <p>Tiket jual dari HP ini. Poin masuk saldo setelah&nbsp;ditimbang.</p>
        </div>
        {book.length === 0 ? (
          <p className="rows empty">Belum ada tiket. Tiket jual pertama Anda muncul di sini.</p>
        ) : (
          <ol className="rows">
            {book.map((deposit) => (
              <li key={deposit.id} className="row book-row">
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
