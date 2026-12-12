import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Jemput sampah',
  description: 'Jadwalkan petugas menjemput karung sampah minimal 10 kg dari rumah.',
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
