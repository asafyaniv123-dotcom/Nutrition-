# usage: python widen-32.py <in.png> <out.png> [W,H] - widen a square frame to 3:2 (default 1200x800) for a Motion Control image
#   that must match its driving clip's aspect: the frame is scaled to the height and centred, and each side is filled by repeating
#   that side's edge column, so the dark background (with its floor and glow rows) carries on and the figure is not touched. x367, 13 Dec.
import sys
import numpy as np
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
W, H = (int(v) for v in (sys.argv[3] if len(sys.argv) > 3 else '1200,800').split(','))
im = Image.open(src).convert('RGB')
w = round(im.width * H / im.height)
im = np.asarray(im.resize((w, H), Image.LANCZOS))
x0 = (W - w) // 2
out = np.empty((H, W, 3), np.uint8)
out[:, x0:x0 + w] = im
out[:, :x0] = im[:, :1]
out[:, x0 + w:] = im[:, -1:]
Image.fromarray(out).save(dst)
print('ok', dst, W, H, 'figure', w, 'wide at x', x0)
