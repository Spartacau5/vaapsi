import { existsSync } from 'node:fs'
import path from 'node:path'
import { ideas, LOOK_IDEAS, type IdeaId } from '@/content/customise'

/**
 * The made-over pictures of one product (Make it your own), found on disk.
 *
 * Server only: reads `public/`. A product page is prerendered, so this runs at
 * build time and a new picture appears on the next deploy. Missing pictures
 * are simply absent; callers fall back to the technique swatches.
 */
export type StyledLook = { idea: IdeaId; label: string; url: string }

const EXTENSIONS = ['webp', 'jpg', 'png'] as const

export function styledLooksFor(slug: string): StyledLook[] {
  const dir = path.join(process.cwd(), 'public', 'products', slug)
  return LOOK_IDEAS.flatMap((idea) => {
    const ext = EXTENSIONS.find((e) => existsSync(path.join(dir, `styled-${idea}.${e}`)))
    if (ext === undefined) return []
    const label = ideas.find((i) => i.id === idea)?.label ?? idea
    return [{ idea, label, url: `/products/${slug}/styled-${idea}.${ext}` }]
  })
}
