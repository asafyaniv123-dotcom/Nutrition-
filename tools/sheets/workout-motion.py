# usage: python -I workout-motion.py <video> [<a> <b>] [--fps=12]   |   python -I workout-motion.py --compare <a.json> <b.json>
#   The motion of one repetition, read the same way from her clip and from one of our demos, so the match is by MOTION and
#   equipment and never by name (Asaf, 15 Dec, VCcar3MA07w: "match by motion and equipment, not by name"; AnYl6Nk9GOA showed why -
#   the library says 'Floor-to-Crunch, Hands Behind Head' where she says 'CRUNCH'). MediaPipe over [a, b] (default: the whole file):
#     posture   standing / floor (hips over ankles and shoulders over hips, in most frames)
#     rom       the 5-95 percentile span of knee, hip, elbow and shoulder (the larger side), a 5-frame median first
#     moving    the joints whose span is 20 deg or more
#     overhead  share of frames with a wrist above the nose (presses, snatches, halos)
#     one_side  |left - right| / larger, over the elbow and shoulder spans: near 1 = one arm works (a one-arm row, a snatch)
#     together  median wrist-to-wrist distance / torso length: under 0.35 = both hands on one thing (a goblet, a two-hand swing)
#   --compare prints {same, close, why}: 'same' needs the same posture, the moving joints overlapping by half or more (Jaccard),
#   and the same overhead / one-side / together classes; 'close' needs the posture and a third of the joints. Prints JSON.
import sys, os, json, subprocess
import numpy as np
a_ = [x for x in sys.argv[1:] if not x.startswith('--')]; o = dict((x[2:] + '=').split('=')[:2] for x in sys.argv[1:] if x.startswith('--'))

def classes(m):
    return {'overhead': m['overhead'] >= 0.2, 'one_side': m['one_side'] >= 0.5, 'together': m['together'] < 0.35}

if 'compare' in o:
    A, B = [json.load(open(f, encoding='utf-8')) for f in a_[:2]]
    if A.get('error') or B.get('error'): print(json.dumps({'same': False, 'close': False, 'why': [A.get('error') or B.get('error')]})); sys.exit(0)
    sa, sb = set(A['moving']), set(B['moving']); jac = len(sa & sb) / (len(sa | sb) or 1)
    ca, cb = classes(A), classes(B); why = []
    if A['posture'] != B['posture']: why.append(f"posture {A['posture']} / {B['posture']}")
    if jac < 0.5: why.append(f"moving {sorted(sa)} / {sorted(sb)}")
    for j in sa | sb:   # a goblet squat and a swing both move knee and hip; the swing's shoulder travels 50 deg, the squat's 5
        x, y = A['rom'][j], B['rom'][j]
        if abs(x - y) > max(20, 0.35 * max(x, y)): why.append(f"{j} {x:.0f} / {y:.0f} deg")
    for k in ca:
        if ca[k] != cb[k]: why.append(f"{k} {ca[k]} / {cb[k]}")
    # close: the same posture and overhead class, a third of the moving joints, at most one joint's range off (VCcar3MA07w: the Turkish
    #   get-up was 'close' to a row, a press and an upright row on joints alone)
    nrom = sum(1 for w in why if w.endswith(' deg'))
    close = A['posture'] == B['posture'] and jac >= 0.34 and ca['overhead'] == cb['overhead'] and nrom <= 1
    print(json.dumps({'same': not why, 'close': close, 'jaccard': round(jac, 2), 'why': why})); sys.exit(0)

src = a_[0]
info = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', src],
                                 capture_output=True, text=True, check=True).stdout)
VW, VH = info['streams'][0]['width'], info['streams'][0]['height']; DUR = float(info['format']['duration'])
A, B = (float(a_[1]), float(a_[2])) if len(a_) >= 3 else (0.0, DUR)
FPS = float(o.get('fps') or 12); PH = 360; PW = int(VW * PH / VH) // 2 * 2
raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{A:.3f}', '-t', f'{B - A:.3f}', '-i', src, '-vf', f'fps={FPS},scale={PW}:{PH}',
                      '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
lm = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=os.environ['TEMP'] + '/mp/pose.task'),
                                                                               running_mode=vision.RunningMode.IMAGE))
P = []
for f in np.frombuffer(raw, np.uint8).reshape(-1, PH, PW, 3):
    q = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(f))).pose_landmarks
    if q: P.append(np.array([[p.x * PW / PH, p.y, p.visibility] for p in q[0]]))   # x in the same unit as y
if len(P) < 4: print(json.dumps({'src': src, 'window': [A, B], 'error': f'pose read in {len(P)} frames'})); sys.exit(0)

def ang(q, a, b, c):
    u, v = q[a, :2] - q[b, :2], q[c, :2] - q[b, :2]
    return float(np.degrees(np.arccos(np.clip(np.dot(u, v) / (np.linalg.norm(u) * np.linalg.norm(v) + 1e-9), -1, 1))))
def span(t):
    v = np.array([ang(q, *t) for q in P]); v = np.array([np.median(v[max(0, i - 2):i + 3]) for i in range(len(v))])
    return float(np.percentile(v, 95) - np.percentile(v, 5))
SIDES = {'knee': [(23, 25, 27), (24, 26, 28)], 'hip': [(11, 23, 25), (12, 24, 26)], 'elbow': [(11, 13, 15), (12, 14, 16)],
         'shoulder': [(13, 11, 23), (14, 12, 24)]}
sp = {k: [span(t) for t in v] for k, v in SIDES.items()}
rom = {k: round(max(v), 1) for k, v in sp.items()}
arm = [sp['elbow'][0] + sp['shoulder'][0], sp['elbow'][1] + sp['shoulder'][1]]
one_side = abs(arm[0] - arm[1]) / (max(arm) or 1e-6)
def standing(q):
    tl = np.linalg.norm((q[11, :2] + q[12, :2]) / 2 - (q[23, :2] + q[24, :2]) / 2) or 1e-6
    hipy, shy, anky = (q[23, 1] + q[24, 1]) / 2, (q[11, 1] + q[12, 1]) / 2, (q[27, 1] + q[28, 1]) / 2
    return hipy < anky - 0.6 * tl   # a hinge (RDL, bent-over row) is standing too
overhead = float(np.mean([min(q[15, 1], q[16, 1]) < q[0, 1] for q in P]))
# by the torso, not the shoulder width: seen from the side the shoulders are narrow and a two-hand swing read 0.7 (x167)
tl = np.median([np.linalg.norm((q[11, :2] + q[12, :2]) / 2 - (q[23, :2] + q[24, :2]) / 2) for q in P]) or 1e-6
together = float(np.median([np.linalg.norm(q[15, :2] - q[16, :2]) for q in P]) / tl)
print(json.dumps({'src': src, 'window': [round(A, 2), round(B, 2)], 'frames': len(P), 'posture': 'standing' if np.mean([standing(q) for q in P]) >= 0.5 else 'floor',
                  'rom': rom, 'moving': [k for k, v in rom.items() if v >= 20], 'overhead': round(overhead, 2), 'one_side': round(float(one_side), 2),
                  'together': round(together, 2)}))
