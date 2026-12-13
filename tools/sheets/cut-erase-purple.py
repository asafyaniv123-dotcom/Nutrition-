# usage: python cut-erase-purple.py <cut.png> - make a PURPLE exercise mat transparent in a rembg cut-out: pixels with B above G
#   by 25+, R above G by 10+ and dark (max channel < 175), but only in a connected patch of 1500+ px or one touching the bottom
#   edge (the leggings' darker flowers are small separate blobs and stay - the first version punched holes in them), grown by
#   3 px for the mat's light rim; then a 1 px opening (the rim's hairline left a glowing line under the body), then any island that no longer touches the largest body, and every faint pixel more than 3 px from it. cut-erase-mat.py reads an olive mat;
#   3guGRzS1oLA (14 Dec) trains on a purple one, and rembg kept it under the side-lying chest lift and the forward fold.
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

p = sys.argv[1]
a = np.array(Image.open(p).convert('RGBA'))
r, g, b = (a[:, :, i].astype(int) for i in range(3))
al = a[:, :, 3] > 128
mat = al & (b > g + 25) & (r > g + 10) & (np.maximum(np.maximum(r, g), b) < 175)
lab, n = ndimage.label(mat)
big = np.zeros_like(mat)
H = mat.shape[0]
for i in range(1, n + 1):
    m = lab == i
    if m.sum() >= 1500 or m[H - 3:].any():
        big |= m
big = ndimage.binary_dilation(big, iterations=3)
before = int(al.sum())
a[big, 3] = 0
al = a[:, :, 3] > 128
op = ndimage.binary_opening(al, iterations=1)
a[al & ~op, 3] = 0
al = op
lab, n = ndimage.label(al)
if n > 1:
    sizes = ndimage.sum(al, lab, range(1, n + 1))
    keep = 1 + int(np.argmax(sizes))
    a[(lab != keep) & al, 3] = 0
near = ndimage.binary_dilation(a[:, :, 3] > 128, iterations=3)
a[~near, 3] = 0  # the mat's faint rim (alpha under 128) is invisible to the mask but drawn into in.png
print('erased', before - int((a[:, :, 3] > 128).sum()), 'of', before)
Image.fromarray(a).save(p)
