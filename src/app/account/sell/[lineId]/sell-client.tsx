'use client'

import { useState } from 'react'
import { SellFlow, SellingRules } from '@/components/patterns/account/sell-flow'
import { Stack } from '@/components/primitives/layout'
import { useListingsStore } from '@/lib/store/listings'
import type { OrderLine, ResaleAssessment, ResaleShot } from '@/lib/types'

/**
 * The client boundary for the resale flow.
 *
 * The assessment and the submission run through route handlers rather than in
 * the browser, for the same reason cart pricing does: what a garment is worth
 * and whether it is genuinely ours are not decisions a client should make, and
 * when a real assessment service exists it will need a server to hold its
 * credentials. Keeping the calls behind `/api` now means that swap changes one
 * file.
 */
export function SellClient({ line, shots }: { line: OrderLine; shots: readonly ResaleShot[] }) {
  const addListing = useListingsStore((state) => state.add)
  const [agreed, setAgreed] = useState(false)
  return (
    <Stack gap={6}>
      {/* The rules, ticked one by one before any photos (Kanu, Dec 3; user, Dec 10). */}
      <SellingRules onAgreedChange={setAgreed} />
      <SellFlow
        line={line}
        shots={shots}
        locked={!agreed}
        onAssess={async (input) => {
          const response = await fetch('/api/resale/assess', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orderLineId: line.id, ...input }),
          })
          if (!response.ok) throw new Error('Could not read the photographs')
          return (await response.json()) as ResaleAssessment
        }}
        onSubmit={async (input) => {
          const response = await fetch('/api/resale/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderLineId: line.id,
              askingInr: input.askingInr,
              assessment: input.assessment,
            }),
          })
          if (!response.ok) throw new Error('Could not send it in')
          const request = (await response.json()) as { id: string }
          // The listing itself, kept on this device until there is a listings
          // backend (lib/store/listings). Photos never go to /api in the demo.
          addListing({
            id: request.id,
            orderLineId: line.id,
            productSlug: line.product.slug,
            title: line.product.title,
            detail: [
              line.selection?.colorName ?? line.product.color.name,
              line.selection?.sizeLabel ?? line.size.label,
            ].join(' · '),
            askingInr: input.askingInr,
            payoutMethod: input.payoutMethod,
            condition: input.assessment.suggestedCondition,
            photos: input.photos,
            fallbackImage: line.product.primaryImage.url,
          })
          return request.id
        }}
      />
    </Stack>
  )
}
