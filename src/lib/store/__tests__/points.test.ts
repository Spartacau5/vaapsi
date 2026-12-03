import { balance, recyclePoints } from '../points'
import { POINTS } from '@/content/brand'

describe('recyclePoints', () => {
  it('adds points by type and quantity, plus the Vaapsi bonus', () => {
    const result = recyclePoints(
      [
        { points: 3, quantity: 2, vaapsiPrepared: 0 },
        { points: 0, quantity: 0, vaapsiPrepared: 1 },
      ],
      2,
      30,
    )
    expect(result).toEqual({ raw: 8, total: 8, capped: false })
  })

  it('caps a single pickup', () => {
    const result = recyclePoints(
      [{ points: 5, quantity: 10, vaapsiPrepared: 0 }],
      POINTS.vaapsiDisruptorBonus,
      POINTS.recycleMaxPerPickup,
    )
    expect(result.total).toBe(POINTS.recycleMaxPerPickup)
    expect(result.capped).toBe(true)
  })
})

describe('balance', () => {
  it('separates credited from pending', () => {
    const at = '2026-12-01T00:00:00.000Z'
    expect(
      balance([
        { id: 'a', reason: 'refurbish', points: 100, status: 'credited', at, note: '' },
        { id: 'b', reason: 'recycle', points: 12, status: 'pending', at, note: '' },
      ]),
    ).toEqual({ credited: 100, pending: 12 })
  })
})
