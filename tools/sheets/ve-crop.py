# usage: python -I ve-crop.py <clip.mp4> <out.mp4> [--keep=x0,y0,x1,y1] [--margin=0.10] [--jpg=<first-frame.jpg>]
#        python -I ve-crop.py --check <clip.mp4> [--edge=0.015] [--kb]   - does any body point (or the kettlebell) touch the edge?
#   --headroom=0.15 (Asaf, 15 Dec, VCcar3MA07w 15: the model places the figure as in the clip, and at the top of the press the
#      kettlebell left the result's frame): when the hands go above the head, the clip keeps at least this fraction of its height
#      free above the highest hand or kettlebell point of any frame; where the crop cannot give it (the source's own top), a band in
#      the wall's colour is added on top and the frame widened to 16:9 - the body gets smaller, nothing is cut.
#        python -I ve-crop.py --check <result.mp4> --kbenv   - the result: the hands plus 0.9 forearm (where the kettlebell can be)
#          inside the frame in every frame; the dark-object test cannot see a black kettlebell on the result's dark ground
#        python -I ve-crop.py --kbscan <video> <a> <b> [--jpg=<strip.jpg>]   - the kettlebell's box over [a, b] (fractions), the frames
#          it is cut in; --jpg: five frames with the box found in each (green; red where it touches the edge), for the eye
#   --kb (Asaf, 15 Dec, VCcar3MA07w 19: at the top of the press the kettlebell was cut by the crop while every body point passed):
#      the kettlebell is found in every frame - the dark object at the hands: inside the hands' box grown by 1.1 forearm, the dark
#      (grey < 70, unsaturated) components that come within 0.45 forearm of a hand point - and joins the box like a body point;
#      the check fails when it touches the edge. Uncropped and still cut = the trainer's own frame cuts it: DO NOT SEND.
#   The crop before the video edit, free. The model copies only what is in the frame, so a foot the crop cuts off comes back
#   INVENTED (Asaf, 14 Dec: every BOSU raw clip had the trainer's feet cut). Rules, in order:
#   1. The box comes from the WHOLE clip, not one frame: MediaPipe on every frame, and the box holds every body point of every
#      frame - head (plus the crown, which pose has no point for), hands, ankles, heels, toes. No percentile: the extreme points
#      ARE the hands and feet (the version before 14 Dec dropped 0.5% each side, kept 4% side room, and cut exactly those).
#      Equipment the body uses (the BOSU) joins the box with --keep, in source pixels.
#   2. A margin of --margin (10%) of the box on every side, then widened to 16:9 (never narrowed).
#   3. A check before anything is sent: MediaPipe again on the CROPPED clip, every frame; a point within --edge of the frame's
#      edge, or outside it (pose places a cut-off foot beyond the edge), fails. On a fail the margin grows and it runs again;
#      when the crop cannot grow any more, the clip goes uncropped. If even the uncropped clip fails, it says DO NOT SEND -
#      the trainer herself leaves the frame, and that range is not sent.
#   4. A whole small body beats a big cut one: a crop that cuts anything off the body or the equipment is never allowed.
#   Scaled to 1280x720, setsar=1 (kling refuses a non-square sample aspect). Prints JSON: crop, margin, fill, check.
import sys, os, subprocess, json, re
import numpy as np
FF = os.environ['TEMP'] + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe'
args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = dict((a[2:] + '=').split('=')[:2] for a in sys.argv[1:] if a.startswith('--'))
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
LM = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=os.environ['TEMP'] + '/mp/pose.task'), running_mode=vision.RunningMode.IMAGE))
EDGE = float(opt.get('edge') or 0.015)

