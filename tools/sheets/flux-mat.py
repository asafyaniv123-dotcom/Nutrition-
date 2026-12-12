# usage: python flux-mat.py <EARLY-seated.jpg> <out.png> - the material crop for the FLUX edit: head, torso, arms and shorts of
#   EARLY-seated, front on, no dumbbell and no full body (a full figure hands the model a second pose). The shipped one is
#   character/EARLY-mat.png. The HEAD is in it (Asaf, 13 Dec): without our smooth head in the material the model kept the
#   trainer's face, and blurring it afterwards left a smear with a twisted chin. The two raised dumbbells sit beside the head,
#   so everything above the shoulders except the head column is painted with the image's own dark ground.
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

e = Image.open(sys.argv[1]).convert('RGB')
s = e.width / 540
X0, Y0, X1, Y1 = 150, 55, 400, 305            # 540-px units: from above the head to the shorts' hem
HEAD = (222, 284)                              # the head and neck column
SHOULDER = 122                                 # above this line only the head column stays
c = e.crop((int(X0 * s), int(Y0 * s), int(X1 * s), int(Y1 * s)))
a = np.array(c).astype(np.float32)
bg = np.median(np.concatenate([a[:, :8].reshape(-1, 3), a[:, -8:].reshape(-1, 3)]), axis=0)
m = Image.new('L', c.size, 0)
d = ImageDraw.Draw(m)
d.rectangle([0, 0, (HEAD[0] - X0) * s, (SHOULDER - Y0) * s], fill=255)
d.rectangle([(HEAD[1] - X0) * s, 0, c.width, (SHOULDER - Y0) * s], fill=255)
m = np.array(m.filter(ImageFilter.GaussianBlur(4 * s))).astype(np.float32)[:, :, None] / 255
out = a * (1 - m) + bg * m
out = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
out.resize((720, int(720 * out.height / out.width)), Image.LANCZOS).save(sys.argv[2])
print('ok', sys.argv[2])
