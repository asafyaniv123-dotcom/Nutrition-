# usage: python -I track-crop.py <in.mp4> <out.mp4> [--h=0.62] - a move that TRAVELS (a crawl, a walking lunge) held in place: a 16:9
#   window of height h x the frame follows the body's centre (mean of the pose landmarks, smoothed), so the person moves in place and
#   the room slides behind. The model replaces the room, and a loop of the result can close; with a fixed camera it never can (L-opex-
#   puregym 14, Asaf 16 Dec: 2-3 repetitions). The window's height is fixed and covers the body over the whole clip; output 1280x720.
import cv2, numpy as np, sys, os
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
src, dst = sys.argv[1], sys.argv[2]; hf = float(next((a.split('=')[1] for a in sys.argv[3:] if a.startswith('--h=')), 0.62))
lm = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=os.environ['TEMP'] + '/mp/pose.task'), running_mode=vision.RunningMode.VIDEO))
cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS); fr, cx, ys = [], [], []
while True:
    ok, f = cap.read()
    if not ok: break
    r = lm.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(f, cv2.COLOR_BGR2RGB)), int(len(fr) * 1000 / fps))
    fr.append(f)
    if r.pose_landmarks:
        p = r.pose_landmarks[0]; xs = [q.x for q in p]; cx.append(np.mean(xs)); ys += [min(q.y for q in p), max(q.y for q in p)]
    else: cx.append(np.nan)
H, W = fr[0].shape[:2]; cx = np.array(cx); ok = ~np.isnan(cx)
cx = np.interp(np.arange(len(cx)), np.where(ok)[0], cx[ok]) * W
k = max(3, int(fps * 0.5) | 1); cx = np.convolve(np.pad(cx, k // 2, mode='edge'), np.ones(k) / k, mode='valid')   # half a second
ch = int(H * hf); cw = int(ch * 16 / 9); y_mid = (np.percentile(ys, 2) + np.percentile(ys, 98)) / 2 * H
y0 = int(np.clip(y_mid - ch / 2, 0, H - ch))
out = cv2.VideoWriter(dst, cv2.VideoWriter_fourcc(*'mp4v'), fps, (1280, 720))
for f, c in zip(fr, cx):
    x0 = int(np.clip(c - cw / 2, 0, W - cw)); out.write(cv2.resize(f[y0:y0 + ch, x0:x0 + cw], (1280, 720), interpolation=cv2.INTER_AREA))
out.release()
print({'frames': len(fr), 'read': int(ok.sum()), 'window': [cw, ch], 'y0': y0, 'x_travel_px': int(cx.max() - cx.min()), 'clamped': bool((cx - cw / 2 < 0).any() or (cx + cw / 2 > W).any())})
