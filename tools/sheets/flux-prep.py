# usage: python flux-prep.py <ref.png> <approved-frame.png> <outdir> <keep-boxes> [place]
# Local prep for the FLUX edit method (12 Dec), no credits. Writes into <outdir>:
#   cut.png   the person cut out of the reference frame (rembg; reused if present)
#   in.png    the person on OUR ground: the approved frame's row colours, its soft light column,
#             and an amber floor glow under the feet -> Image 1 of the edit
#   mask.png  white = may change: the silhouette grown ~25 px (room for the broader figure),
#             but only ~8 px inside <keep-boxes> - the hands and dumbbells, which must not move
#   place.txt "k,fx,fy" - the scale and offset used
# keep-boxes: "x0,y0,x1,y1;..." in REFERENCE pixels.
# place: "k,fx,fy" from the FIRST frame of a shot, so every frame of one shot shares one camera
#        (without it the person is scaled to 78% of the height - a squat would then grow).
import sys, os
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
from rembg import remove

ref, frame, out, boxes = sys.argv[1:5]
place = sys.argv[5] if len(sys.argv) > 5 else ''
os.makedirs(out, exist_ok=True)
S = 1536

cutp = os.path.join(out, 'cut.png')
cut = Image.open(cutp) if os.path.exists(cutp) else remove(Image.open(ref).convert('RGB'))
cut.save(cutp)
a = np.array(cut)[:, :, 3]
ys, xs = np.where(a > 128)
top, bot, left, right = ys.min(), ys.max(), xs.min(), xs.max()

fr = np.array(Image.open(frame).convert('RGB').resize((S, S))).astype(np.float32)
w = S // 7
rows = np.median(np.concatenate([fr[:, :w], fr[:, -w:]], axis=1), axis=1)
ground = np.repeat(rows[:, None, :], S, axis=1)
side = np.median(np.concatenate([fr[:, int(.17 * S):int(.20 * S)], fr[:, int(.80 * S):int(.83 * S)]], axis=1), axis=1)
lift = np.clip(side - rows, 0, None)
xx = (np.arange(S) - S / 2) / S
g = np.exp(-(xx / 0.30) ** 2) / np.exp(-(0.315 / 0.30) ** 2)
ground = ground + lift[:, None, :] * np.clip(g, 0, 2.2)[None, :, None]

if place:
    k, fx, fy = [float(v) for v in place.split(',')]
    fx, fy = int(fx), int(fy)
else:
    # 78% of the height - or 86% of the width when the person is wider than tall (seated straddle,
    # lying down), whichever is smaller, so nothing leaves the frame
    k = min((0.78 * S) / (bot - top + 1), (0.86 * S) / (right - left + 1))
    fx = int(round(S / 2 - ((left + right) / 2) * k))
    fy = int(round(0.86 * S - bot * k))
open(os.path.join(out, 'place.txt'), 'w').write(f'{k},{fx},{fy}')
big = cut.resize((int(round(cut.width * k)), int(round(cut.height * k))), Image.LANCZOS)
layer = Image.new('RGBA', (S, S), (0, 0, 0, 0))
layer.paste(big, (fx, fy), big)
la = np.array(layer).astype(np.float32)
alpha = la[:, :, 3:4] / 255.0

sil = Image.fromarray((alpha[:, :, 0] * 255).astype(np.uint8))
feet = int(round(fy + bot * k))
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

bin_ = sil.point(lambda v: 255 if v > 64 else 0)
wide = np.array(bin_.filter(ImageFilter.MaxFilter(51))) > 0
narrow = np.array(bin_.filter(ImageFilter.MaxFilter(17))) > 0
keep = Image.new('L', (S, S), 0)
d = ImageDraw.Draw(keep)
for b in filter(None, boxes.split(';')):
    x0, y0, x1, y1 = [float(v) for v in b.split(',')]
    d.rectangle([fx + x0 * k, fy + y0 * k, fx + x1 * k, fy + y1 * k], fill=255)
m = np.where(np.array(keep) > 0, narrow, wide)
Image.fromarray((m * 255).astype(np.uint8)).save(os.path.join(out, 'mask.png'))
Image.blend(Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)), Image.fromarray((m * 255).astype(np.uint8)).convert('RGB'), 0.35).save(os.path.join(out, 'overlay.png'))
print('ok', out, 'place', f'{k},{fx},{fy}')
