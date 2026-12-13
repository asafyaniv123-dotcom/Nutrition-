# usage: python flux-place.py <cut1.png> <cut2.png> ... - prints "k,fx,fy" for flux-prep.py from the UNION of every frame of
#   one shot (all cut from the same crop, so one camera). Placing from the first frame alone let a later frame leave the
#   picture: a kick or a raised dumbbell reaches past a lying start. Same rule as flux-prep: 78% of the height or 86% of
#   the width, whichever is smaller; the lowest point of the union sits on the floor line at 0.86.
import sys
import numpy as np
from PIL import Image
S = 1536
top = left = 10 ** 9; bot = right = -1
for p in sys.argv[1:]:
    a = np.array(Image.open(p))[:, :, 3]
    ys, xs = np.where(a > 128)
    top, bot, left, right = min(top, ys.min()), max(bot, ys.max()), min(left, xs.min()), max(right, xs.max())
k = min((0.78 * S) / (bot - top + 1), (0.86 * S) / (right - left + 1))
print(f'{k},{int(round(S / 2 - ((left + right) / 2) * k))},{int(round(0.86 * S - bot * k))}')
