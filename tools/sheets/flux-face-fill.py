# usage: python flux-face-fill.py <in.png> "x0,y0,x1,y1" [r,g,b] - the face fill of the FLUX prep (Asaf, 13 Dec, x364): before the
#   upload, the trainer's hair and face in in.png are covered by one flat, softly edged ellipse (amber by default), so Image 1 has
#   no face for the model to keep - in batch 4 a profile nose and lips came back on nearly every frame and each cost a head zone edit.
#   The box is in in.png pixels (read it from grid-row.py); the original is kept once as in-face.png. The mask is not touched.
#   The paint is clipped to mask.png beside in.png (make the mask first): FLUX keeps everything outside the mask, so paint
#   there survives into the final as a flat orange disc beside the head (x364, 13 Dec: 19,501 px on one frame).
import sys, os, shutil
from PIL import Image, ImageDraw, ImageFilter
p, box = sys.argv[1], [float(v) for v in sys.argv[2].split(',')]
col = tuple(int(v) for v in (sys.argv[3] if len(sys.argv) > 3 else '196,124,58').split(','))
keep = os.path.join(os.path.dirname(p), 'in-face.png')
if not os.path.exists(keep): shutil.copyfile(p, keep)
im = Image.open(keep).convert('RGB')
m = Image.new('L', im.size, 0)
ImageDraw.Draw(m).ellipse(box, fill=255)
m = m.filter(ImageFilter.GaussianBlur(4))
mp = os.path.join(os.path.dirname(p), 'mask.png')
if not os.path.exists(mp): sys.exit('make mask.png first - the paint is clipped to it')
from PIL import ImageChops
m = ImageChops.multiply(m, Image.open(mp).convert('L').resize(im.size).point(lambda v: 255 if v > 127 else 0).filter(ImageFilter.MinFilter(9)))
im.paste(Image.new('RGB', im.size, col), (0, 0), m)
im.save(p)
print('ok', p, box)
