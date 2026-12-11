'use client';

import { Check } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Disclosure } from '@/components/Disclosure';
import { F } from '@/components/F';
import { formatNumber, materials } from '@/lib/market';
import { useNow } from '@/lib/now';
import { type WasteType, useTrashTreasureStore } from '@/lib/store';
import { MIN_PICKUP_KG } from '@/lib/ticket';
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
  const [touched, setTouched] = useState(false);
  const [saved, setSaved] = useState('');
  const [confirming, setConfirming] = useState('');

  const slotOff = (time: string) => day === todayValue && slotPassed(time, now);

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
  const missing = [addressProblem ? 'alamat' : '', itemsProblem ? 'jenis sampah' : '', day ? '' : 'tanggal', slot ? '' : 'jam'].filter(Boolean);
  const ready = missing.length === 0;

  const rates = selected.map((type) => materials.find((item) => item.type === type)?.rate ?? 0);
  const low = rates.length ? Math.min(...rates) * MIN_PICKUP_KG : 0;
  const high = rates.length ? Math.max(...rates) * MIN_PICKUP_KG : 0;

  const toggle = (type: WasteType) => {
    setSaved('');
    setSelected((current) => (current.includes(type) ? current.filter((item) => item !== type) : [...current, type]));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (!ready) return;
    const made = addPickup({ address: address.trim(), date: new Date(`${day}T${slot.replace('.', ':')}:00+07:00`).toISOString(), items: selected, notes: notes.trim() });
    setSaved(`Tiket jemput tercatat untuk ${formatDateTime(made.date)}.`);
    setAddress('');
    setDay('');
    setSlot('');
    setNotes('');
    setSelected([]);
    setTouched(false);
  };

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
                aria-invalid={touched && addressProblem ? true : undefined}
                aria-describedby="address-note"
                onChange={(event) => {
                  setAddress(event.target.value);
                  setSaved('');
                }}
                onBlur={() => setTouched(true)}
              />
              <p id="address-note" className={touched && addressProblem ? 'note note-bad' : 'note'} role={touched && addressProblem ? 'alert' : undefined}>
                {touched && addressProblem ? addressProblem : 'Alamat lengkap dengan RT/RW supaya petugas tidak salah rumah.'}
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
                    />
                    <span className="toggle-top">{chip.weekday}</span>
                    <span className="fig toggle-main">
                      {chip.day} {chip.month}
                    </span>
                  </label>
                ))}
              </div>
              <p className={touched && !day ? 'note note-bad' : 'note'}>
                {touched && !day ? 'Pilih tanggal jemput.' : 'Enam hari kerja ke depan. Minggu libur.'}
              </p>
            </div>
          </fieldset>

          <fieldset className="sheet-row">
            <legend className="field-label">Jam jemput</legend>
            <div>
              <div className="toggles" role="radiogroup" aria-label="Jam jemput">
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
                    />
                    <span className="fig toggle-main">{time}</span>
                  </label>
                ))}
              </div>
              <p className={touched && !slot ? 'note note-bad' : 'note'}>
                {touched && !slot ? 'Pilih jam jemput.' : 'Untuk hari ini, jam yang sudah lewat atau kurang dari satu jam lagi tidak bisa dipilih.'}
              </p>
            </div>
          </fieldset>

          <fieldset className="sheet-row">
            <legend className="field-label">Jenis sampah</legend>
            <div>
              <div className="toggles">
                {materials.map((material) => (
                  <label className="toggle" key={material.type}>
                    <input type="checkbox" checked={selected.includes(material.type)} onChange={() => toggle(material.type)} />
                    <span className="toggle-main">{material.name}</span>
                  </label>
                ))}
              </div>
              <p className={touched && itemsProblem ? 'note note-bad' : 'note'}>
                {touched && itemsProblem ? (
                  itemsProblem
                ) : selected.length ? (
                  <>
                    Perkiraan <F>{MIN_PICKUP_KG}</F> kg: <F>{formatNumber(low)}</F>
                    {high !== low ? (
                      <>
                        {' '}sampai <F>{formatNumber(high)}</F>
                      </>
                    ) : null}
                    &nbsp;poin, pasti setelah ditimbang.
                  </>
                ) : (
                  'Boleh lebih dari satu. Perkiraan poin muncul setelah memilih.'
                )}
              </p>
            </div>
          </fieldset>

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

          <div className="sheet-row sheet-send">
            <span className="field-label" aria-hidden="true" />
            <div className="send-bar">
              <button type="submit" className="go" disabled={!ready} aria-describedby="send-reason">
                Buat tiket jemput
              </button>
              <p id="send-reason" className={ready ? 'note' : 'note note-reason'} role="status">
                {ready ? 'Semua terisi. Tiket jemput siap dibuat.' : `Belum bisa dibuat. Lengkapi dulu: ${missing.join(', ')}.`}
              </p>
            </div>
          </div>
          <div className="sheet-row">
            <span className="field-label" aria-hidden="true" />
            <div className="send-after">
              {saved ? (
                <p className="made" role="status">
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
          <h2 id="schedule-heading">Tiket jemput</h2>
          <p>
            <F>{pickups.length}</F> tiket, urut dari yang terdekat.
          </p>
        </div>
        {pickups.length === 0 ? (
          <p className="rows empty">Belum ada tiket jemput. Tiket pertama Anda muncul di sini.</p>
        ) : (
          <ol className="rows">
            {[...pickups]
              .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
              .map((pickup) => (
                <li className="row pickup-row" key={pickup.id}>
                  <span className="when fig">{formatDateTime(pickup.date)}</span>
                  <span className="pickup-where">
                    {pickup.address}
                    {pickup.notes ? <span className="muted">{pickup.notes}</span> : null}
                  </span>
                  <span className="pickup-what">{pickup.items.map((item) => wasteLabels[item]).join(', ')}</span>
                  <span className={`r state state-${pickup.status}`}>{statusLabels[pickup.status]}</span>
                  <span className="pickup-act">
                    {pickup.status === 'dijadwalkan' ? (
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
              ))}
          </ol>
        )}
      </section>
    </>
  );
}
