import { changeAria, changeGlyph, changeText, formatNumber, materials, toneOf } from '@/lib/market';

export function Ticker({ saldo }: { saldo: number }) {
  return (
    <div className="tape">
      <ul className="tape-inner">
        {materials.map((material) => {
          const tone = toneOf(material.change);
          return (
            <li className="tape-item" key={material.type}>
              <span className="tape-code">{material.name}</span>
              <span className="num">{material.rate}</span>
              <span className={`chg ${tone}`} aria-label={changeAria(material.change)}>
                <span aria-hidden="true">{changeGlyph(material.change)}</span>
                {changeText(material.change)}
              </span>
            </li>
          );
        })}
        <li className="tape-item">
          <span className="tape-code">Saldo</span>
          <span className="num">{formatNumber(saldo)}</span>
          <span className="chg flat">poin</span>
        </li>
      </ul>
    </div>
  );
}
