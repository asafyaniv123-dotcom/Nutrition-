# usage: python -I caption-plate-first.py <edit-raw.mp4> <mask.png> <out.mp4> <outdir> - 3's round-2 caption out, no credits. Every caption pixel is taken
#   from frame 0 (the only frame without the caption; the foot under the P is planted - its sole is on y=666 in every frame), times
#   a smooth gain map: the light of THIS frame around the letters over the light of frame 0 there (normalised blur, letters left out).
#   So the floor glow that changes with the body is followed and the shoe keeps its own pixels. Nothing outside the mask moves.
import cv2, numpy as np, sys, os
src, mpath, dst, od = sys.argv[1:5]; os.makedirs(od, exist_ok=True)
M = cv2.imread(mpath, 0) > 0
Mb = cv2.dilate(M.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0          # the letters and their soft shadow
soft = cv2.GaussianBlur(Mb.astype(np.float32), (7, 7), 0)[..., None]
cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS)
ok, f0 = cap.read(); H, W = f0.shape[:2]; F0 = f0.astype(np.float32)
out = cv2.VideoWriter(dst, cv2.VideoWriter_fourcc(*'mp4v'), fps, (W, H)); out.write(f0)
S = 21
def smooth(img, valid):
    v = valid.astype(np.float32); num = cv2.GaussianBlur(img * v[..., None], (0, 0), S); den = cv2.GaussianBlur(v, (0, 0), S)[..., None]
    return num / np.maximum(den, 1e-3)
t = 0; worst = 0
while True:
    ok, f = cap.read()
    if not ok: break
    t += 1; Fc = f.astype(np.float32)
    valid = ~Mb & ~((f.min(axis=2) > 160) & ((f.max(axis=2) - f.min(axis=2)) < 80))   # around the letters, no white
    gain = (smooth(Fc, valid) + 4) / (smooth(F0, valid) + 4)
    fill = np.clip(F0 * gain, 0, 255)
    g = (Fc * (1 - soft) + fill * soft).astype(np.uint8)
    worst = max(worst, int(((g.min(axis=2) > 170) & M).sum()))
    out.write(g)
    if t in (1, 20, 40, 60, 80):
        z = lambda im: cv2.resize(im[560:700, 440:680], None, fx=4, fy=4, interpolation=cv2.INTER_CUBIC)
        cv2.imwrite(os.path.join(od, f'z{t}.png'), np.vstack([z(f), np.full((8, 960, 3), 40, np.uint8), z(g)]))
        cv2.imwrite(os.path.join(od, f'full{t}.png'), np.vstack([f, g]))
out.release(); print('frames', t + 1, 'most white pixels left in the mask in any frame', worst)
