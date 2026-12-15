# usage: python -I loop-check.py <loop.mp4> --rep=<her rep, s> [--her-returns=0] [--json=<out>]  - the final check on every loop (Asaf, 15 Dec)
#   "The final loop is exactly one repetition, as long as the trainer's repetition": reps in the loop = 1, and its length =
#   her rep length (tools/sheets/rep-lengths.py, over several consecutive reps of hers) +-10%. A loop that fails does not go on
#   a page. Reps: the figure's silhouette (grey > 55 after a 1.5 px blur, 180 px), its difference to the FIRST frame (% of the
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
# neighbouring frames of one flat minimum count once
returns = [k for i, k in enumerate(ret) if i == 0 or k - ret[i - 1] > 2]
hr = int(opt.get('her-returns', '0') or 0); reps = (1 + len(returns)) / (1 + hr); ratio = L / rep
ok = reps == 1 and abs(ratio - 1) <= 0.10
out = {'file': os.path.basename(src), 'len': round(L, 3), 'rep': rep, 'ratio': round(ratio, 3), 'reps': round(reps, 2), 'her_returns': hr,
       'returns_at': [round(k / fps, 2) for k in returns], 'peak': round(pk, 1), 'pass': ok}
if opt.get('json'): json.dump(out, open(opt['json'], 'w'))
print(json.dumps(out)); sys.exit(0 if ok else 1)