def frames(src, a=None, b=None):
    info = subprocess.run([FF, '-i', src], capture_output=True, text=True).stderr
    W, H = map(int, re.search(r', (\d{3,4})x(\d{3,4})', info).groups())
    # a 4K clip is READ at 1280 px wide (Asaf, 15 Dec: MediaPipe on 4K frames took ~1.5 min a clip); the landmarks are normalised,
    #   so the crop box is still placed on the full-resolution source
    w, h = (1280, int(H * 1280 / W) // 2 * 2) if W > 1920 else (W, H)
    rng = ['-ss', f'{a:.3f}', '-t', f'{b - a:.3f}'] if a is not None else []
    raw = subprocess.run([FF, '-v', 'error', *rng, '-i', src, '-vf', f'scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    return W, H, np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)

def poses(F):   # per frame: 33 x (x, y) normalised, or None
    out = []
    for f in F:
        q = LM.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(f))).pose_landmarks
        out.append(np.array([(p.x, p.y) for p in q[0]]) if q else None)
    return out

import cv2
HANDS = [15, 16, 17, 18, 19, 20, 21, 22]
def kb_boxes(F, P):   # per frame: (x0, y0, x1, y1) in pixels of F, and whether it touches the frame's edge; None where unread
    out = []
    for f, p in zip(F, P):
        if p is None: out.append(None); continue
        h, w = f.shape[:2]; q = p * [w, h]; hp = q[HANDS]
        fore = float(np.median([np.linalg.norm(q[15] - q[13]), np.linalg.norm(q[16] - q[14])])) or 20
        ex0, ey0 = [int(max(0, v - 1.1 * fore)) for v in hp.min(axis=0)]; ex1, ey1 = int(min(w, hp[:, 0].max() + 1.1 * fore)), int(min(h, hp[:, 1].max() + 1.1 * fore))
        if ex1 - ex0 < 4 or ey1 - ey0 < 4: out.append(None); continue
        sub = f[ey0:ey1, ex0:ex1].astype(np.int16)
        dark = ((sub.mean(2) < 70) & ((sub.max(2) - sub.min(2)) < 45)).astype(np.uint8)
        dark = cv2.morphologyEx(dark, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
        near = np.zeros_like(dark)
        for x, y in hp: cv2.circle(near, (int(x - ex0), int(y - ey0)), max(2, int(0.45 * fore)), 1, -1)
        n, lab, st, _ = cv2.connectedComponentsWithStats(dark, 8)
        keep = [k for k in range(1, n) if st[k, 4] >= max(6, (0.08 * fore) ** 2) and near[lab == k].any()]
        if not keep: out.append(None); continue
        bx0 = ex0 + min(st[k, 0] for k in keep); by0 = ey0 + min(st[k, 1] for k in keep)
        bx1 = ex0 + max(st[k, 0] + st[k, 2] for k in keep); by1 = ey0 + max(st[k, 1] + st[k, 3] for k in keep)
        e = max(2, EDGE * min(w, h) / 2)
        out.append(((bx0, by0, bx1, by1), bool(bx0 <= e or by0 <= e or bx1 >= w - e or by1 >= h - e)))
    return out

def check(src):
    W, H, F = frames(src); P = poses(F)
    bad = []
    for i, p in enumerate(P):
        if p is None: continue
        hit = [j for j, (x, y) in enumerate(p) if x < EDGE or x > 1 - EDGE or y < EDGE or y > 1 - EDGE]
        if hit: bad.append((i, hit))
    read = sum(p is not None for p in P)
    if 'kbenv' in opt:
        env = []
        for i, p in enumerate(P):
            if p is None: continue
            fore = float(np.median([np.linalg.norm(p[15] - p[13]), np.linalg.norm(p[16] - p[14])]))
            hp = p[HANDS]
            if (hp[:, 0].min() - 0.9 * fore < 0 or hp[:, 1].min() - 0.9 * fore < 0 or hp[:, 0].max() + 0.9 * fore > 1 or hp[:, 1].max() + 0.9 * fore > 1): env.append(i)
        bad = bad + [(i, [-1]) for i in env if i not in [b[0] for b in bad]]
    res = {'frames': len(P), 'read': read, 'touching': len(bad), 'first': [[int(i), [int(j) for j in h]] for i, h in bad[:3]], 'pass': bool(not bad and read >= len(P) / 2)}
    if 'kb' in opt:
        K = kb_boxes(F, P); cut = [i for i, k in enumerate(K) if k and k[1]]
        res.update({'kb_found': sum(k is not None for k in K), 'kb_touching': len(cut), 'kb_first': cut[:5], 'pass': bool(res['pass'] and not cut)})
    return res

if 'kbscan' in opt:
    W, H, F = frames(args[0], float(args[1]), float(args[2])); h, w = F.shape[1:3]; K = kb_boxes(F, poses(F)); got = [k[0] for k in K if k]
    if not got: print(json.dumps({'found': 0, 'frames': len(K)})); sys.exit()
    A = np.array(got, float)
    if opt.get('jpg'):
        tiles = []
        for i in np.linspace(0, len(F) - 1, 5).astype(int):
            im = cv2.cvtColor(np.ascontiguousarray(F[i]), cv2.COLOR_RGB2BGR)
            if K[i]: b = K[i][0]; cv2.rectangle(im, (int(b[0]), int(b[1])), (int(b[2]), int(b[3])), (0, 0, 255) if K[i][1] else (0, 220, 0), 3)
            tiles.append(cv2.resize(im, (int(w * 240 / h), 240)))
        cv2.imwrite(opt['jpg'], np.hstack(tiles), [cv2.IMWRITE_JPEG_QUALITY, 82])
    print(json.dumps({'found': len(got), 'frames': len(K), 'box': [round(A[:, 0].min() / w, 4), round(A[:, 1].min() / h, 4), round(A[:, 2].max() / w, 4), round(A[:, 3].max() / h, 4)],
                      'touching': [i for i, k in enumerate(K) if k and k[1]]})); sys.exit()

if 'check' in opt:
    print(json.dumps(check(args[0]))); sys.exit()

src, out = args[0], args[1]
VW, VH, F = frames(src)
P0 = poses(F); P = [p for p in P0 if p is not None]
if not P: sys.exit('no body found')
KB = [k[0] for k in kb_boxes(F, P0) if k] if 'kb' in opt else []
fx0, fy0 = VW / F.shape[2], VH / F.shape[1]
# the highest point of hands or kettlebell over the clip, and whether the hands ever go above the head (source pixels)
TOP = min([float(p[HANDS, 1].min() * VH) for p in P] + [b[1] * fy0 for b in KB])
OVERHEAD = any(p[15:23, 1].min() < p[0, 1] for p in P)
HR = float(opt.get('headroom') or 0) if OVERHEAD else 0
pts = []
for p in P:
    px = p * [VW, VH]; pts += list(px)
    ear = (px[7] + px[8]) / 2; sh = (px[11] + px[12]) / 2         # the crown: a circle round the head, sized from the face and neck
    r = max(np.linalg.norm(px[0] - ear) * 2.2, np.linalg.norm(sh - ear) * 0.75)
    pts += [ear + [r, 0], ear - [r, 0], ear + [0, r], ear - [0, r]]
fx, fy = VW / F.shape[2], VH / F.shape[1]   # the kettlebell's corners, in source pixels, are points like the hands
for b in KB: pts += [np.array([b[0] * fx, b[1] * fy]), np.array([b[2] * fx, b[3] * fy])]
A = np.array(pts)
x0, y0 = A.min(axis=0); x1, y1 = A.max(axis=0)
if opt.get('keep'):
    k = [float(v) for v in opt['keep'].split(',')]
    x0, y0, x1, y1 = min(x0, k[0]), min(y0, k[1]), max(x1, k[2]), max(y1, k[3])
bw, bh = x1 - x0, y1 - y0
m = float(opt.get('margin') or 0.10)
while True:
    cw, ch = bw * (1 + 2 * m), bh * (1 + 2 * m)
    if cw / ch < 16 / 9: cw = ch * 16 / 9
    else: ch = cw * 9 / 16
    full = bool(cw >= VW or ch >= VH)
    if full and VW / VH < 16 / 9 - 0.01 and ch < VH:
        # a tall source (a phone video, 9:16): the body's height is cropped and the sides are filled in pad below - scaling the whole
        #   1080x1920 frame to 1280x720 squashed the trainer to a third of his height (Asaf, 16 Dec, L-opex-puregym 25: 'התמונה נמרחה')
        W, H, X = VW // 2 * 2, int(ch) // 2 * 2, 0; Y = int(round(min(max((y0 + y1) / 2 - H / 2, 0), VH - H))) // 2 * 2
    elif full:
        W, H, X, Y = VW // 2 * 2, VH // 2 * 2, 0, 0
    else:
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        W, H = int(cw) // 2 * 2, int(ch) // 2 * 2
        X = int(round(min(max(cx - W / 2, 0), VW - W))) // 2 * 2; Y = int(round(min(max(cy - H / 2, 0), VH - H))) // 2 * 2
        # pushed back inside the frame, the box may sit against the body; every side keeps the margin unless that side IS the
        # source frame's own edge (a body lying near the bottom of the shot: the crop cuts nothing the source did not already)
        short = lambda room, need, at_edge: room < need * 0.99 and not at_edge
        if (short(x0 - X, bw * m, X == 0) or short(X + W - x1, bw * m, X + W >= VW - 2) or
                short(y0 - Y, bh * m, Y == 0) or short(Y + H - y1, bh * m, Y + H >= VH - 2)):
            m += 0.05; continue
    pad = ''
    room = (TOP - Y) / H
    if HR and room < HR:   # the band on top: (TOP - Y + p) / (H + p) >= HR
        p_ = int(np.ceil((HR * H - (TOP - Y)) / (1 - HR))) // 2 * 2 + 2; H2 = H + p_; W2 = max(W, int(np.ceil(H2 * 16 / 9)) // 2 * 2)
        f0 = F[0][:max(2, int(F.shape[1] * 0.04))]; col = '0x%02x%02x%02x' % tuple(int(v) for v in np.median(f0.reshape(-1, 3), axis=0))
        pad = f',pad={W2}:{H2}:{(W2 - W) // 2}:{p_}:color={col}'
    elif W / H < 16 / 9 - 0.01:   # never stretched to 16:9: the sides are filled with the colour of the frame's own side edges
        W2 = int(np.ceil(H * 16 / 9)) // 2 * 2; e = max(2, int(F.shape[2] * 0.03))
        f0 = np.concatenate([F[0][:, :e], F[0][:, -e:]], axis=1); col = '0x%02x%02x%02x' % tuple(int(v) for v in np.median(f0.reshape(-1, 3), axis=0))
        pad = f',pad={W2}:{H}:{(W2 - W) // 2}:0:color={col}'
    subprocess.run([FF, '-y', '-v', 'error', '-i', src, '-an', '-vf', f'crop={W}:{H}:{X}:{Y}{pad},scale=1280:720:flags=lanczos,setsar=1', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', out], check=True)
    ck = check(out)
    res = {'crop': [W, H, X, Y], 'pad': pad, 'overhead': OVERHEAD, 'headroom': round(float(room), 3), 'margin': round(m, 2), 'uncropped': full, 'kb_frames': len(KB), 'fill': round(float(bh / H), 2), 'check': ck}
    if ck['pass'] or full: break
    m += 0.05
if opt.get('jpg'):
    subprocess.run([FF, '-y', '-v', 'error', '-i', out, '-frames:v', '1', '-vf', 'scale=320:-2', opt['jpg']], check=True)
if not res['check']['pass']: res['verdict'] = 'DO NOT SEND: ' + ('the kettlebell leaves' if res['check'].get('kb_touching') else 'the trainer touches') + ' the frame edge even uncropped'
print(json.dumps(res))
