# usage: python -I pair-scan.py <edit.mp4> [--min=1.2] [--max=3.5] [--skip=a-b,..] [--top=5] - is there a local closure? (Asaf, 16 Dec:
#   a demo that fails is repaired locally first - another cut from the result, seam up to 1.2, no invented frames.) Every pair of
#   frames i<j of the result at 24 fps: the seam d(j, i) over the median moving step of i..j, the same measure as seam-scan.py
#   (grey, 96 px, mean absolute difference). Spans that touch a --skip range (a ghost the model left) are not considered.
import sys, os, subprocess, re
import numpy as np
FF = os.environ['TEMP'] + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe'
f = sys.argv[1]; opt = dict((a[2:] + '=').split('=')[:2] for a in sys.argv[2:] if a.startswith('--'))
MN, MX, TOP = float(opt.get('min') or 1.2), float(opt.get('max') or 3.5), int(opt.get('top') or 5)
SK = [tuple(map(float, s.split('-'))) for s in (opt.get('skip') or '').split(',') if s]
raw = subprocess.run([FF, '-v', 'error', '-i', f, '-vf', 'fps=24,scale=96:96,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
A = np.frombuffer(raw, np.uint8).reshape(-1, 96 * 96).astype(np.float32); n = len(A)
step = np.mean(np.abs(np.diff(A, axis=0)), axis=1)
out = []
for i in range(n):
    for j in range(i + int(MN * 24), min(n, i + int(MX * 24) + 1)):
        a, b = i / 24, j / 24
        if any(not (b < s0 or a > s1) for s0, s1 in SK): continue
        mv = step[i:j][step[i:j] > 0.05]
        if len(mv) < 5: continue
        r = float(np.mean(np.abs(A[j] - A[i])) / np.median(mv))
        out.append((r, a, b))
out.sort()
for r, a, b in out[:TOP]: print(f'r {r:.2f}  keep {a:.2f}-{b:.2f}  ({b - a:.2f} s)')
