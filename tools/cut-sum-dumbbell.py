"""python3 tools/cut-sum-dumbbell.py - the summary card's own dumbbell (assets/fit/sum/a.webp) lifted off its plate, so it can stand
in the dish: assets/fit/sum/dumbbell.webp. The outline is seven rounded boxes, measured on a 3x copy."""
from PIL import Image, ImageDraw, ImageFilter
c = Image.open('assets/fit/sum/a.webp').convert('RGB').crop((260, 20, 620, 241)).resize((1080, 663), Image.LANCZOS)
m = Image.new('L', c.size, 0); d = ImageDraw.Draw(m)
for box, r in [((77, 194, 170, 490), 44), ((123, 144, 230, 541), 38), ((181, 101, 370, 587), 56), ((340, 266, 750, 418), 4),
               ((717, 101, 907, 587), 56), ((860, 144, 965, 541), 38), ((920, 194, 1014, 490), 44)]:
    d.rounded_rectangle(box, r, fill=255)
c.putalpha(m.filter(ImageFilter.GaussianBlur(2)))
c.crop((66, 90, 1026, 600)).resize((480, 255), Image.LANCZOS).save('assets/fit/sum/dumbbell.webp', quality=92)
