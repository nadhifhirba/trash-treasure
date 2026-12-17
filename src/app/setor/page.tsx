'use client';

import Link from 'next/link';
import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Disclosure } from '@/components/Disclosure';
import { F } from '@/components/F';
import { Nota } from '@/components/Nota';
import { Saldo } from '@/components/Saldo';
import { useHydrated } from '@/lib/hydrated';
import { formatKg, formatNumber, materials } from '@/lib/market';
import { tpsClosed, useNow } from '@/lib/now';
import { type WasteType, useTrashTreasureStore } from '@/lib/store';
import { MAX_KG, POINT_RUPIAH, checkKg, parseKg, useTicket } from '@/lib/ticket';
import { formatShortDate } from '@/lib/utils';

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
    text: 'Berat yang Anda isi di tiket dicocokkan dengan timbangan TPS. Selisih di bawah 0,2\u00a0kg dibulatkan ke angka TPS.',
  },
  {
    title: 'Alamat TPS',
    text: 'TPS Bank Sampah Bursa Sampah, Jl. Hijau Lestari No. 21, Bandung. Senin sampai Sabtu, 08.00 sampai 16.00\u00a0WIB.',
  },
];

const step = (value: string, delta: number) => {
  const next = Math.min(MAX_KG, Math.max(0.5, Math.round((parseKg(value) + delta) * 10) / 10));
  return String(next).replace('.', ',');
};

