import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe, toHaveNoViolations } from 'jest-axe'
import { RefurbishUpload } from '../brand/refurbish-upload'
import { POINTS, refurbishUploadCopy as copy } from '@/content/brand'
import { usePieceClaimsStore } from '@/lib/store/piece-claims'
import { usePointsStore } from '@/lib/store/points'

expect.extend(toHaveNoViolations)

/**
 * Refurbish → upload (Kanu, Dec 3; user, Dec 6): a short title that covers
 * repairs, the points shown as a badge, and points credited on submit.
 */

const lines = [{ id: 'orl_1', title: 'Denim shirt', detail: 'Mid indigo · M', image: '/x.jpg' }]

beforeAll(() => {
  // jsdom has no object URLs.
  URL.createObjectURL = jest.fn((file: Blob) => `blob:${(file as File).name}`)
  URL.revokeObjectURL = jest.fn()
})

beforeEach(() => {
  act(() => {
    usePointsStore.setState({ entries: [] })
    usePieceClaimsStore.setState({ claims: {} })
  })
})

describe('RefurbishUpload', () => {
  it('leads with a short title and the points as a badge', () => {
    render(<RefurbishUpload lines={lines} />)
    expect(screen.getByRole('heading', { level: 1, name: copy.title })).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: `Earn ${POINTS.refurbishUpload} Vaapsi Points` }),
    ).toBeInTheDocument()
    expect(screen.getByText(copy.standfirst(POINTS.refurbishUpload))).toBeInTheDocument()
  })

  it('asks for the piece, then the photos, before crediting anything', async () => {
    const user = userEvent.setup()
    render(<RefurbishUpload lines={lines} />)
    const submit = screen.getByRole('button', { name: copy.submit(POINTS.refurbishUpload) })

    await user.click(submit)
    expect(screen.getByRole('alert')).toHaveTextContent('Choose the piece')

    await user.click(screen.getByRole('radio', { name: /Denim shirt/ }))
    await user.click(submit)
    expect(screen.getByRole('alert')).toHaveTextContent('Add at least 3 photos')
    expect(usePointsStore.getState().entries).toHaveLength(0)
  })

  it('credits the points once the piece and photos are in', async () => {
    const user = userEvent.setup()
    const { container } = render(<RefurbishUpload lines={lines} />)
    await user.click(screen.getByRole('radio', { name: /Denim shirt/ }))
    const input = container.querySelector<HTMLInputElement>('input[type="file"]')!
    await user.upload(
      input,
      ['a', 'b', 'c'].map((n) => new File(['x'], `${n}.jpg`, { type: 'image/jpeg' })),
    )
    await user.click(screen.getByRole('button', { name: copy.submit(POINTS.refurbishUpload) }))

    expect(usePointsStore.getState().entries).toEqual([
      expect.objectContaining({ reason: 'refurbish', points: POINTS.refurbishUpload }),
    ])
    expect(screen.getByRole('status')).toHaveTextContent(`${POINTS.refurbishUpload} points added`)
  })

  it('claims the piece, and will not offer it again once it has earned points', async () => {
    act(() => usePieceClaimsStore.getState().claim('orl_1', 'customise', 100))
    render(<RefurbishUpload lines={lines} />)
    expect(screen.getByRole('radio', { name: /Denim shirt/ })).toBeDisabled()
    expect(screen.getByText(copy.alreadyEarned)).toBeInTheDocument()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <main>
        <RefurbishUpload lines={lines} />
      </main>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
