# usage: python -I ve-pose-check.py <sent-clip.mp4> <edit.mp4> [--n=6] [--limit=25] [--slack=0.25] [--rom=0.7] [--vis=0.2] [--pair=min|max] [--json=<out.json>]
#   Does the video edit do the trainer's movement? A number, not an eye (Asaf, 13 Dec: on 3guGRzS1oLA the eye passed #5 with
#   straight legs for bent knees, and #8 came back as a V-sit that is not in the source). MediaPipe pose on the clip that was SENT
#   and on the result, both read at 10 fps (kling keeps the clip's timing, so second t of one is second t of the other; the
#   result is read only up to the sent length, its paid tail is a hold). Four tests, any one fails the clip:
#   1. ANGLES at n moments: knee (hip-knee-ankle), hip (shoulder-hip-knee), elbow (shoulder-elbow-wrist), shoulder
#      (hip-shoulder-elbow), each SIGNED - the bend measured from straight, with the side it bends to in the picture (14 Dec,
#      Asaf: #90 and #91 bent the knees the opposite way and an unsigned angle passed them; #59 sank barely at all and the
#      elbow was not read) - the two sides matched as --pair says (below); and trunk,
#      the shoulders-mid to hips-mid line against the horizontal. The largest difference over --limit degrees = FAIL.
#      --slack=0.25: the result is read at t and t +- slack and the closest counts (#23: the same movement ~0.2 s early).
#   2. RANGE: every joint that moves 20+ degrees in the trainer's clip must move at least --rom (70%) of it in the result
#      (#59: the elbows bend a little where hers bend a lot). Read over every frame, not the n moments, so the extremes count.
#   3. FACING: front, profile or back, from the shoulder and hip width against the torso length (profile under 0.45) and which
#      shoulder is on which side; the result must face like the trainer at most moments (#33: the figure turned to the camera
#      while she stood in profile). Front and back count as one (a faceless figure has no front MediaPipe can trust).
#   --vis=0.2: a limb counts only where MediaPipe's visibility of all three points is at least this. --pair=min: a joint's
#   difference is that of the BEST-matching pair of sides (a faceless figure has no left/right, and in profile the far limb
#   is guessed and swings); an error on both sides - #90 and #91, both knees bent the wrong way - still shows.
#   Tuned 14 Dec on 3guGRzS1oLA from a landmark cache ($TEMP/ve-pose-cache, MediaPipe runs once per clip): the four Asaf
#   rejected by eye (33, 59, 90, 91) all FAIL, as do 21 and 44; of the 27 he approved, 14, 53, 87, 92 also fail (flagged,
#   the eye decides). vis 0.5 passed #90 (its knees were unseen in the result, so nothing was compared); vis 0 or
#   --pair=max failed 9-12 approved clips on a hidden far arm. --slack 0.4 and --limit 30 changed nothing.
#   A moment where either side finds no body is skipped and counted; fewer than half the moments read = FAIL ("unread").
#   When the TRAINER is misread (Asaf, 14 Dec, BOSU #6 and #7: lying back over the dome, hands behind the head, MediaPipe
#   swapped her arms and read an elbow range of 220 degrees - the figure was right and the check failed it):
#   JUMPS - a trainer joint that jumps more than --jump (60) degrees from its neighbouring frames is a misreading of
#   that frame (against the medoid of the same side within 0.3 s - see dejump); it is not compared and does not count in her
#   range. IMPOSSIBLE - a trainer knee, hip or elbow whose range is still above --maxrom (180: none of them bends more than
#   that from straight; the shoulder can, an arm swept overhead) after the filter: the clip is not failed but marked
#   "eye" - for Asaf's eye. Only a real "fail" counts toward two failures in a row; "eye" does not.
#   MOVING (Asaf, 14 Dec): --moving=hip,knee - the joints that move, written on the clips page before production. Range is
#   required only from them (from 10 degrees); a held joint's range is noise (BOSU 10: knee 26/40, 12: knee 8/29, knees still).
#   With --moving from 3guGRzS1oLA/moving.json the six must-fail clips still fail (90 now on hip 0/16); BOSU 10 and 12 pass.
#   SHOULDER UNREAD (14 Dec, hands behind the head): see SHVIS below - not compared, and the clip is "eye" at best. After it:
#   must-fail 6/6 still fail (shoulder read 0.5-1.0); BOSU 9 (0.4) -> eye; 8 (0.49) still fails on knee range.
#   Tested after the change on the clips that must fail - 3guGRzS1oLA 33, 44, 59, 90, 91, 21 - all still fail.
#   Two versions were wrong first: shoulder in IMPOSSIBLE turned 33 (194) and 21 (221) into "eye"; pooling both sides
#   failed BOSU 14 (approved) at 69. Now: must-fail 6/6 fail; BOSU 1, 4, 14 pass; 6 fails 37, 7 fails 162 at 3.67 s - a
#   misread there lasting several frames at the clip's end, which no neighbour test can tell from a real move. Both were
#   approved by Asaf's eye: the check flags, the eye decides.
import sys, os, subprocess, json, math, re
import numpy as np
FF = os.environ['TEMP'] + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe'
args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = dict((a[2:] + '=').split('=')[:2] for a in sys.argv[1:] if a.startswith('--'))
src, res = args[0], args[1]
N = int(opt.get('n') or 6); LIM = float(opt.get('limit') or 25)
SL = float(opt.get('slack') if opt.get('slack') not in (None, '') else 0.25); ROM = float(opt.get('rom') or 0.7)
FPS = 10
VIS = float(opt.get('vis') if opt.get('vis') not in (None, '') else 0.2)
PAIR = opt.get('pair') or 'min'
MOVING = [x for x in (opt.get('moving') or '').split(',') if x]   # declared before production: the joints that move
JUMP = float(opt.get('jump') or 60); MAXROM = float(opt.get('maxrom') or 180)
def dur(f):
    return float(sum(float(x) * 60 ** i for i, x in enumerate(reversed(re.search(r'Duration: ([\d:.]+)', subprocess.run([FF, '-i', f], capture_output=True, text=True).stderr).group(1).split(':')))))
