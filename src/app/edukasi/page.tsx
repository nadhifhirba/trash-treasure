import Link from 'next/link';
import { materials } from '@/lib/market';

const articles = [
  {
    title: 'Panduan memilah sampah rumah tangga',
    text: 'Pisahkan plastik, kertas, logam, kaca, dan elektronik sejak dari dapur atau ruang kerja agar tidak tercampur saat dikirim ke bank sampah.',
  },
  {
    title: 'Tips daur ulang yang efektif',
    text: 'Bilas wadah bekas makanan, lipat kardus agar hemat ruang, dan simpan elektronik rusak secara terpisah supaya mudah diproses.',
  },
  {
    title: 'Fakta dampak lingkungan',
    text: 'Semakin banyak material dipilah, semakin kecil volume sampah ke TPA dan semakin besar peluang material kembali masuk ke rantai produksi.',
  },
];

const guide = [
  { code: 'PET', name: 'Plastik', text: 'Botol, kemasan, dan wadah yang sudah dibersihkan.' },
  { code: 'PAP', name: 'Kertas', text: 'Koran, kardus, buku, dan dokumen tanpa staples berlebih.' },
  { code: 'AL', name: 'Logam', text: 'Kaleng minuman, aluminium, dan potongan besi kecil.' },
  { code: 'GLS', name: 'Kaca', text: 'Botol dan gelas kaca yang tidak pecah berserakan.' },
  { code: 'ELE', name: 'Elektronik', text: 'Kabel, charger, perangkat lama, dan komponen kecil.' },
];

const tips = [
  { title: 'Bersihkan sisa makanan', text: 'Kemasan yang bersih lebih mudah diterima pengepul dan ditimbang.' },
  { title: 'Kelompokkan berdasarkan jenis', text: 'Mencegah kontaminasi antar material saat disimpan.' },
  { title: 'Simpan di wadah terpisah', text: 'Mempermudah saat jadwal setor atau jemput tiba.' },
];

const facts = [
  {
    label: 'Pemilahan',
    text: '1 kg plastik atau kertas terpilah mengurangi beban sortir manual di TPS.',
  },
  {
    label: 'Nilai material',
    text: 'Elektronik punya nilai poin lebih tinggi karena materialnya lebih kompleks.',
  },
  {
    label: 'Volume TPA',
    text: 'Pemilahan yang konsisten mempercepat material kembali ke rantai produksi.',
  },
];

const priceOf = (code: string) => materials.find((material) => material.code === code)?.rate ?? 0;

export default function RisetPage() {
  return (
    <div className="wrap">
      <div className="page-head">
        <h1>Riset material</h1>
        <p className="lede">Catatan pemilahan dan nilai material untuk rumah tangga, komunitas, dan sekolah.</p>
      </div>

      <section className="section" aria-labelledby="notes-heading">
        <div className="section-head">
          <h2 id="notes-heading">Tiga catatan dasar</h2>
          <p>Mulai dari dapur</p>
        </div>
        <ol className="article-list">
          {articles.map((article, index) => (
            <li className="article" key={article.title}>
              <span className="article-index" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <h3>{article.title}</h3>
                <p>{article.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="section" aria-labelledby="guide-heading">
        <div className="section-head">
          <h2 id="guide-heading">Panduan memilah</h2>
          <p>Harga per kilogram di bursa</p>
        </div>
        <table className="ledger guide-table">
          <thead>
            <tr>
              <th scope="col">Material</th>
              <th scope="col">Contoh yang diterima</th>
              <th scope="col" className="r">
                Harga
              </th>
            </tr>
          </thead>
          <tbody>
            {guide.map((row) => (
              <tr key={row.code}>
                <th scope="row" className="mat-cell">
                  <span className="mat-code">{row.code}</span>
                  {row.name}
                </th>
                <td data-label="Contoh">{row.text}</td>
                <td className="r num" data-label="Harga">
                  {priceOf(row.code)} poin/kg
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="section" aria-labelledby="tips-heading">
        <div className="section-head">
          <h2 id="tips-heading">Tips daur ulang</h2>
          <p>Agar material lebih bernilai</p>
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
      </section>

      <section className="section" aria-labelledby="facts-heading">
        <div className="section-head">
          <h2 id="facts-heading">Fakta dampak</h2>
          <p>Perubahan kecil, hasil besar</p>
        </div>
        <div className="fact-grid">
          {facts.map((fact) => (
            <div className="fact" key={fact.label}>
              <p className="fact-label">{fact.label}</p>
              <p className="fact-text">{fact.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="close-band" aria-labelledby="research-close">
        <h2 id="research-close">Harga berubah tiap hari. Cek papan sebelum menyetor.</h2>
        <div className="close-actions">
          <Link href="/" className="btn btn-line">
            Lihat papan harga
          </Link>
          <Link href="/setor" className="btn btn-text">
            Jual sampah
          </Link>
        </div>
      </section>
    </div>
  );
}
