# usage: python flux-prep2.py <ref.png> <approved-frame.png> <outdir> <k,fx,fy> [--equip="boxes"] [--erase="boxes"]
#          [--poly="x,y;..."] [--band="boxes"] [--headr=2.0] [--noshadow] [--u2net] [--glow=r,g,b]
# The prep of the FLUX method from 13 Dec (Asaf): FLUX redraws only what has to change. No credits. Writes into <outdir>:
#   cut.png    person + equipment cut from ref.png (RGBA, ref pixels). isnet-general-use by default, where u2net agrees
#              (isnet alone keeps a strip of the mat beside the hands); --u2net for u2net alone
#   in.png     on OUR ground (as flux-prep.py) with:
#                - the equipment exactly as in the video; a soft shadow under each piece AND under the feet (and any
#                  hand or knee on the floor), so nothing floats (--noshadow: none)
#                - her head and hair replaced by the dark ground inside a circle found by pose landmarks (head.txt:
#                  cx,cy,r in in.png pixels), with a 40 px margin; --headr scales it (2.0 x ear-to-nose)
#                - a watch or wristband painted out (--band boxes in ref pixels; biharmonic fill from the skin around it)
#   mask.png   white = FLUX may redraw: the body, the hands and the clothes grown by ~30 px. the head circle too, so FLUX draws our
#              head there. NOT the equipment - it stays as it is in the video. A hand that holds a dumbbell is in the mask, the dumbbell is not.
#   overlay.png the mask over in.png - check it before uploading: the iron must show uncovered.
# Boxes are "x0,y0,x1,y1;..." in ref.png pixels:
#   --equip  around each piece of equipment the exercise uses: inside it the iron (near-black, not mat-green) and the grey
#            handle the cut kept are equipment; the hand is not (skin is saturated, iron and chrome are not)
#   --erase  around equipment that is NOT part of the exercise (the spare dumbbell by the wall): its grey pixels are dropped
#   --poly   a polygon for a spare piece that touches the used one, as in cut-iron.py
import sys, os, math
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
from rembg import remove, new_session
from scipy import ndimage

args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = {}
for a in sys.argv[1:]:
    if a.startswith('--'):
        k_, _, v_ = a[2:].partition('=')
        opt[k_] = v_
ref, frame, out, place = args[0:4]
os.makedirs(out, exist_ok=True)
S = 1536
HERE = os.path.dirname(os.path.abspath(__file__))
boxes = lambda k: [[int(v) for v in b.split(',')] for b in opt.get(k, '').split(';') if b]

# ---- 1. the cut, in ref pixels
im = Image.open(ref).convert('RGB')
rgb = np.array(im).astype(np.float32)
H, W = rgb.shape[:2]
iso_a = np.array(remove(im, session=new_session('isnet-general-use'), only_mask=True))
u2_a = np.array(remove(im, session=new_session('u2net'), only_mask=True))
# isnet alone took a strip of the yoga mat beside the hands (x367): the person is where isnet AND u2net agree.
person = (u2_a > 128) if 'u2net' in opt else ((iso_a > 128) & (u2_a > 64))
lum = rgb.mean(2); sat = rgb.max(2) - rgb.min(2)
r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
iron = (lum < 60) & (b >= g - 3) & (r <= g + 6)
grey = (sat < 24) & (rgb.max(2) < 90)

poly = np.zeros((H, W), bool)
if opt.get('poly'):
    pim = Image.new('L', (W, H), 0)
    ImageDraw.Draw(pim).polygon([tuple(int(v) for v in q.split(',')) for q in opt['poly'].split(';')], fill=255)
    poly = (np.array(pim) > 0) & grey
person &= ~poly
for x0, y0, x1, y1 in boxes('erase'):
    e = np.zeros((H, W), bool); e[y0:y1, x0:x1] = True
    person &= ~(e & grey)
equip = np.zeros((H, W), bool)
for x0, y0, x1, y1 in boxes('equip'):
    a = np.zeros((H, W), bool); a[y0:y1, x0:x1] = True
    q = a & (iron | ((iso_a > 64) & (sat < 28) & (b >= g - 3)))
    q = ndimage.binary_opening(q, iterations=2)
    q = ndimage.binary_closing(q, iterations=4)
    q = ndimage.binary_fill_holes(q) & a & ~poly
    lab, n = ndimage.label(q)
    if n:
        sz = ndimage.sum(q, lab, range(1, n + 1))
        q = np.isin(lab, 1 + np.where(sz >= 600)[0])
    equip |= q
body = person & ~equip
lab, n = ndimage.label(body)
if n > 1:
    sz = ndimage.sum(body, lab, range(1, n + 1))
    body = lab == 1 + int(np.argmax(sz))

