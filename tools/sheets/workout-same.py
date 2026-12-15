# usage: python -I workout-same.py <light.mp4> <a1> <b1> <a2> <b2> [--n=10]   - is a repeat on screen the SAME move? (Asaf, 15 Dec)
#   A name on the screen is not a movement: Pamela Reif's "OBLIQUE CRUNCH RIGHT" is lying down at 4:13 and seated at 5:44, and a tool
#   that took the second for a repeat would give it the first one's demo. So a move the structure calls a repeat (or the other side)
#   is compared with its first by the body: --n frames spread over each window, MediaPipe, and three numbers per frame - the torso's
#   angle from vertical, the hips' height in the frame, the knee angle. The two windows are the same move when the median torso
#   angle is within 20 deg. The knee is printed, not judged: knees dropped to the other side put the far leg in front of the
#   camera (9 against 10 in AnYl6Nk9GOA read 121 against 84 deg, the same move). Tested on AnYl6Nk9GOA: 9/12 differ (83/49 deg),
#   9/10, 3/8, 6/16 the same. Prints JSON.
import sys, os, json, subprocess
import numpy as np
a = [x for x in sys.argv[1:] if not x.startswith('--')]; o = dict((x[2:] + '=').split('=')[:2] for x in sys.argv[1:] if x.startswith('--'))
src = a[0]; W1 = (float(a[1]), float(a[2])); W2 = (float(a[3]), float(a[4])); N = int(o.get('n') or 10)
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
lm = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=os.environ['TEMP'] + '/mp/pose.task'), running_mode=vision.RunningMode.IMAGE))
def feats(w):
    out = []
    for k in range(N):
        t = w[0] + (w[1] - w[0]) * (k + 0.5) / N
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.2f}', '-i', src, '-frames:v', '1', '-vf', 'scale=640:360', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
        if len(raw) != 640 * 360 * 3: continue
        q = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.frombuffer(raw, np.uint8).reshape(360, 640, 3).copy())).pose_landmarks
        if not q: continue
        P = np.array([[p.x * 640, p.y * 360] for p in q[0]])
        sh, hp = (P[11] + P[12]) / 2, (P[23] + P[24]) / 2
        torso = float(np.degrees(np.arctan2(abs(sh[0] - hp[0]), abs(hp[1] - sh[1]) + 1e-6)))
        def knee(h, k_, an):
            u, v = P[h] - P[k_], P[an] - P[k_]; return float(np.degrees(np.arccos(np.clip(u @ v / (np.linalg.norm(u) * np.linalg.norm(v) + 1e-9), -1, 1))))
        out.append((torso, hp[1] / 360, min(knee(23, 25, 27), knee(24, 26, 28))))
    return np.array(out)
f1, f2 = feats(W1), feats(W2)
if len(f1) < N // 2 or len(f2) < N // 2: print(json.dumps({'same': None, 'why': 'pose read in too few frames'})); sys.exit(0)
m1, m2 = np.median(f1, 0), np.median(f2, 0)
dt, dk = abs(m1[0] - m2[0]), abs(m1[2] - m2[2])
print(json.dumps({'same': bool(dt <= 20), 'torso': [round(m1[0]), round(m2[0])], 'knee': [round(m1[2]), round(m2[2])], 'hip_y': [round(m1[1], 2), round(m2[1], 2)]}))
