# usage: python grid-row.py <out.jpg> <img1> [<img2> ...] - full frames side by side at half size, a labelled line every 100 px
# of the ORIGINAL frame, so the close-up boxes for zoom-sheet.py can be read off in final-frame pixels.
import sys
from PIL import Image, ImageDraw

out, srcs = sys.argv[1], sys.argv[2:]
tiles = []
for p in srcs:
    im = Image.open(p).convert('RGB')
    im = im.resize((im.width // 2, im.height // 2))
    d = ImageDraw.Draw(im)
    for v in range(100, im.width * 2, 100):
        c = (0, 200, 255) if v % 500 else (255, 80, 80)
        d.line([(v // 2, 0), (v // 2, im.height)], fill=c, width=1)
        d.line([(0, v // 2), (im.width, v // 2)], fill=c, width=1)
        d.text((v // 2 + 2, 2), str(v), fill=c)
        d.text((2, v // 2 + 2), str(v), fill=c)
    tiles.append(im)
sheet = Image.new('RGB', (sum(t.width for t in tiles), tiles[0].height))
x = 0
for t in tiles:
    sheet.paste(t, (x, 0)); x += t.width
sheet.save(out, quality=88)
print('ok', out)