L = dur(src)
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
lm = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=os.environ['TEMP'] + '/mp/pose.task'), running_mode=vision.RunningMode.IMAGE))
def frames(f, length):
    w, h = map(int, re.search(r', (\d{2,5})x(\d{2,5})', subprocess.run([FF, '-i', f], capture_output=True, text=True).stderr).groups())
    raw = subprocess.run([FF, '-v', 'error', '-t', f'{length:.3f}', '-i', f, '-vf', f'fps={FPS}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    n = len(raw) // (w * h * 3)
    return [np.frombuffer(raw, np.uint8, w * h * 3, i * w * h * 3).reshape(h, w, 3) for i in range(n)]
def flex(a, b, c):
    """bend at b from straight, signed by the side it bends to in the picture"""
    v1, v2 = b - a, c - b
    u = math.degrees(math.acos(max(-1, min(1, float(v1 @ v2) / (np.linalg.norm(v1) * np.linalg.norm(v2) + 1e-9)))))
    s = v1[0] * v2[1] - v1[1] * v2[0]
    return u if s >= 0 else -u
def detect(img):
    q = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(img))).pose_landmarks
    if not q: return None
    h, w = img.shape[:2]
    return {i: [q[0][i].x * w, q[0][i].y * h, q[0][i].visibility] for i in (11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28)}
def landmarks(f, length):
    """MediaPipe once per video: the points are cached beside the clip's name in $TEMP, so a rule can be tuned on 40 clips
    in seconds instead of re-reading every frame"""
    st = os.stat(f)
    key = re.sub(r'[^\w.-]', '_', os.path.abspath(f))[-120:] + f'-{st.st_size}-{int(st.st_mtime)}-{length:.2f}.json'
    cd = os.environ['TEMP'] + '/ve-pose-cache'; os.makedirs(cd, exist_ok=True); cp = cd + '/' + key
    if os.path.exists(cp): return [None if x is None else {int(k): v for k, v in x.items()} for x in json.load(open(cp))]
    out = [detect(img) for img in frames(f, length)]
    json.dump(out, open(cp, 'w')); return out
