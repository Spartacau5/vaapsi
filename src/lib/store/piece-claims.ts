import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * One claim per piece (Kanu, Dec 9 call).
 *
 * A delivered Vaapsi piece earns points once, for a repair (refurbish) or for
 * making it your own, whichever comes first. After that the piece is no
 * longer offered for either. Kept on the device like the other stores until
 * the account backend owns it.
 */
export type ClaimKind = 'refurbish' | 'customise'

export type PieceClaim = { kind: ClaimKind; points: number; at: string }

type State = {
  claims: Readonly<Record<string, PieceClaim>>
  claim: (lineId: string, kind: ClaimKind, points: number) => void
}

export const PIECE_CLAIMS_STORAGE_KEY = 'vaapsi.piece-claims.v1'

export const usePieceClaimsStore = create<State>()(
  persist(
    (set) => ({
      claims: {},
      claim: (lineId, kind, points) =>
        set((state) =>
          state.claims[lineId] !== undefined
            ? state
            : {
                claims: {
                  ...state.claims,
                  [lineId]: { kind, points, at: new Date().toISOString() },
                },
              },
        ),
    }),
    { name: PIECE_CLAIMS_STORAGE_KEY },
  ),
)
