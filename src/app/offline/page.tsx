import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Sedang offline · Bursa Sampah' };

export default function OfflinePage() {
  return (
    <div className="offline-page">
      <h1 className="page-title">Kamu sedang offline</h1>
      <p>
        Bursa Sampah butuh sinyal untuk memuat data baru. Halaman yang sudah pernah kamu buka di ponsel ini masih bisa
        dilihat.
      </p>
      <a className="offline-retry" href="/">
        Coba lagi
      </a>
    </div>
  );
}
