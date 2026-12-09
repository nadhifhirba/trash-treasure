'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { materials } from '@/lib/market';
import { type WasteType, useTrashTreasureStore } from '@/lib/store';
import { formatDateTime, wasteLabels } from '@/lib/utils';

const slots = ['08.00', '10.00', '13.00', '15.00'];

const statusLabels = {
  dijadwalkan: 'Dijadwalkan',
  diproses: 'Di jalan',
  selesai: 'Selesai',
} as const;

export default function JemputPage() {
  const pickups = useTrashTreasureStore((state) => state.pickups);
  const addPickup = useTrashTreasureStore((state) => state.addPickup);

  const [address, setAddress] = useState('');
  const [day, setDay] = useState('');
  const [slot, setSlot] = useState('');
  const [today, setToday] = useState('2026-12-09');
  const [notes, setNotes] = useState('');
  const [selected, setSelected] = useState<WasteType[]>(['plastik', 'kertas']);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    setToday(`${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`);
  }, []);

  const missing = [
    address.trim() ? '' : 'alamat',
    day && slot ? '' : 'tanggal dan jam',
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
    addPickup({ address: address.trim(), date: new Date(`${day}T${slot.replace('.', ':')}`).toISOString(), items: selected, notes: notes.trim() });
    setError('');
    setSaved(true);
    setAddress('');
    setDay('');
    setSlot('');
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
            Lebih dari 10 kg? Jadwalkan jemputan, ditimbang di tempat.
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
              Tanggal dan jam
            </label>
            <div className="when-pick">
              <input
                id="when"
                className="field field-date fig"
                type="date"
                min={today}
                value={day}
                onChange={(event) => {
                  setDay(event.target.value);
                  setSaved(false);
                }}
              />
              <div className="toggles" role="group" aria-label="Jam jemput, sesi 08.00 sampai 16.00 WIB">
                {slots.map((time) => (
                  <button
                    type="button"
                    key={time}
                    className="toggle fig"
                    aria-pressed={slot === time}
                    onClick={() => {
                      setSlot(time);
                      setSaved(false);
                    }}
                  >
                    {slot === time ? '✓ ' : ''}
                    {time}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <fieldset className="sheet-row">
            <legend className="field-label">Jenis sampah, boleh lebih dari satu</legend>
            <div className="toggles">
              {materials.map((material) => (
                <button
                  type="button"
                  key={material.type}
                  className="toggle"
                  aria-pressed={selected.includes(material.type)}
                  onClick={() => toggle(material.type)}
                >
                  {selected.includes(material.type) ? '✓ ' : ''}
                  {material.name}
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
            <span className="field-label">Pesan</span>
            <div>
              <p className="note">Pesanan belum terkirim ke petugas, hanya tercatat di HP ini.</p>
              <button type="submit" className="go">
                Catat jadwal jemput
              </button>
              {error ? (
                <p className="note note-bad" role="alert">
                  {error}
                </p>
              ) : (
                <p className={saved ? 'filled' : 'note'} role="status">
                  {saved
                    ? 'Jadwal tercatat. Lihat daftar jadwal di bawah.'
                    : 'Jam jemput hanya dalam sesi 08.00 sampai 16.00 WIB. Di bawah 10 kg, antar sendiri ke TPS.'}
                </p>
              )}
            </div>
          </div>
        </form>
      </section>

      <section className="grid rows-block at-main" aria-labelledby="schedule-heading">
        <div className="rail">
          <h2 id="schedule-heading">Jadwal jemput</h2>
          <p>{pickups.length} pesanan</p>
        </div>
        {pickups.length === 0 ? (
          <p className="rows empty">Belum ada jadwal. Pesanan pertama muncul di sini.</p>
        ) : (
          <ol className="rows">
            {[...pickups]
              .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
              .map((pickup) => (
              <li className="row pickup-row" key={pickup.id}>
                <span className="when">{formatDateTime(pickup.date)}</span>
                <span className="pickup-where">
                  {pickup.address}
                  {pickup.notes ? <span className="muted">{pickup.notes}</span> : null}
                </span>
                <span className="pickup-what">
                  {pickup.items.map((item) => wasteLabels[item]).join(', ')}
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
