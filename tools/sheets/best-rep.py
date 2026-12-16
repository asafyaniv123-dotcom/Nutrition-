# usage: python -I best-rep.py <edit.mp4> --sent=<s> --reps=<k> [--top=3] [--lo=0.75] [--hi=1.3]   - which repetition of the RESULT closes best.
#   Asaf, 16 Dec: "the clip we send holds 2-3 repetitions in a row, not one; after production the tool picks the repetition whose
#   start and end are closest, and builds a direct loop from it, with no in-between frames". One repetition per clip was the cause
#   of the round's loops that did not close: the model never ends it in the start pose. With k in a row it passes through the
#   start pose k-1 times in the middle, where it is not ending anything.
#   The measure is ve-loop.py's: silhouettes at 24 fps (the model's rate), r = the difference between two frames (% of the
#   silhouettes that differ) over the clip's own median step - "how many frames of motion apart". Only 0 .. --sent: kling pads
#   the paid length with a hold after it.
#   A span counts only if it is a repetition: between 0.75 and 1.3 of (sent / k) long, and the body goes far from the start pose
#   inside it (half of what a half-period away usually is) - two frames of a pause are close and are not a repetition.
#   Prints JSON: step, period (frames), cands = [{a, b (s), i, j (frames), r}] best first, no two starting within a quarter period.
import sys, os, subprocess, tempfile, glob, json
import numpy as np
from PIL import Image, ImageFilter
FF = os.environ['TEMP'] + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe'
args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = dict((a[2:] + '=').split('=')[:2] for a in sys.argv[1:] if a.startswith('--'))
src = args[0]; sent, k, top, FPS = float(opt['sent']), int(opt['reps']), int(opt.get('top') or 3), 24
d = tempfile.mkdtemp()
subprocess.run([FF, '-v', 'error', '-y', '-t', f'{sent:.3f}', '-i', src, '-vf', f'fps={FPS},scale=180:-2,format=gray', d + '/g%04d.png'], check=True)
G = [np.asarray(Image.open(p).filter(ImageFilter.GaussianBlur(1.5))) > 55 for p in sorted(glob.glob(d + '/g*.png'))]
N = len(G)
def gd(a, b):
    u = (G[a] | G[b]).sum(); return float((G[a] ^ G[b]).sum() * 100 / u) if u else 0.0
step = float(np.median([gd(i, i + 1) for i in range(N - 1)])) or 1e-6
# --lo/--hi: the span's length as a fraction of sent/k - the local repair (Asaf, 16 Dec) searches other cut points with --lo=0.5
P = N / k; lo, hi, half = int(round(float(opt.get('lo') or 0.75) * P)), int(round(float(opt.get('hi') or 1.3) * P)), int(round(P / 2))
far = float(np.percentile([gd(i, i + half) for i in range(N - half)], 90)) if N > half else 0.0
C = []
for i in range(N):
    exc = 0.0
    for j in range(i + 1, min(N, i + hi + 1)):
        exc = max(exc, gd(i, j))
        if j - i >= lo and exc >= 0.5 * far: C.append((gd(i, j) / step, i, j))
C.sort(); out = []
for r, i, j in C:
    if any(abs(i - c['i']) < P / 4 for c in out): continue
    out.append({'a': round(i / FPS, 3), 'b': round((j + 1) / FPS, 3), 'i': i, 'j': j, 'r': round(r, 2)})
    if len(out) >= top: break
print(json.dumps({'frames': N, 'step': round(step, 2), 'period': round(P, 1), 'far': round(far, 2), 'cands': out}))
