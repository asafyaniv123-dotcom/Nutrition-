# usage: python -I workout-scan.py <light.mp4> <out.json> [--sheet=<labels.jpg>] [--probe=24] [--cache=<file.npz>]   - stage "scan" of workout.mjs (Asaf, 15 Dec)
#   Reads a whole workout video ONCE, on the light copy, free, and writes what every later stage needs:
#   1. camera cuts - grey 160x90 difference between neighbouring frames > 22, at 10 fps (the skill's number, shots.py);
#   2. the on-screen text, found rather than told: full OCR (rapidocr) on --probe frames spread over the video, every box
#      clustered by where it sits; a place that carries text in 3+ probes is an overlay REGION - 'label' when it reads as words,
#      'timer' when it reads as digits. The biggest-lettered label region is the move's name; a smaller one is the next move;
#   3. thin bars (a progress bar and its grey track, which slipped past twice on 15 Dec): a long thin component of persistent
#      edges in the outer band of the frame - over-covering a wall is harmless (the room becomes dark anyway), missing a bar is not;
#   4. segments - the name region's edge mask at 1 fps, split where more than 35% of it changes and stays changed for 3 s; each
#      segment's name is read once by OCR on that region alone. A segment whose name says REST / BREAK / GET READY is rest.
#   --sheet writes every segment's name crop with its time, for the eye (the skill: the name comes from the screen, not memory).
import sys, os, json, subprocess, re
import numpy as np, cv2
a_ = [x for x in sys.argv[1:] if not x.startswith('--')]; o = dict((x[2:] + '=').split('=')[:2] for x in sys.argv[1:] if x.startswith('--'))
src, out = a_[0], a_[1]; NPROBE = int(o.get('probe') or 24)
pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height:format=duration',
                                '-of', 'json', src], capture_output=True, text=True, check=True).stdout)
VW, VH = pr['streams'][0]['width'], pr['streams'][0]['height']; DUR = float(pr['format']['duration'])

def frames(fps, w, h, gray, t0=0.0, t1=None):
    ch = 1 if gray else 3
    args = ['ffmpeg', '-v', 'error', '-ss', f'{t0:.2f}'] + (['-t', f'{t1 - t0:.2f}'] if t1 else []) + ['-i', src, '-vf',
            f'fps={fps},scale={w}:{h}' + (',format=gray' if gray else ''), '-f', 'rawvideo', '-pix_fmt', 'gray' if gray else 'bgr24', '-']
    p = subprocess.Popen(args, stdout=subprocess.PIPE); n = w * h * ch
    while True:
        b = p.stdout.read(n)
        if len(b) < n: break
        yield np.frombuffer(b, np.uint8).reshape(h, w) if gray else np.frombuffer(b, np.uint8).reshape(h, w, 3)
    p.wait()

# 2. text regions from OCR probes, at 960 px wide
from rapidocr_onnxruntime import RapidOCR
ocr = RapidOCR(); OW = 960; OH = int(VH * OW / VW) // 2 * 2
def grab(t):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.2f}', '-i', src, '-frames:v', '1', '-vf', f'scale={OW}:{OH}', '-f', 'rawvideo',
                        '-pix_fmt', 'bgr24', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.uint8).reshape(OH, OW, 3)
PCACHE = (o.get('cache') or '') + '.probes.json'
boxes = json.load(open(PCACHE)) if o.get('cache') and os.path.exists(PCACHE) else []
for i in ([] if boxes else range(NPROBE)):
    t = DUR * (i + 0.5) / NPROBE
    r, _ = ocr(grab(t))
    for q, txt, conf in (r or []):
        q = np.array(q); x0, y0 = q.min(0); x1, y1 = q.max(0)
        if conf < 0.6 or len(txt.strip()) < 1: continue
        boxes.append({'t': round(t, 1), 'box': [float(x0), float(y0), float(x1), float(y1)], 'text': txt, 'h': float(y1 - y0)})
