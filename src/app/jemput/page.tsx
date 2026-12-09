'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { formatDateTime, wasteLabels } from '@/lib/utils';
import { type WasteType, useTrashTreasureStore } from '@/lib/store';
import { materials } from '@/lib/market';

const statusLabels = {
  dijadwalkan: 'Dijadwalkan',
  diproses: 'Diproses',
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

  const nextPickups = pickups.slice(0, 5);
  const itemPreview = useMemo(() => selected.map((item) => wasteLabels[item]).join(', '), [selected]);

  const toggleWasteType = (type: WasteType) => {
    setSelected((current) =>
      current.includes(type) ? current.filter((item) => item !== type) : [...current, type],
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!address || !dateTime || selected.length === 0) {
      setSaved(false);
      setError('Lengkapi alamat, tanggal, dan minimal satu jenis sampah.');
      return;
    }

    addPickup({
      address,
      date: new Date(dateTime).toISOString(),
      items: selected,
      notes,
    });

    setError('');
    setSaved(true);
    setAddress('');
    setDateTime('');
    setNotes('');
    setSelected(['plastik', 'kertas']);
  };

  return (
    <div className="wrap">
      <div className="page-head">
        <h1>Jemput sampah</h1>
        <p className="lede">Isi alamat dan waktu, tim jemput mengambil sampah terpilah di rumah Anda.</p>
      </div>

      <div className="split">
        <section aria-label="Form jadwal jemput">
          <form className="form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="address">Alamat lengkap</label>
              <textarea
                id="address"
                className="textarea"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                aria-describedby="address-hint"
                autoComplete="street-address"
              />
              <span id="address-hint" className="field-hint">
                Contoh: Jl. Cihampelas No. 10, RT 03/RW 05, Kota Bandung.
              </span>
            </div>

            <div className="form-row">
              <div className="field">
                <label htmlFor="dateTime">Tanggal dan waktu</label>
                <input
                  id="dateTime"
                  className="input"
                  type="datetime-local"
                  value={dateTime}
                  onChange={(event) => setDateTime(event.target.value)}
                />
              </div>

              <fieldset className="picker">
                <legend className="picker-legend">Jenis sampah</legend>
                <div className="chip-row">
                  {materials.map((material) => {
                    const active = selected.includes(material.type);
                    return (
                      <button
                        key={material.type}
                        type="button"
                        className="chip"
                        onClick={() => toggleWasteType(material.type)}
                        aria-pressed={active}
                      >
                        {material.name}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </div>

            <div className="field">
              <label htmlFor="notes">Catatan tambahan</label>
              <textarea
                id="notes"
                className="textarea"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                aria-describedby="notes-hint"
              />
              <span id="notes-hint" className="field-hint">
                Misalnya: ada kardus besar, akses parkir di depan rumah.
              </span>
            </div>

            <dl className="summary">
              <div className="summary-row">
                <dt>Alamat</dt>
                <dd>{address || '-'}</dd>
              </div>
              <div className="summary-row">
                <dt>Waktu</dt>
                <dd>{dateTime ? formatDateTime(new Date(dateTime).toISOString()) : '-'}</dd>
              </div>
              <div className="summary-row">
                <dt>Jenis</dt>
                <dd>{itemPreview || '-'}</dd>
              </div>
            </dl>

            {error ? (
              <p className="alert" role="alert">
                {error}
              </p>
            ) : null}

            <div className="form-submit">
              <button type="submit" className="btn btn-primary btn-block">
                Jadwalkan jemput
              </button>
              {saved ? (
                <p className="alert alert-ok" role="status">
                  Jemput sampah tercatat. Lihat di daftar jadwal sebelah ini.
                </p>
              ) : (
                <p className="form-note">Order tersimpan di perangkat ini, tidak dikirim ke server.</p>
              )}
            </div>
          </form>
        </section>

        <section>
          <div className="panel-head">
            <h2>Jadwal jemput</h2>
            <span>{pickups.length} order</span>
          </div>
          {nextPickups.length === 0 ? (
            <div className="well">
              <p className="well-title">Belum ada jadwal</p>
              <p className="well-line">Order pertama Anda akan muncul di sini setelah dikirim.</p>
            </div>
          ) : (
            <ul className="pickup-list">
              {nextPickups.map((pickup) => (
                <li className="pickup" key={pickup.id}>
                  <div className="pickup-top">
                    <span className="pickup-addr">{pickup.address}</span>
                    <span className={`status status-${pickup.status}`}>{statusLabels[pickup.status]}</span>
                  </div>
                  <span className="pickup-meta">{formatDateTime(pickup.date)}</span>
                  <div className="pickup-items">
                    {pickup.items.map((item) => (
                      <span className="pickup-item" key={item}>
                        {wasteLabels[item]}
                      </span>
                    ))}
                  </div>
                  {pickup.notes ? <p className="pickup-notes">{pickup.notes}</p> : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
