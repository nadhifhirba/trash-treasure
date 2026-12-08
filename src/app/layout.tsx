import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { JetBrains_Mono, Space_Mono } from 'next/font/google';
import { SiteHeader } from '@/components/SiteHeader';
import './globals.css';

const spaceMono = Space_Mono({
  subsets: ['latin'],
  weight: ['700'],
  variable: '--font-space-mono',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Trash Exchange · Bursa sampah rumah tangga',
    template: '%s · Trash Exchange',
  },
  description:
    'Setor sampah per kilogram, lihat harga tiap material, dan catat order jemput di bursa sampah rumah tangga.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={`${spaceMono.variable} ${jetbrains.variable}`}>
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
            <span className="wordmark">Trash Exchange</span>
            <span>Bandung · Buka Senin sampai Sabtu, 08.00-16.00 WIB</span>
            <span>Data contoh, harga indikatif. Tersimpan di perangkat ini.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
