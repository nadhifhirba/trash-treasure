# Trash Treasure

A waste-to-value marketplace for household recyclables: log what you're throwing
away, see what it's worth in points, and book a pickup.

**Live:** https://trash-treasure-nine.vercel.app

## What it does

- **Setor** — record a deposit by material (plastic, paper, metal, glass,
  electronics) and weight; the app converts it to points.
- **Jemput** — book a pickup with an address, date and item list.
- **Edukasi** — short material guides on what is and isn't recyclable.
- **Dashboard** — running totals for deposits, points and pickups.

## Honest scope

This is a front-end prototype. All state lives in a Zustand store in the browser,
so **reloading the page resets your deposits and pickups**. There is no account
system and no server: nothing is saved, nothing is sent anywhere. The point
values are illustrative, not a real price list.

## Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Zustand ·
lucide-react

## Run locally

```bash
npm ci
npm run dev      # http://localhost:3000
npm run build    # production build, all four routes prerender statically
```

## Structure

```
src/app/page.tsx        dashboard
src/app/setor/          deposit form
src/app/jemput/         pickup booking
src/app/edukasi/        material guides
src/lib/store.ts        Zustand store and domain types
src/lib/utils.ts        point conversion and formatting
```

Part of a 52-week build challenge: one small, complete Indonesian-market app per
week.
