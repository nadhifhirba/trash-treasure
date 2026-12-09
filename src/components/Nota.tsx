import { formatKg, formatNumber } from '@/lib/market';

type NotaProps = {
  code: string;
  name: string;
  kg: number;
  rate: number;
  points: number;
  stamped: boolean;
  no: string;
  when: string;
};

export function Nota({ code, name, kg, rate, points, stamped, no, when }: NotaProps) {
  return (
    <div className="nota" role="group" aria-label="Nota timbang">
      <p className="nota-head">
        <span>NOTA TIMBANG</span>
        <span>{no}</span>
      </p>
      <p className="nota-line">
        <span>Tgl</span>
        <span>{when}</span>
      </p>
      <p className="nota-line">
        <span>Nasabah</span>
        <span>0417 / Bandung</span>
      </p>
      <p className="nota-line">
        <span>Jenis</span>
        <span>
          {code} {name.toUpperCase()}
        </span>
      </p>
      <p className="nota-line">
        <span>Berat</span>
        <span>{formatKg(kg)}</span>
      </p>
      <p className="nota-line">
        <span>Harga</span>
        <span>{rate} poin/kg</span>
      </p>
      <p className="nota-total">
        <span>JUMLAH</span>
        <span>{formatNumber(points)} poin</span>
      </p>
      <p className={stamped ? 'nota-stamp is-on' : 'nota-stamp'}>
        {stamped ? 'MENUNGGU TIMBANG' : 'BELUM DIBUAT'}
      </p>
    </div>
  );
}
