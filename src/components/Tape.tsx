import { changeGlyph, changeText, materials, toneOf } from '@/lib/market';

function Run() {
  return (
    <span className="tape-run">
      {materials.map((material) => (
        <span className="tape-item" key={material.type}>
          <span>{material.name}</span>
          <span className="fig tape-rate">{material.rate}</span>
          <span className={`fig ${toneOf(material.change)}`}>
            {changeGlyph(material.change)}
            {changeText(material.change)}
          </span>
        </span>
      ))}
    </span>
  );
}

export function Tape() {
  return (
    <div className="tape" aria-hidden="true">
      <span className="tape-label">Harga hari ini, poin per kg</span>
      <div className="tape-view">
        <div className="tape-track">
          <Run />
          <Run />
        </div>
      </div>
    </div>
  );
}
