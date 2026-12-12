# Rebuild mat.png with the painted-out dumbbell patch feathered, so the model does not
# read a hard dark block as an object. usage: python flux-mat-feather.py <early.jpg> <out.png>
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
e = Image.open(sys.argv[1]).convert('RGB')
sx, sy = e.width / 540, e.height / 540
mat = e.crop((int(205 * sx), int(88 * sy), int(298 * sx), int(296 * sy)))
bg = Image.new('RGB', mat.size, tuple(int(v) for v in np.array(e)[10:40, 10:40].reshape(-1, 3).mean(0)))
m = Image.new('L', mat.size, 0)
ImageDraw.Draw(m).rectangle([int((262 - 205) * sx), int((188 - 88) * sy), mat.width, int((236 - 88) * sy)], fill=255)
m = m.filter(ImageFilter.GaussianBlur(5 * sx))
mat = Image.composite(bg, mat, m)
mat.resize((560, int(560 * mat.height / mat.width)), Image.LANCZOS).save(sys.argv[2])
