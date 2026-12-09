import Link from 'next/link';
import { changeAria, changeGlyph, changeText, materials, toneOf } from '@/lib/market';
import { Sparkline } from './Sparkline';

export function PriceBoard() {
  return (
    <section className="board" aria-labelledby="board-heading">
      <div className="board-head">
        <h2 id="board-heading" className="board-title">
          Papan harga, 9 Des 2026
        </h2>
        <span className="board-meta">Poin per kg, perubahan dari kemarin</span>
      </div>
      <table className="board-table">
        <colgroup>
          <col className="col-mat" />
          <col className="col-price" />
          <col className="col-chg" />
          <col className="col-trend" />
          <col className="col-act" />
        </colgroup>
        <caption className="sr-only">Harga per kilogram setiap material, dalam poin</caption>
        <thead>
          <tr>
            <th scope="col">Material</th>
            <th scope="col">Harga</th>
            <th scope="col">Hari ini</th>
            <th scope="col">7 hari</th>
            <th scope="col" className="r">
              <span className="sr-only">Aksi</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {materials.map((material) => {
            const tone = toneOf(material.change);
            return (
              <tr key={material.type}>
                <th scope="row">
                  <span className="mat-code">{material.code}</span>
                  <span className="mat-name">{material.name}</span>
                </th>
                <td className="price">
                  {material.rate}
                  <span className="unit">poin/kg</span>
                </td>
                <td className="chg-cell">
                  <span className={`chg ${tone}`} aria-label={changeAria(material.change)}>
                    <span aria-hidden="true">{changeGlyph(material.change)} </span>
                    {changeText(material.change)}
                  </span>
                </td>
                <td className="trend-cell">
                  <Sparkline values={material.week} tone={tone} />
                </td>
                <td className="act-cell">
                  <Link
                    href={`/setor?material=${material.type}`}
                    className="btn btn-primary"
                    aria-label={`Jual ${material.name}`}
                  >
                    Jual
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="board-foot">Tekan Jual untuk membuka tiket order dengan material terpilih.</p>
    </section>
  );
}
