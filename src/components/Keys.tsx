'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Mark } from '@/components/Mark';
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
      <Link href="/" className="key key-mark" aria-label="Bursa Sampah, ke halaman harga">
        <Mark />
        <span className="wordmark">Bursa Sampah</span>
      </Link>
      <nav className="keys-nav" aria-label="Navigasi utama">
        {keys.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="key"
            aria-current={pathname === item.href ? 'page' : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <p className="key key-saldo">
        <span>Saldo</span>
        <span className="fig">{formatNumber(saldo)}&nbsp;poin</span>
      </p>
    </header>
  );
}
