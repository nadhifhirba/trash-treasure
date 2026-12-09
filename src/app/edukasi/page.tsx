import type { Metadata } from 'next';
import Link from 'next/link';
import { materials } from '@/lib/market';

export const metadata: Metadata = {
  title: 'Riset material',
  description: 'Apa yang diterima Bursa Sampah untuk tiap material, harga per kilogram hari ini, dan cara memilah di rumah.',
};

const accepted: Record<string, string> = {
  plastik: 'Botol PET, galon bocor, wadah makanan yang sudah dibilas. Kantong kresek tidak diterima.',
  kertas: 'Kardus dilipat, koran, buku dan arsip. Lepas staples besar dan lakban.',
  logam: 'Kaleng minuman aluminium, panci penyok, potongan besi di bawah 1 meter.',
  kaca: 'Botol sirup dan kecap utuh. Kaca jendela dan cermin pecah tidak diterima.',
  elektronik: 'Kabel, charger, ponsel dan laptop mati, printer. Baterai dipisah.',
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
          Daftar ini dipakai petugas di meja timbang. Yang tertulis di sini diterima. Yang tidak tertulis, tanyakan dulu
          lewat Jemput Sampah.
        </p>
        <h1 className="page-title archive-title">Riset material</h1>
      </section>

      <section className="grid rows-block" aria-labelledby="accept-heading">
        <div className="rail">
          <h2 id="accept-heading">Diterima</h2>
          <p>Harga per 9 Des 2026.</p>
        </div>
        <ol className="rows">
          {materials.map((material) => (
            <li className="row archive-row" key={material.type}>
              <span className="row-name">
                <span className="code">{material.code}</span>
                {material.name}
              </span>
              <span className="accept">{accepted[material.type]}</span>
              <span className="r cost">
                <span className="fig price">{material.rate}</span> poin/kg
              </span>
              <Link className="go go-small" href={`/setor?material=${material.type}`}>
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
