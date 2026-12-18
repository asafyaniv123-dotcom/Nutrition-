# usage: python -I workout-range.py <light.mp4> <a> <b> [--min=0.8] [--max=7] [--mask=x0,y0,x1,y1;...] [--jpg=<ends.jpg>] [--top=3]
#   Stage "ranges" of workout.mjs (Asaf, 15 Dec): ONE whole repetition inside [a, b] - a window the caller already cleared of
#   camera cuts, the next-move preview and the first seconds of the set. Free, light copy only. Prints JSON.
#   Replaces the chain rep-period.py -> clip-ends.py -> eye for the two failures of 15 Dec:
#   1. rep-period took the FIRST dip of the autocorrelation, which on a slow or uneven set is a half-movement or noise ("stuck on
#      --min"). Here the period is searched twice: at 5 fps over the whole window, every dip ranked by its DEPTH (how far below
#      the median), the deepest wins; then at 25 fps within 0.3 s of it.
#   2. a range can close in pixels while the camera zooms between its ends. Here every candidate is measured with MediaPipe at
#      both ends: r = pose difference / median pose step (clip-ends.py's r, <= 1.2 passes), zoom = torso length at the end /
#      at the start (beyond 8% is a zoom, not a repetition), and the body must stay inside the frame in every frame.
#   --mask: the overlay boxes (fractions of the frame) - blanked before the pixel search, so a timer counting down cannot make
#     two different poses look different, nor a label two equal ones. The pose r ignores them anyway.
#   Also reported for the page and the prompt: which joints move (range >= 20 deg - the pose check's --moving), the body's box over
#   the whole range (the overlay stage covers only where the body never comes), and the posture at the start (standing / floor)
#   and facing (side / front) - the skill picks the reference image by these two.
import sys, os, subprocess, json, re
import numpy as np
a_ = [x for x in sys.argv[1:] if not x.startswith('--')]; o = dict((x[2:] + '=').split('=')[:2] for x in sys.argv[1:] if x.startswith('--'))
src, A, B = a_[0], float(a_[1]), float(a_[2])
PMIN, PMAX, TOP = float(o.get('min') or 0.8), float(o.get('max') or 7), int(o.get('top') or 3)
info = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'json', src],
                                 capture_output=True, text=True, check=True).stdout)['streams'][0]
VW, VH = info['width'], info['height']
masks = [[float(v) for v in m.split(',')] for m in (o.get('mask') or '').split(';') if m.strip()]

def grey(fps, w, h, t0, t1):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t0:.3f}', '-t', f'{t1 - t0:.3f}', '-i', src, '-vf', f'fps={fps},scale={w}:{h},format=gray',
                          '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    F = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32).copy()
    for x0, y0, x1, y1 in masks: F[:, int(y0 * h):int(np.ceil(y1 * h)), int(x0 * w):int(np.ceil(x1 * w))] = 0
    return F

def dips(F, fps):
    n = len(F); lo, hi = max(2, int(PMIN * fps)), min(int(PMAX * fps), n - 2)
    if hi <= lo: return []
    D = np.array([np.abs(F[:n - L] - F[L:]).mean() for L in range(1, hi + 1)])
    med = float(np.median(D[lo - 1:hi])) or 1e-6
    out = [(float(D[L - 1] / med), L) for L in range(lo, hi) if D[L - 1] <= D[L - 2] and D[L - 1] <= D[L]]
    return sorted(out)

# 1. the period: coarse, deepest dip
W, H = 160, 90
C = grey(5, W, H, A, B)
cd = dips(C, 5)
if not cd:
    # 18 Dec (session 1): 'window too short' was printed for windows of 10-55 s. Too short only when the window cannot hold two
    #   repetitions; otherwise no lag between --min and --max brings a frame back. Said with the measure: how far the whole picture
    #   slides per second (phase correlation of frames 1 s apart, in % of the frame) - a moving camera never repeats a frame. 0.3%/s:
#   L-s1-gym2 3 pans 0.62%/s (13% of the frame over the window); a still camera reads 0.0 (L-l100-w2 2, a negative longer than --max).
    n_ = len(C)
    if max(2, int(PMIN * 5)) >= min(int(PMAX * 5), n_ - 2): print(json.dumps({'error': 'window too short', 'window': [A, B]})); sys.exit(0)
    def shift(a, b):
        X = np.fft.fft2(a - a.mean()) * np.conj(np.fft.fft2(b - b.mean())); c = np.abs(np.fft.ifft2(X / (np.abs(X) + 1e-9)))
        y, x = np.unravel_index(np.argmax(c), c.shape); y = y - H if y > H // 2 else y; x = x - W if x > W // 2 else x
        return float(np.hypot(x / W, y / H) * 100)
    sh = float(np.median([shift(C[k], C[k + 5]) for k in range(0, n_ - 5, 2)])) if n_ > 6 else 0.0
    why = (f'the camera moves ({sh:.1f}% of the frame per second), so the picture never comes back and no repetition can be cut'
           if sh >= 0.3 else 'no lag between %.1f and %.1f s brings a frame back: nothing in the window repeats' % (PMIN, PMAX))
    print(json.dumps({'error': why, 'reason': 'camera' if sh >= 0.3 else 'no-repeat', 'camera_shift_pct_s': round(sh, 2), 'window': [A, B]})); sys.exit(0)
