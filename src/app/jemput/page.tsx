'use client';

import { Check } from 'lucide-react';
import Link from 'next/link';
import { Fragment, useEffect, useState, type FormEvent } from 'react';
import { Disclosure } from '@/components/Disclosure';
import { F } from '@/components/F';
import { formatKg, formatNumber, materials } from '@/lib/market';
import { useNow } from '@/lib/now';
import { PICKUP_DONE_AFTER, type Pickup, type PickupStatus, type WasteType, useTrashTreasureStore } from '@/lib/store';
import { MIN_PICKUP_KG, POINT_RUPIAH } from '@/lib/ticket';
import { formatDateTime, isoDay, wasteLabels } from '@/lib/utils';

const slots = ['08.00', '10.00', '13.00', '15.00'];
const weekdays = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const MIN_ADDRESS = 12;
const MAX_NOTES = 160;

const statusLabels = {
  dijadwalkan: 'Terjadwal',
  diproses: 'Petugas di jalan',
  selesai: 'Selesai',
} as const;

const LEAD_MINUTES = 60;
const ROAD_BEFORE = 30 * 60000;
const MAX_PICK_KG = 500;

const statusAt = (pickup: Pickup, now: Date): PickupStatus => {
  if (pickup.status === 'selesai') return 'selesai';
  const at = new Date(pickup.date).getTime();
  const t = now.getTime();
  if (t < at - ROAD_BEFORE) return 'dijadwalkan';
  if (t <= at + PICKUP_DONE_AFTER) return 'diproses';
  return 'selesai';
};

const statusNote = (status: PickupStatus, pickup: Pickup, now: Date) => {
  const at = new Date(pickup.date).getTime();
  if (status === 'dijadwalkan') {
    const hours = Math.round((at - now.getTime()) / 3600000);
    return hours < 24 ? `${Math.max(1, hours)} jam lagi` : `${Math.round(hours / 24)} hari lagi`;
  }
  if (status === 'diproses') return 'Siapkan karung di depan rumah';
  if (pickup.points) return `+${formatNumber(pickup.points)} poin masuk saldo`;
  return 'Ditimbang petugas, poin dihitung di TPS';
};

type Field = 'address' | 'day' | 'slot' | 'items' | 'kg';

const readKg = (value: string) => {
  const text = value.trim();
  if (text === '') return { kg: 0, problem: 'isi perkiraan berat' };
  if (/^\d+\.\d+$/.test(text)) return { kg: 0, problem: `pakai koma: ${text.replace('.', ',')}` };
  if (!/^\d+(,\d+)?$/.test(text)) return { kg: 0, problem: 'hanya angka, contoh 2,5' };
  const kg = Number(text.replace(',', '.'));
  if (kg <= 0) return { kg: 0, problem: 'harus lebih dari 0' };
  if (kg > MAX_PICK_KG) return { kg: 0, problem: `maksimal ${MAX_PICK_KG} kg` };
  return { kg, problem: '' };
};

const minuteOf = (slot: string) => Number(slot.slice(0, 2)) * 60 + Number(slot.slice(3, 5));
const wibMinute = (date: Date) => {
  const [hour, minute] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .format(date)
    .split(':')
    .map(Number);
  return hour * 60 + minute;
};
const slotPassed = (slot: string, now: Date) => minuteOf(slot) - wibMinute(now) < LEAD_MINUTES;

const dayChips = (from: Date) => {
  const chips: { value: string; weekday: string; day: string; month: string }[] = [];
  const skipToday = slots.every((slot) => slotPassed(slot, from));
  for (let offset = skipToday ? 1 : 0; chips.length < 6 && offset < 14; offset += 1) {
    const date = new Date(from.getTime() + offset * 86400000);
    const value = isoDay(date);
    const parsed = new Date(`${value}T12:00:00Z`);
    if (parsed.getUTCDay() === 0) continue;
    chips.push({
      value,
      weekday: weekdays[parsed.getUTCDay()],
      day: String(parsed.getUTCDate()),
      month: new Intl.DateTimeFormat('id-ID', { timeZone: 'UTC', month: 'short' }).format(parsed),
    });
  }
  return chips;
};

