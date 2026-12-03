'use client'

import { useState } from 'react'
import Image, { type ImageProps } from 'next/image'
import { cn } from '@/lib/utils'

/**
 * `next/image` that settles in (blur to sharp, fade up) once its bytes arrive,
 * instead of painting top-to-bottom. The parent's surface colour is the
 * placeholder. next/image fires onLoad for images that finished before
 * hydration too, so a cached image is never left hidden.
 */
export function FadeImage({ className, onLoad, ...props }: ImageProps) {
  const [loaded, setLoaded] = useState(false)
  return (
    // eslint-disable-next-line jsx-a11y/alt-text -- alt is passed through in props
    <Image
      {...props}
      data-loaded={loaded}
      onLoad={(event) => {
        setLoaded(true)
        onLoad?.(event)
      }}
      className={cn('img-fade', className)}
    />
  )
}
