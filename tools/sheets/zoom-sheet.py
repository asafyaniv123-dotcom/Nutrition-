# usage: python zoom-sheet.py <final.png> <out.jpg> "label:x0,y0,x1,y1;label:..."
# The close-ups the visual gate is run on (Asaf, 13 Dec): the head, every hand with its dumbbell, and every place where a
# limb or a dumbbell crosses the body - each box cut from the FULL-SIZE final and shown 400 px high, side by side, labelled.
# The gate answers question ז and the "hands/equipment" questions from THIS sheet, never from the scaled-down frame; the
# approval page shows it beside every frame.
import sys
from PIL import Image, ImageDraw

src, out, spec = sys.argv[1], sys.argv[2], sys.argv[3]
im = Image.open(src).convert('RGB')
H = 400
tiles = []
for part in filter(None, spec.split(';')):
    lab, box = part.split(':')
    x0, y0, x1, y1 = [int(float(v)) for v in box.split(',')]
    c = im.crop((x0, y0, x1, y1))
    c = c.resize((max(1, int(c.width * H / c.height)), H), Image.LANCZOS)
    d = ImageDraw.Draw(c)
    d.rectangle([0, 0, 8 * len(lab) + 12, 22], fill=(0, 0, 0))
    d.text((6, 5), lab, fill=(255, 230, 120))
    tiles.append(c)
W = sum(t.width for t in tiles) + 8 * (len(tiles) - 1)
sheet = Image.new('RGB', (W, H), (40, 40, 40))
x = 0
for t in tiles:
    sheet.paste(t, (x, 0))
    x += t.width + 8
sheet.save(out, quality=90)
print('ok', out)
