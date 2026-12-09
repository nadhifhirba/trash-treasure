'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { formatNumber } from '@/lib/market';
import { useTrashTreasureStore } from '@/lib/store';

const keys = [
  { href: '/', label: 'Harga' },
  { href: '/setor', label: 'Jual' },
  { href: '/jemput', label: 'Jemput' },
  { href: '/edukasi', label: 'Bahan' },
];

export function Keys() {
  const pathname = usePathname();
  const saldo = useTrashTreasureStore((state) => state.userPoints);

  return (
    <header className="keys">
      <span className="key key-mark">
        <span className="plate">Bursa Sampah</span>
      </span>
      <nav className="keys-nav" aria-label="Navigasi utama">
        {keys.map((key) => (
          <Link
            key={key.href}
            href={key.href}
            className="key"
            aria-current={pathname === key.href ? 'page' : undefined}
          >
            {key.label}
          </Link>
        ))}
      </nav>
      <p className="key key-saldo">
        <span>Saldo</span>
        <span className="fig">{formatNumber(saldo)} poin</span>
      </p>
    </header>
  );
}