coarse = cd[0][1] / 5
# a whole number of repetitions dips as deep as one (AnYl6Nk9GOA 7: 4.96 s = two roll-ins of 2.48; VCcar3MA07w 2: 5 s = three
#   swings of 1.67): a dip near a half, a third or a quarter of the period that is nearly as deep (within 25% of the median) is
#   the repetition itself
while 'nohalf' not in o:   # --nohalf: an ALTERNATING move, whose repetition is both sides (VCcar3MA07w 3)
    part = [(k, d) for k in (2, 3, 4) for d in cd if abs(d[1] / 5 - coarse / k) <= 0.25 and d[0] <= cd[0][0] + 0.25 and coarse / k >= PMIN]
    if not part: break
    coarse = part[0][1][1] / 5
# 2. fine: 25 fps over the whole window, the lag within 0.3 s of the coarse period that dips most
F = grey(25, W, H, A, B); n = len(F)
cand_L = range(max(2, int((coarse - 0.3) * 25)), min(n - 2, int((coarse + 0.3) * 25)) + 1)
per = min(cand_L, key=lambda L: np.abs(F[:n - L] - F[L:]).mean())
steps = np.array([np.abs(F[k] - F[k + 1]).mean() for k in range(n - 1)]); med = float(np.median(steps)) or 1e-6
res = []
for i in range(0, n - int(per * 0.85)):
    for j in range(i + int(per * 0.85), min(n, i + int(per * 1.15) + 1)):
        res.append((float(np.abs(F[i] - F[j]).mean()) / med, i, j))
res.sort(); cands = []
for r, i, j in res:
    if any(abs(i - c[1]) < per * 0.5 for c in cands): continue
    cands.append((r, i, j))
    if len(cands) == TOP: break

# 3. MediaPipe on each candidate: pose r, zoom, edges, moving joints, body box, posture
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
lm = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=os.environ['TEMP'] + '/mp/pose.task'),
                                                                               running_mode=vision.RunningMode.IMAGE))
PH = 360; PW = int(VW * PH / VH) // 2 * 2
def poses(t0, t1):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t0:.3f}', '-t', f'{t1 - t0:.3f}', '-i', src, '-vf', f'fps=25,scale={PW}:{PH}',
                          '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    out = []
    for f in np.frombuffer(raw, np.uint8).reshape(-1, PH, PW, 3):
        q = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(f))).pose_landmarks
        out.append(np.array([[p.x, p.y, p.visibility] for p in q[0]]) if q else None)
    return out
def ang(P, a, b, c):
    u, v = P[a, :2] - P[b, :2], P[c, :2] - P[b, :2]
    return float(np.degrees(np.arccos(np.clip(np.dot(u, v) / (np.linalg.norm(u) * np.linalg.norm(v) + 1e-9), -1, 1))))
JOINTS = {'knee': [(23, 25, 27), (24, 26, 28)], 'hip': [(11, 23, 25), (12, 24, 26)], 'elbow': [(11, 13, 15), (12, 14, 16)],
          'shoulder': [(13, 11, 23), (14, 12, 24)]}
