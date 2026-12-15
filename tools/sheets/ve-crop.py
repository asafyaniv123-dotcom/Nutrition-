# usage: python -I ve-crop.py <clip.mp4> <out.mp4> [--keep=x0,y0,x1,y1] [--margin=0.10] [--jpg=<first-frame.jpg>]
#        python -I ve-crop.py --check <clip.mp4> [--edge=0.015]   - does any body point touch the frame's edge, in any frame?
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

def frames(src):
    info = subprocess.run([FF, '-i', src], capture_output=True, text=True).stderr
    W, H = map(int, re.search(r', (\d{3,4})x(\d{3,4})', info).groups())
    # a 4K clip is READ at 1280 px wide (Asaf, 15 Dec: MediaPipe on 4K frames took ~1.5 min a clip); the landmarks are normalised,
    #   so the crop box is still placed on the full-resolution source
    w, h = (1280, int(H * 1280 / W) // 2 * 2) if W > 1920 else (W, H)
    raw = subprocess.run([FF, '-v', 'error', '-i', src, '-vf', f'scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    return W, H, np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)

def poses(F):   # per frame: 33 x (x, y) normalised, or None
    out = []
    for f in F:
        q = LM.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(f))).pose_landmarks
        out.append(np.array([(p.x, p.y) for p in q[0]]) if q else None)
    return out

def check(src):
    W, H, F = frames(src); P = poses(F)
    bad = []
    for i, p in enumerate(P):
        if p is None: continue
        hit = [j for j, (x, y) in enumerate(p) if x < EDGE or x > 1 - EDGE or y < EDGE or y > 1 - EDGE]
        if hit: bad.append((i, hit))
    read = sum(p is not None for p in P)
    return {'frames': len(P), 'read': read, 'touching': len(bad), 'first': [[int(i), [int(j) for j in h]] for i, h in bad[:3]], 'pass': bool(not bad and read >= len(P) / 2)}

if 'check' in opt:
    print(json.dumps(check(args[0]))); sys.exit()

src, out = args[0], args[1]
VW, VH, F = frames(src)
P = [p for p in poses(F) if p is not None]
if not P: sys.exit('no body found')
pts = []
for p in P:
    px = p * [VW, VH]; pts += list(px)
    ear = (px[7] + px[8]) / 2; sh = (px[11] + px[12]) / 2         # the crown: a circle round the head, sized from the face and neck
    r = max(np.linalg.norm(px[0] - ear) * 2.2, np.linalg.norm(sh - ear) * 0.75)
    pts += [ear + [r, 0], ear - [r, 0], ear + [0, r], ear - [0, r]]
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
    if full:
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
    subprocess.run([FF, '-y', '-v', 'error', '-i', src, '-an', '-vf', f'crop={W}:{H}:{X}:{Y},scale=1280:720:flags=lanczos,setsar=1', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', out], check=True)
    ck = check(out)
    res = {'crop': [W, H, X, Y], 'margin': round(m, 2), 'uncropped': full, 'fill': round(float(bh / H), 2), 'check': ck}
    if ck['pass'] or full: break
    m += 0.05
if opt.get('jpg'):
    subprocess.run([FF, '-y', '-v', 'error', '-i', out, '-frames:v', '1', '-vf', 'scale=320:-2', opt['jpg']], check=True)
if not res['check']['pass']: res['verdict'] = 'DO NOT SEND: the trainer touches the frame edge even uncropped'
print(json.dumps(res))
