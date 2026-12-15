# Bursa Sampah

Sampah rumah tangga dinilai seperti komoditas: papan harga per material, saldo poin, dan order jemput dalam satu tempat.

![Papan harga Bursa Sampah](public/readme/hero.png)

**Live:** https://trash-treasure-nine.vercel.app

## What it does

- **Papan harga** — papan harga lima material (plastik, kertas, logam, kaca, elektronik), perubahan pekan ini, dan nilai setoran Anda per material.
- **Tiket jual** — pilih baris di papan, isi berat, tiket dan nota timbang terhitung langsung; kurang dari 500 poin ditampilkan sebagai sisa menuju tukar tunai.
- **Tiket jemput** — alamat, tanggal dan jam dipilih dari chip, perkiraan poin untuk 10 kg, dan batal dengan konfirmasi.
- **Riset** — panduan memilah, tips daur ulang, dan fakta dampak.

Harga di papan memakai satuan poin per kilogram, sama dengan nilai yang dipakai saat menyetor. Deret tujuh pekan adalah data contoh untuk memperlihatkan arah harga, bukan feed pasar sungguhan.

## Honest scope

Front-end prototype. Semua state ada di Zustand di browser, jadi **muat ulang halaman mengosongkan setoran dan order jemput**. Tidak ada akun, tidak ada server, tidak ada data yang dikirim. Nilai poin ilustratif.

## Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Zustand · Big Shoulders Display, Hanken Grotesk dan IBM Plex Mono, disimpan sendiri lewat `next/font/local`

## Run locally

```bash
npm ci
npm run dev      # http://localhost:3000
npm run build    # production build, four static routes
```

## Structure

```
src/app/page.tsx          papan harga dan portfolio
src/app/setor/            tiket jual
src/app/jemput/           order jemput
src/app/edukasi/          riset material
src/components/           PriceBoard, Ticker, Sparkline, SiteHeader
src/lib/market.ts         material, harga, deret tujuh pekan
src/lib/store.ts          Zustand store dan tipe domain
src/lib/utils.ts          konversi poin dan format tanggal
```

Part of a 52-week build challenge: one small, complete Indonesian-market app per week.
