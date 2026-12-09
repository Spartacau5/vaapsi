import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ReturnReasonId } from '@/content/returns'

/**
 * Return requests, one per purchased piece (order line), on the device until
 * there is an orders backend. Photos are not kept, only how many were added.
 */
export type ReturnRequest = {
  reason: ReturnReasonId
  detail: string
  photos: number
  at: string
}

type State = {
  requests: Readonly<Record<string, ReturnRequest>>
  request: (lineId: string, request: Omit<ReturnRequest, 'at'>) => void
}

export const RETURNS_STORAGE_KEY = 'vaapsi.returns.v1'

export const useReturnsStore = create<State>()(
  persist(
    (set) => ({
      requests: {},
      request: (lineId, request) =>
        set((state) => ({
          requests: { ...state.requests, [lineId]: { ...request, at: new Date().toISOString() } },
        })),
    }),
    { name: RETURNS_STORAGE_KEY },
  ),
)