def angles(L0):
    if L0 is None: return None
    P = {i: np.array(L0[i][:2]) for i in L0}
    V = {i: L0[i][2] for i in L0}
    # a side counts only where MediaPipe sees all three points: in profile the far limbs are guessed, and on a faceless
    # figure the guess swings (14 Dec: 17 clips Asaf had approved failed on a hidden arm before this)
    def side(a, b, c):
        return flex(P[a], P[b], P[c]) if min(V[a], V[b], V[c]) >= VIS else None
    o = {'knee': [side(23, 25, 27), side(24, 26, 28)], 'hip': [side(11, 23, 25), side(12, 24, 26)],
         'elbow': [side(11, 13, 15), side(12, 14, 16)], 'shoulder': [side(23, 11, 13), side(24, 12, 14)]}
    sm, hm = (P[11] + P[12]) / 2, (P[23] + P[24]) / 2
    d = sm - hm
    o['trunk'] = math.degrees(math.atan2(-d[1], abs(d[0])))   # 90 = upright, 0 = lying, negative = head below hips
    tl = np.linalg.norm(d) + 1e-9
    wid = (np.linalg.norm(P[11] - P[12]) + np.linalg.norm(P[23] - P[24])) / 2 / tl
    # facing: profile when narrow; otherwise front when her left shoulder (11) is on the picture's right of her right one,
    # measured across the body axis so that it holds lying down as well as standing
    side = (P[11] - P[12]) @ np.array([d[1], -d[0]]) / tl
    o['facing'] = 'profile' if wid < 0.45 else ('front' if side > 0 else 'back')
    o['width'] = wid
    return o
J = ('knee', 'hip', 'elbow', 'shoulder')
wrap = lambda x: min(abs(x) % 360, 360 - abs(x) % 360)   # +170 and -170 are one full fold seen from two sides, 20 apart
def pairdiff(p, q):
    """the two sides matched the way that fits best (no left/right on a faceless figure); a side only one of them sees is
    compared with the nearest side the other sees; nothing seen on either = 0"""
    p = [x for x in p if x is not None]; q = [x for x in q if x is not None]
    if not p or not q: return 0.0
    if PAIR == 'min': return min(wrap(x - y) for x in p for y in q)
    if len(p) == 2 and len(q) == 2:
        return min(max(wrap(p[0] - q[0]), wrap(p[1] - q[1])), max(wrap(p[0] - q[1]), wrap(p[1] - q[0])))
    short, long_ = (p, q) if len(p) <= len(q) else (q, p)
    return max(min(wrap(x - y) for y in long_) for x in short)
LA = landmarks(src, L)
A = [angles(x) for x in LA]
def dejump(S, win=3):
    """a trainer reading more than JUMP from what the SAME side of the same joint reads around it (+-win frames, 0.3 s,
    summarised by its medoid on the circle) is a misread. Per side, never pooled: in a side-lying lift the two legs differ
    by 90 for real (pooling them dropped 41 good readings on BOSU 14). A window, not the two nearest readings, so a misread
    at the first or last moment is caught too (#7's 3.67 s)."""
    dropped = 0
    for j in ('knee', 'hip', 'elbow', 'shoulder'):
        for k in (0, 1):
            v = [x[j][k] if x is not None else None for x in S]
            bad = []
            for i, here in enumerate(v):
                if here is None: continue
                pool = [w for w in v[max(0, i - win):i + win + 1] if w is not None]
                if len(pool) < 3: continue
                med = min(pool, key=lambda c: sum(wrap(c - d) for d in pool))
                if wrap(here - med) > JUMP: bad.append(i)
            for i in bad: S[i][j][k] = None
            dropped += len(bad)
    return dropped
JUMPS = dejump(A)
# hands behind the head (Asaf, 14 Dec, BOSU #9): the trainer's shoulder is barely read - the elbow hides it. Below --shvis (0.45)
# of her frames x sides read, the shoulder is not compared at all and a clip that passes everything else is "eye", not "pass":
# nobody checked the arms. Knee, hip and elbow range stay mandatory.
SHVIS = float(opt.get('shvis') or 0.45)   # a profile hides the far shoulder: 0.5 is normal (33, 90, 91, BOSU 1, 6, 7); 9 read 0.4
_sh = [x['shoulder'][k] for x in A if x is not None for k in (0, 1)]
SHREAD = (sum(v is not None for v in _sh) / len(_sh)) if _sh else 0.0
SHOFF = SHREAD < SHVIS
LB = landmarks(res, L + SL)
B = [angles(x) for x in LB]
def at(seq, t):
    i = min(len(seq) - 1, max(0, int(round(t * FPS))))
    return seq[i]
