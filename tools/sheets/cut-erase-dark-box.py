# usage: python cut-erase-dark-box.py <cut.png> "x0,y0,x1,y1;..." [max=80] - make near-black pixels transparent inside each box
#   of a rembg cut-out (every channel below max), then drop islands cut off from the body. For a floor dumbbell rembg kept
#   against a white shoe (revplankdip, 13 Dec): the shoe and the skin never pass. Keep the boxes off the dumbbell in the hand.
import sys
import numpy as np
from PIL import Image
from scipy import ndimage
p = sys.argv[1]; mx = int(sys.argv[3]) if len(sys.argv) > 3 else 80
im = np.array(Image.open(p).convert('RGBA'))
dark = im[:, :, :3].max(axis=2) < mx
n = 0
for b in sys.argv[2].split(';'):
    x0, y0, x1, y1 = [int(v) for v in b.split(',')]
    w = np.zeros(dark.shape, bool); w[y0:y1, x0:x1] = dark[y0:y1, x0:x1]
    n += int((im[:, :, 3][w] > 0).sum()); im[:, :, 3][w] = 0
lab, k = ndimage.label(im[:, :, 3] > 40)
if k > 1:
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, k + 1))
    gone = (lab > 0) & (lab != 1 + int(np.argmax(sizes)))
    n += int(gone.sum()); im[:, :, 3][gone] = 0
Image.fromarray(im).save(p)
print('erased', n, 'px')
