'use client';

import { useState, type FormEvent } from 'react';
import { codeOf, materials } from '@/lib/market';
import { type WasteType, useTrashTreasureStore } from '@/lib/store';
import { formatDateTime, wasteLabels } from '@/lib/utils';

const statusLabels = {
  dijadwalkan: 'Dijadwalkan',
  diproses: 'Di jalan',
  selesai: 'Selesai',
} as const;

export default function JemputPage() {
  const pickups = useTrashTreasureStore((state) => state.pickups);
  const addPickup = useTrashTreasureStore((state) => state.addPickup);

  const [address, setAddress] = useState('');
  const [dateTime, setDateTime] = useState('');
  const [notes, setNotes] = useState('');
  const [selected, setSelected] = useState<WasteType[]>(['plastik', 'kertas']);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const missing = [
    address.trim() ? '' : 'alamat',
    dateTime ? '' : 'waktu',
    selected.length ? '' : 'jenis sampah',
  ].filter(Boolean);

  const toggle = (type: WasteType) => {
    setSaved(false);
    setSelected((current) => (current.includes(type) ? current.filter((item) => item !== type) : [...current, type]));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (missing.length) {
      setSaved(false);
      setError(`Belum lengkap: ${missing.join(', ')}.`);
      return;
    }
    addPickup({ address: address.trim(), date: new Date(dateTime).toISOString(), items: selected, notes: notes.trim() });
    setError('');
    setSaved(true);
    setAddress('');
    setDateTime('');
    setNotes('');
    setSelected(['plastik', 'kertas']);
  };

  return (
    <>
      <section className="grid order" aria-labelledby="pickup-title">
        <div className="order-side">
          <h1 id="pickup-title" className="page-title">
            Jemput sampah
          </h1>
          <p className="lede">
            Lebih dari 10 kg? Truk kami datang, timbang di tempat.
          </p>
        </div>

        <form className="order-main sheet" onSubmit={handleSubmit} noValidate>
          <div className="sheet-row">
            <label htmlFor="address" className="field-label">
              Alamat
            </label>
            <textarea
              id="address"
              className="field"
              rows={2}
              value={address}
              autoComplete="street-address"
              placeholder="Jl. Cihampelas 10, RT 03/RW 05, Bandung"
              onChange={(event) => {
                setAddress(event.target.value);
                setSaved(false);
              }}
            />
          </div>
          <div className="sheet-row">
            <label htmlFor="when" className="field-label">
              Waktu
            </label>
            <input
              id="when"
              className="field"
              type="datetime-local"
              min="2026-12-09T08:00"
              value={dateTime}
              onChange={(event) => {
                setDateTime(event.target.value);
                setSaved(false);
              }}
            />
          </div>
          <fieldset className="sheet-row">
            <legend className="field-label">Jenis</legend>
            <div className="toggles">
              {materials.map((material) => (
                <button
                  type="button"
                  key={material.type}
                  className="toggle"
                  aria-pressed={selected.includes(material.type)}
                  onClick={() => toggle(material.type)}
                >
                  <span className="code">{material.code}</span> {material.name}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="sheet-row">
            <label htmlFor="notes" className="field-label">
              Catatan
            </label>
            <textarea
              id="notes"
              className="field"
              rows={2}
              value={notes}
              placeholder="Dua karung di teras, pagar biru"
              onChange={(event) => setNotes(event.target.value)}
            />
          </div>
          <div className="sheet-row sheet-send">
            <span className="field-label">Kirim</span>
            <div>
              <button type="submit" className="go">
                Pesan jemput
              </button>
              {error ? (
                <p className="note note-bad" role="alert">
                  {error}
                </p>
              ) : (
                <p className={saved ? 'filled' : 'note'} role="status">
                  {saved
                    ? 'Jemput tercatat. Jadwalnya ada di baris paling atas di bawah.'
                    : 'Tersimpan di perangkat ini, tidak dikirim ke server.'}
                </p>
              )}
            </div>
          </div>
        </form>
      </section>

      <section className="grid rows-block" aria-labelledby="schedule-heading">
        <div className="rail">
          <h2 id="schedule-heading">Jadwal jemput</h2>
          <p>{pickups.length} pesanan</p>
        </div>
        {pickups.length === 0 ? (
          <p className="rows empty">Belum ada jadwal. Pesanan pertama muncul di sini.</p>
        ) : (
          <ol className="rows">
            {pickups.map((pickup) => (
              <li className="row pickup-row" key={pickup.id}>
                <span className="when">{formatDateTime(pickup.date)}</span>
                <span className="pickup-where">
                  {pickup.address}
                  {pickup.notes ? <span className="muted">{pickup.notes}</span> : null}
                </span>
                <span className="pickup-what">
                  {pickup.items.map((item) => (
                    <span key={item} title={wasteLabels[item]}>
                      {codeOf(item)}
                    </span>
                  ))}
                </span>
                <span className={`r state state-${pickup.status}`}>{statusLabels[pickup.status]}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
