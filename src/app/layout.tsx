import type { Metadata, Viewport } from 'next';
import { SwRegister } from '@/components/sw-register';
import type { ReactNode } from 'react';
import localFont from 'next/font/local';
import { Hydrate } from '@/components/Hydrate';
import { Keys } from '@/components/Keys';
import { Tape } from '@/components/Tape';
import './globals.css';

const manrope = localFont({
  src: './fonts/manrope.woff2',
  weight: '200 800',
  variable: '--font-manrope',
  display: 'swap',
});

const plexMono = localFont({
  src: [
    { path: './fonts/ibm-plex-mono-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/ibm-plex-mono-600.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  appleWebApp: { capable: true, title: 'Bursa', statusBarStyle: 'black' },
  icons: { apple: '/icons/apple-touch-icon.png' },
  title: {
    default: 'Bursa Sampah · Harga sampah rumah tangga, tiap hari',
    template: '%s · Bursa Sampah',
  },
  description:
    'Harga tiap material sampah di Bursa Sampah Bandung, dalam poin per kilogram. Buat tiket jual, jadwalkan jemput, tukar poin jadi tunai di TPS.',
};

export const viewport: Viewport = {
  viewportFit: 'cover',
  width: 'device-width',
  initialScale: 1,
  themeColor: '#000000',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={`${manrope.variable} ${plexMono.variable}`}>
      <body>
        <SwRegister />
        <Hydrate />
        <a href="#main" className="skip">
          Langsung ke konten
        </a>
        <Keys />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Tape />
      </body>
    </html>
  );
}
