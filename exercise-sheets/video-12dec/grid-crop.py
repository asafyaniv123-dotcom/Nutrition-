# usage: python grid-crop.py <img> <out.jpg> x0 y0 x1 y1 - crop with a 50-px grid labelled in source pixels (to read spot coordinates)
import sys
from PIL import Image, ImageDraw
im = Image.open(sys.argv[1]).convert('RGB'); x0, y0, x1, y1 = map(int, sys.argv[3:7])
c = im.crop((x0, y0, x1, y1)); s = 2; c = c.resize((c.width * s, c.height * s)); d = ImageDraw.Draw(c)
for x in range((x0 // 50 + 1) * 50, x1, 50): d.line([((x - x0) * s, 0), ((x - x0) * s, c.height)], fill=(0, 255, 255)); d.text(((x - x0) * s + 2, 2), str(x), fill=(0, 255, 255))
for y in range((y0 // 50 + 1) * 50, y1, 50): d.line([(0, (y - y0) * s), (c.width, (y - y0) * s)], fill=(0, 255, 255)); d.text((2, (y - y0) * s + 2), str(y), fill=(0, 255, 255))
c.save(sys.argv[2])
