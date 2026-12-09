import type { Metadata } from 'next';
import Link from 'next/link';
import { materials } from '@/lib/market';

export const metadata: Metadata = {
  title: 'Bahan yang diterima',
  description: 'Apa yang diterima Bursa Sampah untuk tiap material, harga per kilogram hari ini, dan cara memilah di rumah.',
};

const accepted: Record<string, { ok: string; no: string }> = {
  plastik: { ok: 'Botol PET, galon bocor, wadah makanan yang sudah dibilas.', no: 'Kantong kresek.' },
  kertas: { ok: 'Kardus dilipat, koran, buku dan arsip. Lepas staples besar dan lakban.', no: 'Kertas basah atau berminyak.' },
  logam: { ok: 'Kaleng minuman aluminium, panci penyok, potongan besi di bawah 1 meter.', no: 'Besi lebih dari 1 meter.' },
  kaca: { ok: 'Botol sirup dan kecap utuh.', no: 'Kaca jendela dan cermin pecah.' },
  elektronik: { ok: 'Kabel, charger, ponsel dan laptop mati, printer. Baterai dipisah.', no: 'Baterai yang menyatu dengan perangkat bocor.' },
};

const notes = [
  {
    title: 'Memilah dari dapur',
    text: 'Taruh dua wadah di dapur: basah dan kering. Yang kering dipilah lagi seminggu sekali sebelum setor.',
  },
  {
    title: 'Kenapa harga bergerak',
    text: 'Harga mengikuti harga beli pabrik daur ulang di Bandung Raya pagi itu. Logam dan elektronik paling sering naik.',
  },
  {
    title: 'Hemat ruang',
    text: 'Injak botol, lipat kardus, ikat koran. Satu karung yang padat ditimbang sama dengan tiga karung longgar.',
  },
];

export default function RisetPage() {
  return (
    <>
      <section className="grid archive-head">
        <p className="lede archive-intro">
          Yang tertulis di sini diterima di meja timbang TPS. Yang tidak tertulis, tanyakan dulu lewat{' '}
          <Link href="/jemput">Jemput sampah</Link>.
        </p>
        <h1 className="page-title archive-title">Bahan yang diterima</h1>
      </section>

      <section className="grid rows-block" aria-labelledby="accept-heading">
        <div className="rail">
          <h2 id="accept-heading">Diterima</h2>
          <p>Harga poin per kg, 9 Des 2026.</p>
        </div>
        <ol className="rows">
          {materials.map((material) => (
            <li className="row archive-row" key={material.type}>
              <span className="row-name">
                <span className="code">{material.code}</span>
                {material.name}
              </span>
              <span className="accept">
                {accepted[material.type].ok}
                <span className="reject">Tidak diterima: {accepted[material.type].no}</span>
              </span>
              <span className="r cost">
                <span className="fig price">{material.rate}</span> <span className="unit">poin/kg</span>
              </span>
              <Link className="go go-small" href={`/setor?material=${material.type}`} aria-label={`Jual ${material.name.toLowerCase()}`}>
                Jual
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid rows-block" aria-labelledby="notes-heading">
        <div className="rail">
          <h2 id="notes-heading">Catatan</h2>
        </div>
        <ul className="rows">
          {notes.map((note) => (
            <li className="row prose-row" key={note.title}>
              <span className="row-name">{note.title}</span>
              <span>{note.text}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
