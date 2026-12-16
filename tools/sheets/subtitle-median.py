# usage: python -I subtitle-median.py <seg.mp4> <out.mp4> <outdir> - the seated row's subtitles out, no credits. Per frame the subtitle (white text and
#   its dark box) is masked; each masked pixel takes the median of the frames in which that pixel is free (the feet rest on the
#   footrest and the carpet is still, so the shoe under the first line comes back from the frames with a one-line subtitle); a pixel
#   never free (the bottom line's carpet) is inpainted. The PureGym mark at the bottom right is inpainted. Nothing outside moves.
import cv2, numpy as np, sys, os
src, dst, od = sys.argv[1:4]; os.makedirs(od, exist_ok=True)
cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS); fr = []
while True:
    ok, f = cap.read()
    if not ok: break
    fr.append(f)
H, W = fr[0].shape[:2]; y0, y1, x0, x1 = 845, 1000, 380, 1520
Ms = []
for f in fr:
    R = f[y0:y1, x0:x1].astype(np.int16); txt = ((R.min(axis=2) > 200).astype(np.uint8)) * 255
    m = np.zeros((H, W), np.uint8)
    # each text line: its row band and its x extent, padded to the dark box around it
    rows = np.where(txt.sum(axis=1) > 255 * 6)[0]
    if len(rows):
        bands, s = [], rows[0]
        for a, b in zip(rows, rows[1:]):
            if b - a > 4: bands.append((s, a)); s = b
        bands.append((s, rows[-1]))
        bands = [(a, b) for a, b in bands if b - a >= 12]
        if bands:   # one dark box behind all the lines, as wide as the longest
            a, b = bands[0][0], bands[-1][1]; cols = np.where(txt[a:b + 1].sum(axis=0) > 0)[0]
            m[y0 + max(a - 18, 0):y0 + min(b + 19, y1 - y0), x0 + max(cols.min() - 30, 0):x0 + min(cols.max() + 31, x1 - x0)] = 255
    Ms.append(m > 0)
Ms = np.stack(Ms); A = np.stack(fr)
free = ~Ms; nfree = free.sum(axis=0)
plate = np.zeros((H, W, 3), np.uint8)
ys, xs = np.nonzero(Ms.any(axis=0) & (nfree > 0))
for c in range(3):
    col = A[:, ys, xs, c].astype(np.float32); col[~free[:, ys, xs]] = np.nan
    plate[ys, xs, c] = np.nan_to_num(np.nanmedian(col, axis=0)).astype(np.uint8)
never = Ms.any(axis=0) & (nfree == 0)
logo = np.zeros((H, W), np.uint8); logo[870:1020, 1740:1870] = 255
print('frames', len(fr), 'masked px (any frame)', int(Ms.any(axis=0).sum()), 'never free', int(never.sum()))
out = cv2.VideoWriter(dst, cv2.VideoWriter_fourcc(*'mp4v'), fps, (W, H))
for t, f in enumerate(fr):
    g = f.copy(); m = Ms[t]
    g[m & ~never] = plate[m & ~never]
    # the bottom line's carpet, never free: the carpet right below it, shifted up (the stripes run across; no smear from the shoe)
    nv = m & never; yy, xx = np.nonzero(nv)
    if len(yy): dy = int(yy.max() - yy.min() + 6); src_y = np.minimum(yy + dy, H - 1); g[yy, xx] = f[src_y, xx]
    g = cv2.inpaint(g, logo, 7, cv2.INPAINT_TELEA)
    out.write(g)
    if t % 25 == 0: cv2.imwrite(os.path.join(od, f'c{t}.png'), np.vstack([f[760:1040, 380:1520], g[760:1040, 380:1520]]))
out.release()
