import { Row } from '@/components/primitives/layout'
import { Type } from '@/components/primitives/type'

/** One label-and-amount line of the order summary. */
export function SummaryRow({
  label,
  value,
  strong = false,
  positive = false,
}: {
  label: string
  value: string
  strong?: boolean
  /** Money the shopper keeps. Savings only — never a total, never a charge. */
  positive?: boolean
}) {
  return (
    <Row gap={3} justify="between" align="baseline" wrap={false}>
      <Type as="span" size="sm" tone={positive ? 'positive' : 'muted'}>
        {label}
      </Type>
      <Type
        as="span"
        size={strong ? 'lg' : 'sm'}
        weight={strong ? 'heading' : positive ? 'emphasis' : 'regular'}
        tone={positive ? 'positive' : 'default'}
        numeric
      >
        {value}
      </Type>
    </Row>
  )
}
