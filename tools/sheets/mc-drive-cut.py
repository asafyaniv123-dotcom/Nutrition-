# usage: python mc-drive-cut.py <src-frames-dir> <ground.png> <out-dir> [--static=x0,y0,x1,y1] [--dark=36] [--mina=1500] [--top=0.55]
# The driving clip for Motion Control with background_source=input_video (Asaf, 13 Dec, x367 third trial): every frame of the
#   source rep, the trainer AND the dumbbell she moves cut out of the gym and put on OUR dark ground with the amber floor
#   reflection - no head cover. rembg alone loses a dumbbell in motion (it left a grey ghost at frames 40 and 80 of x367), so
#   the cut is rembg (alpha > 50%) united with the near-black cool-neutral pixels of the floor, minus the dumbbell that
#   never moves (the spare one by the wall; see step 1).
#   Placement: the union box of all frames is scaled and moved onto the figure box of ground.png (the widened start image),
#   so the person stands where our figure stands. Writes <out>/%04d.png and <out>/check.jpg (10 frames, source above, cut below).
import sys, os, glob
import numpy as np
from PIL import Image, ImageFilter
from rembg import remove, new_session
from scipy import ndimage

args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = {a.split('=')[0][2:]: a.split('=')[1] for a in sys.argv[1:] if a.startswith('--')}
src, groundp, out = args
os.makedirs(out, exist_ok=True)
DARK = float(opt.get('dark', 36))
MINA = int(opt.get('mina', 1500))
TOP = float(opt.get('top', 0.55))  # a dumbbell is thousands of px; specks and seams are not
files = sorted(glob.glob(os.path.join(src, '*.png')))
fr0 = Image.open(files[0]).convert('RGB'); W, H = fr0.size

# 1. the dumbbell that never moves, by a clean plate: inside the --static box, the per-pixel median of the clip - the wall,
#    the mat and the spare dumbbell, since her arms and the moving dumbbell pass through it only part of the time (no single
#    frame is clean: an arm crosses the box in every one of them). In every frame a pixel of that box that still looks like the plate is background;
#    what differs is her arm or the moving dumbbell in front. (Subtracting the always-dark pixels instead cut the near head
#    off the moving dumbbell whenever it lay at rest beside the spare one, and left a slab of wall from rembg - frames 1, 15.)
box = np.zeros((H, W), bool)
plate = None
if 'static' in opt:
    x0, y0, x1, y1 = [int(v) for v in opt['static'].split(',')]
    box[y0:y1, x0:x1] = True
    plate = np.median(np.stack([np.array(Image.open(f).convert('RGB'))[y0:y1, x0:x1] for f in files[::2]]), 0).astype(np.float32)
    plate = np.pad(plate, ((y0, H - y1), (x0, W - x1), (0, 0)))

# 2. the cut of every frame
s = new_session('u2net')
alphas = []
for f in files:
    im = Image.open(f).convert('RGB')
    a = np.array(remove(im, session=s, only_mask=True)).astype(np.float32) / 255 > 0.5
    rgb = np.array(im).astype(np.float32)
    lum = rgb.mean(2)
    # near-black AND cool-neutral: the iron reads (19,18,21); the shadow under her body on the mat reads (41,41,33) -
    #   blue below green - and the shadow by her hand (32,23,20) is red over green. Measured on x367 frames 40/80/100.
    r, g_, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
    dark = (lum < DARK) & (b >= g_ - 2) & (r <= g_ + 4)
    dark[:int(H * TOP)] = False  # the floor only: the dumbbell never rises above it here
    # only iron or wall can be background here: her arm rests in this box most of the clip, so it is IN the median, and
    #   without the colour test the forearm lost a slab (frames 1, 138). Skin is never grey; iron and the wall are.
    grey = (rgb.max(2) - rgb.min(2) < 16)
    same = box & (np.abs(rgb - plate).mean(2) < 18) & grey if plate is not None else box
    same = ndimage.binary_opening(same, iterations=1)
    dark &= ~same
    dark = ndimage.binary_opening(dark, iterations=2)
    lab, n = ndimage.label(dark)
    if n:
        sizes = ndimage.sum(dark, lab, range(1, n + 1))
        dark = np.isin(lab, 1 + np.where(sizes >= MINA)[0])
    dark = ndimage.binary_closing(dark, iterations=4)
    m = (a | dark) & ~same
    m = m | (ndimage.binary_fill_holes(m) & box)  # black iron in front of black iron matches the plate: refill the holes
    m = ndimage.binary_opening(m, iterations=2) | (m & ~box)
    alphas.append(m)
