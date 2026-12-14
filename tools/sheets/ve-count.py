# usage: python -I ve-count.py <edit.mp4> <strip.jpg> [--json=<out.json>] [--every=4]
# How many figures in every frame of a video-edit result (Asaf, 14 Dec: "after every result, count the figures in every
#   frame; more than one figure, or an extra limb, is a fail"). Two counts, because each misses what the other sees:
#   poses - MediaPipe with num_poses=4: a second body it can read (the mirror reflection coming back as a person);
#   blobs - the glowing amber body thresholded and split into separate bright regions larger than 1.5% of the frame:
#           a second figure MediaPipe cannot read (lying, cut, half-transparent).
#   Writes a strip of every Nth frame with the blobs boxed, for the eye: an extra limb is not countable by either, so the
#   verdict on limbs is read from the strip, never assumed. Exit 0 always; the verdict is in the json.
import sys, os, json, subprocess, tempfile, glob
import numpy as np, cv2, mediapipe as mp
from mediapipe.tasks.python import BaseOptions, vision
a = [x for x in sys.argv[1:] if not x.startswith('--')]; o = dict(x[2:].split('=', 1) for x in sys.argv[1:] if x.startswith('--'))
src, strip = a[0], a[1]; every = int(o.get('every', 4))
lm = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=os.environ['TEMP'] + '/mp/pose.task'),
    running_mode=vision.RunningMode.IMAGE, num_poses=4, min_pose_detection_confidence=0.5, min_pose_presence_confidence=0.5))
cap = cv2.VideoCapture(src); rows = []; tiles = []; i = 0
while True:
    ok, f = cap.read()
    if not ok: break
    h, w = f.shape[:2]
    r = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(f, cv2.COLOR_BGR2RGB)))
    poses = len(r.pose_landmarks)
    hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)
    m = ((hsv[..., 2] > 110) & (hsv[..., 1] > 60) & (hsv[..., 0] < 35)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    big = [st[k] for k in range(1, n) if st[k][4] > 0.015 * w * h]
    rows.append({'f': i, 'poses': poses, 'blobs': len(big)})
    if i % every == 0:
        t = f.copy()
        for x, y, bw, bh, _ in big: cv2.rectangle(t, (x, y), (x + bw, y + bh), (255, 255, 0), 3)
        cv2.putText(t, f'{i} p{poses} b{len(big)}', (8, 36), cv2.FONT_HERSHEY_SIMPLEX, 1.1, (0, 255, 0) if poses <= 1 and len(big) <= 1 else (0, 0, 255), 3)
        tiles.append(cv2.resize(t, (320, int(320 * h / w))))
    i += 1
cols = 6; th = tiles[0].shape[0]
while len(tiles) % cols: tiles.append(np.zeros_like(tiles[0]))
cv2.imwrite(strip, np.vstack([np.hstack(tiles[k:k + cols]) for k in range(0, len(tiles), cols)]), [cv2.IMWRITE_JPEG_QUALITY, 85])
mp_ = [x['f'] for x in rows if x['poses'] > 1]; mb = [x['f'] for x in rows if x['blobs'] > 1]; zero = [x['f'] for x in rows if x['poses'] == 0]
info = {'frames': len(rows), 'multi_pose': mp_, 'multi_blob': mb, 'no_pose': len(zero),
        'flag': bool(mp_ or mb), 'strip': strip}
if 'json' in o: json.dump(info, open(o['json'], 'w'))
print(json.dumps({k: (v if not isinstance(v, list) else f'{len(v)}: {v[:12]}') for k, v in info.items()}))
