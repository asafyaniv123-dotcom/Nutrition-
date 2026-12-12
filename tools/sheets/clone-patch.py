# usage: python clone-patch.py <in.png> <out.png> x0 y0 x1 y1 dx dy [feather=6]
# Covers a small accessory FLUX kept from the photo (a watch, a wristband) with the figure's own skin:
# the box x0..x1, y0..y1 is replaced by the pixels at (x+dx, y+dy), blended in through a feathered edge.
# Pick dx,dy along the limb, so the copied patch is the same limb a little further on. No credits.
import sys
from PIL import Image, ImageDraw, ImageFilter

a = sys.argv
src, out = a[1], a[2]
x0, y0, x1, y1, dx, dy = (int(v) for v in a[3:9])
fe = int(a[9]) if len(a) > 9 else 6
im = Image.open(src).convert('RGB')
patch = im.crop((x0 + dx, y0 + dy, x1 + dx, y1 + dy))
m = Image.new('L', im.size, 0)
ImageDraw.Draw(m).rectangle((x0 + fe, y0 + fe, x1 - fe, y1 - fe), fill=255)
m = m.filter(ImageFilter.GaussianBlur(fe))
lay = im.copy()
lay.paste(patch, (x0, y0))
Image.composite(lay, im, m).save(out)
print('ok', out)
