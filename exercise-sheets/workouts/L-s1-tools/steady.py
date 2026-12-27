# python -I steady.py <sent.mp4> <out.mp4> [zoom=1.06] [floor of the fixed area, 0..1 = .42]   (free, local)
#   A clip filmed by hand: every picture is moved back onto the first one by its background (the part above the given height), then cropped by the zoom.
#   Shift, turn and scale only: every output picture is one source picture, none is invented.
import cv2, sys, numpy as np, subprocess
src, out = sys.argv[1:3]; Z = float(sys.argv[3]) if len(sys.argv) > 3 else 1.06; F = float(sys.argv[4]) if len(sys.argv) > 4 else .42
c = cv2.VideoCapture(src); fps = c.get(5); fr = []
while True:
    ok, x = c.read()
    if not ok: break
    fr.append(x)
h, w = fr[0].shape[:2]; g0 = cv2.cvtColor(fr[0], 6); mask = np.zeros((h, w), np.uint8); mask[:int(h * F)] = 255
p0 = cv2.goodFeaturesToTrack(g0, 400, .01, 8, mask=mask); M = [np.float64([[1, 0, 0], [0, 1, 0]])]; p = p0; prev = g0; keep = np.ones(len(p0), bool)
for x in fr[1:]:
    g = cv2.cvtColor(x, 6); q, s, _ = cv2.calcOpticalFlowPyrLK(prev, g, p, None, winSize=(31, 31), maxLevel=4); keep &= s.ravel() == 1
    m, _ = cv2.estimateAffinePartial2D(q[keep], p0[keep], method=cv2.RANSAC, ransacReprojThreshold=2); M.append(m); p, prev = q, g
P = np.array([m.ravel() for m in M]); k = np.array([1, 2, 3, 2, 1]) / 9; P = np.stack([np.convolve(np.pad(P[:, i], 2, 'edge'), k, 'valid') for i in range(6)], 1)
T = np.float64([[Z, 0, -(Z - 1) * w / 2], [0, Z, -(Z - 1) * h / 2], [0, 0, 1]]); worst = 0
e = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{w}x{h}', '-r', str(fps), '-i', '-', '-an', '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
for x, m in zip(fr, P):
    A = T @ np.vstack([m.reshape(2, 3), [0, 0, 1]]); q = np.linalg.inv(A) @ np.float64([[0, w, 0, w], [0, 0, h, h], [1, 1, 1, 1]])
    worst = max(worst, -q[0].min(), q[0].max() - w, -q[1].min(), q[1].max() - h)
    e.stdin.write(cv2.warpAffine(x, A[:2], (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).tobytes())
e.stdin.close(); e.wait(); print('pictures', len(fr), 'points kept', int(keep.sum()), 'beyond the source edge (px, must be <= 0):', round(worst, 1))
