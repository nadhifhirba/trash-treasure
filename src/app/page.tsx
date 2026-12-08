'use client';

import Link from 'next/link';
import { PriceBoard } from '@/components/PriceBoard';
import { Ticker } from '@/components/Ticker';
import { codeOf, formatKg, formatNumber, materials } from '@/lib/market';
import { useTrashTreasureStore } from '@/lib/store';
import { formatDateTime, wasteLabels } from '@/lib/utils';

const statusLabels = {
  menunggu: 'Menunggu',
  diproses: 'Diproses',
  selesai: 'Selesai',
} as const;

export default function BursaPage() {
  const deposits = useTrashTreasureStore((state) => state.deposits);
  const userPoints = useTrashTreasureStore((state) => state.userPoints);

  const positions = materials.map((material) => {
    const kg = deposits
      .filter((deposit) => deposit.type === material.type)
      .reduce((sum, deposit) => sum + deposit.weight_kg, 0);
    return { ...material, kg, value: Math.round(kg * material.rate) };
  });
  const totalKg = positions.reduce((sum, position) => sum + position.kg, 0);
  const savedTrees = Math.max(1, Math.round(totalKg / 12));
  const co2SavedKg = Math.round(totalKg * 1.8);
  const recent = [...deposits]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <>
      <Ticker saldo={userPoints} />

      <div className="wrap">
        <div className="hero">
          <div className="hero-copy">
            <h1 className="rise">Sampah punya harga. Harganya bergerak.</h1>
            <p className="lede rise">Setor per kilogram, poin masuk saldo seperti hasil jual.</p>
            <div className="hero-actions rise">
              <Link href="/setor" className="btn btn-primary">
                Jual sampah
              </Link>
              <Link href="/jemput" className="btn btn-text">
                Jadwalkan jemput
              </Link>
            </div>
            <p className="hero-note">
              Harga per kilogram dalam poin. Angka di halaman ini contoh, bukan penawaran.
            </p>
          </div>
          <PriceBoard />
        </div>
      </div>

      <div className="wrap">
        <section className="section" aria-labelledby="position-heading">
          <div className="section-head">
            <h2 id="position-heading">Setoran Anda, dinilai hari ini</h2>
            <p>
              {formatKg(totalKg)} dari {deposits.length} setoran
            </p>
          </div>
          <div className="position">
            <div className="balance">
              <span className="balance-label">Saldo</span>
              <p className="balance-value">
                {formatNumber(userPoints)}
                <span className="balance-unit">poin</span>
              </p>
              <p className="balance-note">
                Dari setoran yang sudah selesai dan yang masih diproses di bursa.
              </p>
              <dl className="balance-meta">
                <div>
                  <dt>Total dinilai</dt>
                  <dd>{formatKg(totalKg)} dari {deposits.length} setoran</dd>
                </div>
                <div>
                  <dt>Pohon setara</dt>
                  <dd>{savedTrees}</dd>
                </div>
                <div>
                  <dt>CO₂ dihindari</dt>
                  <dd>{co2SavedKg} kg</dd>
                </div>
              </dl>
            </div>
            <table className="ledger">
              <thead>
                <tr>
                  <th scope="col">Material</th>
                  <th scope="col" className="r">
                    Total
                  </th>
                  <th scope="col" className="r">
                    Harga
                  </th>
                  <th scope="col" className="r">
                    Nilai
                  </th>
                </tr>
              </thead>
              <tbody>
                {positions.map((position) => (
                  <tr key={position.type}>
                    <th scope="row" className="mat-cell">
                      <span className="mat-code">{position.code}</span>
                      {position.name}
                    </th>
                    <td className="r num" data-label="Total">
                      {formatKg(position.kg)}
                    </td>
                    <td className="r num" data-label="Harga">
                      {position.rate}
                    </td>
                    <td className="r num" data-label="Nilai">
                      {formatNumber(position.value)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div className="wrap">
        <section className="section" aria-labelledby="transactions-heading">
          <div className="section-head">
            <h2 id="transactions-heading">Transaksi terakhir</h2>
            <p>Lima setoran terakhir</p>
          </div>
          {recent.length === 0 ? (
            <div className="well">
              <p className="well-title">Belum ada transaksi</p>
              <p className="well-line">Setoran pertama Anda akan muncul di sini setelah dicatat.</p>
            </div>
          ) : (
            <table className="ledger">
              <thead>
                <tr>
                  <th scope="col">Waktu</th>
                  <th scope="col">Material</th>
                  <th scope="col" className="r">
                    Berat
                  </th>
                  <th scope="col" className="r">
                    Poin
                  </th>
                  <th scope="col" className="r">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {recent.map((deposit) => (
                  <tr key={deposit.id}>
                    <td className="num">{formatDateTime(deposit.date)}</td>
                    <td className="mat-cell" data-label="Material">
                      <span className="mat-code">{codeOf(deposit.type)}</span>
                      {wasteLabels[deposit.type]}
                    </td>
                    <td className="r num" data-label="Berat">
                      {formatKg(deposit.weight_kg)}
                    </td>
                    <td className="r num" data-label="Poin">
                      +{formatNumber(deposit.points)}
                    </td>
                    <td className="r" data-label="Status">
                      <span className={`status status-${deposit.status}`}>{statusLabels[deposit.status]}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>

      <div className="wrap">
        <section className="section" aria-labelledby="why-heading">
          <div className="section-head">
            <h2 id="why-heading">Kenapa ini penting</h2>
            <p>Tiga alasan bursa sampah</p>
          </div>
          <div className="fact-grid">
            <div className="fact">
              <h3>Kurangi sampah tercampur</h3>
              <p className="fact-text">Pemilahan dari rumah memudahkan proses daur ulang di TPS.</p>
            </div>
            <div className="fact">
              <h3>Nilai ekonomi bertambah</h3>
              <p className="fact-text">Sampah terpilah tercatat sebagai poin yang bisa dilihat tiap hari.</p>
            </div>
            <div className="fact">
              <h3>Budaya hijau keluarga</h3>
              <p className="fact-text">Anak-anak belajar kebiasaan memilah yang berkelanjutan.</p>
            </div>
          </div>
        </section>
      </div>

      <div className="wrap">
        <section className="close-band" aria-labelledby="close-heading">
          <h2 id="close-heading">Setiap kilogram punya harga hari ini.</h2>
          <div className="close-actions">
            <Link href="/setor" className="btn btn-primary">
              Jual sampah
            </Link>
            <p className="small">Setoran diterima di Jl. Hijau Lestari No. 21, Bandung.</p>
          </div>
        </section>
      </div>
    </>
  );
}
