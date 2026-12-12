# usage: python cut-erase-dark.py <cut.png> x0 y0 x1 y1 lx0 ly0 lx1 ly1 - make a box transparent in a rembg cut-out,
# but only ABOVE the line through (lx0,ly0)-(lx1,ly1) - the top edge of the leg in front. For an object lying
# behind the person (a second dumbbell on the floor, x365, 12 Dec). The first version erased every dark pixel
# in the box and took the shadowed leggings with it.
import sys
import numpy as np
from PIL import Image
p = sys.argv[1]; x0, y0, x1, y1 = map(int, sys.argv[2:6]); lx0, ly0, lx1, ly1 = map(float, sys.argv[6:10])
im = np.array(Image.open(p).convert('RGBA'))
yy, xx = np.mgrid[0:im.shape[0], 0:im.shape[1]]
line = ly0 + (xx - lx0) * (ly1 - ly0) / (lx1 - lx0)
sel = (xx >= x0) & (xx < x1) & (yy >= y0) & (yy < y1) & (yy < line - 3)
im[:, :, 3][sel] = 0
Image.fromarray(im).save(p); print('erased', int(sel.sum()), 'px')
