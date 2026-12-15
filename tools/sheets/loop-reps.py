# usage: python -I loop-reps.py <loop.mp4> [--alt]   - how many repetitions the finished loop holds (Asaf, 15 Dec: "exactly one").
#   MediaPipe on every frame; d(t) = the body's mean distance (points 11-32) from the first frame, over its largest value. A second
#   repetition shows as a RETURN: a dip in the middle 80% of the loop below 0.25 of the largest distance, after the body went past
#   0.5 of it. One repetition has no return; an alternating cycle (--alt) may have one (standing between the two sides).
#   Prints JSON: frames, read, len (s), returns (times), reps, pass.
import sys, os, subprocess, json, re
import numpy as np
args = [a for a in sys.argv[1:] if not a.startswith('--')]; ALT = '--alt' in sys.argv
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
LM = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=os.environ['TEMP'] + '/mp/pose.task'), running_mode=vision.RunningMode.IMAGE))
src = args[0]
pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height,r_frame_rate', '-of', 'json', src], capture_output=True, text=True, check=True).stdout)['streams'][0]
W, H = pr['width'], pr['height']; a, b = pr['r_frame_rate'].split('/'); fps = float(a) / float(b)
w, h = (640, int(H * 640 / W) // 2 * 2)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)
P = []
for f in F:
    q = LM.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(f))).pose_landmarks
    P.append(np.array([(p.x * w, p.y * h) for p in q[0]])[11:33] if q else None)
ok = [i for i, p in enumerate(P) if p is not None]
if len(ok) < len(P) / 2 or P[0] is None:
    print(json.dumps({'frames': len(P), 'read': len(ok), 'error': 'pose read in under half the frames, or not in the first'})); sys.exit()
d = np.array([np.linalg.norm(P[i] - P[0], axis=1).mean() if P[i] is not None else np.nan for i in range(len(P))])
# a pose misread for two or three frames on the glowing figure (AnYl6Nk9GOA crunch: one spike to twice the real reach) must not set
#   the scale: a 7-frame median, and the largest distance is the 90th percentile
d = np.array([np.nanmedian(d[max(0, i - 3):i + 4]) for i in range(len(d))]); top = float(np.nanpercentile(d, 90)) or 1e-6; d = d / top
# a return counts only between two real excursions: past 0.5 before it AND again after it, before the last 10% - the body coming
#   home at the end of its one repetition is not a second one (AnYl6Nk9GOA 6, 17: a dip at 84-88% of the loop)
n = len(d); rets = []; armed = False
for i in range(int(n * 0.1), int(n * 0.9)):
    if np.isnan(d[i]): continue
    if d[i] > 0.5: armed = True
    if armed and d[i] < 0.25 and d[i] <= np.nanmin(d[max(0, i - 3):i + 4]) and np.nanmax(d[i:int(n * 0.9)], initial=0) > 0.5:
        rets.append(round(i / fps, 2)); armed = False
reps = len(rets) + 1
# a second repetition that never comes home (VCcar3MA07w 1: down, half up, down again, up - the start pose only at the end): the
#   body's distance from the start has two PEAKS with a valley between them at least 0.25 deep
pk, up, ext = 0, True, 0.0
for v in d[~np.isnan(d)]:
    if up:
        ext = max(ext, v)
        if ext >= 0.5 and v <= ext - 0.25: pk += 1; up = False; ext = v
    else:
        ext = min(ext, v)
        if v >= ext + 0.25: up = True; ext = v
peaks = max(1, pk)
# peaks is a hint for the eye, not a verdict: on the approved AnYl6Nk9GOA loops the pose of the glowing figure is noisy enough to
#   read 2 on four single repetitions (a crunch, a bridge); a return to the start pose is the verdict
ok_ = len(rets) <= (1 if ALT else 0)
print(json.dumps({'frames': n, 'read': len(ok), 'len': round(n / fps, 2), 'returns': rets, 'peaks': peaks, 'reps': reps if not ALT else (reps + 1) // 2,
                  'pass': bool(ok_)}))
