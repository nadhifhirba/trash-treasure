import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { IBM_Plex_Mono, Manrope } from 'next/font/google';
import { SiteHeader } from '@/components/SiteHeader';
import './globals.css';

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-manrope',
  display: 'swap',
});

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Bursa Sampah · Harga sampah rumah tangga, tiap hari',
    template: '%s · Bursa Sampah',
  },
  description:
    'Lihat harga tiap material sampah, jual per kilogram, dan jadwalkan jemput di Bursa Sampah Bandung. Harga dalam poin, bergerak tiap hari.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={`${manrope.variable} ${plexMono.variable}`}>
      <body>
        <a href="#main" className="skip">
          Langsung ke konten
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <footer className="footer">
          <div className="footer-inner">
            <span className="wordmark">Bursa Sampah</span>
            <span>Bandung · Buka Senin sampai Sabtu, 08.00-16.00 WIB</span>
            <span>Harga indikatif per 9 Des 2026. Order tersimpan di perangkat ini.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