rows, worst, fails = [], 0.0, []
for k in range(N):
    t = L * (k + 0.5) / N
    a = at(A, t)
    best = None
    for tt in ([t] if SL <= 0 else [t, max(0.0, t - SL), min(L, t + SL)]):
        bb = at(B, tt)
        if a is None or bb is None: continue
        dd = {j: pairdiff(a[j], bb[j]) for j in J}
        dd['trunk'] = abs(a['trunk'] - bb['trunk'])
        m = max(v for j2, v in dd.items() if not (SHOFF and j2 == 'shoulder'))
        if best is None or m < best[0]: best = (m, dd, bb)
    if best is None:
        rows.append({'t': round(t, 2), 'read': False}); continue
    m, dd, b = best; worst = max(worst, m)
    rnd = lambda x: {k2: ([None if v is None else round(v) for v in x[k2]] if isinstance(x[k2], list) else (x[k2] if isinstance(x[k2], str) else round(x[k2], 2 if k2 == 'width' else 0))) for k2 in x}
    rows.append({'t': round(t, 2), 'read': True, **{j: round(v) for j, v in dd.items()},
                 'facing': [a['facing'], b['facing']], 'src': rnd(a), 'res': rnd(b)})
read = sum(r['read'] for r in rows)
if worst > LIM: fails.append(f'angle {round(worst)}')
# range: per joint, each side on its own (MediaPipe's label is steady within one clip), the larger of the two sides
rom = {}
def span(seq, j, k=None):
    v = [x[j] if k is None else x[j][k] for x in seq if x is not None]
    v = [x for x in v if x is not None]
    if len(v) < 3: return 0.0
    if j == 'trunk': return max(v) - min(v)
    v = sorted(v); gaps = [b - a for a, b in zip(v, v[1:])] + [v[0] + 360 - v[-1]]
    return 360 - max(gaps)   # circular: a fold that crosses +-180 is a small span, not 340
BB = B[:int(L * FPS) + 1]
for j in J + ('trunk',):
    if SHOFF and j == 'shoulder': continue
    a_s = span(A, j) if j == 'trunk' else max(span(A, j, 0), span(A, j, 1))
    b_s = span(BB, j) if j == 'trunk' else max(span(BB, j, 0), span(BB, j, 1))
    rom[j] = [round(a_s), round(b_s)]
    # with --moving, range is required only from the declared joints, and from 10 not 20: the 20 floor only guessed whether a
    # joint moves at all; a declared one does (3gu 90: her hip lifts 16, the result's 0 - a real miss the guess let through)
    need = (j in MOVING and a_s >= 10) if MOVING else a_s >= 20
    if need and b_s < ROM * a_s: fails.append(f'range {j} {round(b_s)}/{round(a_s)}')
# facing: majority of read moments must agree
fr = [r for r in rows if r['read']]
# front and back are one class: the figure has no face, so which shoulder MediaPipe calls left is a guess on it (14 Dec, BOSU
# #14: the figure lay exactly like the trainer, chest to the camera, and read 'front' against her 'back'). What is compared is
# profile against facing the camera, which is what #33 got wrong (profile -> back) and still fails on.
cls = lambda f: 'profile' if f == 'profile' else 'open'
mism = sum(1 for r in fr if cls(r['facing'][0]) != cls(r['facing'][1]))
if fr and mism > len(fr) / 2: fails.append('facing ' + '/'.join(sorted({f'{r["facing"][0]}->{r["facing"][1]}' for r in fr if cls(r['facing'][0]) != cls(r['facing'][1])})))
# 5. POSTURE along every frame (17 Dec, L-l100-w1 result 20) - see tools/patches/pose-posture.mjs
LIFT = float(opt.get('lift') or 0.15); TALL = float(opt.get('trunkall') or 12); RUN = int(opt.get('run') or 3); TRUN = int(opt.get('trunkrun') or 6)
TSL = float(opt.get('tslack') or 0.5); SLIFT = float(opt.get('steadylift') or 0.15); STRUNK = float(opt.get('steadytrunk') or 15)   # see the header
WIN = [float(x) for x in opt['window'].split(',')] if opt.get('window') else [0.0, L]   # the LOOP's window in the result (loop.json keep)
def lift(L0):
    if L0 is None: return None
    P = {i: np.array(L0[i][:2]) for i in L0}; V = {i: L0[i][2] for i in L0}
    sm, am = (P[11] + P[12]) / 2, (P[27] + P[28]) / 2
    bl = np.linalg.norm(sm - am)
    if bl < 1e-6: return None
    low = max(P[i][1] for i in (15, 16, 25, 26, 27, 28, 23, 24) if V[i] >= VIS or i in (23, 24))
    return float((low - sm[1]) / bl)