# watch / wristband: paint it out from the skin around it
if opt.get('band'):
    from skimage.restoration import inpaint_biharmonic
    for x0, y0, x1, y1 in boxes('band'):
        p = 12
        X0, Y0, X1, Y1 = max(0, x0 - p), max(0, y0 - p), min(W, x1 + p), min(H, y1 + p)
        hole = np.zeros((Y1 - Y0, X1 - X0), bool); hole[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0] = True
        hole &= body[Y0:Y1, X0:X1]
        crop = rgb[Y0:Y1, X0:X1] / 255.0
        # the background next to the wrist must not bleed in: give it the skin's mean first
        skin = body[Y0:Y1, X0:X1] & ~hole
        known = crop.copy(); known[~body[Y0:Y1, X0:X1]] = crop[skin].mean(0) if skin.any() else crop.mean((0, 1))
        rgb[Y0:Y1, X0:X1][hole] = inpaint_biharmonic(known, hole, channel_axis=-1)[hole] * 255.0

keep = body | equip
Image.fromarray(np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), (keep * 255).astype(np.uint8)]), 'RGBA').save(os.path.join(out, 'cut.png'))

# ---- 2. place on our ground (as flux-prep.py)
k, fx, fy = [float(v) for v in place.split(',')]; fx, fy = int(fx), int(fy)
open(os.path.join(out, 'place.txt'), 'w').write(f'{k},{fx},{fy}')
fr = np.array(Image.open(frame).convert('RGB').resize((S, S))).astype(np.float32)
w = S // 7
rows = np.median(np.concatenate([fr[:, :w], fr[:, -w:]], axis=1), axis=1)
ground = np.repeat(rows[:, None, :], S, axis=1)
side = np.median(np.concatenate([fr[:, int(.17 * S):int(.20 * S)], fr[:, int(.80 * S):int(.83 * S)]], axis=1), axis=1)
lift = np.clip(side - rows, 0, None)
xx = (np.arange(S) - S / 2) / S
gg = np.exp(-(xx / 0.30) ** 2) / np.exp(-(0.315 / 0.30) ** 2)
ground = ground + lift[:, None, :] * np.clip(gg, 0, 2.2)[None, :, None]

def put(arr, mode='L'):
    """ref-sized array -> placed S x S image (float 0..1 for masks, rgb float for colour)"""
    src = Image.fromarray(arr) if mode != 'L' else Image.fromarray((arr * 255).astype(np.uint8))
    big = src.resize((int(round(W * k)), int(round(H * k))), Image.LANCZOS if mode != 'L' else Image.BILINEAR)
    lay = Image.new(src.mode, (S, S), 0)
    lay.paste(big, (fx, fy))
    return np.array(lay).astype(np.float32) / (255.0 if mode == 'L' else 1.0)

col = put(np.clip(rgb, 0, 255).astype(np.uint8), 'RGB')
a_body = put(body.astype(np.float32))
a_eq = put(equip.astype(np.float32))
a_all = np.clip(a_body + a_eq, 0, 1)

# floor reflection of everything
ys = np.where(a_all.max(1) > 0.5)[0]; feet = int(ys.max())
sil = Image.fromarray((a_all * 255).astype(np.uint8))
refl = Image.new('L', (S, S), 0)
refl.paste(sil.transpose(Image.FLIP_TOP_BOTTOM), (0, feet - (S - feet)))
refl = np.array(refl.filter(ImageFilter.GaussianBlur(14))).astype(np.float32) / 255.0
fade = np.clip(1 - (np.arange(S) - feet) / (0.13 * S), 0, 1); fade[:feet] = 0
refl *= fade[:, None] * 0.55
amber = np.array([float(v) for v in opt['glow'].split(',')] if opt.get('glow') else [255, 150, 40], np.float32)
img = ground * (1 - refl[:, :, None]) + amber * refl[:, :, None]

