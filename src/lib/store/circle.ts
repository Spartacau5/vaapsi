import { useEffect, useState } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DIRECTORY, MY_VAAPSI_ID, STARTING_CIRCLE, type CircleMember } from '@/content/loyalty'
import { balance, usePointsStore, type PointsEntry } from './points'

/**
 * Your circle: the family and friends whose Vaapsi Points you share.
 *
 * **Shared, not transferred** (user's call, Dec 6). Once someone approves,
 * their points and yours are one pool that any of you can spend. Spending
 * uses your own points first, then draws on the circle's; `drawn` records how
 * much has come out of each member's.
 *
 * A stand-in on the device, like the ledger beside it: people come from the
 * fixture DIRECTORY, approvals happen here (with a demo button for the other
 * side), and nothing is sent anywhere. The backend owns all of this later.
 */
export type CircleStatus = 'approved' | 'pending'

type CircleState = {
  members: readonly { id: string; status: CircleStatus }[]
  /** Others who have asked to add you to their circle. */
  incoming: readonly string[]
  /** Points drawn from each member's balance by spending in this circle. */
  drawn: Readonly<Record<string, number>>
  request: (id: string) => RequestResult
  approve: (id: string) => void
  accept: (id: string) => void
  decline: (id: string) => void
  remove: (id: string) => void
  draw: (points: number) => void
}

export type RequestResult =
  { ok: true; member: CircleMember } | { ok: false; error: 'unknown' | 'self' | 'already' }

export const CIRCLE_STORAGE_KEY = 'vaapsi.circle.v1'

export function normaliseId(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '')
}

export function findMember(id: string): CircleMember | undefined {
  return DIRECTORY.find((person) => person.id === normaliseId(id))
}

export const useCircleStore = create<CircleState>()(
  persist(
    (set, get) => ({
      members: STARTING_CIRCLE.approved.map((id) => ({ id, status: 'approved' as const })),
      incoming: [...STARTING_CIRCLE.incoming],
      drawn: {},
      request: (raw) => {
        const id = normaliseId(raw)
        if (id === MY_VAAPSI_ID) return { ok: false, error: 'self' }
        const member = findMember(id)
        if (member === undefined) return { ok: false, error: 'unknown' }
        if (get().members.some((m) => m.id === id)) return { ok: false, error: 'already' }
        set((state) => ({ members: [...state.members, { id, status: 'pending' }] }))
        return { ok: true, member }
      },
      approve: (id) =>
        set((state) => ({
          members: state.members.map((m) => (m.id === id ? { ...m, status: 'approved' } : m)),
        })),
      accept: (id) =>
        set((state) => ({
          incoming: state.incoming.filter((x) => x !== id),
          members: state.members.some((m) => m.id === id)
            ? state.members.map((m) => (m.id === id ? { ...m, status: 'approved' } : m))
            : [...state.members, { id, status: 'approved' }],
        })),
      decline: (id) => set((state) => ({ incoming: state.incoming.filter((x) => x !== id) })),
      remove: (id) => set((state) => ({ members: state.members.filter((m) => m.id !== id) })),
      draw: (points) =>
        set((state) => {
          let left = points
          const drawn = { ...state.drawn }
          for (const m of state.members) {
            if (left <= 0) break
            if (m.status !== 'approved') continue
            const available = memberPoints(m.id, state.drawn)
            const take = Math.min(available, left)
            drawn[m.id] = (drawn[m.id] ?? 0) + take
            left -= take
          }
          return { drawn }
        }),
    }),
    { name: CIRCLE_STORAGE_KEY },
  ),
)

/** A member's points still available to the circle. */
export function memberPoints(id: string, drawn: Readonly<Record<string, number>>): number {
  const person = findMember(id)
  return person === undefined ? 0 : Math.max(0, person.points - (drawn[id] ?? 0))
}

export type Pool = {
  /** Your own credited points. */
  own: number
  /** Yours still on the way (recycling pickups). */
  pending: number
  /** Approved members' points. */
  circle: number
  total: number
  members: readonly (CircleMember & { status: CircleStatus; available: number })[]
}

export function poolFrom(
  entries: readonly PointsEntry[],
  members: CircleState['members'],
  drawn: CircleState['drawn'],
): Pool {
  const { credited, pending } = balance(entries)
  const own = Math.max(0, credited)
  const resolved = members.flatMap((m) => {
    const person = findMember(m.id)
    return person === undefined
      ? []
      : [{ ...person, status: m.status, available: memberPoints(m.id, drawn) }]
  })
  const circle = resolved
    .filter((m) => m.status === 'approved')
    .reduce((sum, m) => sum + m.available, 0)
  return { own, pending, circle, total: own + circle, members: resolved }
}

/** The largest spend allowed: whole blocks of `step`, within `cap`. */
export function spendable(pool: number, cap: number, step: number): number {
  return Math.floor(Math.max(0, Math.min(pool, cap)) / step) * step
}

/**
 * The shared pool, read after mount (both stores are persisted, and the server
 * render has neither), plus `spend`: own points first, then the circle's.
 */
export function usePool() {
  const entries = usePointsStore((s) => s.entries)
  const add = usePointsStore((s) => s.add)
  const members = useCircleStore((s) => s.members)
  const drawn = useCircleStore((s) => s.drawn)
  const draw = useCircleStore((s) => s.draw)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const pool = mounted
    ? poolFrom(entries, members, drawn)
    : { own: 0, pending: 0, circle: 0, total: 0, members: [] }

  function spend(points: number, reason: 'redeem' | 'donate', note: string) {
    const fresh = poolFrom(
      usePointsStore.getState().entries,
      useCircleStore.getState().members,
      useCircleStore.getState().drawn,
    )
    const fromOwn = Math.min(fresh.own, points)
    const fromCircle = Math.min(points - fromOwn, fresh.circle)
    if (fromCircle > 0) draw(fromCircle)
    add({ reason, points: -fromOwn, status: 'credited', note, fromCircle })
  }

  return { ...pool, mounted, spend }
}
