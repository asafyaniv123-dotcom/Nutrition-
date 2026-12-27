# python -I still-camera.py <result.mp4> <out.mkv> --static=x0,y0,x1,y1[;x0,y0,x1,y1...] [--ref=N]
#   A result whose whole picture drifts because the trainer's camera drifted: every frame is shifted (and scaled, by hundredths of a percent) so that the parts
#   that stand still in the world - a bench base, a rack, a planted foot - stay where they are in frame N. Points inside --static (pixels of the result) are
#   followed from frame N with Lucas-Kanade, a similarity is fitted (RANSAC) and smoothed over 9 frames. Every frame is the model's own; none is added,
#   mixed or removed. Output is lossless (ffv1) for finish-loop.py. Prints the drift before and what is left after.
import cv2, sys, subprocess, json, numpy as np
src, out = sys.argv[1:3]; o = dict(a[2:].split('=') for a in sys.argv[3:]); N = int(o.get('ref', 0)); B = [[int(v) for v in b.split(',')] for b in o['static'].split(';')]
c = cv2.VideoCapture(src); fps = c.get(5); F = []
while True:
    ok, f = c.read()
    if not ok: break
    F.append(f)
H, W = F[0].shape[:2]; G = [cv2.cvtColor(f, cv2.COLOR_BGR2GRAY) for f in F]; m = np.zeros((H, W), np.uint8)
for x0, y0, x1, y1 in B: m[y0:y1, x0:x1] = 255
P0 = cv2.goodFeaturesToTrack(G[N], 400, .01, 5, mask=m); lk = dict(winSize=(25, 25), maxLevel=3, criteria=(3, 60, .001))
def fit(imgs):
    S = np.zeros((len(imgs), 4)); S[N] = [1, 0, 0, 0]
    for seq in (range(N + 1, len(imgs)), range(N - 1, -1, -1)):
        q = P0.copy(); prev = S[N]
        for i in seq:
            p, s, _ = cv2.calcOpticalFlowPyrLK(imgs[N], imgs[i], P0, q.copy(), flags=cv2.OPTFLOW_USE_INITIAL_FLOW, **lk); k = s.ravel() == 1
            M, inl = cv2.estimateAffinePartial2D(P0[k], p[k], ransacReprojThreshold=.6)
            S[i] = [M[0, 0], M[1, 0], M[0, 2], M[1, 2]] if M is not None and inl.sum() >= 12 else prev; prev = S[i]; q = np.where(s[..., None] == 1, p, q)
    return S
ctr = np.array([np.mean([(b[0] + b[2]) / 2 for b in B]), np.mean([(b[1] + b[3]) / 2 for b in B])])
def at(S): return np.stack([S[:, 0] * ctr[0] - S[:, 1] * ctr[1] + S[:, 2] - ctr[0], S[:, 1] * ctr[0] + S[:, 0] * ctr[1] + S[:, 3] - ctr[1]], 1)
S = fit(G); k = 9; w = np.hanning(k + 2)[1:-1]; w /= w.sum()
Z = np.stack([np.convolve(np.pad(S[:, j], k // 2, mode='reflect', reflect_type='odd'), w, 'valid') for j in range(4)], 1)
R = [cv2.warpAffine(F[i], np.array([[a, -b, tx], [b, a, ty]]), (W, H), flags=cv2.INTER_LANCZOS4 | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE) for i, (a, b, tx, ty) in enumerate(Z)]
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-', '-an', '-c:v', 'ffv1', '-pix_fmt', 'bgr0', out], stdin=subprocess.PIPE)
for g in R: p.stdin.write(g.tobytes())
p.stdin.close(); p.wait()
a, b = at(S), at(fit([cv2.cvtColor(g, cv2.COLOR_BGR2GRAY) for g in R]))
print(json.dumps({'frames': len(F), 'points': len(P0), 'drift_px_before': np.ptp(a, 0).round(2).tolist(), 'zoom_pct_before': round(float(np.ptp(S[:, 0]) * 100), 2), 'left_after_px': np.ptp(b, 0).round(2).tolist()}))
