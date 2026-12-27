# usage: python -I erase-marker.py <src video> <start> <len> <sent sec> <out clip.mp4> <ffmpeg> --at=<sec> --box=x0,y0,x1,y1 [--thr=0.75] [--pad=6]
#   A small drawing the editor put on the video (an arrow) that MOVES through the shot, so one still delogo box either misses it or smears the
#   body (L-s1-gym4:2, 27 Dec: the still box left the arrow in the lower half of its way). The drawing is read once from the source at --at
#   inside --box (fractions), found again in every frame by its shape, and only its own small box is filled from the pixels around it.
import sys, subprocess, json, numpy as np, cv2
a = [x for x in sys.argv[1:] if not x.startswith('--')]; o = dict(x[2:].split('=', 1) for x in sys.argv[1:] if x.startswith('--'))
src, st, ln, sent, out, ff = a[0], float(a[1]), float(a[2]), float(a[3]), a[4], a[5]
thr, pad = float(o.get('thr', .75)), int(o.get('pad', 6)); x0, y0, x1, y1 = map(float, o['box'].split(','))
c = cv2.VideoCapture(src); fps = c.get(5); W, H = int(c.get(3)), int(c.get(4)); F = {}; i = 0
at, a0, a1 = round(float(o['at']) * fps), round(st * fps), round((st + ln) * fps)
while i <= max(at, a1):
    ok, f = c.read()
    if not ok: break
    if i == at or a0 <= i < a1: F[i] = f
    i += 1
g = lambda f: cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
T = g(F[at])[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)]; d = np.argwhere(T < 90); (ty, tx), (by, bx) = d.min(0), d.max(0); T = T[max(0, ty - 3):by + 4, max(0, tx - 3):bx + 4]; th, tw = T.shape
cx = int(x0 * W) + tx; X0, X1 = max(0, cx - 25), min(W, cx + tw + 25)
p = subprocess.Popen([ff, '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-', '-vf', f'setpts={sent / ln:.5f}*PTS,tpad=stop_mode=clone:stop_duration=0.3', '-r', '25', '-t', str(sent), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', out], stdin=subprocess.PIPE)
hit = []
for k in range(a0, a1):
    f = F[k]; r = cv2.matchTemplate(g(f)[:, X0:X1], T, cv2.TM_CCOEFF_NORMED); _, v, _, (mx, my) = cv2.minMaxLoc(r); s = None
    if v >= thr:
        m = np.zeros((H, W), np.uint8); X, Y = X0 + mx, my; m[max(0, Y - pad):Y + th + pad, max(0, X - pad):X + tw + pad] = 255; f = cv2.inpaint(f, m, 5, cv2.INPAINT_TELEA); s = [int(X), int(Y)]
    hit.append([round(k / fps, 2), round(float(v), 3), s]); p.stdin.write(f.tobytes())
p.stdin.close(); p.wait(); print(json.dumps({'size': [int(tw), int(th)], 'frames': len(hit), 'erased': sum(h[2] is not None for h in hit), 'hits': hit}))