if o.get('cache'): json.dump(boxes, open(PCACHE, 'w'))
regions = []
isdig = lambda t: bool(re.fullmatch(r'[\d:\s.]+', t))
for b in boxes:            # greedy clustering: a box joins a region it overlaps (after the region is grown by half a line); digits
    x0, y0, x1, y1 = b['box']  #   join only digits and words only words - VCcar3MA07w's timer sat beside its label and vanished into it
    for R in regions:
        X0, Y0, X1, Y1 = R['box']; m = R['h'] * 0.6
        if isdig(b['text']) != isdig(R['items'][0]['text']): continue
        if x0 < X1 + m and x1 > X0 - m and y0 < Y1 + m and y1 > Y0 - m:
            R['box'] = [min(X0, x0), min(Y0, y0), max(X1, x1), max(Y1, y1)]; R['items'].append(b); R['h'] = max(R['h'], b['h']); break
    else: regions.append({'box': list(b['box']), 'items': [b], 'h': b['h']})
REG = []
for R in regions:
    ts = sorted(set(b['t'] for b in R['items']))
    if len(ts) < 3: continue
    digits = sum(bool(re.fullmatch(r'[\d:\s.]+', b['text'])) for b in R['items'])
    norm = lambda t: re.sub(r'[^A-Z0-9]', '', t.upper())
    distinct = len(set(norm(b['text']) for b in R['items']))
    kind = 'timer' if digits > len(R['items']) / 2 else 'static' if distinct == 1 else 'label'   # static: a logo, the same every time
    REG.append({'kind': kind, 'box': [round(v, 1) for v in R['box']], 'hits': len(ts), 'h': round(float(np.median([b['h'] for b in R['items'] if not re.fullmatch(r'[\d:\s.]+', b['text'])] or [R['h']])), 1),
                'distinct': distinct, 'samples': [b['text'] for b in R['items']][:6],
                'boxes': [[round(v, 1) for v in bb] for bb in sorted(set(tuple(b['box']) for b in R['items']))]})
# the move's name is the label region that changes most often (a logo never changes; 'NXT' changes as often but in smaller letters)
labels = sorted([R for R in REG if R['kind'] == 'label'], key=lambda R: (-R['distinct'], -R['h']))
for i, R in enumerate(labels): R['role'] = 'name' if i == 0 else 'other'

# ONE decode of the whole video, 10 fps, 640 px grey: cuts (160x90), the name region at 1 fps, picture-in-picture at 1 fps,
#   persistent edges every 5 s. (Four separate passes took 4.5 min on a 10-minute 1080p video.)
SW = 640; SH = int(VH * SW / VW) // 2 * 2; s_ = SW / OW
name = labels[0] if labels else None
if name:
    X0, Y0, X1, Y1 = name['box']; pad = name['h'] * 0.5
    nx0, ny0 = int(max(0, (X0 - pad) * s_)), int(max(0, (Y0 - pad) * s_)); nx1, ny1 = int(min(SW, (X1 + pad) * s_)), int(min(SH, (Y1 + pad) * s_))
K7 = np.ones((7, 7), np.uint8)
def ink(g):                 # thin bright strokes only (white top-hat): letters, not a white wall
    return (cv2.morphologyEx(g, cv2.MORPH_TOPHAT, K7) > 50).astype(np.uint8)
def pip_box(g):             # a framed picture inside the picture: a straight-edged rectangle, 3-40% of the frame, not touching its edge
    e = cv2.Canny(g, 50, 150); cs, _ = cv2.findContours(e, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE); best = None
    for c in cs:
        x, y, w, h = cv2.boundingRect(c); A = w * h
        if not (0.03 * SW * SH < A < 0.4 * SW * SH) or x < 1 or y < 1 or x + w > SW - 1 or y + h > SH - 1: continue
        ap = cv2.approxPolyDP(c, 0.02 * cv2.arcLength(c, True), True)
        if len(ap) != 4 or cv2.contourArea(ap) < 0.85 * A: continue
        pts = c[:, 0, :]; gd = cv2.dilate(g, np.ones((3, 3), np.uint8))
        if gd[pts[:, 1], pts[:, 0]].mean() < 185: continue   # a preview is framed by a bright line; a mirror or a door frame is not
        if best is None or A > best[2] * best[3]: best = (x, y, w, h)
    return best
