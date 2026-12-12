# usage: python flux-zone-mask.py <flux-out.png> <out-mask.png> "x0,y0,x1,y1[;x0,y0,x1,y1]" [--final]
# The mask for a ZONE edit of a FLUX result (Asaf, 13 Dec): the chest when the model drew nipples, and the head when it drew
# face details. White = an ellipse inside each box, in pixels of flux-out.png - or, with --final, in pixels of the finished
# frame (flux-finish rescales 0.78 -> 0.82 about (S/2, 0.86 S)), which is where the close-ups are read. The edit itself is
# flux_3_1_image fast: Image 1 = flux-out, Image 2 = character/EARLY-mat.png, this mask, tools/sheets/flux-zone-prompt.txt.
# Half a credit. Nothing is repaired by hand: the model repaints the zone, and the result goes through flux-finish again.
import sys
from PIL import Image, ImageDraw, ImageFilter

src, out, boxes = sys.argv[1], sys.argv[2], sys.argv[3]
final = '--final' in sys.argv
im = Image.open(src)
S = im.width
k = 0.82 / 0.78
cx, cy = S / 2, 0.86 * S
m = Image.new('L', im.size, 0)
d = ImageDraw.Draw(m)
for b in filter(None, boxes.split(';')):
    x0, y0, x1, y1 = [float(v) for v in b.split(',')]
    if final:
        x0, x1 = cx + (x0 - cx) / k, cx + (x1 - cx) / k
        y0, y1 = cy + (y0 - cy) / k, cy + (y1 - cy) / k
    d.ellipse([x0, y0, x1, y1], fill=255)
m = m.filter(ImageFilter.GaussianBlur(S / 400)).point(lambda v: 255 if v > 100 else 0)
m.save(out)
print('ok', out)
