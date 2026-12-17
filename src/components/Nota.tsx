import { formatKg, formatNumber } from '@/lib/market';
import { Mark, Wordmark } from './logo';

type NotaProps = {
  name: string;
  kg: number;
  rate: number;
  points: number;
  stamped: boolean;
  no: string | null;
  when: string;
  blank?: boolean;
};

export function Nota({ name, kg, rate, points, stamped, no, when, blank = false }: NotaProps) {
  return (
    <div className={stamped ? 'nota is-made' : 'nota'} role="group" aria-label="Nota timbang">
      <p className="nota-brand">
        <Mark className="nota-mark" />
        <Wordmark className="nota-word" title="Bursa Sampah" />
      </p>
      <p className="nota-head">
        <span>NOTA TIMBANG</span>
        <span>{no ?? ''}</span>
      </p>
      {no ? null : <p className="nota-wait">Nomor muncul setelah tiket dibuat</p>}
      <p className="nota-line">
        <span>Tgl</span>
        <span>{when}</span>
      </p>
      <p className="nota-line">
        <span>Penyetor</span>
        <span>Kartu 0417, Bandung</span>
      </p>
      <p className="nota-line">
        <span>Jenis</span>
        <span>{name.toUpperCase()}</span>
      </p>
      <p className="nota-line">
        <span>Berat</span>
        <span>{blank ? '-- kg' : formatKg(kg)}</span>
      </p>
      <p className="nota-line">
        <span>Harga</span>
        <span>{rate}&nbsp;poin/kg</span>
      </p>
      <p className="nota-total">
        <span>JUMLAH</span>
        <span>{blank ? '--' : formatNumber(points)}&nbsp;poin</span>
      </p>
      <p className={stamped ? 'nota-stamp is-on' : 'nota-stamp'}>
        {stamped ? 'BELUM DITIMBANG' : 'BELUM DIBUAT'}
      </p>
    </div>
  );
}
