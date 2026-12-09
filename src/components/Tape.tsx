import { changeGlyph, changeText, materials, toneOf } from '@/lib/market';

function Run() {
  return (
    <span className="tape-run">
      {materials.map((material) => (
        <span className="tape-item" key={material.type}>
          <span className="tape-code">{material.code}</span>
          <span className="fig">{material.rate}</span>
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
      <div className="tape-track">
        <Run />
        <Run />
      </div>
    </div>
  );
}
