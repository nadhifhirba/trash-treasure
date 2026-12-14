import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type WasteType = 'plastik' | 'kertas' | 'logam' | 'kaca' | 'elektronik';
export type DepositStatus = 'menunggu' | 'diproses' | 'selesai';
export type PickupStatus = 'dijadwalkan' | 'diproses' | 'selesai';

export type Deposit = {
  id: string;
  no: string;
  userId: string;
  type: WasteType;
  weight_kg: number;
  points: number;
  date: string;
  status: DepositStatus;
};

export type Pickup = {
  id: string;
  address: string;
  date: string;
  items: WasteType[];
  kg?: Partial<Record<WasteType, number>>;
  notes?: string;
  status: PickupStatus;
  points?: number;
};

export const PICKUP_DONE_AFTER = 90 * 60000;

const WIB = 7 * 3600000;
const DAY = 86400000;
const CLOSE_HOUR = 16;

export const weighedBy = (date: string) => {
  const made = new Date(date).getTime();
  let close = Math.floor((made + WIB) / DAY) * DAY + CLOSE_HOUR * 3600000 - WIB;
  while (made > close || new Date(close + WIB).getUTCDay() === 0) close += DAY;
  return close;
};

export const pickupPoints = (pickup: Pickup) =>
  pickup.items.reduce((sum, type) => sum + Math.round((pickup.kg?.[type] ?? 0) * pointRates[type]), 0);

export const pointRates: Record<WasteType, number> = {
  plastik: 50,
  kertas: 40,
  logam: 80,
  kaca: 30,
  elektronik: 100,
};

const makeId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const ticketNo = (date: Date, seq: number) => {
  const wib = new Date(date.getTime() + 7 * 3600 * 1000);
  const day = String(wib.getUTCDate()).padStart(2, '0');
  const month = String(wib.getUTCMonth() + 1).padStart(2, '0');
  return `BS-${day}${month}-${String(seq).padStart(3, '0')}`;
};

const seedDeposits: Deposit[] = [
  { id: 'dep-1', no: 'BS-0312-041', userId: 'user-001', type: 'plastik', weight_kg: 2.7, points: 135, date: '2026-12-03T01:15:00Z', status: 'selesai' },
  { id: 'dep-2', no: 'BS-0512-009', userId: 'user-001', type: 'kertas', weight_kg: 3.2, points: 128, date: '2026-12-05T03:40:00Z', status: 'selesai' },
  { id: 'dep-3', no: 'BS-0712-022', userId: 'user-001', type: 'logam', weight_kg: 1.7, points: 136, date: '2026-12-07T01:30:00Z', status: 'selesai' },
  { id: 'dep-4', no: 'BS-0812-017', userId: 'user-001', type: 'kaca', weight_kg: 2.3, points: 69, date: '2026-12-08T05:10:00Z', status: 'selesai' },
  { id: 'dep-5', no: 'BS-0912-030', userId: 'user-001', type: 'elektronik', weight_kg: 1.1, points: 110, date: '2026-12-09T02:25:00Z', status: 'menunggu' },
  { id: 'dep-6', no: 'BS-1012-004', userId: 'user-001', type: 'plastik', weight_kg: 0.9, points: 45, date: '2026-12-10T01:10:00Z', status: 'diproses' },
];

const seedPickups: Pickup[] = [
  {
    id: 'pick-1',
    address: 'Jl. Melati No. 12, Bandung',
    date: '2026-12-11T03:00:00Z',
    items: ['plastik', 'kertas'],
    kg: { plastik: 6, kertas: 8 },
    notes: 'Mohon hubungi 10 menit sebelum tiba',
    status: 'dijadwalkan',
  },
  {
    id: 'pick-2',
    address: 'Perumahan Asri Blok C-8, Cimahi',
    date: '2026-12-10T03:00:00Z',
    items: ['logam', 'elektronik'],
    kg: { logam: 7, elektronik: 4 },
    notes: 'Ada 2 karung kecil dan 1 printer rusak',
    status: 'diproses',
  },
];

type Store = {
  deposits: Deposit[];
  pickups: Pickup[];
  userPoints: number;
  lastTicketId: string | null;
  clearLastTicket: () => void;
  addDeposit: (input: { userId: string; type: WasteType; weight_kg: number; status?: DepositStatus }) => Deposit;
  addPickup: (input: { address: string; date: string; items: WasteType[]; kg: Partial<Record<WasteType, number>>; notes?: string }) => Pickup;
  cancelPickup: (id: string) => void;
  settle: (now: Date) => void;
};

export const useTrashTreasureStore = create<Store>()(
  persist(
    (set) => ({
      deposits: seedDeposits,
      pickups: seedPickups,
      userPoints: seedDeposits.filter((deposit) => deposit.status === 'selesai').reduce((sum, deposit) => sum + deposit.points, 0),
      lastTicketId: null,
      clearLastTicket: () => set({ lastTicketId: null }),
      addDeposit: ({ userId, type, weight_kg, status = 'menunggu' }) => {
        const points = Math.round(weight_kg * pointRates[type]);
        const now = new Date();
        let created!: Deposit;

        set((state) => {
          created = {
            id: makeId('dep'),
            no: ticketNo(now, state.deposits.length + 36),
            userId,
            type,
            weight_kg,
            points,
            date: now.toISOString(),
            status,
          };
          return { deposits: [created, ...state.deposits], lastTicketId: created.id };
        });

        return created;
      },
      addPickup: ({ address, date, items, kg, notes }) => {
        const newPickup: Pickup = {
          id: makeId('pick'),
          address,
          date,
          items,
          kg,
          notes,
          status: 'dijadwalkan',
        };

        set((state) => ({
          pickups: [newPickup, ...state.pickups],
        }));

        return newPickup;
      },
      cancelPickup: (id) => set((state) => ({ pickups: state.pickups.filter((pickup) => pickup.id !== id) })),
      settle: (now) =>
        set((state) => {
          let credited = 0;
          const pickups = state.pickups.map((pickup) => {
            if (pickup.status === 'selesai' || now.getTime() <= new Date(pickup.date).getTime() + PICKUP_DONE_AFTER) return pickup;
            const points = pickupPoints(pickup);
            credited += points;
            return { ...pickup, status: 'selesai' as const, points };
          });
          const deposits = state.deposits.map((deposit) => {
            if (deposit.status === 'selesai' || now.getTime() <= weighedBy(deposit.date)) return deposit;
            credited += deposit.points;
            return { ...deposit, status: 'selesai' as const };
          });
          return credited ? { pickups, deposits, userPoints: state.userPoints + credited } : state;
        }),
    }),
    {
      name: 'bursa-sampah',
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: ({ deposits, pickups, userPoints, lastTicketId }) => ({ deposits, pickups, userPoints, lastTicketId }),
    },
  ),
);

export const getEstimatedPoints = (type: WasteType, weightKg: number) => Math.round(weightKg * pointRates[type]);
