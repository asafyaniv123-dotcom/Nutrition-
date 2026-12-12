# Material crop for the masked edit: torso + shorts of EARLY-seated (front view, no
# dumbbell in front of the body; the dumbbells are above the crop).
# usage: python flux-mat-seated.py <EARLY-seated.jpg> <out.png> [x0 y0 x1 y1 in 540-px units]
import sys
from PIL import Image
e = Image.open(sys.argv[1]).convert('RGB')
x0, y0, x1, y1 = [float(v) for v in (sys.argv[3:7] or ['212', '118', '392', '318'])]
s = e.width / 540
c = e.crop((int(x0 * s), int(y0 * s), int(x1 * s), int(y1 * s)))
c.resize((720, int(720 * c.height / c.width)), Image.LANCZOS).save(sys.argv[2])
