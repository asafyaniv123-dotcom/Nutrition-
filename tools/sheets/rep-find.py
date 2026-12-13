# usage: python -I rep-find.py <video> <start_s> <window_s> <crop w:h:x:y> [--min=2.5] [--max=8] [--top=5]
# One full rep for the workout-library raw-clip page (Asaf, 13 Dec): inside [start, start+window] of the trainer's video,
#   finds pairs of frames (t1, t2) whose pose matches (mean absolute grey difference inside the crop, 10 fps, 160 px)
#   with --min <= t2-t1 <= --max. A rep starts and ends in the same pose, so the best pair is a candidate rep; an
#   alternating exercise needs both sides, so read the strip before trusting it (a one-side pair matches too).
#   Prints "t1 t2 length diff" in video seconds. Free, local; no model.
import sys, os, subprocess, tempfile, glob
import numpy as np
from PIL import Image
a = [x for x in sys.argv[1:] if not x.startswith('--')]
o = {x.split('=')[0][2:]: x.split('=')[1] for x in sys.argv[1:] if x.startswith('--')}
video, start, win, crop = a[0], float(a[1]), float(a[2]), a[3]
FF = os.environ.get('FFMPEG') or os.path.join(os.environ['TEMP'], 'fftool/node_modules/ffmpeg-static/ffmpeg.exe')
d = tempfile.mkdtemp()
subprocess.run([FF, '-v', 'error', '-ss', str(start), '-t', str(win), '-i', video, '-vf', f'fps=10,crop={crop},scale=160:-2',
                os.path.join(d, '%04d.png')], check=True)
fr = [np.array(Image.open(f).convert('L')).astype(np.float32) for f in sorted(glob.glob(os.path.join(d, '*.png')))]
lo, hi = int(float(o.get('min', 2.5)) * 10), int(float(o.get('max', 8)) * 10)
res = []
for i in range(len(fr)):
    for j in range(i + lo, min(len(fr), i + hi + 1)):
        res.append((np.abs(fr[i] - fr[j]).mean(), i, j))
res.sort()
seen = []
for dv, i, j in res:
    if any(abs(i - p) < 8 and abs(j - q) < 8 for p, q in seen):
        continue
    seen.append((i, j))
    print('%.1f %.1f %.1f %.2f' % (start + i / 10, start + j / 10, (j - i) / 10, dv))
    if len(seen) >= int(o.get('top', 5)):
        break
