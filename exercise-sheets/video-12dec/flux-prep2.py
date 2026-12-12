# Local prep, round 3 of the "edit the real frame" method (12 Dec), no credits.
# usage: python flux-prep2.py <ref.png> <approved-frame.png> <early.jpg> <outdir> <keep-boxes>
#   keep-boxes: "x0,y0,x1,y1;..." in REF pixels - hands and dumbbells; the mask grows
#   ~25 px everywhere else (room for a broader male body) but only ~8 px inside these.
# writes in.png, mask.png, mat.png, cut.png, prep.jpg-ready parts in <outdir>
import sys, os
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
from rembg import remove

ref, frame, early, out, boxes = sys.argv[1:6]
os.makedirs(out, exist_ok=True)
S = 1536

src = Image.open(ref).convert('RGB')
cutp = os.path.join(out, 'cut.png')
cut = Image.open(cutp) if os.path.exists(cutp) else remove(src)
cut.save(cutp)
a = np.array(cut)[:, :, 3]
ys, xs = np.where(a > 128)
top, bot, left, right = ys.min(), ys.max(), xs.min(), xs.max()

# ground: per-row colour of the approved frame's outer strips ...
fr = np.array(Image.open(frame).convert('RGB').resize((S, S))).astype(np.float32)
w = S // 7
rows = np.median(np.concatenate([fr[:, :w], fr[:, -w:]], axis=1), axis=1)
ground = np.repeat(rows[:, None, :], S, axis=1)
# ... plus the soft light column every approved frame has behind the figure:
# measured as how much brighter the frame is at 0.30 S from centre than at its edge
side = np.median(np.concatenate([fr[:, int(.17 * S):int(.20 * S)], fr[:, int(.80 * S):int(.83 * S)]], axis=1), axis=1)
lift = np.clip(side - rows, 0, None)  # S x 3, per row
xx = (np.arange(S) - S / 2) / S
g = np.exp(-(xx / 0.30) ** 2) / np.exp(-(0.315 / 0.30) ** 2)  # =1 where it was measured
ground = ground + lift[:, None, :] * np.clip(g, 0, 2.2)[None, :, None]

h = bot - top + 1
k = (0.78 * S) / h
big = cut.resize((int(round(cut.width * k)), int(round(cut.height * k))), Image.LANCZOS)
fx = int(round(S / 2 - ((left + right) / 2) * k))
fy = int(round(0.86 * S - bot * k))
layer = Image.new('RGBA', (S, S), (0, 0, 0, 0))
layer.paste(big, (fx, fy), big)
la = np.array(layer).astype(np.float32)
alpha = la[:, :, 3:4] / 255.0

sil = Image.fromarray((alpha[:, :, 0] * 255).astype(np.uint8))
feet = int(round(0.86 * S))
refl = Image.new('L', (S, S), 0)
refl.paste(sil.transpose(Image.FLIP_TOP_BOTTOM), (0, feet - (S - feet)))
refl = np.array(refl.filter(ImageFilter.GaussianBlur(14))).astype(np.float32) / 255.0
fade = np.clip(1 - (np.arange(S) - feet) / (0.13 * S), 0, 1)
fade[:feet] = 0
refl *= fade[:, None] * 0.55
amber = np.array([255, 150, 40], np.float32)
img = ground * (1 - refl[:, :, None]) + amber * refl[:, :, None]
img = img * (1 - alpha) + la[:, :, :3] * alpha
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(os.path.join(out, 'in.png'))

# mask: wide (~25 px) everywhere, narrow (~8 px) inside the hand/dumbbell boxes
bin_ = sil.point(lambda v: 255 if v > 64 else 0)
wide = np.array(bin_.filter(ImageFilter.MaxFilter(51))) > 0
narrow = np.array(bin_.filter(ImageFilter.MaxFilter(17))) > 0
keep = Image.new('L', (S, S), 0)
d = ImageDraw.Draw(keep)
for b in boxes.split(';'):
    x0, y0, x1, y1 = [float(v) for v in b.split(',')]
    d.rectangle([fx + x0 * k, fy + y0 * k, fx + x1 * k, fy + y1 * k], fill=255)
keep = np.array(keep) > 0
m = np.where(keep, narrow, wide)
Image.fromarray((m * 255).astype(np.uint8)).save(os.path.join(out, 'mask.png'))

# material: torso, shoulder AND shorts of the EARLY figure; the dumbbell and the
# hand holding it are painted out with the ground colour
e = Image.open(early).convert('RGB')
sx, sy = e.width / 540, e.height / 540
mat = e.crop((int(205 * sx), int(88 * sy), int(298 * sx), int(296 * sy)))
dd = ImageDraw.Draw(mat)
bg = tuple(int(v) for v in np.array(e)[10:40, 10:40].reshape(-1, 3).mean(0))
dd.rectangle([int((258 - 205) * sx), int((186 - 88) * sy), mat.width, int((238 - 88) * sy)], fill=bg)
mat = mat.filter(ImageFilter.GaussianBlur(0.6))
mat.resize((560, int(560 * mat.height / mat.width)), Image.LANCZOS).save(os.path.join(out, 'mat.png'))
print('ok', out, 'scale', round(k, 3))
