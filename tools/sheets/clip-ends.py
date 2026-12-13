# usage: python -I clip-ends.py <src.mp4> <start_s> <end_s> [--win=0.6] [--jpg=<ends.jpg>]  - does a one-rep range CLOSE (Asaf, 13 Dec)?
#   A loop made from a range whose first and last frames differ jumps at the seam, and no cut afterwards can fix it (x364, the
#   alternating row and Lateral to Front Raise in fJQmoPKvjTg). So the range is measured BEFORE any run: r = the difference between
#   its first and last frame / the median difference between neighbouring frames inside it - the same r that ve-final.py uses on the
#   result, here on the trainer's own footage - but of the POSE, not the pixels: MediaPipe's body joints at the two ends against
#   their median movement between neighbouring frames. Pixels were tried first and failed the ranges whose loops closed best
#   (reverse-grip press, overhead extension: r 3.9 and 3.6), because the trainer's on-screen timer and captions change while the
#   body comes back. r <= 1.2 passes; above it the range does not run.
#   It also looks --win seconds around each end for the pair that closes best and prints it as a suggestion - a suggestion only:
#   the phases on the page decide whether the suggested range is still one whole rep.
#   --jpg writes the first and last frame side by side, with r, for the raw-clip page. Free; no model.
import sys, os, subprocess, json
import numpy as np
from PIL import Image, ImageDraw
FF = os.environ['TEMP'] + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe'
args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = dict((a[2:] + '=').split('=')[:2] for a in sys.argv[1:] if a.startswith('--'))
src, a, b = args[0], float(args[1]), float(args[2])
win = float(opt.get('win') or 0.6)
FPS = 25
t0 = max(0.0, a - win)
info = subprocess.run([FF, '-i', src], capture_output=True, text=True).stderr
import re
VW, VH = map(int, re.search(r', (\d{3,4})x(\d{3,4})', info).groups())
H = 360; Wd = int(VW * H / VH) // 2 * 2
raw = subprocess.run([FF, '-v', 'error', '-ss', f'{t0:.3f}', '-t', f'{b - t0 + win:.3f}', '-i', src, '-vf', f'fps={FPS},scale={Wd}:{H}',
                      '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, Wd, 3)
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
lm = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=os.environ['TEMP'] + '/mp/pose.task'), running_mode=vision.RunningMode.IMAGE))
P = []
for f in F:   # the BODY's joints (11-32: shoulders to feet), in pixels; the face points jitter on a turning head
    q = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(f))).pose_landmarks
    P.append(np.array([[q[0][i].x * Wd, q[0][i].y * H] for i in range(11, 33)]) if q else None)
fi = lambda t: int(round((t - t0) * FPS))
ia, ib = fi(a), min(fi(b), len(P) - 1)
ok = [k for k in range(len(P)) if P[k] is not None]
for k in range(len(P)):
    if P[k] is None and ok: P[k] = P[min(ok, key=lambda q: abs(q - k))]
d = lambda i, j: float(np.linalg.norm(P[i] - P[j], axis=1).mean())
step = float(np.median([d(k, k + 1) for k in range(ia, ib)])) or 1e-6
r = d(ia, ib) / step
W = int(win * FPS)
best = min(((d(i, j) / step, i, j) for i in range(max(0, ia - W), min(len(P), ia + W + 1)) for j in range(max(0, ib - W), min(len(P), ib + W + 1)) if j - i > (ib - ia) * 0.6), default=(r, ia, ib))
res = {'start': a, 'end': b, 'r': round(r, 2), 'pass': r <= 1.2, 'step': round(step, 2),
       'best': {'start': round(t0 + best[1] / FPS, 2), 'end': round(t0 + best[2] / FPS, 2), 'r': round(best[0], 2)}}
if opt.get('jpg'):
    import io
    grab = lambda t: Image.open(io.BytesIO(subprocess.run([FF, '-v', 'error', '-ss', f'{t:.3f}', '-i', src, '-frames:v', '1', '-vf', 'scale=-2:300',
                                                          '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True, check=True).stdout)).convert('RGB')
    A, B = grab(a), grab(b - 1 / FPS)
    out = Image.new('RGB', (A.width + B.width + 6, 300 + 26), 'white')
    out.paste(A, (0, 0)); out.paste(B, (A.width + 6, 0))
    ImageDraw.Draw(out).text((6, 306), f"first {a:.2f} s | last {b:.2f} s | r = {r:.2f} {'PASS' if r <= 1.2 else 'FAIL'} | best nearby {res['best']['start']}-{res['best']['end']} r = {res['best']['r']}", fill='black')
    out.save(opt['jpg'], quality=85)
print(json.dumps(res))
