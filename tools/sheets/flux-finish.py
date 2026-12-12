# usage: python flux-finish.py <flux-out.png> <mask.png> <out.png> [--soften "x,y,r;x,y,r"] [--from 0.78 --to 0.82] [--glow 1]
# The local finish of a FLUX edit (12 Dec method), no credits:
#   --soften  blur small round spots (nipples) away, feathered, coords in flux-out pixels
#   --glow    brighten the figure a little and add the soft light halo every approved frame has
#   (no 'restore the dumbbell from the photo' step: tried 12 Dec - every box around a hand also
#    holds dark cloth and shadow, and it pasted her sports bra back onto the figure)
#   --from/--to  rescale about the feet line (0.86 of the height) so the figure fills `to`
#                of the frame instead of `from` (prep places it at 0.78; approved frames are ~0.82)
import sys, argparse
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('mask'); ap.add_argument('out')
ap.add_argument('--soften', default='')
ap.add_argument('--glow', type=float, default=1.0)
ap.add_argument('--from', dest='fr', type=float, default=0.78)
ap.add_argument('--to', type=float, default=0.82)
a = ap.parse_args()

im = Image.open(a.src).convert('RGB')
S = im.width
m = Image.open(a.mask).convert('L').resize(im.size)

# 1. soften spots
if a.soften:
    soft = im.filter(ImageFilter.GaussianBlur(S / 110))
    sm = Image.new('L', im.size, 0)
    d = ImageDraw.Draw(sm)
    for s in a.soften.split(';'):
        x, y, r = [float(v) for v in s.split(',')]
        d.ellipse([x - r, y - r, x + r, y + r], fill=255)
    sm = sm.filter(ImageFilter.GaussianBlur(S / 300))
    im = Image.composite(soft, im, sm)

# 2. glow: the figure is what is bright inside the mask
if a.glow > 0:
    f = np.array(im).astype(np.float32)
    mm = np.array(m.filter(ImageFilter.GaussianBlur(4))).astype(np.float32)[:, :, None] / 255
    lum = f.mean(axis=2, keepdims=True)
    fig = np.clip((lum - 40) / 120, 0, 1) * mm  # the amber body, not the black dumbbells
    f = f * (1 + 0.14 * a.glow * fig)
    halo_src = Image.fromarray(np.clip(f * fig, 0, 255).astype(np.uint8))
    halo = np.array(halo_src.filter(ImageFilter.GaussianBlur(S / 45))).astype(np.float32)
    f = 255 - (255 - f) * (255 - halo * 0.55 * a.glow) / 255  # screen
    im = Image.fromarray(np.clip(f, 0, 255).astype(np.uint8))

# 3. rescale about the centre of the feet line
k = a.to / a.fr
if abs(k - 1) > 1e-3:
    cx, cy = S / 2, 0.86 * S
    # output pixel (x,y) samples input (cx + (x-cx)/k, cy + (y-cy)/k)
    # k > 1 only ever samples inside the source, so no edge is left empty
    im = im.transform(im.size, Image.AFFINE, (1 / k, 0, cx - cx / k, 0, 1 / k, cy - cy / k), resample=Image.BICUBIC)
im.save(a.out)
print('ok', a.out)