export default function JualPage() {
  const saldo = useTrashTreasureStore((state) => state.userPoints);
  const deposits = useTrashTreasureStore((state) => state.deposits);
  const waiting = deposits.filter((deposit) => deposit.status !== 'selesai').reduce((sum, deposit) => sum + deposit.points, 0);
  const [type, setType] = useState<WasteType>('plastik');
  const ticket = useTicket(type);
  const material = materials.find((item) => item.type === type) ?? materials[0];
  const now = useNow();

  const hydrated = useHydrated();

  useEffect(() => {
    if (!hydrated) return;
    const state = useTrashTreasureStore.getState();
    const last = state.deposits.find((deposit) => deposit.id === state.lastTicketId);
    const query = new URLSearchParams(window.location.search);
    const requested = query.get('material');
    const match = materials.find((item) => item.type === requested);
    const kg = query.get('kg');
    if (match) {
      setType(match.type);
      if (last && (last.type !== match.type || kg)) state.clearLastTicket();
      if (kg && checkKg(kg).problem === '') ticket.setWeightRaw(kg);
    } else if (last) {
      setType(last.type);
      ticket.setWeightRaw(String(last.weight_kg).replace('.', ','));
    }
  }, [hydrated]);

  useEffect(() => {
    if (!ticket.madeAt) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nota = document.querySelector<HTMLElement>('.order-right .nota');
    const target = nota && nota.offsetParent && window.innerWidth <= 820 ? nota : document.getElementById('sell-made');
    target?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
  }, [ticket.madeAt]);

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
                <span>{item.name}</span>
                <span className="fig r">{item.rate}</span>
              </button>
            ))}
          </fieldset>
          <section className="prep-side" aria-labelledby="prep-side-heading">
            <h2 id="prep-side-heading" className="field-label">
              Sebelum ke TPS
            </h2>
            <ul className="prep-list">
              {prep.map((item) => (
                <li key={item.title}>
                  <span className="prep-title">{item.title}</span>
                  <span className="prep-text">{item.text}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="order-main">
          <div className="order-left">
            <p className={ticket.valid ? 'order-total' : 'order-total is-empty'} aria-live="polite">
              {ticket.valid ? (
                <>
                  <span className="fig">+{formatNumber(ticket.estimate)}</span>
                  <span className="quote-unit">poin</span>
                </>
              ) : (
                <span className="order-wait">{ticket.weight.trim() === '' ? 'Isi berat' : 'Cek berat'}</span>
              )}
            </p>
            <p className="quote-meta">
              {ticket.valid ? (
                <>
                  <F>{formatKg(ticket.kg)}</F> {material.name.toLowerCase()} ×{' '}
                  <F>{material.rate}</F>&nbsp;poin/kg, setara <F>Rp&nbsp;{formatNumber(ticket.estimate * POINT_RUPIAH)}</F>.
                </>
              ) : (
                <>
                  Poin muncul setelah berat benar. {material.name} <F>{material.rate}</F>&nbsp;poin/kg.
                </>
              )}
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
                  disabled={parseKg(ticket.weight) <= 0.5}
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
                  disabled={parseKg(ticket.weight) + 0.5 > MAX_KG}
                  onClick={() => ticket.setWeight(step(ticket.weight, 0.5))}
                >
                  +
                </button>
              </div>
              <p id="weight-note" className={ticket.problem ? 'note note-bad' : 'note'} role={ticket.problem ? 'alert' : undefined}>
                {ticket.problem ? (
                  ticket.problem.endsWith('pakai tiket jemput.') ? (
                    <>
                      {ticket.problem.slice(0, -'tiket jemput.'.length)}
                      <Link href={`/jemput?material=${type}&kg=${encodeURIComponent(ticket.weight.trim())}`}>tiket jemput</Link>.
                    </>
                  ) : (
                    ticket.problem
                  )
                ) : (
                  <>
                    Maksimal <F>{MAX_KG}</F> kg sekali antar. Pakai koma: <F>2,5</F>.
                  </>
                )}
              </p>
            </div>

            {ticket.filled ? (
              <button
                type="button"
                className="go go-wide"
                onClick={() => {
                  ticket.clear();
                  document.getElementById('weight')?.focus();
                }}
              >
                Buat tiket jual lagi
              </button>
            ) : (
              <button
                type="submit"
                className="go go-wide"
                disabled={!ticket.valid}
                aria-describedby={ticket.valid ? undefined : 'weight-note'}
              >
                Buat tiket jual {ticket.valid ? `${formatKg(ticket.kg)} ${material.name.toLowerCase()}` : material.name.toLowerCase()}
              </button>
            )}
            {tpsClosed(now) && !ticket.filled ? (
              <p className="note tps-open">
                TPS buka Senin <F>08.00</F>&nbsp;WIB. Tiket bisa dibuat sekarang, sampahnya ditimbang mulai Senin.
              </p>
            ) : null}
            {ticket.filled ? (
              <p className="note" id="sell-reason">
                Tiket {ticket.filled.no} sudah dibuat. Ganti berat atau material untuk tiket berikutnya.
              </p>
            ) : null}

            <div className={ticket.filled ? 'made' : 'made made-off'} role="status" id="sell-made">
              {ticket.filled ? (
                <>
                  <Check size={20} aria-hidden="true" />
                  <div className="made-body">
                    <p>
                      Tiket <F>{ticket.filled.no}</F> tercatat. <F>+{formatNumber(ticket.filled.points)}</F>&nbsp;poin masuk saldo setelah ditimbang di TPS. Saldo tetap{' '}
                      <F>{formatNumber(saldo)}</F>&nbsp;poin sampai saat itu.
                    </p>
                    <p className="made-note">
                      Belum terkirim ke petugas. Tiket hanya tersimpan di HP ini, jadi bawa sampahnya ke TPS untuk ditimbang.
                    </p>
                    <Link className="inline-link" href="/#buku-tiket">
                      Lihat di buku tiket
                    </Link>
                  </div>
                </>
              ) : null}
            </div>
            {ticket.filled ? null : (
              <Disclosure title="Belum terkirim ke petugas.">
                Tiket hanya tersimpan di HP ini. Bawa sampah ke TPS; berat di tiket dicocokkan dengan timbangan, poin masuk saldo setelah ditimbang.
              </Disclosure>
            )}
            <Saldo saldo={saldo} waiting={waiting} />
          </div>

          <div className="order-right">
            <Nota
              name={material.name}
              kg={ticket.filled ? ticket.filled.weight_kg : ticket.shownKg}
              rate={material.rate}
              points={ticket.filled ? ticket.filled.points : ticket.estimate}
              stamped={Boolean(ticket.filled)}
              no={ticket.filled ? ticket.filled.no : null}
              when={formatShortDate(ticket.filled ? new Date(ticket.filled.date) : now)}
              blank={!ticket.filled && !ticket.valid}
            />
          </div>
        </div>
      </form>

      <section className="grid rows-block prep-bottom" aria-labelledby="prep-heading">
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
        </ul>
      </section>
    </>
  );
}
