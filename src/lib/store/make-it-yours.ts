import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { IdeaId, MakerMode } from '@/content/customise'

/**
 * "Make it your own" requests, one per purchased piece (order line).
 *
 * A stand-in on the device, like the listings and points stores: there is no
 * backend to send a request to yet, so this remembers it, and the purchase
 * card shows "Finding your maker". The reference picture is not kept, only
 * its name; a real request uploads it.
 */
export type MakeItYoursRequest = {
  idea: IdeaId
  detail: string
  mode: MakerMode
  photoName: string | null
  at: string
}

type State = {
  requests: Readonly<Record<string, MakeItYoursRequest>>
  submit: (lineId: string, request: Omit<MakeItYoursRequest, 'at'>) => void
}

export const MAKE_IT_YOURS_STORAGE_KEY = 'vaapsi.make-it-yours.v1'

export const useMakeItYoursStore = create<State>()(
  persist(
    (set) => ({
      requests: {},
      submit: (lineId, request) =>
        set((state) => ({
          requests: {
            ...state.requests,
            [lineId]: { ...request, at: new Date().toISOString() },
          },
        })),
    }),
    { name: MAKE_IT_YOURS_STORAGE_KEY },
  ),
)
