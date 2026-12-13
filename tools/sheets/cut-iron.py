# usage: python cut-iron.py <ref.png> <cut.png> --add="x0,y0,x1,y1[;...]" [--erase="x0,y0,x1,y1[;...]"] [--poly="x,y;x,y;..."]
# The cut for a frame with a dumbbell on the floor or in motion (x367, 13 Dec): rembg's u2net keeps the person but drops a
#   dumbbell on the floor, and keeps the spare one by the wall; isnet-general-use keeps the floor dumbbell with its handle but
#   leaves it half transparent, and in a blurred frame loses it too. So, in source pixels:
#     person  = u2net alpha > 50%
#     --add   = the box of the dumbbell the exercise moves: inside it, isnet alpha > 25% united with the iron itself
#               (near-black, blue not below green - the mat in shadow is green), closed and hole-filled, fully opaque
#     --erase = the box of a dumbbell that is not part of the exercise: its near-black grey pixels are taken out, and any
#               island left cut off from the body is dropped
#   Writes cut.png (RGBA, the ref's own pixels). Check it on red with showcuts before the prep.
import sys
import numpy as np
from PIL import Image
from rembg import remove, new_session
from scipy import ndimage

args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = {a.split('=')[0][2:]: a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--')}
refp, outp = args
boxes = lambda k: [[int(v) for v in b.split(',')] for b in opt.get(k, '').split(';') if b]
im = Image.open(refp).convert('RGB')
rgb = np.array(im).astype(np.float32)
H, W = rgb.shape[:2]
person = np.array(remove(im, session=new_session('u2net'), only_mask=True)) > 128
iso = np.array(remove(im, session=new_session('isnet-general-use'), only_mask=True)) > 64
lum = rgb.mean(2); r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
iron = (lum < 60) & (b >= g - 3) & (r <= g + 6)

m = person.copy()
# --poly: where the spare dumbbell sits right behind the moving one (at rest they touch), a box cannot part them; a polygon
#   traced along the moving one's near edges can. Its iron is taken out of the person AND of --add (x367 plank/grab, 13 Dec:
#   a box left a flat black ledge on top of the near hexagon, which FLUX drew as part of the dumbbell).
poly = np.zeros((H, W), bool)
if opt.get('poly'):
    from PIL import ImageDraw
    pim = Image.new('L', (W, H), 0)
    pts = [tuple(int(v) for v in q.split(',')) for q in opt['poly'].split(';')]
    ImageDraw.Draw(pim).polygon(pts, fill=255)
    poly = (np.array(pim) > 0) & (rgb.max(2) < 90) & (rgb.max(2) - rgb.min(2) < 24)
m &= ~poly
for x0, y0, x1, y1 in boxes('erase'):
    e = np.zeros((H, W), bool); e[y0:y1, x0:x1] = True
    m &= ~(e & (rgb.max(2) < 90) & (rgb.max(2) - rgb.min(2) < 24))
for x0, y0, x1, y1 in boxes('add'):
    a = np.zeros((H, W), bool); a[y0:y1, x0:x1] = True
    add = a & (iso | iron)
    add = ndimage.binary_opening(add, iterations=2)
    add = ndimage.binary_closing(add, iterations=5)
    add = ndimage.binary_fill_holes(add) & a
    lab, n = ndimage.label(add)
    if n:
        sz = ndimage.sum(add, lab, range(1, n + 1))
        add = np.isin(lab, 1 + np.where(sz >= 600)[0])
    m |= add & ~poly
# islands: keep what touches the largest body or an --add box
lab, n = ndimage.label(m)
if n > 1:
    sz = ndimage.sum(m, lab, range(1, n + 1))
    keep = {1 + int(np.argmax(sz))}
    for x0, y0, x1, y1 in boxes('add'):
        keep |= set(np.unique(lab[y0:y1, x0:x1])) - {0}
    m = np.isin(lab, list(keep))
out = np.dstack([np.array(im), (m * 255).astype(np.uint8)])
Image.fromarray(out, 'RGBA').save(outp)
print('ok', outp, int(m.sum()))
