'use client';

import { formatNumber } from '@/lib/market';
import { useTrashTreasureStore } from '@/lib/store';
import { POINT_RUPIAH, REDEEM_MIN } from '@/lib/ticket';
import { F } from './F';

export function Saldo({ saldo, waiting }: { saldo: number; waiting: number }) {
  const deposits = useTrashTreasureStore((state) => state.deposits);
  const pickups = useTrashTreasureStore((state) => state.pickups);
  const sold = deposits.filter((deposit) => deposit.status === 'selesai');
  const picked = pickups.filter((pickup) => pickup.status === 'selesai');
  const fromSold = sold.reduce((sum, deposit) => sum + deposit.points, 0);
  const fromPicked = picked.reduce((sum, pickup) => sum + (pickup.points ?? 0), 0);
  const opening = saldo - fromSold - fromPicked;
  const left = Math.max(0, REDEEM_MIN - saldo);
  const share = Math.min(100, Math.round((saldo / REDEEM_MIN) * 100));

  return (
    <div className="saldo">
      <p className="saldo-line">
        <span className="saldo-lead">
          {left > 0 ? (
            <>
              <F>{formatNumber(left)}</F>&nbsp;poin lagi
            </>
          ) : (
            <>Saldo sudah bisa ditukar tunai</>
          )}
        </span>
        {left > 0 ? (
          <span className="saldo-goal">
            <F>{formatNumber(saldo)}</F> dari <F>{REDEEM_MIN}</F>
          </span>
        ) : null}
      </p>
      {left > 0 ? (
      <div
        className="meter"
        role="meter"
        aria-label="Saldo menuju batas tukar tunai"
        aria-valuemin={0}
        aria-valuemax={REDEEM_MIN}
        aria-valuenow={Math.min(saldo, REDEEM_MIN)}
      >
        <span style={{ width: `${share}%` }} />
      </div>
      ) : null}
      <dl className="saldo-sum" aria-label="Asal saldo">
        <div>
          <dt>
            <F>{sold.length}</F> tiket jual ditimbang
          </dt>
          <dd className="fig">+{formatNumber(fromSold)}</dd>
        </div>
        <div>
          <dt>
            <F>{picked.length}</F> tiket jemput selesai
          </dt>
          <dd className="fig">+{formatNumber(fromPicked)}</dd>
        </div>
        {opening !== 0 ? (
          <div>
            <dt>Saldo awal</dt>
            <dd className="fig">
              {opening > 0 ? '+' : '−'}
              {formatNumber(Math.abs(opening))}
            </dd>
          </div>
        ) : null}
        <div className="saldo-sum-total">
          <dt>Saldo</dt>
          <dd className="fig">{formatNumber(saldo)}&nbsp;poin</dd>
        </div>
      </dl>
      <p className="note">
        {left > 0 ? (
          <>
            Tukar tunai di TPS mulai <F>{REDEEM_MIN}</F> poin (<F>1</F>&nbsp;poin =&nbsp;<F>Rp&nbsp;{POINT_RUPIAH}</F>).
          </>
        ) : (
          <>
            Tukar di TPS saat sesi buka: <F>{formatNumber(saldo)}</F>&nbsp;poin jadi{' '}
            <F>Rp&nbsp;{formatNumber(saldo * POINT_RUPIAH)}</F>. Boleh juga ditabung dulu, minimal tukar <F>{REDEEM_MIN}</F>&nbsp;poin.
          </>
        )}
        {waiting > 0 ? (
          <>
            {' '}
            Di luar saldo: <F>{formatNumber(waiting)}</F>&nbsp;poin belum ditimbang.
          </>
        ) : null}
      </p>
    </div>
  );
}
