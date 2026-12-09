'use client'

import { ChevronDown } from 'lucide-react'
import { usePlpUrl } from './use-plp-url'
import { Type } from '@/components/primitives/type'
import { shop } from '@/content/shop'
import { SORTS, type PlpSort } from '@/lib/plp/search-params'

/**
 * Sort.
 *
 * A native `<select>`. It is one of the few controls where the platform widget
 * is better than anything we would build: it is a wheel on iOS, a proper
 * dropdown on Android, keyboard-operable everywhere, and it never opens off the
 * edge of the screen. A custom listbox here would be work spent making something
 * slightly worse.
 *
 * Styled to look like the rest of the page: hairline border, and our own
 * chevron in place of the native arrow (which sat flush against the rounded
 * edge in Safari and Chrome), so it still reads as a dropdown.
 */
export function SortControl() {
  const { state, setSort } = usePlpUrl()

  return (
    <label className="flex items-center gap-2">
      <Type as="span" size="xs" tone="subtle" className="whitespace-nowrap">
        {shop.sort.label}
      </Type>
      <span className="relative">
        <select
          value={state.sort}
          onChange={(event) => setSort(event.target.value as PlpSort)}
          className="h-10 cursor-pointer appearance-none rounded-full border border-line-strong bg-transparent pl-4 pr-10 text-sm outline-none transition-colors hover:border-ink focus:border-ink"
        >
          {SORTS.map((sort) => (
            <option key={sort} value={sort}>
              {shop.sort.options[sort]}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-ink-subtle"
        />
      </span>
    </label>
  )
}
