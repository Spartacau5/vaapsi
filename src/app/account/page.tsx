import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Container, Row, Rule, Stack } from '@/components/primitives/layout'
import { Eyebrow, Type } from '@/components/primitives/type'
import { PointsCard } from '@/components/patterns/account/points-card'
import { accountCopy } from '@/content/account'
import { getAccount } from '@/lib/data'

export const metadata: Metadata = {
  title: accountCopy.hub.title,
  robots: { index: false, follow: false },
}

/**
 * Your account: one page for everything that describes you.
 *
 * Details, addresses and payment methods used to be three pages behind three
 * menu items, each two or three read-only lines. They are sections here now,
 * with jump links at the top; the old URLs redirect to their section (see
 * next.config.mjs). Purchases and favourites stay pages of their own: they are
 * lists that grow, and purchases is the way into resale.
 *
 * Everything is read-only until the account service exists, and says so. A
 * form that looks editable and silently drops what you type is worse than one
 * that admits it cannot save yet.
 */

const SECTIONS = [
  { id: 'details', title: accountCopy.details.title },
  { id: 'addresses', title: accountCopy.addresses.title },
  { id: 'payment', title: accountCopy.payment.title },
] as const

export default async function AccountPage() {
  const account = await getAccount()
  const elsewhere = accountCopy.menu.items.filter((item) => item.href !== '/account')

  const details = [
    { label: accountCopy.details.name, value: account.name },
    { label: accountCopy.details.email, value: account.email },
    { label: accountCopy.details.phone, value: account.phone },
  ]

  return (
    <Container>
      <Stack gap={8} className="max-w-[46rem] py-section-tight">
        <Stack gap={4}>
          <Stack gap={2}>
            <Eyebrow>{accountCopy.hub.eyebrow}</Eyebrow>
            <Type as="h1" family="display" size="3xl" weight="heading">
              {accountCopy.hub.title}
            </Type>
          </Stack>

          <nav aria-label={accountCopy.hub.sectionsLabel}>
            <Row gap={2} as="ul" wrap>
              {SECTIONS.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="ease inline-block rounded-full border border-line px-3.5 py-1.5 text-xs font-medium text-ink transition-colors duration-fast hover:border-ink"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </Row>
          </nav>
        </Stack>

        {/*
          Said plainly. A demo account presented as a real one is the kind of
          thing a reviewer reasonably takes at face value.
        */}
        <Stack gap={1} className="border border-line bg-surface p-4">
          <Type as="h2" size="sm" weight="emphasis">
            {accountCopy.hub.demoTitle}
          </Type>
          <Type size="xs" tone="muted" measure="default">
            {accountCopy.hub.demoBody}
          </Type>
        </Stack>

        <PointsCard />

        {/* ---- Your details */}
        <Section id="details" title={accountCopy.details.title} lede={accountCopy.details.lede}>
          <Stack gap={0}>
            {details.map((row) => (
              <Stack key={row.label} gap={0}>
                <Row gap={3} justify="between" align="baseline" className="py-3">
                  <Type as="span" size="sm" tone="muted">
                    {row.label}
                  </Type>
                  <Type as="span" size="sm">
                    {row.value}
                  </Type>
                </Row>
                <Rule />
              </Stack>
            ))}
          </Stack>
        </Section>

        {/* ---- Addresses. The lede names the second use: the resale label. */}
        <Section
          id="addresses"
          title={accountCopy.addresses.title}
          lede={accountCopy.addresses.lede}
        >
          <Stack gap={3} as="ul">
            {account.addresses.map((address) => (
              <li key={address.id}>
                <Stack gap={1} className="border border-line p-4">
                  <Row gap={2} align="baseline" wrap>
                    <Type as="h3" size="sm" weight="emphasis">
                      {address.label}
                    </Type>
                    {address.isDefault && (
                      <Type as="span" size="xs" tone="subtle">
                        {accountCopy.addresses.default}
                      </Type>
                    )}
                  </Row>
                  <Type size="sm" tone="muted">
                    {address.line2 === null ? address.line1 : `${address.line1}, ${address.line2}`}
                  </Type>
                  <Type size="sm" tone="muted" numeric>
                    {address.city}, {address.state} {address.pin}
                  </Type>
                </Stack>
              </li>
            ))}
          </Stack>
        </Section>

        {/* ---- Payment methods. A brand and the last four digits, nothing
            more, anywhere in this codebase. */}
        <Section id="payment" title={accountCopy.payment.title} lede={accountCopy.payment.lede}>
          <Stack gap={3} as="ul">
            {account.cards.map((card) => (
              <li key={card.id}>
                <Stack gap={0} className="border border-line p-4">
                  <Row gap={2} align="baseline" wrap>
                    <Type as="h3" size="sm" weight="emphasis">
                      {card.brand} &middot;&middot;&middot;&middot; {card.last4}
                    </Type>
                    {card.isDefault && (
                      <Type as="span" size="xs" tone="subtle">
                        {accountCopy.payment.default}
                      </Type>
                    )}
                  </Row>
                  <Type as="span" size="xs" tone="subtle" numeric>
                    {accountCopy.payment.expires(card.expiry)}
                  </Type>
                </Stack>
              </li>
            ))}
          </Stack>
          <Type size="xs" tone="subtle" measure="default">
            {accountCopy.payment.demoNote}
          </Type>
        </Section>

        <Type size="xs" tone="subtle">
          {accountCopy.details.demoNote}
        </Type>

        {/* ---- The two lists that stay pages of their own. */}
        <Stack gap={2} as="section" aria-labelledby="elsewhere-heading">
          <Type as="h2" id="elsewhere-heading" size="xs" tone="subtle" tracking="caps">
            {accountCopy.hub.elsewhere}
          </Type>
          <Stack gap={0} as="ul" className="border-t border-line">
            {elsewhere.map((item) => (
              <li key={item.href} className="border-b border-line">
                <Link
                  href={item.href}
                  className="ease block py-4 transition-colors duration-fast hover:bg-surface"
                >
                  <Row gap={3} justify="between" align="center" wrap={false}>
                    <Stack gap={0}>
                      <Type as="span" size="base" weight="emphasis">
                        {item.label}
                      </Type>
                      {item.note !== undefined && (
                        <Type as="span" size="xs" tone="subtle">
                          {item.note}
                        </Type>
                      )}
                    </Stack>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-ink-subtle"
                      strokeWidth={1.5}
                      aria-hidden
                    />
                  </Row>
                </Link>
              </li>
            ))}
          </Stack>
        </Stack>
      </Stack>
    </Container>
  )
}

function Section({
  id,
  title,
  lede,
  children,
}: {
  id: string
  title: string
  lede: string
  children: React.ReactNode
}) {
  const headingId = `${id}-heading`
  return (
    // A plain <section>: Stack does not pass an id through, and the jump links
    // need one.
    <section id={id} aria-labelledby={headingId} className="flex scroll-mt-24 flex-col gap-4">
      <Stack gap={1}>
        <Type as="h2" id={headingId} size="xl" weight="heading">
          {title}
        </Type>
        <Type size="sm" tone="muted" measure="default">
          {lede}
        </Type>
      </Stack>
      {children}
    </section>
  )
}