WIN = 0.3
out = []
for pr, i, j in cands:
    s, e = A + i / 25, A + j / 25
    t0 = max(A, s - WIN); P = poses(t0, min(B, e + WIN))
    ok = [k for k in range(len(P)) if P[k] is not None]; okset = set(ok)
    if len(ok) < len(P) * 0.5: out.append({'start': round(s, 2), 'end': round(e, 2), 'error': 'pose read in under half the frames'}); continue
    for k in range(len(P)):
        if P[k] is None: P[k] = P[min(ok, key=lambda q: abs(q - k))]
    body = lambda k: P[k][11:33, :2] * [PW, PH]
    fi = lambda t: min(len(P) - 1, max(0, int(round((t - t0) * 25))))
    ia, ib = fi(s), fi(e)
    d = lambda x, y: float(np.linalg.norm(body(x) - body(y), axis=1).mean())
    # 18 Dec (session 1): the step between two frames that were FILLED from the same neighbour is 0, so where the pose is read in
    #   half the frames the median step was 0 and r = 1,463,070 on a Smith bench press whose pixels close at 1.22. The step is taken
    #   only between frames both read; under 8 such pairs, or a step under 0.5 px, the pose cannot judge the seam and the pixel r does.
    real = [d(k, k + 1) for k in range(ia, ib) if k in okset and k + 1 in okset]
    step = float(np.median(real)) if real else 0.0
    pose_ok = len(real) >= 8 and step >= 0.5 and len(ok) >= len(P) * 0.8   # read in half the frames (L-s1-gym1e 1: 0.51) the pose
    #   r came out 0.09 on a seam the pixels put at 1.26 - too few frames to trust
    step = step or 1e-6
    W_ = int(WIN * 25)
    best = min(((d(x, y) / step, x, y) for x in range(max(0, ia - W_), min(len(P), ia + W_ + 1))
                for y in range(max(0, ib - W_), min(len(P), ib + W_ + 1)) if y - x > (ib - ia) * 0.85), default=(d(ia, ib) / step, ia, ib))
    r, x, y = best
    if not pose_ok: r, x, y = pr, ia, ib   # the pixel measure decides: the ends are the pixel search's own
    torso = lambda k: float(np.linalg.norm((P[k][11, :2] + P[k][12, :2]) / 2 - (P[k][23, :2] + P[k][24, :2]) / 2))
    zoom = torso(y) / (torso(x) or 1e-6)
    seg = P[x:y + 1]
    allpts = np.concatenate([q[:, :2] for q in seg])
    edge = int(sum(((q[:, 0] < 0.005) | (q[:, 0] > 0.995) | (q[:, 1] < 0.005) | (q[:, 1] > 0.995))[np.r_[0:1, 11:33]].any() for q in seg))
    rng = {}
    for name, triples in JOINTS.items():
        # the 5-95 percentile span of a 5-frame median: a joint MediaPipe loses for a frame or two is noise, not movement
        def span(t):
            v = np.array([ang(q, *t) for q in seg]); v = np.array([np.median(v[max(0, i - 2):i + 3]) for i in range(len(v))])
            return float(np.percentile(v, 95) - np.percentile(v, 5))
        vals = [max(span(t) for t in triples)]
        rng[name] = round(float(max(vals)), 1)
    q0 = P[x]; hipy = (q0[23, 1] + q0[24, 1]) / 2; shy = (q0[11, 1] + q0[12, 1]) / 2; anky = (q0[27, 1] + q0[28, 1]) / 2
    tl = np.linalg.norm((q0[11, :2] + q0[12, :2]) / 2 - (q0[23, :2] + q0[24, :2]) / 2) or 1e-6
    tv = (q0[11, :2] + q0[12, :2]) / 2 - (q0[23, :2] + q0[24, :2]) / 2
    flat = bool(abs(tv[0]) * PW > abs(tv[1]) * PH * 1.5)   # the torso lies flatter than it stands (bench press, floor) - 18 Dec
    standing = bool(hipy < anky - 0.6 * tl) and not flat   # hips over the ankles; a hinge (RDL, bent-over row) keeps the shoulders level with them
    sw = abs(q0[11, 0] - q0[12, 0]) * PW / PH / tl            # shoulder width / torso: ~0.6+ facing, ~0.2 profile
    out.append({'start': round(t0 + x / 25, 2), 'end': round(t0 + y / 25, 2), 'len': round((y - x) / 25, 2), 'r': round(r, 2),
                'pixel_r': round(pr, 2), 'r_from': 'pose' if pose_ok else 'pixels', 'pose_read': round(len(ok) / len(P), 2), 'zoom': round(zoom, 3), 'edge_frames': edge, 'frames': len(seg),
                'moving': [k for k, v in rng.items() if v >= 20], 'rom': rng,
                'box': [round(float(v), 4) for v in (allpts[:, 0].min(), allpts[:, 1].min(), allpts[:, 0].max(), allpts[:, 1].max())],
                'posture': 'standing' if standing else 'floor', 'facing': 'front' if sw > 0.45 else 'side',
                'pass': bool(r <= 1.2 and abs(zoom - 1) <= 0.08 and edge == 0)})
out.sort(key=lambda c: (not c.get('pass', False), c.get('r', 99)))
# a hold barely moves - a FLUX still (skill), not a video edit. Calibrated on AnYl6Nk9GOA: the hollow hold 0.26, a crunch filmed
#   small and far 0.65, a roll-in 2.66 (grey step, 160x90, 25 fps); or no joint of the best range moves 20 deg
hold = bool(med < 0.4 or (out and 'moving' in out[0] and not out[0]['moving']))
res = {'window': [A, B], 'hold': hold, 'motion': round(med, 2), 'period': round(per / 25, 2), 'coarse': coarse, 'dips': [[round(v, 2), L / 5] for v, L in cd[:4]], 'cands': out}
if o.get('jpg') and out and 'r' in out[0]:
    import io
    from PIL import Image, ImageDraw
    c = out[0]
    grab = lambda t: Image.open(io.BytesIO(subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', src, '-frames:v', '1', '-vf', 'scale=-2:300',
                                                          '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True, check=True).stdout)).convert('RGB')
    P1, P2 = grab(c['start']), grab(c['end'] - 0.04)
    im = Image.new('RGB', (P1.width + P2.width + 6, 326), 'white'); im.paste(P1, (0, 0)); im.paste(P2, (P1.width + 6, 0))
    ImageDraw.Draw(im).text((6, 306), f"first {c['start']:.2f} | last {c['end']:.2f} | r {c['r']} | zoom {c['zoom']} | edge {c['edge_frames']} | {'PASS' if c['pass'] else 'FAIL'}", fill='black')
    im.save(o['jpg'], quality=85)
print(json.dumps(res))
