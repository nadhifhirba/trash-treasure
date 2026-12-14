import { formatNumber } from '@/lib/market';
import { POINT_RUPIAH, REDEEM_MIN } from '@/lib/ticket';
import { F } from './F';

export function Saldo({ saldo, waiting }: { saldo: number; waiting: number }) {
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
            <>
              Batas tukar <F>{REDEEM_MIN}</F>&nbsp;poin, sudah lewat
            </>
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
      <p className="note">
        {left > 0 ? (
          <>
            Tukar tunai di TPS mulai <F>{REDEEM_MIN}</F> poin (<F>1</F>&nbsp;poin =&nbsp;<F>Rp&nbsp;{POINT_RUPIAH}</F>).
          </>
        ) : (
          <>
            Saldo bisa ditukar <F>Rp&nbsp;{formatNumber(saldo * POINT_RUPIAH)}</F> tunai di TPS.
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
