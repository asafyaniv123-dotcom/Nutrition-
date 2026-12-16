# usage: python -I caption-plate.py <in.mp4> <plate.png> <out.mp4> <x0,y0,x1,y1> <outdir> - caption-plate-first.py with an outside clean plate: the caption band's
#   white letters (white in >30% of the frames, inside the box) are replaced by the plate times a smooth gain map (this frame's light
#   around the letters over the plate's). For the SOURCE of 3: the plate is its frame at 0.2 s, before the caption appears; the foot
#   under the P is planted in the same place. Nothing outside the mask moves.
import cv2, numpy as np, sys, os
src, plate, dst, box, od = sys.argv[1:6]; os.makedirs(od, exist_ok=True); bx0, by0, bx1, by1 = [int(v) for v in box.split(',')]
P = cv2.imread(plate).astype(np.float32)
cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS); fr = []
while True:
    ok, f = cap.read()
    if not ok: break
    fr.append(f)
H, W = fr[0].shape[:2]
A = np.stack(fr)[:, by0:by1, bx0:bx1].astype(np.int16)
wh = (A.min(axis=3) > 170) & ((A.max(axis=3) - A.min(axis=3)) < 60)
blue = (A[..., 0] > 150) & (A[..., 0] - A[..., 2] > 60)                    # the blue bar beside the caption
M = np.zeros((H, W), bool); M[by0:by1, bx0:bx1] = ((wh | blue).mean(axis=0) > 0.3)
M = cv2.dilate(M.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
cv2.imwrite(os.path.join(od, 'mask.png'), M.astype(np.uint8) * 255)
soft = cv2.GaussianBlur(M.astype(np.float32), (7, 7), 0)[..., None]
S = 21
def smooth(img, valid):
    v = valid.astype(np.float32); num = cv2.GaussianBlur(img * v[..., None], (0, 0), S); den = cv2.GaussianBlur(v, (0, 0), S)[..., None]
    return num / np.maximum(den, 1e-3)
out = cv2.VideoWriter(dst, cv2.VideoWriter_fourcc(*'mp4v'), fps, (W, H)); worst = 0
for t, f in enumerate(fr):
    Fc = f.astype(np.float32)
    # a caption fading in is lighter than the floor but not yet white: caught per frame, left of the shoe only (x < 560)
    R = f[by0:by1, bx0:min(bx1, 560)].astype(np.int16); fade = np.zeros((H, W), bool)
    fade[by0:by1, bx0:min(bx1, 560)] = (R.min(axis=2) > 95) & ((R.max(axis=2) - R.min(axis=2)) < 45) | ((R[..., 0] > 110) & (R[..., 0] - R[..., 2] > 40))
    Mt = M | (cv2.dilate(fade.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0); valid = ~Mt
    sft = cv2.GaussianBlur(Mt.astype(np.float32), (7, 7), 0)[..., None]
    g = (Fc * (1 - sft) + np.clip(P * (smooth(Fc, valid) + 4) / (smooth(P, valid) + 4), 0, 255) * sft).astype(np.uint8)
    out.write(g)
    if t % 60 == 0 or t in (3, 6, 10): cv2.imwrite(os.path.join(od, f'full{t}.png'), np.vstack([f, g]))
out.release(); print('frames', len(fr), 'mask px', int(M.sum()))
