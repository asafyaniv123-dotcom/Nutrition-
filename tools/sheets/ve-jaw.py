# usage: python -I ve-jaw.py <loop.mp4> <out.mp4>  - the mouth and jaw under the smooth head, smoothed away (Asaf, 13 Dec).
#   The video-edit model leaves a dark mouth and a jaw line where the trainer's face was. Per frame: MediaPipe pose
#   ($TEMP/mp/pose.task) finds the head; the zone is an ellipse just above its mouth point (on a head with no face the
#   point lands low - centred ON it the zone covered the neck), half a head wide, from the shoulder width. Only the
#   inside of the head is touched: bright pixels closed by 21 px (the dark mouth is inside the head) and eroded by 7 px,
#   so the outline and the glow stay; that part is inpainted from the head around it, blurred, and feathered in.
#   Only an UPRIGHT head is touched, and only when the top found is the head's own (lying down, or an arm or dumbbell above
#   the head, it would paint the arm - it did, on the floor fly and the kneeling overhead extension). Landmarks are averaged over 5 frames so the patch does not swim. No hand tuning per frame. Free; no model call.
import sys, os, numpy as np, mediapipe as mp, subprocess, cv2
from PIL import Image
from mediapipe.tasks.python import vision, BaseOptions
FF = os.environ['TEMP'] + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe'
src, out = sys.argv[1:3]
raw = subprocess.run([FF, '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, 540, 540, 3).copy()
lm = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=os.environ['TEMP'] + '/mp/pose.task'), running_mode=vision.RunningMode.IMAGE))
P = []
for f in F:
    r = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(f)))
    p = r.pose_landmarks[0] if r.pose_landmarks else None
    P.append(None if p is None else np.array([[p[i].x * 540, p[i].y * 540] for i in (0, 9, 10, 7, 8, 11, 12)]))
idx = [k for k, p in enumerate(P) if p is not None]
for k in range(len(P)):
    if P[k] is None: P[k] = P[min(idx, key=lambda q: abs(q - k))]
P = np.array(P)
Ps = np.array([P[max(0, k - 2):k + 3].mean(0) for k in range(len(P))])  # steady over 5 frames
for k, f in enumerate(F):
    nose, m9, m10, e7, e8, s11, s12 = Ps[k]
    mouth = (m9 + m10) / 2
    hw = max(np.linalg.norm(s11 - s12) * 0.30, 14)          # head half-width from the shoulders
    g0 = cv2.cvtColor(f, cv2.COLOR_RGB2GRAY)[:, max(0, int(nose[0] - hw * 0.4)):int(nose[0] + hw * 0.4)]
    rows = np.nonzero((g0 > 110).any(1))[0]
    top = rows[0] if len(rows) else mouth[1] - 2 * hw
    c = np.array([nose[0], top + 2.0 * hw])                  # the jaw from the top of the head: the mouth point drifts onto the neck
    if nose[1] > min(s11[1], s12[1]) - 0.5 * hw or not (nose[1] - 2.6 * hw < top < nose[1] - 0.8 * hw): continue   # an upright head whose top is the head, not an arm above it (13 Dec: floor fly, overhead extension)
    zone = np.zeros((540, 540), np.uint8)
    cv2.ellipse(zone, (int(c[0]), int(c[1])), (int(hw * 0.55), int(hw * 0.55)), 0, 0, 360, 255, -1)
    g = cv2.cvtColor(f, cv2.COLOR_RGB2GRAY)
    head = (g > 110).astype(np.uint8) * 255
    head = cv2.morphologyEx(head, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21)))  # the dark mouth is inside the head
    inner = cv2.erode(head, np.ones((7, 7), np.uint8))       # leaves the outline and the glow alone
    m = cv2.bitwise_and(zone, inner)
    if os.environ.get("JAWDBG") and k == len(F) // 2:
        y0, x0 = int(max(0, min(340, c[1] - 100))), int(max(0, min(340, c[0] - 100)))
        Image.fromarray(np.concatenate([f[y0:y0 + 200, x0:x0 + 200], np.where(m[..., None] > 0, [255, 0, 0], f).astype(np.uint8)[y0:y0 + 200, x0:x0 + 200]], 1)).save(os.environ["JAWDBG"])
    if not m.any(): continue
    filled = cv2.inpaint(f, m, 6, cv2.INPAINT_TELEA)
    filled = cv2.GaussianBlur(filled, (0, 0), 3)
    a = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 2)[..., None]
    F[k] = (f * (1 - a) + filled * a).astype(np.uint8)
subprocess.run([FF, '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '540x540', '-r', '20', '-i', '-', '-an', '-c:v', 'libx264',
                '-pix_fmt', 'yuv420p', '-crf', '26', '-movflags', '+faststart', out], input=F.tobytes(), check=True)
print('ok', len(F), 'detected', len(idx))
