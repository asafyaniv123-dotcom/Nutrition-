# usage: python -I rep-period.py <light.mp4> <a> <b> [--min=0.8] [--max=6] [--top=3]  - one whole repetition in [a, b], fast (Asaf, 15 Dec)
#   For the raw-clip page: the window is 10-15 s from the MIDDLE of a set, on the light copy (720p), sampled at 10 fps - the 4K
#   source is only for cutting the clip that is sent. No MediaPipe here (it took ~3 min a move): the period is the image's own
#   repetition - the autocorrelation of the frames (grey, 160 px, the centre of the frame only, so the on-screen timer and labels
#   do not count) - its first strong minimum between --min and --max s. Then, for every start, the end near start + period whose
#   frame is closest to the start frame; r here = that difference / the median neighbouring step (a pixel r, a ranking only - the
#   range is then confirmed with clip-ends.py, whose pose r decides, and by eye). A camera cut inside [a, b] is reported (grey
#   difference > 22 between neighbours): the window must be one shot. Prints JSON.
import sys, subprocess, json, numpy as np
a_ = [x for x in sys.argv[1:] if not x.startswith('--')]; o = dict(x[2:].split('=', 1) for x in sys.argv[1:] if x.startswith('--'))
src, a, b = a_[0], float(a_[1]), float(a_[2]); FPS = 10; W, H = 160, 90
raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{a:.2f}', '-t', f'{b-a:.2f}', '-i', src, '-vf', f'fps={FPS},scale={W}:{H},format=gray',
                      '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32); n = len(F)
cuts = [round(a + k / FPS, 1) for k in range(1, n) if np.abs(F[k] - F[k-1]).mean() > 22]
C = F[:, int(H*0.1):int(H*0.9), int(W*0.12):int(W*0.88)]          # the centre: no timer, no labels
d = lambda i, j: float(np.abs(C[i] - C[j]).mean())
lo, hi = int(float(o.get('min', 0.8)) * FPS), min(int(float(o.get('max', 6)) * FPS), n - 2)
D = [np.mean([d(i, i + L) for i in range(n - L)]) for L in range(1, hi + 1)]
per = None
for L in range(max(lo, 2), hi):
    if D[L-1] <= D[L-2] and D[L-1] <= D[L] and D[L-1] < 0.7 * max(D[:L]): per = L; break
if per is None: per = lo + int(np.argmin(D[lo-1:hi]))
steps = [d(k, k + 1) for k in range(n - 1)]; med = float(np.median(steps)) or 1e-6
res = []
for i in range(n):
    for j in range(i + int(per * 0.85), min(n, i + int(per * 1.2) + 1)):
        res.append((d(i, j) / med, i, j))
res.sort(); out = []
for r, i, j in res:
    if any(abs(i - x[1]) < per * 0.5 for x in out): continue
    out.append((r, i, j))
    if len(out) == int(o.get('top', 3)): break
print(json.dumps({'window': [a, b], 'cuts': cuts, 'period': per / FPS, 'motion': round(med, 2),
                  'cands': [{'start': round(a + i / FPS, 2), 'end': round(a + j / FPS, 2), 'len': round((j - i) / FPS, 2), 'pixel_r': round(r, 2)} for r, i, j in out]}))
