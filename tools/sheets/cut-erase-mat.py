# usage: python cut-erase-mat.py <cut.png> "x0,y0,x1,y1;..." [loose] - make the exercise mat transparent in a rembg cut-out, inside
#   each box only: pixels that are olive green (G above B by 6+, G not far below R) and dark (max channel < 130), and then
#   any island left that no longer touches the largest body. rembg kept a slab of the mat under a lying back (hollowdrive,
#   13 Dec); the grey leggings are bluish (B >= G) and never pass.
import sys
import numpy as np
from PIL import Image
from scipy import ndimage
p = sys.argv[1]
im = np.array(Image.open(p).convert('RGBA'))
r, g, b = [im[:, :, i].astype(int) for i in range(3)]
mat = (g - b >= 6) & (g >= r - 6) & (np.maximum(np.maximum(r, g), b) < 130)
if len(sys.argv) > 3 and sys.argv[3] == 'loose':
    # the mat's shadowed half (revplankdip start, 13 Dec): no red cast, green at least blue, dark. Leggings are bluer
    # (B > G + 2), the navy top too, skin and hair carry red (R - B >= 25), shoes and socks are brighter.
    mat = mat | ((r - b < 25) & (g >= b - 2) & (np.maximum(np.maximum(r, g), b) < 140))
n = 0
for bx in sys.argv[2].split(';'):
    x0, y0, x1, y1 = [int(v) for v in bx.split(',')]
    w = np.zeros(mat.shape, bool); w[y0:y1, x0:x1] = mat[y0:y1, x0:x1]
    n += int((im[:, :, 3][w] > 0).sum()); im[:, :, 3][w] = 0
lab, k = ndimage.label(im[:, :, 3] > 40)
if k > 1:
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, k + 1))
    keep = 1 + int(np.argmax(sizes))
    gone = (lab > 0) & (lab != keep)
    n += int(gone.sum()); im[:, :, 3][gone] = 0
Image.fromarray(im).save(p)
print('erased', n, 'px')