U = np.any(np.stack(alphas), 0)
ys, xs = np.where(U)
ub = (xs.min(), ys.min(), xs.max(), ys.max())

# 3. where our figure stands in ground.png (bright = figure)
g = Image.open(groundp).convert('RGB').resize((W, H))
ga = np.array(g).astype(np.float32)
fig = ga.mean(2) > 110
gy, gx = np.where(fig)
gb = (np.percentile(gx, 0.5), np.percentile(gy, 0.5), np.percentile(gx, 99.5), np.percentile(gy, 99.5))
k = min((gb[2] - gb[0]) / (ub[2] - ub[0]), (gb[3] - gb[1]) / (ub[3] - ub[1]))
fx = (gb[0] + gb[2]) / 2 - k * (ub[0] + ub[2]) / 2
fy = gb[3] - k * ub[3]
floor = int(round(gb[3]))
print('union', ub, 'figure', [int(v) for v in gb], 'k %.3f' % k, 'at', int(fx), int(fy))

# 4. our ground: the row colours of the start image's empty sides
w = W // 7
rows = np.median(np.concatenate([ga[:, :w], ga[:, -w:]], axis=1), axis=1)
ground = np.repeat(rows[:, None, :], W, axis=1)
amber = np.array([255, 150, 40], np.float32)

checks = []
for i, (f, m) in enumerate(zip(files, alphas)):
    im = Image.open(f).convert('RGB')
    al = Image.fromarray(m.astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(1.2))
    nw, nh = int(round(W * k)), int(round(H * k))
    rgba = im.copy(); rgba.putalpha(al)
    big = rgba.resize((nw, nh), Image.LANCZOS)
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0)); layer.paste(big, (int(round(fx)), int(round(fy))), big)
    la = np.array(layer).astype(np.float32); A = la[:, :, 3:4] / 255
    sil = Image.fromarray((A[:, :, 0] * 255).astype(np.uint8))
    refl = Image.new('L', (W, H), 0); refl.paste(sil.transpose(Image.FLIP_TOP_BOTTOM), (0, floor - (H - floor)))
    refl = np.array(refl.filter(ImageFilter.GaussianBlur(10))).astype(np.float32) / 255
    fade = np.clip(1 - (np.arange(H) - floor) / (0.13 * H), 0, 1); fade[:floor] = 0
    refl *= fade[:, None] * 0.55
    img = ground * (1 - refl[:, :, None]) + amber * refl[:, :, None]
    img = img * (1 - A) + la[:, :, :3] * A
    o = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)); o.save(os.path.join(out, '%04d.png' % (i + 1)))
    checks.append((im, o))
idx = np.linspace(0, len(checks) - 1, 10).round().astype(int)
cw, ch = 360, 240
sheet = Image.new('RGB', (cw * 5, ch * 4))
for n, j in enumerate(idx):
    a, b = checks[j]; c, r = n % 5, (n // 5) * 2
    sheet.paste(a.resize((cw, ch)), (c * cw, r * ch)); sheet.paste(b.resize((cw, ch)), (c * cw, (r + 1) * ch))
sheet.save(os.path.join(out, 'check.jpg'), quality=88)
print('ok', len(files), 'frames ->', out)
