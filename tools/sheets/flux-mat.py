# usage: python flux-mat.py <EARLY-seated.jpg> <out.png> [x0 y0 x1 y1 in 540-px units, default 150 120 400 305] - the material crop (torso + shorts, front, no dumbbell) for the FLUX edit; the shipped one is character/EARLY-mat.png
import sys
from PIL import Image
e = Image.open(sys.argv[1]).convert('RGB')
x0, y0, x1, y1 = [float(v) for v in (sys.argv[3:7] or ['150', '120', '400', '305'])]
s = e.width / 540
c = e.crop((int(x0 * s), int(y0 * s), int(x1 * s), int(y1 * s)))
c.resize((720, int(720 * c.height / c.width)), Image.LANCZOS).save(sys.argv[2])