export default function JemputPage() {
  const pickups = useTrashTreasureStore((state) => state.pickups);
  const addPickup = useTrashTreasureStore((state) => state.addPickup);
  const cancelPickup = useTrashTreasureStore((state) => state.cancelPickup);
  const now = useNow();
  const days = dayChips(now);
  const todayValue = isoDay(now);

  const [address, setAddress] = useState('');
  const [day, setDay] = useState('');
  const [slot, setSlot] = useState('');
  const [notes, setNotes] = useState('');
  const [selected, setSelected] = useState<WasteType[]>([]);
  const [weights, setWeights] = useState<Partial<Record<WasteType, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [saved, setSaved] = useState('');
  const [confirming, setConfirming] = useState('');
  const touch = (field: Field) => setTouched((current) => (current[field] ? current : { ...current, [field]: true }));

  const slotOff = (time: string) => day === todayValue && slotPassed(time, now);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const match = materials.find((item) => item.type === query.get('material'));
    if (!match) return;
    const kg = query.get('kg') ?? '';
    setSelected([match.type]);
    if (kg) {
      setWeights({ [match.type]: kg });
      setTouched({ kg: true });
    }
  }, []);

  useEffect(() => {
    if (day && !days.some((chip) => chip.value === day)) setDay('');
    if (slot && slotOff(slot)) setSlot('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day, now]);

  const addressProblem = !address.trim()
    ? 'Alamat belum diisi. Tulis jalan, nomor, dan kota.'
    : address.trim().length < MIN_ADDRESS
      ? 'Alamat terlalu pendek. Tulis jalan, nomor, dan kota.'
      : '';
  const itemsProblem = selected.length ? '' : 'Pilih minimal satu jenis sampah.';
  const sack = materials
    .filter((material) => selected.includes(material.type))
    .map((material) => {
      const read = readKg(weights[material.type] ?? '');
      return { ...material, kg: read.kg, problem: read.problem, points: Math.round(read.kg * material.rate) };
    });
  const badKg = sack.find((item) => item.problem);
  const totalKg = Math.round(sack.reduce((sum, item) => sum + item.kg, 0) * 10) / 10;
  const totalPoints = sack.reduce((sum, item) => sum + item.points, 0);
  const shortKg = Math.max(0, Math.round((MIN_PICKUP_KG - totalKg) * 10) / 10);
  const kgProblem = !selected.length
    ? ''
    : badKg
      ? `Berat ${badKg.name.toLowerCase()}: ${badKg.problem}.`
      : shortKg > 0
        ? `Kurang ${formatKg(shortKg)} lagi untuk dijemput. Minimal ${MIN_PICKUP_KG} kg.`
        : '';
  const heaviest = [...sack].sort((a, b) => b.kg - a.kg)[0];
  const missing = [
    addressProblem ? 'alamat' : '',
    day ? '' : 'tanggal',
    slot ? '' : 'jam',
    itemsProblem ? 'jenis sampah' : '',
    kgProblem ? (badKg ? 'berat tiap jenis' : `berat minimal ${MIN_PICKUP_KG} kg`) : '',
  ].filter(Boolean);
  const ready = missing.length === 0;
  const started = Object.keys(touched).length > 0 || Boolean(address || day || slot || notes || selected.length);
  const scale = Math.max(MIN_PICKUP_KG * 1.5, totalKg);

  const toggle = (type: WasteType) => {
    setSaved('');
    touch('items');
    setSelected((current) => (current.includes(type) ? current.filter((item) => item !== type) : [...current, type]));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({ address: true, day: true, slot: true, items: true, kg: true });
    if (!ready) {
      const first = addressProblem
        ? '#address'
        : !day
          ? 'input[name="day"]'
          : !slot
            ? 'input[name="slot"]:not(:disabled)'
            : itemsProblem
              ? '.toggles-items input'
              : kgProblem
                ? `#kg-${(badKg ?? sack[0]).type}`
                : null;
      if (first) document.querySelector<HTMLElement>(first)?.focus();
      return;
    }
    const kg = Object.fromEntries(sack.map((item) => [item.type, item.kg]));
    const made = addPickup({ address: address.trim(), date: new Date(`${day}T${slot.replace('.', ':')}:00+07:00`).toISOString(), items: selected, kg, notes: notes.trim() });
    setSaved(`Tiket jemput tercatat untuk ${formatDateTime(made.date)}, ${formatKg(totalKg)}, sekitar ${formatNumber(totalPoints)} poin.`);
    setAddress('');
    setDay('');
    setSlot('');
    setNotes('');
    setSelected([]);
    setWeights({});
    setTouched({});
    window.setTimeout(() => {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.getElementById('pickup-made')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
    }, 0);
  };

  const ordered = pickups
    .map((pickup) => ({ pickup, status: statusAt(pickup, now) }))
    .sort((a, b) => {
      const doneA = a.status === 'selesai';
      const doneB = b.status === 'selesai';
      if (doneA !== doneB) return doneA ? 1 : -1;
      const gap = new Date(a.pickup.date).getTime() - new Date(b.pickup.date).getTime();
      return doneA ? -gap : gap;
    });
  const upcoming = ordered.filter((item) => item.status !== 'selesai').length;
  const done = ordered.length - upcoming;

  return (
    <>
      <section className="grid order" aria-labelledby="pickup-title">
        <div className="order-side">
          <h1 id="pickup-title" className="page-title">
            Tiket jemput
          </h1>
          <p className="lede">
            Mulai <F>{MIN_PICKUP_KG}</F> kg, ditimbang di tempat. Kurang dari itu, antar sendiri.
          </p>
          <ul className="facts">
            <li>
              <span>Jam jemput</span>
              <F>08.00 sampai 16.00&nbsp;WIB</F>
            </li>
            <li>
              <span>Hari</span>
              <span>Senin sampai Sabtu</span>
            </li>
            <li>
              <span>Wilayah</span>
              <span>Bandung dan Cimahi</span>
            </li>
          </ul>
        </div>

        <form className="order-main sheet" onSubmit={handleSubmit} noValidate>
          <div className="sheet-row">
            <label htmlFor="address" className="field-label">
              Alamat jemput
            </label>
            <div>
              <textarea
                id="address"
                className="field"
                rows={2}
                value={address}
                autoComplete="street-address"
                placeholder="Jl. Cihampelas 10, RT 03/RW 05, Bandung"
                aria-invalid={touched.address && addressProblem ? true : undefined}
                aria-describedby="address-note"
                onChange={(event) => {
                  setAddress(event.target.value);
                  setSaved('');
                }}
                onBlur={() => touch('address')}
              />
              <p id="address-note" className={touched.address && addressProblem ? 'note note-bad' : 'note'} role={touched.address && addressProblem ? 'alert' : undefined}>
                {touched.address && addressProblem ? addressProblem : 'Alamat lengkap dengan RT/RW supaya petugas tidak salah rumah.'}
              </p>
            </div>
          </div>

          <fieldset className="sheet-row">
            <legend className="field-label">Tanggal jemput</legend>
            <div className="day-field">
              <div className="toggles toggles-days" role="radiogroup" aria-label="Tanggal jemput">
                {days.map((chip) => (
                  <label className="toggle toggle-day" key={chip.value}>
                    <input
                      type="radio"
                      name="day"
                      value={chip.value}
                      checked={day === chip.value}
                      onChange={() => {
                        setDay(chip.value);
                        setSaved('');
                      }}
                      onBlur={(event) => {
                        if (!event.currentTarget.closest('.toggles-days')?.contains(event.relatedTarget as Node | null)) touch('day');
                      }}
                    />
                    <span className="toggle-top">{chip.weekday}</span>
                    <span className="fig toggle-main">
                      {chip.day} {chip.month}
                    </span>
                  </label>
                ))}
              </div>
              <p className={touched.day && !day ? 'note note-bad' : 'note'}>
                {touched.day && !day ? 'Pilih tanggal jemput.' : 'Enam hari kerja ke depan. Minggu libur.'}
              </p>
            </div>
          </fieldset>

          <fieldset className="sheet-row">
            <legend className="field-label">Jam jemput</legend>
            <div>
              <div className="toggles toggles-slots" role="radiogroup" aria-label="Jam jemput">
                {slots.map((time) => (
                  <label className={slotOff(time) ? 'toggle is-off' : 'toggle'} key={time}>
                    <input
                      type="radio"
                      name="slot"
                      value={time}
                      checked={slot === time}
                      disabled={slotOff(time)}
                      onChange={() => {
                        setSlot(time);
                        setSaved('');
                      }}
                      onBlur={(event) => {
                        if (!event.currentTarget.closest('.toggles-slots')?.contains(event.relatedTarget as Node | null)) touch('slot');
                      }}
                    />
                    <span className="fig toggle-main">{time}</span>
                  </label>
                ))}
              </div>
              {touched.slot && !slot ? <p className="note note-bad">Pilih jam jemput.</p> : null}
            </div>
          </fieldset>

          <fieldset className="sheet-row">
            <legend className="field-label">Jenis sampah</legend>
            <div>
              <div className="toggles toggles-items">
                {materials.map((material) => (
                  <label className="toggle" key={material.type}>
                    <input
                      type="checkbox"
                      checked={selected.includes(material.type)}
                      onChange={() => toggle(material.type)}
                      onBlur={(event) => {
                        if (!event.currentTarget.closest('.toggles-items')?.contains(event.relatedTarget as Node | null)) touch('items');
                      }}
                    />
                    <span className="toggle-main">{material.name}</span>
                  </label>
                ))}
              </div>
              <p className={touched.items && itemsProblem ? 'note note-bad' : 'note'}>
                {touched.items && itemsProblem ? itemsProblem : 'Boleh lebih dari satu. Isi perkiraan berat tiap jenis di bawahnya.'}
              </p>
            </div>
          </fieldset>

          {selected.length ? (
            <fieldset className="sheet-row">
              <legend className="field-label">Isi karung</legend>
              <div className="sack">
                <div className="sack-weights">
                  {sack.map((item) => {
                    const bad = Boolean(touched.kg && item.problem);
                    return (
                      <label className="sack-weight" key={item.type} htmlFor={`kg-${item.type}`}>
                        <span className="sack-name">{item.name}</span>
                        <span className="sack-input">
                          <input
                            id={`kg-${item.type}`}
                            className="field fig"
                            inputMode="decimal"
                            autoComplete="off"
                            placeholder="0"
                            value={weights[item.type] ?? ''}
                            aria-invalid={bad ? true : undefined}
                            aria-describedby="sack-note"
                            onChange={(event) => {
                              setWeights((current) => ({ ...current, [item.type]: event.target.value }));
                              setSaved('');
                            }}
                            onBlur={() => touch('kg')}
                          />
                          <span className="sack-unit">kg</span>
                        </span>
                        <span className="sack-pts fig">{item.kg ? `${formatNumber(item.points)} poin` : `${item.rate} poin/kg`}</span>
                      </label>
                    );
                  })}
                </div>

                <div className="sack-bar" role="img" aria-label={`Isi karung ${formatKg(totalKg)} dari batas jemput ${MIN_PICKUP_KG} kg`}>
                  {sack.map((item) =>
                    item.kg ? <span key={item.type} className={`sack-fill sack-${item.type}`} style={{ width: `${(item.kg / scale) * 100}%` }} /> : null,
                  )}
                  <span className="sack-line" style={{ left: `${(MIN_PICKUP_KG / scale) * 100}%` }}>
                    <span>{MIN_PICKUP_KG} kg</span>
                  </span>
                </div>

                <p className="sack-sum">
                  <span className="fig">{formatKg(totalKg)}</span>
                  <span>
                    sekitar <F>{formatNumber(totalPoints)}</F>&nbsp;poin, setara <F>Rp&nbsp;{formatNumber(totalPoints * POINT_RUPIAH)}</F> dengan harga hari ini.
                  </span>
                </p>
                <p id="sack-note" className={touched.kg && kgProblem ? 'note note-bad' : 'note'} role={touched.kg && kgProblem ? 'alert' : undefined}>
                  {touched.kg && kgProblem
                    ? kgProblem
                    : shortKg > 0 && totalKg > 0
                      ? `Kurang ${formatKg(shortKg)} lagi untuk dijemput. Pasti setelah ditimbang petugas.`
                      : totalKg >= MIN_PICKUP_KG
                        ? 'Cukup untuk dijemput. Angka pasti setelah ditimbang petugas.'
                        : `Petugas menjemput mulai ${MIN_PICKUP_KG} kg.`}
                </p>
                {shortKg > 0 && totalKg > 0 && !badKg && heaviest ? (
                  <p className="note">
                    Belum sampai {MIN_PICKUP_KG} kg?{' '}
                    <Link className="inline-link" href={`/setor?material=${heaviest.type}&kg=${String(heaviest.kg).replace('.', ',')}`}>
                      Antar sendiri {formatKg(heaviest.kg)} {heaviest.name.toLowerCase()} ke TPS
                    </Link>
                    .
                  </p>
                ) : null}
              </div>
            </fieldset>
          ) : null}

          <div className="sheet-row">
            <label htmlFor="notes" className="field-label">
              Catatan untuk petugas
            </label>
            <div>
              <textarea
                id="notes"
                className="field"
                rows={2}
                maxLength={MAX_NOTES}
                value={notes}
                placeholder="Dua karung di teras, pagar biru"
                aria-describedby="notes-note"
                onChange={(event) => setNotes(event.target.value)}
              />
              <p id="notes-note" className="note">
                Boleh dikosongkan. <F>{notes.length}</F> dari <F>{MAX_NOTES}</F> huruf.
              </p>
            </div>
          </div>

          <div className={ready ? 'sheet-row sheet-send is-ready' : 'sheet-row sheet-send'}>
            <span className="field-label" aria-hidden="true" />
            <div className="send-bar">
              <button type="submit" className="go" aria-describedby="send-reason">
                Buat tiket jemput
              </button>
              <p id="send-reason" className={ready || !started ? 'note' : 'note note-reason'} role="status">
                {ready
                  ? 'Semua terisi. Tiket jemput siap dibuat.'
                  : started
                    ? `Belum bisa dibuat. Lengkapi dulu: ${missing.join(', ')}.`
                    : 'Isi alamat, tanggal, jam, dan jenis sampah di atas.'}
              </p>
            </div>
          </div>
          <div className="sheet-row">
            <span className="field-label" aria-hidden="true" />
            <div className="send-after">
              {saved ? (
                <p className="made" role="status" id="pickup-made">
                  <Check size={20} aria-hidden="true" />
                  <span>{saved} Daftar tiket ada di bawah.</span>
                </p>
              ) : null}
              <Disclosure title="Belum terkirim ke petugas.">
                Tiket jemput hanya tersimpan di HP ini. Jemputan baru pasti setelah petugas TPS menghubungi Anda.
              </Disclosure>
            </div>
          </div>
        </form>
      </section>

      <section className="grid rows-block" aria-labelledby="schedule-heading">
        <div className="rail">
          <h2 id="schedule-heading">Riwayat jemput</h2>
          <p>
            {upcoming > 0 ? (
              <>
                <F>{upcoming}</F> akan datang, yang terdekat di atas.
                {done > 0 ? (
                  <>
                    {' '}
                    <F>{done}</F> selesai di bawahnya.
                  </>
                ) : null}
              </>
            ) : done > 0 ? (
              <>
                Belum ada jadwal berikutnya. <F>{done}</F> tiket sudah selesai.
              </>
            ) : null}{' '}
            Status ikut jam WIB.
          </p>
        </div>
        {ordered.length === 0 ? (
          <p className="rows empty">Belum ada tiket jemput. Tiket pertama Anda muncul di sini.</p>
        ) : (
          <ol className="rows">
            {ordered.map(({ pickup, status }, index) => {
              const firstDone = status === 'selesai' && (index === 0 || ordered[index - 1].status !== 'selesai');
              const kgTotal = pickup.kg ? Object.values(pickup.kg).reduce((sum, value) => sum + (value ?? 0), 0) : 0;
              return (
                <Fragment key={pickup.id}>
                {firstDone ? (
                  <li className="row rows-label">
                    Selesai
                  </li>
                ) : null}
                <li className={status === 'selesai' ? 'row pickup-row is-past' : 'row pickup-row'}>
                  <span className="when fig">{formatDateTime(pickup.date)}</span>
                  <span className="pickup-where">
                    {pickup.address}
                    {pickup.notes ? <span className="muted">{pickup.notes}</span> : null}
                  </span>
                  <span className="pickup-what">
                    {pickup.items.map((item) => (pickup.kg?.[item] ? `${wasteLabels[item]} ${formatKg(pickup.kg[item] ?? 0)}` : wasteLabels[item])).join(', ')}
                    {kgTotal ? <span className="muted">Total {formatKg(kgTotal)}</span> : null}
                  </span>
                  <span className={`r state state-${status}`}>
                    {statusLabels[status]}
                    <span className="state-note">{statusNote(status, pickup, now)}</span>
                  </span>
                  <span className="pickup-act">
                    {status === 'dijadwalkan' ? (
                      confirming === pickup.id ? (
                        <span className="confirm" role="group" aria-label="Konfirmasi batal">
                          <button
                            type="button"
                            className="kill"
                            onClick={() => {
                              cancelPickup(pickup.id);
                              setConfirming('');
                            }}
                          >
                            Ya, batalkan
                          </button>
                          <button type="button" className="keep" onClick={() => setConfirming('')}>
                            Tidak
                          </button>
                        </span>
                      ) : (
                        <button type="button" className="kill kill-quiet" onClick={() => setConfirming(pickup.id)}>
                          Batalkan tiket
                        </button>
                      )
                    ) : null}
                  </span>
                </li>
                </Fragment>
              );
            })}
          </ol>
        )}
      </section>
    </>
  );
}
