# usage: python -I ve-pose-check.py <sent-clip.mp4> <edit.mp4> [--n=6] [--limit=25] [--json=<out.json>]
#   Does the video edit do the trainer's movement? A number, not an eye (Asaf, 13 Dec: on 3guGRzS1oLA the eye passed #5 with
#   straight legs for bent knees, and #8 came back as a V-sit that is not in the source). MediaPipe pose on the clip that was SENT
#   and on the result, at n moments spread over the sent length (kling keeps the clip's timing, so second t of one is second t
#   of the other; the result is read only up to the sent length, its paid tail is a hold). At each moment three angles:
#     knee  hip-knee-ankle, hip  shoulder-hip-knee (both sides, compared as a sorted pair: a faceless figure has no left/right
#     MediaPipe can trust), trunk  the shoulders-mid to hips-mid line against the horizontal.
#   The largest difference of any angle at any moment over --limit degrees = FAIL. A moment where either side finds no body is
#   skipped and counted; fewer than half the moments read = FAIL ("unread"), never a pass by silence.
#   --slack=0.25: the result is read at t and at t +- slack, and the closest of the three counts - kling keeps the timing to
#   within a few frames, not exactly (3guGRzS1oLA #23: the same movement, the leg lifted ~0.2 s earlier, 35 degrees at one
#   moment without the slack). --slack=0 is the strict reading.
import sys, os, subprocess, json, math
import numpy as np
FF = os.environ['TEMP'] + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe'
args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = dict((a[2:] + '=').split('=')[:2] for a in sys.argv[1:] if a.startswith('--'))
src, res = args[0], args[1]
N = int(opt.get('n') or 6); LIM = float(opt.get('limit') or 25); SL = float(opt.get('slack') if opt.get('slack') not in (None, '') else 0.25)
import re
def dur(f):
    return float(sum(float(x) * 60 ** i for i, x in enumerate(reversed(re.search(r'Duration: ([\d:.]+)', subprocess.run([FF, '-i', f], capture_output=True, text=True).stderr).group(1).split(':')))))
L = dur(src)
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
lm = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=os.environ['TEMP'] + '/mp/pose.task'), running_mode=vision.RunningMode.IMAGE))
from PIL import Image
import io
def grab(f, t):
    b = subprocess.run([FF, '-v', 'error', '-ss', f'{t:.3f}', '-i', f, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True).stdout
    return np.asarray(Image.open(io.BytesIO(b)).convert('RGB')) if b else None
def ang(a, b, c):
    v1, v2 = a - b, c - b
    return math.degrees(math.acos(max(-1, min(1, float(v1 @ v2) / (np.linalg.norm(v1) * np.linalg.norm(v2) + 1e-9)))))
def angles(img):
    if img is None: return None
    q = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(img))).pose_landmarks
    if not q: return None
    h, w = img.shape[:2]
    P = {i: np.array([q[0][i].x * w, q[0][i].y * h]) for i in (11, 12, 23, 24, 25, 26, 27, 28)}
    knee = sorted([ang(P[23], P[25], P[27]), ang(P[24], P[26], P[28])])
    hip = sorted([ang(P[11], P[23], P[25]), ang(P[12], P[24], P[26])])
    d = (P[11] + P[12]) / 2 - (P[23] + P[24]) / 2
    trunk = math.degrees(math.atan2(-d[1], abs(d[0])))   # 90 = upright, 0 = lying, negative = head below hips
    return {'knee': knee, 'hip': hip, 'trunk': trunk}
rows, worst = [], 0.0
for k in range(N):
    t = L * (k + 0.5) / N
    a = angles(grab(src, t))
    best = None
    for tt in ([t] if SL <= 0 else [t, max(0.0, t - SL), min(L - 0.04, t + SL)]):
        bb = angles(grab(res, tt))
        if a is None or bb is None: continue
        dk = max(abs(x - y) for x, y in zip(a['knee'], bb['knee']))
        dh = max(abs(x - y) for x, y in zip(a['hip'], bb['hip']))
        dt = abs(a['trunk'] - bb['trunk'])
        if best is None or max(dk, dh, dt) < best[0]: best = (max(dk, dh, dt), dk, dh, dt, bb)
    if best is None:
        rows.append({'t': round(t, 2), 'read': False}); continue
    m, dk, dh, dt, b = best; worst = max(worst, m)
    rows.append({'t': round(t, 2), 'read': True, 'knee': round(dk), 'hip': round(dh), 'trunk': round(dt),
                 'src': {k2: [round(v) for v in a[k2]] if isinstance(a[k2], list) else round(a[k2]) for k2 in a},
                 'res': {k2: [round(v) for v in b[k2]] if isinstance(b[k2], list) else round(b[k2]) for k2 in b}})
read = sum(r['read'] for r in rows)
verdict = 'unread' if read < N / 2 else ('pass' if worst <= LIM else 'fail')
out = {'verdict': verdict, 'worst': round(worst), 'limit': LIM, 'read': read, 'n': N, 'len': round(L, 2), 'moments': rows}
if opt.get('json'): open(opt['json'], 'w').write(json.dumps(out, indent=1))
print(json.dumps({k: out[k] for k in ('verdict', 'worst', 'read', 'n')}), ' '.join(f"{r['t']}:{max(r['knee'], r['hip'], r['trunk']) if r['read'] else '-'}" for r in rows))
