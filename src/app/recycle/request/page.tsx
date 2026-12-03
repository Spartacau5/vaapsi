import type { Metadata } from 'next'
import { RecycleRequest } from '@/components/patterns/brand/recycle-request'

export const metadata: Metadata = {
  title: 'Book a recycling pickup',
  robots: { index: false, follow: false },
}

export default function RecycleRequestPage() {
  return <RecycleRequest />
}