AL, BL = [lift(x) for x in LA], [lift(x) for x in LB]
pl, pt, rl, rt = [], [], [], []   # differences, and the result's own values (for steadiness)   # per result frame in the window: the difference from her at t +- slack (closest), None = unread
for k in range(len(B)):
    t = k / FPS
    if t < WIN[0] - 1e-6 or t > WIN[1] + 1e-6 or t > L + SL: continue
    hs = [int(round(tt * FPS)) for tt in ([t] if SL <= 0 else [t, max(0.0, t - SL), min(L, t + SL)])]
    hs = [i for i in hs if 0 <= i < len(A)]
    v = [abs(AL[i] - BL[k]) for i in hs if AL[i] is not None and BL[k] is not None]; pl.append(min(v) if v else None); rl.append(BL[k])
    ht = [int(round(tt * FPS)) for tt in np.arange(max(0.0, t - TSL), min(L, t + TSL) + 1e-6, 1 / FPS)]
    v = [abs(A[i]['trunk'] - B[k]['trunk']) for i in ht if 0 <= i < len(A) and A[i] is not None and B[k] is not None]; pt.append(min(v) if v else None); rt.append(B[k]['trunk'] if B[k] is not None else None)
def longest(seq, lim, own, steady):
    """the longest run of frames over lim during which the result's OWN value stays within steady of the run's values: a posture
    held differently (20: trunk 9, 6, 7, 9 against her 20) - not a misreading that jumps (the ball, 48, 42, 38, 61, 89)"""
    best, run = 0, []
    for x, o in zip(seq, own):
        if x is None or x <= lim or o is None: run = []; continue
        run.append(o)
        while run and max(run) - min(run) > steady: run.pop(0)
        best = max(best, len(run))
    return best
mx = lambda q: round(max([x for x in q if x is not None]), 2) if any(x is not None for x in q) else None
posture = {'window': [round(WIN[0], 2), round(WIN[1], 2)], 'frames': len(pl), 'lift_max': mx(pl), 'lift_run': longest(pl, LIFT, rl, SLIFT), 'trunk_max': mx(pt), 'trunk_run': longest(pt, TALL, rt, STRUNK)}
# a run of RUN frames (0.3 s) over the limit fails: one misread frame cannot, a posture held for a stretch does
if posture['lift_run'] >= RUN: fails.append(f"posture: shoulders' height off hers for {posture['lift_run']} frames (up to {posture['lift_max']} of body length)")
if posture['trunk_run'] >= TRUN: fails.append(f"posture: trunk off hers for {posture['trunk_run']} frames (up to {posture['trunk_max']} deg)")
impossible = [f'{j} {rom[j][0]}' for j in ('knee', 'hip', 'elbow') if rom[j][0] > MAXROM]   # not the shoulder: an arm swept overhead passes 180 (3guGRzS1oLA 33, 21)
verdict = 'unread' if read < N / 2 else ('fail' if fails else 'pass')
if verdict == 'fail' and impossible: verdict = 'eye'
if verdict == 'pass' and SHOFF: verdict = 'eye'   # the shoulder was not checked: Asaf's eye decides; does not count toward the stop rule   # the trainer's reading cannot be trusted: Asaf's eye decides
out = {'verdict': verdict, 'worst': round(worst), 'limit': LIM, 'read': read, 'n': N, 'len': round(L, 2), 'why': fails, 'rom': rom,
       'facing_mismatch': mism, 'jumps_dropped': JUMPS, 'trainer_impossible': impossible, 'shoulder_read': round(SHREAD, 2), 'moving': MOVING, 'posture': posture, 'moments': rows}
if opt.get('json'): open(opt['json'], 'w').write(json.dumps(out, indent=1))
print(json.dumps({k: out[k] for k in ('verdict', 'worst', 'read', 'n', 'why', 'jumps_dropped', 'trainer_impossible', 'shoulder_read', 'posture')}), ' '.join(f"{r['t']}:{max(r[j] for j in J + ('trunk',)) if r['read'] else '-'}" for r in rows))
