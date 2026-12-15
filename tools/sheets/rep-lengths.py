# usage: python -I rep-lengths.py <video> <a> <b> <crop w:h:x:y> [--ref=<t>] [--min=0.6] [--fps=24]  - her rep length, measured (Asaf, 15 Dec)
#   "The final loop is exactly one repetition, as long as the trainer's repetition": this measures that length over many
#   consecutive reps of hers, not over the one rep that was cut. Inside [a, b] of the trainer's video, crop (source pixels), grey,
#   160 px wide: the distance of every frame to the frame at --ref (default a; pick a moment of the rep's start pose). Every time
#   she passes through that pose the distance dips; the dips are her rep boundaries and the gaps between them her reps. A dip
#   counts when it is a local minimum, below 35% of the way from the lowest to the median distance, and at least --min s after
#   the previous one. Also the autocorrelation period of the whole window as a second opinion. Prints JSON: dips, reps, mean,
#   median, the run of consecutive reps used, period.
import sys, subprocess, json, numpy as np
a_ = [x for x in sys.argv[1:] if not x.startswith('--')]; o = dict(x[2:].split('=', 1) for x in sys.argv[1:] if x.startswith('--'))
src, a, b = a_[0], float(a_[1]), float(a_[2]); cw, ch, cx, cy = map(int, a_[3].split(':'))
FPS = float(o.get('fps', 24)); W = 160; H = int(round(W * ch / cw / 2) * 2); MIN = float(o.get('min', 0.6)); ref = float(o.get('ref', a))
raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{a:.3f}', '-t', f'{b-a:.3f}', '-i', src, '-vf',
                      f'crop={cw}:{ch}:{cx}:{cy},fps={FPS},scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
t = a + np.arange(len(F)) / FPS
R = F[int(round((ref - a) * FPS))]
d = np.abs(F - R).mean(axis=(1, 2))
d = np.convolve(d, np.ones(3) / 3, mode='same')
lo, med = d.min(), np.median(d); thr = lo + 0.35 * (med - lo)
dips = []
for i in range(1, len(d) - 1):
    if d[i] <= d[i - 1] and d[i] <= d[i + 1] and d[i] < thr:
        if dips and t[i] - t[dips[-1]] < MIN:
            if d[i] < d[dips[-1]]: dips[-1] = i
            continue
        dips.append(i)
reps = [round(float(t[j] - t[i]), 3) for i, j in zip(dips, dips[1:])]
# the longest run of consecutive reps within 25% of their median - a pause or a skipped dip breaks the run
run = []
if reps:
    m0 = float(np.median(reps)); cur = []
    for r in reps:
        if abs(r - m0) <= 0.25 * m0: cur.append(r)
        else: cur = []
        if len(cur) > len(run): run = list(cur)
# autocorrelation of the frames (mean removed), first strong minimum of the distance between t and t+lag
X = F.reshape(len(F), -1); X = X - X.mean(axis=0)
lags = list(range(1, min(len(F) // 2, int(8 * FPS))))
V = [float(np.abs(X[l:] - X[:-l]).mean()) for l in lags]
# the deepest local minimum of V after V first climbs to its median (a short lag always looks alike; that is not a period)
best = None; up = False; mv = float(np.median(V))
for k in range(1, len(V) - 1):
    if V[k] >= mv: up = True
    if up and V[k] <= V[k - 1] and V[k] <= V[k + 1] and lags[k] >= MIN * FPS:
        if best is None or V[k] < best[1]: best = (lags[k], V[k])
print(json.dumps({'a': a, 'b': b, 'ref': ref, 'fps': FPS, 'dips': [round(float(t[i]), 2) for i in dips], 'reps': reps,
                  'run': run, 'n': len(run), 'mean': round(float(np.mean(run)), 3) if run else None,
                  'median': round(float(np.median(run)), 3) if run else None,
                  'period': round(best[0] / FPS, 3) if best else None}))