CACHE = o.get('cache')         # the decode is the slow part (24 min on a 41-minute video): kept, so a re-run tunes in seconds
if CACHE and os.path.exists(CACHE):
    z = np.load(CACHE, allow_pickle=True)
    cuts, masks, pipsec, acc, na = list(z['cuts']), list(z['masks']), list(z['pipsec']), z['acc'], int(z['na'])
else:
    cuts, prev, masks, pipsec, acc, na = [], None, [], [], np.zeros((SH, SW), np.float32), 0
    for k, g in enumerate(frames(5, SW, SH, True)):       # 5 fps: a cut is one frame's jump, it shows at 5 as at 10
        sm = cv2.resize(g, (160, 90), interpolation=cv2.INTER_AREA).astype(np.float32)
        if prev is not None and np.abs(sm - prev).mean() > 22: cuts.append(round(k / 5, 1))
        prev = sm
        if k % 5 == 0:
            if name: masks.append(cv2.dilate(ink(g[ny0:ny1, nx0:nx1]), np.ones((3, 3), np.uint8)))
            pipsec.append(pip_box(g))
        if k % 25 == 0: acc += (cv2.Canny(g, 40, 120) > 0); na += 1
    if CACHE: np.savez_compressed(CACHE, cuts=np.array(cuts), masks=np.array(masks, dtype=object), pipsec=np.array(pipsec, dtype=object), acc=acc, na=na)

# thin bars: persistent edges in the outer 22% band, long and thin (a progress bar and its grey track)
pers = ((acc / max(na, 1)) > 0.6).astype(np.uint8)
band = np.zeros_like(pers); bw = int(SH * 0.22); band[:bw] = 1; band[-bw:] = 1; band[:, :int(SW * 0.12)] = 1; band[:, -int(SW * 0.12):] = 1
pers = cv2.dilate(pers * band, np.ones((3, 9), np.uint8))
k, lab, st, _ = cv2.connectedComponentsWithStats(pers)
bars = [[round(x / s_, 1), round(y / s_, 1), round((x + w) / s_, 1), round((y + h) / s_, 1)] for x, y, w, h, a in st[1:] if w > SW * 0.2 and h < SH * 0.05]

# picture-in-picture: the seconds it is on screen (a preview of the next move = setting up, never a range) and where
pips, cur = [], None
for t, b in enumerate(pipsec + [None]):
    if b and cur and abs(b[0] - cur['b'][0]) < 12 and abs(b[1] - cur['b'][1]) < 12: cur['end'] = t + 1; continue
    if cur and cur['end'] - cur['start'] >= 2: pips.append({'start': cur['start'], 'end': cur['end'], 'box': [round(v / s_, 1) for v in (cur['b'][0], cur['b'][1], cur['b'][0] + cur['b'][2], cur['b'][1] + cur['b'][3])]})
    cur = {'start': t, 'end': t + 1, 'b': b} if b else None

