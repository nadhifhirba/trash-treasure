'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: 'Harga' },
  { href: '/setor', label: 'Jual' },
  { href: '/jemput', label: 'Jemput' },
  { href: '/edukasi', label: 'Riset' },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="bar">
      <div className="bar-inner">
        <Link href="/" className="brand" aria-label="Bursa Sampah, kembali ke papan harga">
          <span className="brand-name">Bursa Sampah</span>
          <span className="brand-mark" aria-hidden="true" />
        </Link>
        <nav className="nav" aria-label="Navigasi utama">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <span className="market-hours">Buka 08.00-16.00 WIB</span>
      </div>
    </header>
  );
}
