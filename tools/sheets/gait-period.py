# usage: python -I gait-period.py <video> <t0> <t1> - pose every frame; limbs relative to the hips (she travels); prints the period and the poses
import cv2, numpy as np, sys, os, json
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
src, t0, t1 = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
lm = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=os.environ['TEMP'] + '/mp/pose.task'), running_mode=vision.RunningMode.VIDEO))
cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS); cap.set(cv2.CAP_PROP_POS_MSEC, t0 * 1000)
rows = []
while True:
    t = cap.get(cv2.CAP_PROP_POS_MSEC) / 1000; ok, f = cap.read()
    if not ok or t > t1: break
    r = lm.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(f, cv2.COLOR_BGR2RGB)), int(t * 1000))
    if not r.pose_landmarks: rows.append([t] + [np.nan] * 8); continue
    p = r.pose_landmarks[0]; hx = (p[23].x + p[24].x) / 2; sx = (p[11].x + p[12].x) / 2
    rows.append([t, p[15].x - sx, p[16].x - sx, p[27].x - hx, p[28].x - hx, p[15].y, p[16].y, p[27].y, p[28].y])
A = np.array(rows); X = A[:, 1:5]; X = (X - np.nanmean(X, 0)) / (np.nanstd(X, 0) + 1e-6); X = np.nan_to_num(X)
best = []
for lag in range(int(fps * 0.8), int(fps * 4)):
    d = np.mean(np.abs(X[lag:] - X[:-lag])); best.append((d, lag))
best.sort(); print('fps', fps, 'best lags (s, diff):', [(round(l / fps, 2), round(d, 2)) for d, l in best[:6]])
json.dump(rows, open(os.path.join(os.environ['TEMP'], 'gait.json'), 'w'))
# for the best period P: the start s within the window whose pose returns best after P (limbs vs hips)
P = best[0][1]; c = []
for i in range(0, len(X) - P): c.append((float(np.abs(X[i + P] - X[i]).mean()), round(A[i, 0], 2), round(A[i + P, 0], 2)))
c.sort(); print('cleanest full cycles:', c[:8])
