'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { formatKg, formatNumber, materials } from '@/lib/market';
import { pointRates, type WasteType, useTrashTreasureStore } from '@/lib/store';
import { getEstimatedPoints, wasteLabels } from '@/lib/utils';

const tips = [
  {
    title: 'Pastikan bersih dan kering',
    text: 'Kurangi kontaminasi agar material lebih mudah diterima dan ditimbang.',
  },
  {
    title: 'Pisahkan per jenis',
    text: 'Plastik, kertas, logam, kaca, dan elektronik jangan dicampur dalam satu karung.',
  },
  {
    title: 'Timbang sebelum datang',
    text: 'Berat yang Anda catat membuat nilai order lebih akurat dan proses di TPS lebih cepat.',
  },
];

export default function JualPage() {
  const addDeposit = useTrashTreasureStore((state) => state.addDeposit);
  const [type, setType] = useState<WasteType>('plastik');
  const [weight, setWeight] = useState('1');
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<{ points: number; weight: number; type: WasteType } | null>(null);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('material');
    const match = materials.find((material) => material.type === requested);
    if (match) setType(match.type);
  }, []);

  const weightValue = Number(weight) || 0;
  const estimatedPoints = useMemo(() => getEstimatedPoints(type, weightValue), [type, weightValue]);
  const valid = weightValue > 0;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!valid) {
      setConfirmation(null);
      setError('Berat harus lebih dari 0 kg.');
      return;
    }

    const deposit = addDeposit({ userId: 'user-001', type, weight_kg: weightValue, status: 'menunggu' });
    setConfirmation({ points: deposit.points, weight: deposit.weight_kg, type: deposit.type });
    setError('');
    setWeight('1');
  };

  const ticket = confirmation ?? { points: estimatedPoints, weight: weightValue, type };

  return (
    <div className="wrap">
      <div className="page-head">
        <h1>Tiket jual</h1>
        <p className="lede">Pilih material, isi berat, dan tiket di sebelahnya langsung menghitung nilai order.</p>
      </div>

      <div className="split">
        <section aria-label="Form jual sampah">
          <form className="form" onSubmit={handleSubmit} noValidate>
            <fieldset className="picker">
              <legend className="picker-legend">Jenis material</legend>
              <div className="picker-list">
                {materials.map((material) => (
                  <button
                    key={material.type}
                    type="button"
                    className="mat-option"
                    aria-pressed={type === material.type}
                    onClick={() => {
                      setType(material.type);
                      setConfirmation(null);
                    }}
                  >
                    <span className="mat-code">{material.code}</span>
                    <span className="opt-name">{material.name}</span>
                    <span className="opt-rate">{material.rate} poin/kg</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="form-row">
              <div className="field">
                <label htmlFor="weight">Berat sampah (kg)</label>
                <input
                  id="weight"
                  className="input num"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.1"
                  value={weight}
                  onChange={(event) => {
                    setWeight(event.target.value);
                    setConfirmation(null);
                    if (error) setError('');
                  }}
                  aria-describedby={error ? 'weight-error' : 'weight-hint'}
                  aria-invalid={error || !valid ? true : undefined}
                />
                {error || !valid ? (
                  <span id="weight-error" className="field-error" role="alert">
                    {error || 'Isi berat lebih dari 0 kg untuk membuka tombol jual.'}
                  </span>
                ) : (
                  <span id="weight-hint" className="field-hint">
                    Contoh: 2,5
                  </span>
                )}
              </div>

              <div className="field">
                <span className="field-legend" id="order-value-label">
                  Nilai order
                </span>
                <div className="value-box" aria-labelledby="order-value-label">
                  <span className="value-number">
                    {formatNumber(estimatedPoints)}
                    <small>poin</small>
                  </span>
                </div>
              </div>
            </div>

            <div className="well">
              <p className="well-title">Lokasi setor</p>
              <p className="well-line">TPS Bank Sampah Bursa Sampah, Jl. Hijau Lestari No. 21, Bandung.</p>
              <p className="well-line">Buka Senin sampai Sabtu, 08.00-16.00 WIB.</p>
            </div>

            <div className="form-submit">
              <button type="submit" className="btn btn-primary btn-block" disabled={!valid}>
                Jual sekarang
              </button>
              <p className="form-note">Order dicatat di perangkat ini. Tidak ada data yang dikirim ke server.</p>
            </div>
          </form>
        </section>

        <section className="stack">
          <div>
            <div className="panel-head">
              <h2 id="confirm-heading">Tiket order</h2>
              <span>{confirmation ? 'Sudah dicatat' : 'Belum dicatat'}</span>
            </div>
            <div aria-live="polite" aria-labelledby="confirm-heading">
              <div className={`receipt${confirmation ? '' : ' draft'}`}>
                <div className="receipt-head">
                  <span className="receipt-title">{confirmation ? 'Setoran tercatat' : 'Menunggu Anda menekan Jual'}</span>
                  <span className="receipt-code">9 Des 2026</span>
                </div>
                <dl className="summary">
                  <div className="summary-row">
                    <dt>Material</dt>
                    <dd>{wasteLabels[ticket.type]}</dd>
                  </div>
                  <div className="summary-row">
                    <dt>Berat</dt>
                    <dd className="num">{formatKg(ticket.weight)}</dd>
                  </div>
                  <div className="summary-row">
                    <dt>Harga</dt>
                    <dd className="num">{pointRates[ticket.type]} poin/kg</dd>
                  </div>
                </dl>
                <div className="receipt-total">
                  <span>{confirmation ? 'Masuk saldo' : 'Akan masuk saldo'}</span>
                  <strong>+{formatNumber(ticket.points)} poin</strong>
                </div>
                <p className="small">1 poin = Rp 10. Saldo bisa ditukar tunai di TPS mulai 500 poin.</p>
              </div>
            </div>
          </div>

          <div>
            <div className="panel-head">
              <h2>Cara menyiapkan</h2>
            </div>
            <ol className="steps">
              {tips.map((tip, index) => (
                <li className="step" key={tip.title}>
                  <span className="step-index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <p className="step-title">{tip.title}</p>
                    <p className="step-text">{tip.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>
    </div>
  );
}
