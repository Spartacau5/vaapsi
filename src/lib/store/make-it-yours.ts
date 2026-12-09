import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { IdeaId } from '@/content/customise'

/**
 * "Make it your own" submissions, one per purchased piece (order line).
 *
 * The owner had the work done themselves and showed us: a photo of the piece
 * and a photo of the receipt. Points are credited on submit (Kanu, Dec 9: no
 * verification for now). Only the file names are kept on the device; a real
 * submission uploads both pictures, and the piece photo can later feed the
 * "See what others made" gallery.
 */
export type MakeItYoursSubmission = {
  idea: IdeaId
  note: string
  photoName: string
  receiptName: string
  at: string
}

type State = {
  submissions: Readonly<Record<string, MakeItYoursSubmission>>
  submit: (lineId: string, submission: Omit<MakeItYoursSubmission, 'at'>) => void
}

export const MAKE_IT_YOURS_STORAGE_KEY = 'vaapsi.make-it-yours.v2'

export const useMakeItYoursStore = create<State>()(
  persist(
    (set) => ({
      submissions: {},
      submit: (lineId, submission) =>
        set((state) => ({
          submissions: {
            ...state.submissions,
            [lineId]: { ...submission, at: new Date().toISOString() },
          },
        })),
    }),
    { name: MAKE_IT_YOURS_STORAGE_KEY },
  ),
)
