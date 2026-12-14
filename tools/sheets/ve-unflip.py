# usage: python -I ve-unflip.py <edit.mp4> <out.mp4> --at=<frame> [--bridge=auto|0..4] [--strip=<before-after.jpg>]
# A video-edit result that flips mid-clip (ve-jumps.py: kind 'flip'), fixed locally, no credits (Asaf, 14 Dec, AnYl6Nk9GOA 2 and 12):
#   1. frames 0..at-1 are mirrored horizontally - the part that faces the wrong way; from --at on the model's own frames stay;
#   2. the mirrored part is shifted sideways, as one block, so the glowing body of frame at-1 sits where frame at's body sits
#      (the centre of its box; a mirror moves a body that is not centred). Edges the shift opens are filled from the edge pixels;
#   3. if a pose gap is left at the join, 2-4 in-between frames (ffmpeg minterpolate between at-1 and at, motion compensated) -
#      --bridge=auto picks it from the body difference at the join against the clip's median step: <=2x none, <=4x 2, else 4.
#   Same 24 fps, same size. --strip writes frames at-4..at+3 before (row 1) and after (row 2). Prints JSON.
import sys, os, json, subprocess, tempfile, glob, numpy as np, cv2
a = [x for x in sys.argv[1:] if not x.startswith('--')]; o = dict(x[2:].split('=', 1) for x in sys.argv[1:] if x.startswith('--'))
src, dst = a; at = int(o['at']); br = o.get('bridge', 'auto')
cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS) or 24; F = []
while True:
    ok, f = cap.read()
    if not ok: break
    F.append(f)
H, W = F[0].shape[:2]
def mask(f):
    hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV); return ((hsv[..., 2] > 110) & (hsv[..., 1] > 60) & (hsv[..., 0] < 35)).astype(np.uint8)
def cx(f):
    ys, xs = np.nonzero(mask(f)); return (xs.min() + xs.max()) / 2
flipped = [cv2.flip(f, 1) for f in F[:at]]
dx = int(round(cx(F[at]) - cx(flipped[-1])))
M = np.float32([[1, 0, dx], [0, 1, 0]])
shifted = [cv2.warpAffine(f, M, (W, H), borderMode=cv2.BORDER_REPLICATE) for f in flipped]
small = lambda f: cv2.resize(mask(f), (160, int(160 * H / W))).astype(np.float32)
steps = [np.abs(small(F[i]) - small(F[i - 1])).mean() for i in range(at + 1, len(F))] + [np.abs(small(shifted[i]) - small(shifted[i - 1])).mean() for i in range(1, at)]
med = float(np.median([s for s in steps if s > 0])) if any(s > 0 for s in steps) else 1e-6
gap = float(np.abs(small(shifted[-1]) - small(F[at])).mean()); ratio = gap / max(med, 1e-6)
n = (0 if ratio <= 2 else 2 if ratio <= 4 else 4) if br == 'auto' else int(br)
mid = []
if n:
    t = tempfile.mkdtemp(); cv2.imwrite(t + '/s0001.png', shifted[-1]); cv2.imwrite(t + '/s0002.png', F[at]); cv2.imwrite(t + '/s0003.png', F[at])
    # two stills at 1 fps, motion-interpolated to n+1 fps: the n frames strictly between a and b
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '1', '-start_number', '1', '-i', t + '/s%04d.png',
                    '-vf', f'minterpolate=fps={n + 1}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir', t + '/m%03d.png'], check=True)
    ms = sorted(glob.glob(t + '/m*.png'))
    mid = [cv2.imread(p) for p in ms[1:1 + n]]
out = shifted + mid + F[at:]
t2 = tempfile.mkdtemp()
for i, f in enumerate(out): cv2.imwrite(f'{t2}/o{i:04d}.png', f)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(fps), '-i', t2 + '/o%04d.png', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', dst], check=True)
if 'strip' in o:
    tile = lambda fs: np.hstack([cv2.resize(f, (240, int(240 * H / W))) for f in fs])
    before = F[at - 4:at + 4]; after = out[at - 4:at + 4 + n]
    row2 = tile(after); row1 = tile(before); w = max(row1.shape[1], row2.shape[1])
    pad = lambda r: np.hstack([r, np.zeros((r.shape[0], w - r.shape[1], 3), np.uint8)]) if r.shape[1] < w else r
    cv2.imwrite(o['strip'], np.vstack([pad(row1), pad(row2)]), [cv2.IMWRITE_JPEG_QUALITY, 85])
print(json.dumps({'frames_in': len(F), 'frames_out': len(out), 'flipped': f'0-{at - 1}', 'shift_px': dx, 'join_gap_x_median': round(ratio, 1), 'bridge': n}))