# soft contact shadows on the dark ground, so nothing floats (Asaf, 13 Dec): under each piece of equipment, and under
# every place the body meets the floor - the feet, and hands or knees on it. A contact is where the body's lower edge is
# the lowest within 70 px either side, in the lower 40% of the figure.
if 'noshadow' not in opt:
    sh = Image.new('L', (S, S), 0); d = ImageDraw.Draw(sh)
    lab, n = ndimage.label(a_eq > 0.5)
    for i in range(1, n + 1):
        yy, xx_ = np.where(lab == i)
        if len(yy) < 300: continue
        x0, x1, yb = xx_.min(), xx_.max(), yy.max()
        wdt = x1 - x0
        d.ellipse([x0 - 0.08 * wdt, yb - 0.10 * wdt, x1 + 0.08 * wdt, yb + 0.07 * wdt], fill=170)
    bb = a_body > 0.5
    cols = np.where(bb.any(0))[0]
    if len(cols):
        low = np.full(S, -1); low[cols] = S - 1 - np.argmax(bb[::-1, cols], axis=0)
        rows_ = np.where(bb.any(1))[0]; top_, bot_ = rows_.min(), rows_.max()
        win = ndimage.maximum_filter1d(low, 141)
        hit = (low >= 0) & (low >= win - 4) & (low > top_ + 0.6 * (bot_ - top_))
        lab1, n1 = ndimage.label(hit)
        for i in range(1, n1 + 1):
            xs_ = np.where(lab1 == i)[0]
            x0, x1 = xs_.min(), xs_.max(); yb = low[xs_].max()
            seg = np.where((low >= yb - 30) & (np.abs(np.arange(S) - (x0 + x1) / 2) < 160))[0]
            if len(seg): x0, x1 = min(x0, seg.min()), max(x1, seg.max())
            wdt = max(x1 - x0, 40)
            d.ellipse([x0 - 0.15 * wdt, yb - 12, x1 + 0.15 * wdt, yb + 14], fill=150)
    sh = np.array(sh.filter(ImageFilter.GaussianBlur(16))).astype(np.float32) / 255.0
    img = img * (1 - 0.75 * sh[:, :, None])

# ---- 3. her head and hair: a dark ellipse, found automatically, inside the mask (Asaf, 13 Dec: no pasted head, no
#      per-frame tuning; a soft face line or an ear left by FLUX is accepted and not fixed). Pose landmarks (MediaPipe,
#      nose, eyes, ears, mouth) give the centre and the size of the head; the ellipse is a circle of HEADR x the ear-to-nose
#      distance, plus a 40 px margin, so the hair and a bun are inside it.
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
HEADR = float(opt.get('headr', 2.0))
lm_ = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(
    base_options=BaseOptions(model_asset_path=os.path.join(os.environ['TEMP'], 'mp', 'pose.task'))))
res = lm_.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(np.array(im))))
if not res.pose_landmarks:
    sys.exit('no pose found - the head ellipse needs one')
# The face landmarks sit at the FRONT of the head; the skull and the hair lie behind the ears, away from the nose, and
# beyond the neck, away from the shoulders. A circle on the landmarks alone left the bun outside (x367, face down).
P_ = lambda i: np.array([res.pose_landmarks[0][i].x * W, res.pose_landmarks[0][i].y * H]) * k + [fx, fy]
ears = (P_(7) + P_(8)) / 2; nose = P_(0); shoulders = (P_(11) + P_(12)) / 2
d = np.linalg.norm(ears - nose); u = lambda v: v / (np.linalg.norm(v) + 1e-6)
cx, cy = ears + 0.5 * d * (u(ears - nose) + u(ears - shoulders))
rad = HEADR * d + 40
yy, xx_ = np.mgrid[0:S, 0:S].astype(np.float32)
clr = (((xx_ - cx) ** 2 + (yy - cy) ** 2) <= rad ** 2).astype(np.float32)
a_body_kept = a_body * (1 - clr)
lab, n = ndimage.label(a_body_kept > 0.5)
if n > 1:
    # only small pieces go (strands, an earring): the ellipse can cut the support arm off the torso, and that arm stays
    sz = ndimage.sum(np.ones_like(a_body_kept), lab, range(1, n + 1))
    big_ = ndimage.binary_dilation(np.isin(lab, 1 + np.where(sz >= 4000)[0]), iterations=2)
    a_body_kept = a_body_kept * big_
img = img * (1 - a_body_kept[:, :, None]) + col * a_body_kept[:, :, None]
img = img * (1 - a_eq[:, :, None]) + col * a_eq[:, :, None]
img8 = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
img8.save(os.path.join(out, 'in.png'))
open(os.path.join(out, 'head.txt'), 'w').write(f'{cx:.0f},{cy:.0f},{rad:.0f}')

# ---- 4. the mask: body + hands + clothes grown ~30 px, and the head ellipse; minus the iron
m = np.array(Image.fromarray(((a_body > 0.25) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(61))) > 0
m |= clr > 0
m &= ~(np.array(Image.fromarray(((a_eq > 0.4) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0)
Image.fromarray((m * 255).astype(np.uint8)).save(os.path.join(out, 'mask.png'))
ov = np.array(img8).astype(np.float32)
ov[m] = ov[m] * 0.55 + np.array([60, 160, 255]) * 0.45
Image.fromarray(np.clip(ov, 0, 255).astype(np.uint8)).save(os.path.join(out, 'overlay.png'))
print('ok', out, 'body', int(body.sum()), 'equip', int(equip.sum()), 'mask', int(m.sum()))
