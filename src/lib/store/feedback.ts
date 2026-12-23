import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { SaleProblemId, SaleReasonId } from '@/content/feedback'

/**
 * Ratings and sale reasons, on the device until there is a feedback backend
 * (see "Feedback" in docs/data-contract.md). Stars are whole numbers, 1 to 5.
 */
export type Rating = {
  overall: number
  comment: string
}

export type SaleFeedback = {
  reasons: readonly SaleReasonId[]
  problems: readonly SaleProblemId[]
  comment: string
}

type Saved<T> = T & { at: string }

type State = {
  /** By order line: rated on the purchase card or while selling it. */
  purchases: Readonly<Record<string, Saved<Rating>>>
  /** By order reference: the shopping experience, asked after checkout. */
  orders: Readonly<Record<string, Saved<Rating>>>
  /** By order line: why it was sold on. */
  sales: Readonly<Record<string, Saved<SaleFeedback>>>
  /** Order references whose pop-up was closed, so it is asked only once. */
  dismissed: readonly string[]
  ratePurchase: (lineId: string, rating: Rating) => void
  rateOrder: (reference: string, rating: Rating) => void
  explainSale: (lineId: string, feedback: SaleFeedback) => void
  dismissOrder: (reference: string) => void
}

export const FEEDBACK_STORAGE_KEY = 'vaapsi.feedback.v1'

const stamp = <T>(value: T): Saved<T> => ({ ...value, at: new Date().toISOString() })

export const useFeedbackStore = create<State>()(
  persist(
    (set) => ({
      purchases: {},
      orders: {},
      sales: {},
      dismissed: [],
      ratePurchase: (lineId, rating) =>
        set((s) => ({ purchases: { ...s.purchases, [lineId]: stamp(rating) } })),
      rateOrder: (reference, rating) =>
        set((s) => ({ orders: { ...s.orders, [reference]: stamp(rating) } })),
      explainSale: (lineId, feedback) =>
        set((s) => ({ sales: { ...s.sales, [lineId]: stamp(feedback) } })),
      dismissOrder: (reference) =>
        set((s) =>
          s.dismissed.includes(reference) ? s : { dismissed: [...s.dismissed, reference] },
        ),
    }),
    { name: FEEDBACK_STORAGE_KEY },
  ),
)
