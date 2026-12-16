# the PureGym callouts on the wall (a teal bubble, its yellow exit, the next one's entry) replaced by the wall of the frames between
#   them (median of frames 25-200); only inside the callouts' box on the wall, x 930-1740, y 280-590 - his body never reaches it
import cv2, numpy as np, sys
src, dst = sys.argv[1], sys.argv[2]
cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS); fr = []
while True:
    ok, f = cap.read()
    if not ok: break
    fr.append(f)
plate = np.median(np.stack(fr[25:200:3]), axis=0).astype(np.uint8)
x0, y0, x1, y1 = 930, 280, 1740, 590
out = cv2.VideoWriter(dst, cv2.VideoWriter_fourcc(*'mp4v'), fps, fr[0].shape[1::-1]); n = 0
for f in fr:
    h = cv2.cvtColor(f[y0:y1, x0:x1], cv2.COLOR_BGR2HSV)
    m = (((h[..., 0] > 75) & (h[..., 0] < 100)) | ((h[..., 0] > 15) & (h[..., 0] < 35))) & (h[..., 1] > 90) & (h[..., 2] > 120)
    m = cv2.morphologyEx(cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((31, 31), np.uint8)), cv2.MORPH_OPEN, np.ones((25, 25), np.uint8))
    g = f.copy()
    if m.any():
        mm = cv2.dilate(m, np.ones((21, 21), np.uint8)) > 0; sub = g[y0:y1, x0:x1]; sub[mm] = plate[y0:y1, x0:x1][mm]; n += 1
    out.write(g)
out.release(); print('frames with a callout', n)
