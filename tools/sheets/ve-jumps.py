# usage: python -I ve-jumps.py <edit.mp4> [<edit.mp4> ...] [--k=4] [--json=<out.json>]
# A sharp jump between neighbouring frames of a video-edit result = a flip or a cut in the middle (Asaf, 14 Dec: AnYl6Nk9GOA 2 and
#   12 jumped at frame 49 from head-left to head-right, while the trainer and the sent clip never turn). For every pair of
#   neighbouring frames: the mean absolute difference (grey, 160 px wide). A pair above k x the clip's median is a jump.
#   A jump is a spike: also at least 2x both neighbouring pairs; the median counts only pairs that changed. Each jump
#   is then classified on the glowing body alone (cropped to its box, same size): if the earlier frame MIRRORED matches the later
#   one much better than the earlier frame as it is (flipped < 0.6 x straight), it is a flip; otherwise a cut.
#   Fix for a flip: tools/sheets/ve-unflip.py. Prints one line per file; exit 0 always.
import sys, json, subprocess, numpy as np, cv2
a = [x for x in sys.argv[1:] if not x.startswith('--')]; o = dict(x[2:].split('=', 1) for x in sys.argv[1:] if x.startswith('--'))
k = float(o.get('k', 4))
def frames(src):
    cap = cv2.VideoCapture(src); out = []
    while True:
        ok, f = cap.read()
        if not ok: return out
        out.append(f)
def body(f):
    hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV); m = ((hsv[..., 2] > 110) & (hsv[..., 1] > 60) & (hsv[..., 0] < 35)).astype(np.uint8)
    ys, xs = np.nonzero(m)
    if len(xs) < 50: return None
    return cv2.resize(m[ys.min():ys.max() + 1, xs.min():xs.max() + 1].astype(np.float32), (96, 64))
res = {}
for src in a:
    F = frames(src); g = [cv2.cvtColor(cv2.resize(f, (160, int(160 * f.shape[0] / f.shape[1]))), cv2.COLOR_BGR2GRAY).astype(np.float32) for f in F]
    d = np.array([np.abs(g[i] - g[i - 1]).mean() for i in range(1, len(g))])
    # the median over pairs that changed at all: a clip with duplicated frames (vJCex3OdKtE 15, 16) has every other pair ~0, which
    #   would put the median near zero and call every real step a jump
    moving = d[d > 0.25 * d.mean()]; med = float(np.median(moving)) if len(moving) else float(np.median(d))
    jumps = []
    # a jump is a SPIKE: above k x the median and at least twice both neighbours - motion that only speeds up (vJCex3OdKtE 6, the
    #   last half second) rises over several pairs and is not one
    nb = lambda i: max(d[i - 1] if i > 0 else 0, d[i + 1] if i + 1 < len(d) else 0)
    for i in [i for i in range(len(d)) if d[i] > k * max(med, 0.05) and d[i] > 2 * nb(i)]:
        b0, b1 = body(F[i]), body(F[i + 1]); kind = 'cut'
        if b0 is not None and b1 is not None:
            st, fl = np.abs(b0 - b1).mean(), np.abs(b0[:, ::-1] - b1).mean()
            if fl < 0.6 * st: kind = 'flip'
        jumps.append({'frame': int(i + 1), 't': round((i + 1) / 24, 2), 'x_median': round(float(d[i] / max(med, 0.05)), 1), 'kind': kind})
    res[src] = {'frames': len(F), 'median': round(med, 2), 'jumps': jumps}
    print(src, json.dumps(res[src]['jumps']))
if 'json' in o: json.dump(res, open(o['json'], 'w'), indent=1)
