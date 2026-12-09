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

const POINT_RUPIAH = 10;
const REDEEM_MIN = 500;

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
  const recent = [...deposits]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);
  const redeemable = userPoints >= REDEEM_MIN;

  return (
    <>
      <Ticker saldo={userPoints} />

      <div className="wrap">
        <div className="hero">
          <div className="hero-copy">
            <h1 className="rise">Sampah punya harga. Harganya bergerak.</h1>
            <p className="lede rise">Pilih material di papan, tekan Jual, poin masuk saldo seperti hasil transaksi.</p>
          </div>
          <div className="wallet rise">
            <span className="wallet-label">Saldo Anda</span>
            <p className="wallet-value">
              {formatNumber(userPoints)}
              <small>poin</small>
            </p>
            <p className="wallet-note">
              1 poin = Rp {POINT_RUPIAH}, setara Rp {formatNumber(userPoints * POINT_RUPIAH)}.{' '}
              {redeemable
                ? `Bisa ditukar tunai di TPS mulai ${REDEEM_MIN} poin.`
                : `Tukar tunai di TPS mulai ${REDEEM_MIN} poin.`}
            </p>
          </div>
        </div>

        <PriceBoard />
      </div>

      <div className="wrap">
        <section className="section" aria-labelledby="position-heading">
          <div className="section-head">
            <h2 id="position-heading">Setoran Anda, dinilai hari ini</h2>
            <p>
              {formatKg(totalKg)} dari {deposits.length} setoran
            </p>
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
              <p className="well-line">
                Setoran pertama Anda muncul di sini setelah dicatat.{' '}
                <Link href="/setor">Buka tiket jual</Link>.
              </p>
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
    </>
  );
}
