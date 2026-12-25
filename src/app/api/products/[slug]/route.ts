import { NextResponse } from 'next/server'
import { getProduct } from '@/lib/data'

/**
 * One product in full, for the preview at checkout. A bag line carries only the
 * summary a card needs, not the other photographs, the flaws or the
 * measurements. Reads through the same adapter as the product page.
 */
export async function GET(_request: Request, { params }: { params: { slug: string } }) {
  const product = await getProduct(params.slug)
  if (product === null) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(product, { headers: { 'Cache-Control': 'no-store' } })
}
