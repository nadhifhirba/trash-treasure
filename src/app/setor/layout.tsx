import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Tiket jual',
  description: 'Buat tiket jual sampah per material, lihat poin dan nota timbangnya sebelum ke TPS.',
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
