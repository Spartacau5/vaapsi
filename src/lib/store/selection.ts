import { create } from 'zustand'
import type { ProductId } from '@/lib/types'

/**
 * What is picked on a product page right now: colour, and size once chosen.
 * Lets the picker and the "Add to bag" button, which sit apart on the page,
 * agree. Not persisted; the cart is what remembers.
 */
type Selection = { colorSlug: string; sizeNormalized: string | null }

type SelectionState = {
  byProduct: Readonly<Record<ProductId, Selection>>
  /** Set when "Add to bag" is pressed with no size, so the picker can say so. */
  askSize: ProductId | null
  choose: (productId: ProductId, selection: Selection) => void
  needSize: (productId: ProductId) => void
}

export const useSelectionStore = create<SelectionState>()((set) => ({
  byProduct: {},
  askSize: null,
  choose: (productId, selection) =>
    set((state) => ({
      byProduct: { ...state.byProduct, [productId]: selection },
      askSize: selection.sizeNormalized === null ? state.askSize : null,
    })),
  needSize: (productId) => set({ askSize: productId }),
}))
