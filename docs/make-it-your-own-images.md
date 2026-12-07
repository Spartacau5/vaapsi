# Make it your own: made-over product pictures

The "Make it your own" teaser on each product page, and the `/make-it-your-own`
page it opens, show **that product made over**: the same photograph with hand
embroidery, a patch, or sashiko stitching added. Those pictures are generated
with an AI image editor from the product's own hanger shot.

They are picked up automatically. Save a file at the path below and it appears
on the next build (or dev reload); nothing else to change. A product with none
shows its own photo with the three techniques as swatches instead.

```
public/products/<slug>/styled-embroidery.webp   (or .jpg / .png)
public/products/<slug>/styled-patch.webp
public/products/<slug>/styled-sashiko.webp
```

## How to make one

1. Open the source: `public/products/<slug>/1-primary.jpg` (1086 × 1448).
2. Use an image _editor_ (one that edits a supplied photo, not one that
   generates from text alone), with the base prompt plus the line for that
   product and technique below.
3. Check it: same framing, hanger, hook, wall and light; only the work added.
   The three pictures crossfade in place, so anything else that moves shows.
4. Export at 1086 × 1448, WebP or JPEG (quality ~80), and save at the path above.

### Base prompt (use every time)

> Edit this photograph. Keep everything exactly as it is: the garment's shape,
> fold and position, the wooden hanger, the green wall hook, the warm plaster
> wall, the lighting, the shadows, the camera angle and the framing. Change
> only one thing: add the hand-made detail described below to the garment, as
> if it had been made on this exact piece by a skilled artisan. It must follow
> the fabric's folds, seams and perspective, sit _in_ the denim (not floating
> on top), and catch the same light as the rest of the photo. Photorealistic,
> product photography, no text, no people, no extra objects.

### Per product

| Product (`slug`)                              | Hand embroidery                                                                                                     | Patch                                                                                                                    | Sashiko stitching                                                                                                   |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| Cropped denim jacket (`cropped-denim-jacket`) | A small vine of white and mustard flowers embroidered across the left chest pocket flap, trailing down the placket. | A square patch of a lighter-wash denim offcut sewn onto the lower right front panel with visible white running stitches. | A hand-sized panel of white sashiko running stitch in a wave pattern on the lower left front panel.                 |
| Denim shirt dress (`denim-shirt-dress`)       | Small white daisies embroidered in a cluster on the skirt, just below the tie belt on the left.                     | A round patch of faded denim with a frayed edge on the lower skirt, right side.                                          | White sashiko running stitch in parallel horizontal rows along the hem, about a hand's depth.                       |
| Denim blouse (`denim-blouse`)                 | Fine white and terracotta floral embroidery framing the split neckline.                                             | A small rectangular patch of darker denim on the left balloon sleeve.                                                    | White sashiko stitch in a crosshatch grid across the gathered front yoke.                                           |
| Denim belt (`denim-belt`)                     | A row of tiny white embroidered flowers along the centre of the strap.                                              | A small denim patch with white edge stitching near the buckle end.                                                       | White sashiko running stitch in a zigzag along the length of the strap.                                             |
| Denim bag (`denim-tote-bag`)                  | A single large embroidered motif in white and mustard thread, centred on the front panel.                           | A square patch of lighter-wash denim on the lower front, sewn on with visible white stitches.                            | A panel of white sashiko stitching in a traditional seigaiha (wave) pattern across the lower half of the front.     |
| Denim shirt (`denim-shirt`)                   | A small embroidered motif in white and terracotta thread on the chest pocket.                                       | A rectangular faded-denim patch on the right forearm, stitched with white running stitch.                                | White sashiko running stitch in horizontal rows across the back-yoke line at the shoulders, visible from the front. |
| Easyfit jeans (`easyfit-jeans`)               | A trail of small white and mustard flowers embroidered down the left front thigh from the pocket.                   | A lighter-wash denim patch over the right knee with visible white running stitches.                                      | A hand-sized panel of white sashiko stitch on the left knee, in a grid pattern.                                     |
| Denim jacket (`denim-jacket`)                 | White and terracotta floral embroidery across both chest pocket flaps.                                              | A square patch of faded denim on the lower left front, sewn with white running stitch.                                   | White sashiko stitching in a wave pattern across the lower right front panel.                                       |

## Note

These are illustrations of what is possible, and the page says so. The real
work is agreed between the owner and their maker.
