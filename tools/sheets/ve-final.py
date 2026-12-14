# usage: python -I ve-final.py <edit.mp4> <loop.mp4> --factor=<f> --trim=<s> [--sym | --full] [--mingap=0.7]
#   --full    no cut search: every frame of the repetition, for ve-bridge.py to close (r is then last frame vs first)
#   --trim    the length of the clip that was SENT. kling keeps the clip's timing and pads the paid duration with a hold at
#             the end (13 Dec: the row, 4.1 s sent, came back 5.04 s with 0.9 s of standing still), so the result is cut
#             to the sent length first; without it the loop pauses before it starts again.
# The app's demo from a video-edit result (Asaf, 13 Dec): the final pace, a square around the figure, and a loop.
#   --factor  time stretch against the EDIT: 1.6 when the clip was sped up before the run (x1.6 of the sped pace), 1 when it
#             was not, and <1 for a short clip slowed to ~3.1 s for the model (back to exactly the source pace: src_len/3.1 s).
#             Above 1 the missing frames are filled by minterpolate (mci, 30 fps).
#   square    the figure's glow over all frames (bright pixels) gives a box; the crop is the box's width (at least the
#             frame height) around its centre, and when it is wider than tall the dark ground is padded, 60% above and 40% below,
#             so the figure sits near the middle and the floor reflection fades into the ground.
#   loop      (Asaf, 13 Dec: "the loop does not close - a jump and a double figure at the seam") the CUT is chosen, never
#             assumed: of every pair of frames at least --mingap of the clip apart (one cycle), the most alike - the % of the
#             two silhouettes that differ (the SHAPE: grey levels ranked a seam that looks identical, the reverse curl,
#             worse than one that jumps, because the glow and texture shimmer frame to frame) - and the loop runs from the first to just before the second.
#             The difference is judged against the clip's own motion (r = diff / the median difference of neighbouring
#             frames), so a fast movement is not held to a slow one's number. r <= 1.2: a 3-frame dissolve into the frames
#             that follow in the source (no double figure: nearly the same pose); r <= 3.0: a hard cut (two or three frames
#             of motion); above that, --sym (a movement that returns along its own path) plays the clip forward and back,
#             and anything else is marked "bad" for the page.
#             Writes <loop>.json {i, j, n, diff, step, r, mode, len} and <loop>-join.jpg (the loop's last frame beside its first).
#             540x540, 20 fps, crf 26, like every demo. Free; no model.
import sys, os, subprocess, tempfile, glob, re
import numpy as np
from PIL import Image
FF = os.environ['TEMP'] + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe'
args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = dict((a[2:] + '=').split('=')[:2] for a in sys.argv[1:] if a.startswith('--'))
src, out = args
f = float(opt.get('factor', '1'))
trim = ['-t', opt['trim']] if 'trim' in opt else []
run = lambda a: subprocess.run([FF, '-v', 'error', '-y'] + a, check=True)
info = subprocess.run([FF, '-i', src], capture_output=True, text=True).stderr
W, H = map(int, re.search(r'(\d{3,4})x(\d{3,4})', info).groups())
tmp = tempfile.mkdtemp()
run(['-i', src, '-vf', 'fps=4,scale=320:-2,format=gray', tmp + '/f%03d.png'])
acc = None
for p in sorted(glob.glob(tmp + '/f*.png')):
    a = np.asarray(Image.open(p)) > 70
    acc = a if acc is None else (acc | a)
ys, xs = np.nonzero(acc)
s = W / acc.shape[1]
x0, x1 = xs.min() * s, xs.max() * s
cx, bw = (x0 + x1) / 2, (x1 - x0) * 1.1
cw = int(min(W, max(H, bw))) // 2 * 2
cx0 = int(min(max(cx - cw / 2, 0), W - cw)) // 2 * 2
vf = f'setpts={f}*PTS'
if f > 1: vf += ',minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1'
vf += f',crop={cw}:{H}:{cx0}:0'
if cw > H: vf += f',pad={cw}:{cw}:0:{int((cw - H) * 0.6) // 2 * 2}:black'
vf += ',scale=540:540,fps=20'
mid = tmp + '/paced.mp4'
run(trim + ['-i', src, '-an', '-vf', vf, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', mid])
RATIO_SOFT, RATIO_BAD = 1.2, 3.0
raw = subprocess.run([FF, '-v', 'error', '-i', mid, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, 540, 540, 3)
N = len(F)
G = np.asarray([np.asarray(Image.fromarray(x).convert('L').resize((180, 180), Image.BILINEAR), np.float32) for x in F])
gap = max(4, int(float(opt.get('mingap', '0.7')) * N))
from PIL import ImageFilter
S = np.asarray([np.asarray(Image.fromarray(g.astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))) > 55 for g in G])
def md(a, b):  # the figure's SHAPE, not its texture: % of the two silhouettes that differ
    u = (S[a] | S[b]).sum()
    return float((S[a] ^ S[b]).sum() * 100 / u) if u else 0.0
best = (1e9, 0, N - 1)
for i in range(N):
    for j in range(i + gap, N):
        d = md(i, j)
        if d < best[0] - 1e-6: best = (d, i, j)
diff, i, j = best
step = float(np.median([md(k, k + 1) for k in range(N - 1)]))
r = diff / step
if 'full' in opt:   # for ve-bridge (Asaf, 14 Dec): the whole repetition, first frame to last; the bridge closes it
    diff = md(0, N - 1); r = diff / step; i, j = 0, N - 1
    seq, mode = list(F), 'full'
elif r <= RATIO_SOFT:
    k = min(3, N - j)
    seq = list(F[i + k:j]) + [((1 - (t + 1) / (k + 1)) * F[j + t] + (t + 1) / (k + 1) * F[i + t]).astype(np.uint8) for t in range(k)]
    mode = 'dissolve' if k else 'cut'
elif r <= RATIO_BAD or 'sym' not in opt:
    seq, mode = list(F[i:j]), ('cut' if r <= RATIO_BAD else 'bad')
else:
    seq, mode, i, j = list(F) + list(F[-2:0:-1]), 'pingpong', 0, N - 1
enc = subprocess.run([FF, '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '540x540', '-r', '20', '-i', '-',
     '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '26', '-movflags', '+faststart', out],
     input=b''.join(np.ascontiguousarray(x).tobytes() for x in seq), check=True)
import json
base = os.path.splitext(out)[0]
json.dump({'i': i, 'j': j, 'n': N, 'diff': round(diff, 2), 'step': round(step, 2), 'r': round(r, 2), 'mode': mode, 'len': round(len(seq) / 20, 2)}, open(base + '.json', 'w'))
join = np.concatenate([seq[-1], np.full((540, 8, 3), 255, np.uint8), seq[0]], 1)
Image.fromarray(join).resize((540, 266)).save(base + '-join.jpg', quality=85)
print(out, f'factor {f}', f'crop {cw}x{H}+{cx0}', f'frames {i}-{j} of {N}', f'diff {diff:.2f} step {step:.2f}', mode, f'{len(seq) / 20:.2f} s')
