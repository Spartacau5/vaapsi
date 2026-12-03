import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Vaapsi Points, mocked on the device.
 *
 * There is no points backend yet. This keeps a running ledger in localStorage
 * so the refurbish and recycle flows can show a real balance in a demo. The
 * India team replaces it with the account's ledger endpoint; the rules (how
 * many points for what) live in `POINTS` in content/brand.ts.
 */
export type PointsEntry = {
  id: string
  reason: 'refurbish' | 'recycle'
  points: number
  /** Recycle points are pending until the pickup arrives; refurbish is instant. */
  status: 'credited' | 'pending'
  at: string
  note: string
}

type PointsState = {
  entries: readonly PointsEntry[]
  add: (entry: Omit<PointsEntry, 'id' | 'at'>) => void
}

export const POINTS_STORAGE_KEY = 'vaapsi.points.v1'

export const usePointsStore = create<PointsState>()(
  persist(
    (set) => ({
      entries: [],
      add: (entry) =>
        set((state) => ({
          entries: [
            { ...entry, id: `pts_${Date.now().toString(36)}`, at: new Date().toISOString() },
            ...state.entries,
          ],
        })),
    }),
    { name: POINTS_STORAGE_KEY },
  ),
)

export function balance(entries: readonly PointsEntry[]): { credited: number; pending: number } {
  return entries.reduce(
    (acc, e) =>
      e.status === 'credited'
        ? { ...acc, credited: acc.credited + e.points }
        : { ...acc, pending: acc.pending + e.points },
    { credited: 0, pending: 0 },
  )
}

/** Points for a recycle pickup, capped. Pure, so it is tested on its own. */
export function recyclePoints(
  lines: readonly { points: number; quantity: number; vaapsiPrepared: number }[],
  bonus: number,
  cap: number,
): { raw: number; total: number; capped: boolean } {
  const raw = lines.reduce((sum, l) => sum + l.points * l.quantity + bonus * l.vaapsiPrepared, 0)
  return { raw, total: Math.min(raw, cap), capped: raw > cap }
}
