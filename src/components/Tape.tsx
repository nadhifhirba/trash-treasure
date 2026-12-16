'use client';

import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { changeGlyph, changeText, materials, toneOf } from '@/lib/market';

function Run({ hidden }: { hidden?: boolean }) {
  return (
    <span className="tape-run" aria-hidden={hidden ? true : undefined}>
      {materials.map((material) => (
        <span className="tape-item" key={material.type}>
          <span>{material.name}</span>
          <span className="fig tape-rate">{material.rate}</span>
          <span className={`fig ${toneOf(material.change)}`}>
            {changeGlyph(material.change)}&nbsp;{changeText(material.change)}
          </span>
        </span>
      ))}
    </span>
  );
}

export function Tape() {
  const [paused, setPaused] = useState(false);
  const pathname = usePathname();
  if (pathname === '/') return null;

  return (
    <section className={paused ? 'tape is-paused' : 'tape'} aria-label="Harga hari ini, poin per kg">
      <span className="tape-label">Harga hari ini, poin per&nbsp;kg</span>
      <div className="tape-view" onClick={() => setPaused((value) => !value)}>
        <div className="tape-track">
          <Run />
          <Run hidden />
        </div>
      </div>
      <button type="button" className="tape-pause" aria-pressed={paused} onClick={() => setPaused((value) => !value)}>
        {paused ? 'Jalankan' : 'Jeda'}
      </button>
    </section>
  );
}
