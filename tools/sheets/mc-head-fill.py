# usage: python mc-head-fill.py <in_dir> <out_dir> [x0,y0,x1,y1] - for a Motion Control driving clip: cover the trainer's hair and
#   face in every frame with one flat ellipse, so the model reads the head's position and angle but takes no hair or face from it.
#   The head is the one WIDE blob of warm colour: hair and skin by colour (r-b > 25, g/r > 0.745), then an opening at quarter scale
#   (min then max filter, ~84 px) that removes arms and legs and keeps the head, inside a search box around where it travels; the
#   ellipse is that blob grown by GROW px, and RIGHT px more on the far side, then smoothed over time so it does not jitter. Frames with no hair found reuse the last ellipse. x367, 13 Dec.
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
src, dst = sys.argv[1], sys.argv[2]
box = tuple(int(v) for v in (sys.argv[3] if len(sys.argv) > 3 else '560,0,1200,560').split(','))
GROW, RIGHT, FILL = 28, 95, (150, 120, 100)  # the bright hair on the far side fails the colour test, so the ellipse reaches RIGHT px past the blob
os.makedirs(dst, exist_ok=True)
names = sorted(f for f in os.listdir(src) if f.endswith('.png'))
ells, last = [], None
for n in names:
    a = np.asarray(Image.open(os.path.join(src, n)).convert('RGB')).astype(np.int16)
    x0, y0, x1, y1 = box
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    warm = ((r - b > 25) & (g / (r + 1) > 0.745) & (r > 60)).astype(np.uint8) * 255
    q = Image.fromarray(warm).resize((warm.shape[1] // 4, warm.shape[0] // 4), Image.BILINEAR)
    q = q.filter(ImageFilter.GaussianBlur(3)).point(lambda v: 255 if v > 90 else 0)
    q = q.filter(ImageFilter.MinFilter(15)).filter(ImageFilter.MaxFilter(15))
    if os.environ.get('MCDBG') and n == names[0]: q.save(os.path.join(dst, 'dbg-open.png'))
    head = np.asarray(q.resize((warm.shape[1], warm.shape[0]), Image.NEAREST))[y0:y1, x0:x1] > 127
    ys, xs = np.nonzero(head)
    if len(xs) > 2000:
        lo, hi = np.percentile(xs, [2, 98]), np.percentile(ys, [2, 98])
        last = [x0 + lo[0] - GROW - 10, y0 + hi[0] - GROW, x0 + lo[1] + GROW + RIGHT, y0 + hi[1] + GROW + 60]  # +60: the chin
    ells.append(list(last) if last else None)
first = next(e for e in ells if e)
ells = [e or first for e in ells]
E = np.array(ells, float)
k = np.ones(5) / 5
S = np.stack([np.convolve(np.pad(E[:, i], 2, mode='edge'), k, mode='valid') for i in range(4)], 1)
for n, e in zip(names, S):
    im = Image.open(os.path.join(src, n)).convert('RGB')
    m = Image.new('L', im.size, 0)
    ImageDraw.Draw(m).ellipse([float(v) for v in e], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(2))
    im.paste(Image.new('RGB', im.size, FILL), (0, 0), m)
    im.save(os.path.join(dst, n))
print('ok', len(names), 'frames; ellipse x', int(S[:, 0].min()), '-', int(S[:, 2].max()), ' y', int(S[:, 1].min()), '-', int(S[:, 3].max()))