# segments by the name region: split where more than 25% of its ink changes and stays changed for 3 s
segs = []
if name and masks:
    def diff(a, b):            # changed ink / the larger ink: 'CRUNCH' -> 'CRUNCH W/ KNEE LIFT' is ~0.5, the same text ~0.01
        i = max(int(a.sum()), int(b.sum()), 1)
        return float((a != b).sum()) / i
    starts = [0]; ref = masks[0]
    for t in range(1, len(masks)):
        if diff(masks[t], ref) > 0.15 and all(diff(masks[min(t + j, len(masks) - 1)], ref) > 0.15 for j in (1, 2)):
            starts.append(t); ref = masks[t]
    starts.append(len(masks))
    FX0, FY0, FX1, FY1 = [int(v / s_ * VW / OW) for v in (nx0, ny0, nx1, ny1)]
    cw, chh = (FX1 - FX0) // 2 * 2, (FY1 - FY0) // 2 * 2
    full = lambda t: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.2f}', '-i', src, '-frames:v', '1', '-vf',
                                     f'crop={cw}:{chh}:{FX0}:{FY0}', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True, check=True).stdout, np.uint8).reshape(chh, cw, 3)
    # pieces whose middles carry the same ink are one segment BEFORE any OCR: a preview window or a flash split them, and OCR
    #   at ~3 s a call is the other slow part
    pieces = [[a, b] for a, b in zip(starts, starts[1:]) if b - a >= 1 and masks[a + (b - a) // 2].sum() >= 20]
    grp = []
    for a, b in pieces:
        if grp and a - grp[-1][1] <= 12 and diff(masks[a + (b - a) // 2], masks[grp[-1][2]]) < 0.15: grp[-1][1] = b
        else: grp.append([a, b, a + (b - a) // 2])
    def read(im):
        r, _ = ocr(im)
        bx = [(np.array(q), t) for q, t, c in (r or []) if not re.fullmatch(r'[\d:\s.]+', t)]
        if not bx: return '', []
        big = max(bx, key=lambda x: np.ptp(x[0][:, 1])); y0, y1 = big[0][:, 1].min(), big[0][:, 1].max()
        on = lambda q: y0 - 2 <= q[:, 1].mean() <= y1 + 2
        line = ' '.join(t for q, t in sorted([x for x in bx if on(x[0])], key=lambda x: x[0][:, 0].min()))
        return line.strip(), [t for q, t in bx if not on(q)]
    for a, b, m in [g for g in grp if g[1] - g[0] >= 3]:   # a short group is a flash; its OCR is 3 s we do not spend
        txt, also = read(full(m))
        segs.append({'start': a, 'end': b, 'text': txt, 'also': also, 'rest': bool(re.search(r'\b(REST|BREAK|GET READY|PAUSE|RECOVER)', ' '.join([txt] + also), re.I)),
                     'cuts': [c for c in cuts if a < c < b], 'pip': [[p['start'], p['end']] for p in pips if p['start'] < b and p['end'] > a]})
    norm = lambda t: re.sub(r'[^A-Z0-9]', '', t.upper().replace('L', 'I'))
    merged = []
    for s in [s for s in segs if s['text'].strip()]:   # (an unreadable piece joins nothing) neighbours that read the same (OCR's spaces and l/I aside) are one segment
        if merged and norm(s['text']) == norm(merged[-1]['text']) and s['start'] - merged[-1]['end'] <= 15:
            merged[-1]['end'] = s['end']; merged[-1]['cuts'] += s['cuts']; merged[-1]['pip'] += s['pip']
        else: merged.append(s)
    segs = merged
    if o.get('sheet') and segs:
        tiles = []
        for s in segs:
            im = cv2.resize(full(s['start'] + (s['end'] - s['start']) / 2), (480, max(20, int(chh * 480 / cw))))
            bar = np.full((22, 480, 3), 255, np.uint8)
            cv2.putText(bar, f"{s['start'] // 60}:{s['start'] % 60:02d}-{s['end'] // 60}:{s['end'] % 60:02d}  {s['text'][:40]}", (4, 16), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 0), 1)
            tiles.append(np.vstack([im, bar]))
        cols = 3; hh = max(t.shape[0] for t in tiles)
        padt = lambda t: np.vstack([t, np.full((hh - t.shape[0], 480, 3), 255, np.uint8)])
        rows = [tiles[i:i + cols] for i in range(0, len(tiles), cols)]
        sheet = np.vstack([np.hstack([padt(t) for t in r] + [np.full((hh, 480, 3), 255, np.uint8)] * (cols - len(r))) for r in rows])
        cv2.imwrite(o['sheet'], sheet, [cv2.IMWRITE_JPEG_QUALITY, 82])

# 5. a ring timer, when the name label gives no structure (VCcar3MA07w, Caroline Girvan, 15 Dec): nothing names the move while she
#    works - the name shows in the rest before it ('NEXT ...') or as a caption at its start; what marks every set is the ring round
#    the timer's digits, which fills over the set and empties at the next. The annulus is found, not told: the ring of radii round
#    the digits whose dark (or bright) share moves the most. A set = a stretch where the fill rises, cut where it drops by 40% of its
#    peak; a stretch of 3 s+ with no fill is rest. Each set's name: OCR on 3 frames (3 s before, 1.5 and 4 s after its start), the
#    tallest text that is not the timer, a static logo, NEXT / UP NEXT / NOW, or 'FOR 30 SECONDS'.
def ring_segments(timer):
    # the centre is where the digits USUALLY are (the median box), not the region's union: VCcar3MA07w's opening '15 MINS' joined
    #   the timer's region and moved its centre 100 px
    D = [b['box'] for b in boxes if isdig(b['text']) and b['box'][0] < timer['box'][2] and b['box'][2] > timer['box'][0] and b['box'][1] < timer['box'][3] and b['box'][3] > timer['box'][1]]
    X0, Y0, X1, Y1 = [float(np.median([d[i] for d in D])) for i in range(4)]; cx, cy = (X0 + X1) / 2, (Y0 + Y1) / 2; w = max(X1 - X0, Y1 - Y0)
    k = 320 / OW; RW, RH = 320, int(OH * k) // 2 * 2; R2 = 2.6 * w * k
    x0, y0 = int(max(0, cx * k - R2)), int(max(0, cy * k - R2)); x1, y1 = int(min(RW, cx * k + R2)), int(min(RH, cy * k + R2))
    C = np.array([g[y0:y1, x0:x1] for g in frames(2, RW, RH, True)])
    yy, xx = np.mgrid[y0:y1, x0:x1]; d = np.hypot(xx - cx * k, yy - cy * k) / (w * k)
    def sets_of(f):
        f = np.array([np.median(f[max(0, i - 1):i + 2]) for i in range(len(f))]); peak = float(np.percentile(f, 98)) or 1e-6
        on = f > 0.08 * peak
        cutsR = [i for i in range(1, len(f)) if f[i - 1] - f[i] > 0.4 * peak]
        st = []
        bounds = sorted(set([0, len(f)] + cutsR))
        for a, b in zip(bounds, bounds[1:]):
            idx = [j for j in range(a, b) if on[j]]
            if not idx: continue
            run = [idx[0]]                     # inside [a, b) the ON stretch; an OFF run of 3 s+ splits it (a rest inside)
            for j in idx[1:]:
                if j - run[-1] > 6: st.append((run[0], run[-1] + 1)); run = [j]
                else: run.append(j)
            st.append((run[0], run[-1] + 1))
        # the fill passes 8% of its peak seconds after the set starts (VCcar3MA07w: ~7 s, and the caption naming the move is gone by
        #   then): the start is where a line through the set's rise crosses zero, never before the previous set's end
        out, prev = [], 0
        for a, b in st:
            if (b - a) / 2 < 10 or (b - a) / 2 > 120: continue
            xs = np.arange(a, b); m_, c_ = np.polyfit(xs, f[a:b], 1)
            a0 = int(max(prev, a - 30, -c_ / m_ if m_ > 1e-4 else a))
            if prev and a0 - prev <= 10: a0 = prev   # straight after a reset: the set starts AT the reset (its caption shows then)
            out.append((a0 / 2, b / 2)); prev = b
        return out, peak
    # every annulus, dark and bright: of those that really fill (98th percentile 0.3+), the one that RESETS most often - a ring
    #   resets once a set. VCcar3MA07w has two rings in one place, black over the work and white over the rest: by spread (std)
    #   the white won and gave the rests as the moves; by coverage the white wall round it won. Resets: black 20, white 10.
    best = None
    for r in np.arange(0.6, 2.4, 0.15):
        ann = (d >= r) & (d < r + 0.3)
        if ann.sum() < 20: continue
        for name_, ser in (('dark', (C[:, ann] < 80).mean(1)), ('bright', (C[:, ann] > 200).mean(1))):
            sm = np.array([np.median(ser[max(0, i - 1):i + 2]) for i in range(len(ser))]); pk = float(np.percentile(sm, 98))
            if pk < 0.3: continue
            resets = sum(1 for i in range(1, len(sm)) if sm[i - 1] - sm[i] > 0.4 * pk)
            key = (resets, float(np.std(ser)))
            if best is None or key > best[0]: best = (key, r, name_, ser)
    if best is None: return [], {'error': 'no ring that fills'}
    _, r, kind_, ser = best
    sets, peak = sets_of(ser)
    static = set(re.sub(r'[^A-Z0-9]', '', t.upper()) for R in REG if R['kind'] == 'static' for t in R['samples'])
    SKIP = re.compile(r'^(UP ?NEXT|NEXT|NOW|NXT|FOR ?\d+ ?SEC(OND)?S?|\d+ ?SEC(OND)?S?|ROUND ?\d*|SET ?\d*)$', re.I)
    segs_ = []
    for a, b in sets:
        cand = []
        for t in (a - 6, a + 1, a + 3):
            if t < 0: continue
            r_, _ = ocr(grab(t))
            for q, txt, conf in (r_ or []):
                q = np.array(q); bx0, by0 = q.min(0); bx1, by1 = q.max(0); tt = txt.strip()
                if conf < 0.6 or isdig(tt) or SKIP.match(tt) or len(re.sub(r'[^A-Za-z]', '', tt)) < 4 or re.sub(r'[^A-Z0-9]', '', tt.upper()) in static: continue
                if bx0 < X1 + w and bx1 > X0 - w and by0 < Y1 + w and by1 > Y0 - w: continue   # in the ring
                up = sum(ch.isupper() for ch in tt) / max(1, sum(ch.isalpha() for ch in tt))
                cand.append((float(by1 - by0), t, tt, up >= 0.7))
        # labels are capitals ('+hroo' was the tallest scrap of a frame); after the start first (the caption), then before it (NEXT ...)
        cand.sort(key=lambda c: (-c[3], -(c[1] > a), -c[0]))
        txt = cand[0][2] if cand else ''
        segs_.append({'start': a, 'end': b, 'text': txt, 'also': [c[2] for c in cand[1:5]], 'rest': bool(re.search(r'REST|BREAK|GET ?READY|PAUSE|RECOVER', txt, re.I)),
                      'cuts': [c for c in cuts if a < c < b], 'pip': [[p['start'], p['end']] for p in pips if p['start'] < b and p['end'] > a], 'by': 'ring'})
    return segs_, {'center': [round(cx, 1), round(cy, 1)], 'r': round(float(r), 2), 'kind': kind_, 'peak': round(peak, 3), 'sets': len(sets)}
ring = None
timers = sorted([R for R in REG if R['kind'] == 'timer'], key=lambda R: -R['hits'])
if len([x for x in segs if x['end'] - x['start'] >= 12 and not x['rest']]) < 3 and timers:
    segs, ring = ring_segments(timers[0])

res = {'src': src, 'size': [VW, VH], 'duration': round(DUR, 2), 'ocr_size': [OW, OH], 'cuts': cuts, 'regions': REG, 'bars': bars, 'pip': pips, 'ring': ring, 'segments': segs}
json.dump(res, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(json.dumps({'cuts': len(cuts), 'regions': [(R['kind'], R.get('role'), R['box'], R['hits']) for R in REG], 'bars': len(bars), 'pip': len(pips), 'segments': len(segs)}))
