# python -I finish-loop.py <result.mp4> <loop.mp4> --cut=first,count [--fps=22] [--chin=x0,y0,x1,y1 --head=x0,y0,x1,y1 --ref=N --open=right|left] [--black=r,g,b [--dark=x0,y0,x1,y1] [--grey=1]] [--feather=px]
#   --frames=0-20,22,24,30-96:2 : the exact list of the result's frames to play, in order (inside --cut); a few frames left out beside the join turn one jump
#   into a short speed-up. join_vs_neighbours up to 1 = the join is no bigger than the movement on its two sides.
#   --view=x0,width : the part of a wide result to show, instead of everything bright (a second rack post far to the side).
#   A closed, silent loop from the model's own frames: frames first..first+count-1 (0-based) of the result, played at --fps. No frame is added, blended or
#   interpolated (27 Dec). Square 540, the crop of ve-loop.py. Coordinates are in the result's own pixels, in frame N of it.
#   --chin: the sliver the model leaves beside a lying head's chin; the box is followed with the head (shift and turn, ECC on --head) and takes the background
#   next to it on the --open side. --black: a tinted background brought to black (black point). --feather: a wide picture's top and bottom edge fade into the square.
import cv2, sys, subprocess, json, numpy as np
src, out = sys.argv[1:3]; o = dict(a[2:].split('=') for a in sys.argv[3:]); I = lambda k: [int(float(v)) for v in o[k].split(',')] if k in o else None
c = cv2.VideoCapture(src); F = []
while True:
    ok, f = c.read()
    if not ok: break
    F.append(f)
H, W = F[0].shape[:2]; a, n = I('cut'); seq = [k for t in o['frames'].split(',') for k in (range(int(t.split('-')[0]), int(t.split('-')[-1].split(':')[0]) + 1, int(t.split(':')[1]) if ':' in t else 1) if '-' in t else [int(t)])] if 'frames' in o else list(range(a, a + n)); fps = float(o.get('fps', 22)); N = int(o.get('ref', a)); chin, head, black, dark = I('chin'), I('head'), I('black'), I('dark'); px = int(o.get('feather', 0))
G = [cv2.cvtColor(f, cv2.COLOR_BGR2GRAY) for f in F]
warps, cc = {}, 1.0
if chin:
    x0, y0, x1, y1 = head; T = G[N][y0:y1, x0:x1]; m = 40
    def track(idx):
        global cc
        w = np.eye(2, 3, dtype=np.float32); w[0, 2], w[1, 2] = m, m
        for i in idx:
            s, w = cv2.findTransformECC(T, G[i][y0 - m:y1 + m, max(0, x0 - m):x1 + m], w, cv2.MOTION_EUCLIDEAN, (3, 200, 1e-6), None, 5); cc = min(cc, s)
            q = w.copy(); q[0, 2] += max(0, x0 - m); q[1, 2] += y0 - m; warps[i] = q.copy()   # head patch -> frame
    track(range(N, a + n)); track(range(N, a - 1, -1))
def poly(i, b):
    p = np.array([[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]], np.float32) - np.array([head[0], head[1]], np.float32); return p @ warps[i][:, :2].T + warps[i][:, 2]
acc = np.zeros((H, W), bool)
for i in range(a, a + n, 3): acc |= G[i] > 70
xs = np.nonzero(acc.sum(0) > 1)[0]; cx, bw = (xs.min() + xs.max()) / 2, (xs.max() - xs.min()) * 1.1; cw = int(min(W, max(H, bw))) // 2 * 2; cx0 = int(min(max(cx - cw / 2, 0), W - cw)) // 2 * 2
if 'view' in o: cx0, cw = I('view')
R = []
for i in seq:
    g = F[i].astype(np.float32)
    if chin:
        mk = np.zeros((H, W), np.float32); cv2.fillConvexPoly(mk, np.round(poly(i, chin)).astype(np.int32), 1.0); mk = cv2.GaussianBlur(mk, (0, 0), 1.3)
        w = 10; sb = [chin[2] + 2, chin[1], chin[2] + 2 + w, chin[3] - 4] if o.get('open', 'right') == 'right' else [chin[0] - 2 - w, chin[1], chin[0] - 2, chin[3] - 4]
        sm = np.zeros((H, W), np.uint8); cv2.fillConvexPoly(sm, np.round(poly(i, sb)).astype(np.int32), 1); v = np.median(F[i][sm > 0], axis=0); g = g * (1 - mk[..., None]) + v * mk[..., None]
    if black:
        k = np.array(black[::-1], np.float32); r_ = g[..., 2].copy(); g = np.clip((g - k) * 255 / (255 - k), 0, 255); o_ = F[i].astype(np.float32)
        if 'grey' in o:   # grey equipment (blue at least as strong as red) keeps its own colour; only the tinted background goes to black
            q_ = cv2.GaussianBlur((np.clip((o_[..., 0] - o_[..., 2] + 18) / 8, 0, 1) * np.clip((o_.max(2) - 20) / 8, 0, 1)), (0, 0), .8)[..., None]; g = g * (1 - q_) + o_ * q_
        if dark:   # what was DARKER than the tinted background (a black strap) would vanish with it: it becomes the same dark grey as other straps
            m_ = np.zeros((H, W), np.float32); d0, d1, d2, d3 = dark; m_[d1:d3, d0:d2] = np.clip((k[2] - cv2.GaussianBlur(r_, (0, 0), .8)[d1:d3, d0:d2]) / k[2] * 1.9 - .55, 0, 1); g += m_[..., None] * np.array([74, 68, 66], np.float32)
    if px: y = np.arange(H, dtype=np.float32); f_ = np.clip(np.minimum(y / px, (H - 1 - y) / px), 0, 1); g = g * (f_ * f_ * (3 - 2 * f_))[:, None, None]
    g = g[:, cx0:cx0 + cw]
    if cw > H: p = np.zeros((cw, cw, 3), np.float32); t = int((cw - H) * .6) // 2 * 2; p[t:t + H] = g; g = p
    R.append(cv2.resize(np.clip(g, 0, 255).astype(np.uint8), (540, 540), interpolation=cv2.INTER_AREA))
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '540x540', '-r', str(fps), '-i', '-', '-an', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
for g in R: p.stdin.write(g.tobytes())
p.stdin.close(); p.wait()
s = [np.abs(R[k + 1].astype(np.float32) - R[k]).mean() for k in range(len(R) - 1)]
s = [v for v in s if v > .15] or s   # a frame held for a few ticks (--frames=5,5,5,6,6,6 at --fps=60: the pace of one part changed) is not a step
j = float(np.abs(R[-1].astype(np.float32) - R[0]).mean())
print(json.dumps({'cut': [a, n], 'frames': o.get('frames'), 'fps': fps, 'join_vs_neighbours': round(j / float(max(s[0], s[1], s[-1], s[-2])), 2), 'biggest_step': round(float(max(s)) / float(np.median(s)), 2), 'seconds': round(len(seq) / fps, 2), 'seam': round(float(np.abs(R[-1].astype(np.float32) - R[0]).mean() / np.median(s)), 2), 'crop': [cw, cx0], 'head_follow': round(float(cc), 3) if chin else None}))
