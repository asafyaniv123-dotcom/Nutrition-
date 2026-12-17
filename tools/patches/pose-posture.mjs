// usage: node tools/patches/pose-posture.mjs [--reverse]
// ve-pose-check.py, test 5 POSTURE (Asaf, 17 Dec 18:25, result 20 of L-l100-w1: "הדמות שלנו קורסת אל תוך הכתף של עצמה כשהמתאמנת עומדת
//   זקופה"). She lay on her side propped on a STRAIGHT arm, shoulder high above the mat; the figure lay on its shoulder. The angle test
//   passed it at 15/25: it compares six moments, and the trunk LINE had the same slope in both (her 18-20, ours 8-9). What differed was
//   how high the shoulders stand above the floor, which nothing measured. Now, along EVERY frame (not six moments):
//   lift  = (the body's lowest point - the shoulders' mid) / body length (shoulders' mid to ankles' mid), in the picture;
//   trunk = the existing trunk angle against the horizontal.
//   Two misreadings found on 43 earlier results before this was trusted (five Asaf had approved failed): on a ball MediaPipe guesses
//   and the result's trunk jumps frame to frame (48, 42, 38, 61, 89) - visibility cannot tell it (shoulders read 1.00 either way), so a
//   run counts only while the result HOLDS its value (--steadylift 0.15, --steadytrunk 15 deg); and a fast hinge the model plays
//   0.4 s late - the trunk is matched within --tslack (0.5 s). What fails is a posture held differently, which is what 20 was.
//   Calibrated 17 Dec on 47 results whose answers are known: the height (lift) fails at a held run of --run 3 frames, the trunk at
//   --trunkrun 6 (0.6 s) - a kettlebell swing the model hinges a little less for 4-5 frames (VCcar3MA07w 2, 9) was approved by eye.
//   Then: 20 fails (height, 14 frames), opex 18 fails (trunk, 16), swissball 1 fails; 8, 12, 21 and every other approved one pass
//   except the two over a ball, which workout-after.mjs sends to the eye (post-posture.mjs).
//   --window=s,e: only the LOOP's frames (loop.json keep) - the loop is what he sees, and 20's loop came from the collapsed half while
//   the edit's second half sat exactly like her. Each result frame against hers at t +- slack (the closest counts); a run of --run (3)
//   frames, 0.3 s, over --lift (0.15 of body length) or --trunkall (12 deg) fails. Not a median: a median of a half-collapsed edit is 0.
import fs from 'node:fs';
const F = 'tools/sheets/ve-pose-check.py', REV = process.argv.includes('--reverse');
const P = [
  [`A = [angles(x) for x in landmarks(src, L)]\n`, `LA = landmarks(src, L)\nA = [angles(x) for x in LA]\n`],
  [`B = [angles(x) for x in landmarks(res, L + SL)]\n`, `LB = landmarks(res, L + SL)\nB = [angles(x) for x in LB]\n`],
  [`impossible = [f'{j} {rom[j][0]}'`, `# 5. POSTURE along every frame (17 Dec, L-l100-w1 result 20) - see tools/patches/pose-posture.mjs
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
impossible = [f'{j} {rom[j][0]}'`],
  [`'shoulder_read': round(SHREAD, 2), 'moving': MOVING, 'moments': rows}`, `'shoulder_read': round(SHREAD, 2), 'moving': MOVING, 'posture': posture, 'moments': rows}`],
  [`for k in ('verdict', 'worst', 'read', 'n', 'why', 'jumps_dropped', 'trainer_impossible', 'shoulder_read')}`, `for k in ('verdict', 'worst', 'read', 'n', 'why', 'jumps_dropped', 'trainer_impossible', 'shoulder_read', 'posture')}`],
];
let s = fs.readFileSync(F, 'utf8'); const NL = s.includes('\r\n') ? '\r\n' : '\n';   // a checkout may be CRLF (core.autocrlf)
for (const [a, b] of P) { const [x, y] = (REV ? [b, a] : [a, b]).map((z) => z.replace(/\r?\n/g, NL)); const k = s.split(x).length - 1; if (k !== 1) throw new Error(`anchor x${k}: ${x.slice(0, 60)}`); s = s.replace(x, () => y); }
fs.writeFileSync(F, s); console.log(REV ? 'reversed' : 'applied', P.length);
