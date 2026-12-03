/**
 * Turn a picked photo into a small JPEG data URL, so a demo listing can keep
 * its pictures in localStorage (about 5 MB per site). 800px on the long edge
 * at 0.78 quality comes out around 60–120 KB.
 *
 * Browser only. With a real backend this becomes an upload to object storage
 * and the listing keeps the returned URL instead.
 */
export async function fileToDataUrl(file: File, maxEdge = 800, quality = 0.78): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('Could not read that image'))
      el.src = url
    })
    const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(img.naturalWidth * scale)
    canvas.height = Math.round(img.naturalHeight * scale)
    const ctx = canvas.getContext('2d')
    if (ctx === null) throw new Error('Canvas not available')
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', quality)
  } finally {
    URL.revokeObjectURL(url)
  }
}
