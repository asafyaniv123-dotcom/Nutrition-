# Local prep for the "edit the real frame" method (12 Dec), no credits.
# usage: python flux-prep.py <ref.png> <approved-frame.png> <early.jpg> <outdir>
# writes: <outdir>/in.png    the reference person cut out and pasted on our dark ground,
#                            with a soft amber floor glow under the feet
#         <outdir>/mask.png  her silhouette, white = may change, dilated a few px
#         <outdir>/mat.png   a close crop of the EARLY material only (torso + shoulder,
#                            no whole body, no pose, no dumbbell)
#         <outdir>/cut.png   the cut-out itself, for checking
import sys, os
import numpy as np
from PIL import Image, ImageFilter
from rembg import remove

ref, frame, early, out = sys.argv[1:5]
os.makedirs(out, exist_ok=True)
S = 1536  # square canvas, like every frame we ship

# 1. cut her out
src = Image.open(ref).convert('RGB')
cut = remove(src)  # RGBA
cut.save(os.path.join(out, 'cut.png'))
a = np.array(cut)[:, :, 3]
ys, xs = np.where(a > 128)
top, bot, left, right = ys.min(), ys.max(), xs.min(), xs.max()

# 2. our ground: per-row colour from the outer strips of an approved frame
#    (the figure never reaches them), stretched to the canvas
fr = np.array(Image.open(frame).convert('RGB').resize((S, S))).astype(np.float32)
w = S // 7
strips = np.concatenate([fr[:, :w], fr[:, -w:]], axis=1)
rows = np.median(strips, axis=1)  # S x 3
ground = np.repeat(rows[:, None, :], S, axis=1)

# 3. place her at the scale of our figures: about 78% of the height, feet at ~86%
h = bot - top + 1
k = (0.78 * S) / h
cw, ch = int(round(cut.width * k)), int(round(cut.height * k))
big = cut.resize((cw, ch), Image.LANCZOS)
fx = int(round(S / 2 - ((left + right) / 2) * k))
fy = int(round(0.86 * S - bot * k))
layer = Image.new('RGBA', (S, S), (0, 0, 0, 0))
layer.paste(big, (fx, fy), big)
la = np.array(layer).astype(np.float32)
alpha = la[:, :, 3:4] / 255.0

# 4. floor glow: her silhouette flipped under the feet, blurred, amber, fading out
sil = Image.fromarray((alpha[:, :, 0] * 255).astype(np.uint8))
feet = int(round(0.86 * S))
flip = sil.transpose(Image.FLIP_TOP_BOTTOM)
refl = Image.new('L', (S, S), 0)
refl.paste(flip, (0, feet - (S - feet)))
refl = np.array(refl.filter(ImageFilter.GaussianBlur(18))).astype(np.float32) / 255.0
fade = np.clip(1 - (np.arange(S) - feet) / (0.12 * S), 0, 1)
fade[:feet] = 0
refl *= fade[:, None] * 0.35
amber = np.array([255, 150, 40], np.float32)
img = ground * (1 - refl[:, :, None]) + amber * refl[:, :, None]
img = img * (1 - alpha) + la[:, :, :3] * alpha
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(os.path.join(out, 'in.png'))

# 5. mask: the silhouette, dilated ~8 px so the edge can be repainted
m = sil.point(lambda v: 255 if v > 64 else 0).filter(ImageFilter.MaxFilter(17))
m.save(os.path.join(out, 'mask.png'))

# 6. material: torso + shoulder of the EARLY figure, no head, no legs, no dumbbell
e = Image.open(early).convert('RGB')
sx, sy = e.width / 540, e.height / 540
mat = e.crop((int(205 * sx), int(88 * sy), int(298 * sx), int(205 * sy)))
mat.resize((768, int(768 * mat.height / mat.width)), Image.LANCZOS).save(os.path.join(out, 'mat.png'))
print('ok', out, 'person bbox', (left, top, right, bot), 'scale', round(k, 3))
