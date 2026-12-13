# usage: python cut-erase-white.py <cut.png> "x0,y0,x1,y1;..." - make the video's own white caption transparent in a rembg
#   cut-out, inside each box only, and only where a pixel is near-white and grey (min channel > 185, spread < 40). For a
#   caption that touches the body (revplankdip, 13 Dec: "ALT. DRIVE" against the near hand): skin is warm and never
#   passes, so the hand stays. A box over a white shoe or sock would take it too - keep the boxes off them.
import sys
import numpy as np
from PIL import Image
p = sys.argv[1]
im = np.array(Image.open(p).convert('RGBA'))
rgb = im[:, :, :3].astype(int)
white = (rgb.min(axis=2) > 185) & (rgb.max(axis=2) - rgb.min(axis=2) < 40)
n = 0
for b in sys.argv[2].split(';'):
    x0, y0, x1, y1 = [int(v) for v in b.split(',')]
    w = np.zeros(white.shape, bool); w[y0:y1, x0:x1] = white[y0:y1, x0:x1]
    w = np.array(Image.fromarray((w * 255).astype(np.uint8)).filter(__import__('PIL.ImageFilter').ImageFilter.MaxFilter(5))) > 0
    w[:y0, :] = False; w[y1:, :] = False; w[:, :x0] = False; w[:, x1:] = False
    n += int((im[:, :, 3][w] > 0).sum()); im[:, :, 3][w] = 0
Image.fromarray(im).save(p)
print('erased', n, 'px')
