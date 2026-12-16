# usage: python -I loop-check.py <loop.mp4> --rep=<her rep, s> --kind=control|strength [--expect=<s>] [--her-returns=0] [--json=<out>]
#   The final check on every loop (Asaf, 15 Dec). Reps in the loop = 1 exactly. Its length: her rep length (rep-lengths.py, over
#   several consecutive reps of hers) is the starting point, held inside the demo's range - control (Pilates, BOSU, abs,
#   stretches) 2.5-4.5 s in every case (16 Dec: not 2.5-6 - he rejected vJCex3OdKtE 6 at 5.5 s by name), strength and jumps 1.5-4 s;
#   outside it, the nearest end. (15 Dec, before: 2.5-6 with control aimed into 2.5-4.5, where
#   every pace he picked landed (vJCex3OdKtE 6 at 4.5, 15 at 3.0, 14 at 2.5) (Asaf, 15 Dec, the evening: "+-10% of the
#   trainer is too rigid", and it had contradicted the 2.5 s floor on vJCex3OdKtE 15). --expect = a length he chose himself on
#   a page (overrides). Then +-10% of that. A loop that fails does not go on a page. Reps: the figure's silhouette (grey > 55 after a 1.5 px blur, 180 px), its difference to the FIRST frame (% of the
#   union) over the loop; the loop closes on that pose, so one rep has no return to it inside. A return = a local minimum
#   below 30% of the curve's peak, at least 15% of the loop away from both ends; reps = (1 + returns) / (1 + --her-returns).
#   --her-returns: how often HER one rep passes its own start pose inside (measured on her video, rep-lengths.py's dips) - 0 for
#   almost every move; 1 where the rep goes to both sides of the start pose (vJCex3OdKtE 6: back over the dome, through lying
#   flat at 209.0 s, up into the crunch, down at 214.75). Prints JSON, exits 1 on a fail.
import sys, os, subprocess, tempfile, glob, json
import numpy as np
from PIL import Image, ImageFilter
FF = os.environ['TEMP'] + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe'
args = [a for a in sys.argv[1:] if not a.startswith('--')]; opt = dict((a[2:] + '=').split('=')[:2] for a in sys.argv[1:] if a.startswith('--'))
src = args[0]; rep = float(opt['rep'])
RANGE = {'control': (2.5, 4.5), 'strength': (1.5, 4.0)}[opt['kind']]   # control 2.5-4.5 in every case (Asaf, 16 Dec: he rejected 5.5 s by name)
AIM = {'control': (2.5, 4.5), 'strength': (1.5, 4.0)}[opt['kind']]
expect = float(opt['expect']) if opt.get('expect') else (rep if RANGE[0] <= rep <= RANGE[1] else min(max(rep, AIM[0]), AIM[1]))
d = tempfile.mkdtemp(); subprocess.run([FF, '-v', 'error', '-y', '-i', src, '-vf', 'scale=180:-2,format=gray', d + '/g%04d.png'], check=True)
info = subprocess.run([FF, '-i', src], capture_output=True, text=True).stderr
import re
fps = float(re.search(r'([\d.]+) fps', info).group(1))
S = [np.asarray(Image.open(p).filter(ImageFilter.GaussianBlur(1.5))) > 55 for p in sorted(glob.glob(d + '/g*.png'))]
N = len(S); L = N / fps
def md(a, b):
    u = (S[a] | S[b]).sum(); return float((S[a] ^ S[b]).sum() * 100 / u) if u else 0.0
c = [md(k, 0) for k in range(N)]; pk = max(c) or 1e-6; edge = max(1, int(0.15 * N))
ret = [k for k in range(edge, N - edge) if c[k] <= c[k - 1] and c[k] <= c[k + 1] and c[k] < 0.3 * pk]
# a return counts only after the body has really gone away since the last one (or the start): above 0.35 of the peak in between
#   (16 Dec, seam-fix x426 and x407 - one rep each by eye, counted 3 and 4: a figure HOLDING the start pose makes every flicker of
#   noise a local minimum below 0.3, and the same holds counted the loops in use as failing too). Neighbouring frames of one flat
#   minimum count once, as before. 0.35, not 0.5: at 0.5 the approved vJCex3OdKtE 6 (4.5 s) failed and itself played twice passed.
#   Proved at 0.35: the approved 6 (4.5), 14 (2.5) and 15 (3.0) pass; the rejected 6 at 5.5 and the old loops fail; each of
#   them and x426 played twice fail with reps 2.
returns, last = [], 0
for k in ret:
    if max(c[last:k + 1]) > 0.35 * pk: returns.append(k); last = k
hr = int(opt.get('her-returns', '0') or 0); reps = (1 + len(returns)) / (1 + hr); ratio = L / expect
ok = reps == 1 and abs(ratio - 1) <= 0.10
out = {'file': os.path.basename(src), 'len': round(L, 3), 'rep': rep, 'kind': opt['kind'], 'range': RANGE, 'expect': expect, 'in_range': RANGE[0] <= L <= RANGE[1], 'ratio': round(ratio, 3), 'reps': round(reps, 2), 'her_returns': hr,
       'returns_at': [round(k / fps, 2) for k in returns], 'peak': round(pk, 1), 'pass': ok}
if opt.get('json'): json.dump(out, open(opt['json'], 'w'))
print(json.dumps(out)); sys.exit(0 if ok else 1)
