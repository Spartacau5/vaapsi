"""
Build the home page's full-bleed campaign frames (public/brand/sections/wide).

Each photograph is set right of centre on a 2400 x 1100 canvas, so the model
sits front and centre and the copy has room on the left. The space under the
copy is filled from the photo itself, never washed out:

  extend  carry the photo's left edge across (works on a plain wall)
  wall    fill with the photo's own wall colour, sampled from a box
  brand   fill with the brand green (for a photo with no wall, e.g. a close-up)

The left edge of the photograph is feathered into that fill.

Run from the repo root:  python scripts/compose-sections.py   (needs Pillow)
Replace the sources and re-run when the January shoot lands. The two guide
frames in scripts/section-sources/ were taken from the brand guide PDF.
"""
from PIL import Image, ImageFilter, ImageStat

W, H = 2400, 1100
BRAND = (0x3E, 0x50, 0x21)  # --brand, hsl(82 42% 22%)
S = 'public/brand/sections/'
G = 'scripts/section-sources/'

# id: (source, where the photo's left edge lands, mode, wall sample box as fractions)
JOBS = {
    'read-the-label': (S + 'read-the-label.jpg', 640, 'wall', (0.0, 0.0, 0.06, 0.35)),
    'think-first': (S + 'think-first.jpg', 700, 'wall', (0.0, 0.0, 0.3, 0.12)),
    'refurbish': (S + 'refurbish.jpg', 760, 'brand', None),
    'pre-loved': (S + 'pre-loved.jpg', 560, 'wall', (0.0, 0.0, 0.25, 0.1)),
    'recycle': (S + 'recycle.jpg', 600, 'wall', (0.0, 0.0, 0.25, 0.25)),
    'sensibility': (G + 'hopscotch.png', 640, 'extend', None),
    'story': (G + 'aa-denim.png', 560, 'extend', None),
}


def ramp(width, height):
    row = Image.new('L', (width, 1))
    row.putdata([int(255 * (t * t * (3 - 2 * t))) for t in (i / max(width - 1, 1) for i in range(width))])
    return row.resize((width, height))


def main():
    for key, (src, left, mode, box) in JOBS.items():
        im = Image.open(src).convert('RGB')
        w = round(im.width * H / im.height)
        im = im.resize((w, H), Image.LANCZOS)
        if mode == 'extend':
            strip = im.crop((0, 0, 220, H)).resize((1, H), Image.BOX)
            under = strip.resize((W, H), Image.NEAREST).filter(ImageFilter.GaussianBlur(70))
            blend = 260
        elif mode == 'wall':
            x0, y0, x1, y1 = box
            region = im.crop((int(x0 * w), int(y0 * H), int(x1 * w), int(y1 * H)))
            wall = tuple(int(c) for c in ImageStat.Stat(region).median)
            top = Image.new('RGB', (W, H), wall)
            dark = Image.new('RGB', (W, H), tuple(int(c * 0.82) for c in wall))
            grad = Image.new('L', (1, H))
            grad.putdata([int(255 * y / (H - 1)) for y in range(H)])
            under = Image.composite(dark, top, grad.resize((W, H)))
            blend = 420
        else:
            under = Image.new('RGB', (W, H), BRAND)
            blend = 440
        over = under.copy()
        over.paste(im.crop((0, 0, min(w, W - left), H)), (left, 0))
        mask = Image.new('L', (W, H), 255)
        mask.paste(0, (0, 0, left, H))
        mask.paste(ramp(blend, H), (left, 0))
        out = f'public/brand/sections/wide/{key}.jpg'
        Image.composite(over, under, mask).save(out, quality=84, optimize=True, progressive=True)
        print('wrote', out)


if __name__ == '__main__':
    main()
