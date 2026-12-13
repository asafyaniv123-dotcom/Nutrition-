# usage: python -I ve-crop.py <clip.mp4> <out.mp4> [--fill=0.7] [--jpg=<first-frame.jpg>]
#   A close crop before the video edit, free (Asaf, 13 Dec): a trainer who is small in the frame leaves the model to invent the
#   details (3guGRzS1oLA #5 came back with straight legs for bent knees, #8 as a V-sit). MediaPipe pose at 5 fps over the whole
#   clip; the union of every landmark, plus a head allowance above the top point (pose has no crown), is the body box. ONE crop for
#   the whole clip (a moving crop is a moving camera): the body fills --fill of the height, a 16:9 box around it, widened when a
#   lying body is longer than that, kept inside the frame, scaled to 1280x720 with square pixels (setsar=1: a crop that is not
#   exactly 16:9 otherwise carries a sample aspect like 2295:2288, and kling refuses it - 'Input video is invalid', refunded).
#   Prints the box and the fill reached.
import sys, os, subprocess, json, re
import numpy as np
FF = os.environ['TEMP'] + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe'
args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = dict((a[2:] + '=').split('=')[:2] for a in sys.argv[1:] if a.startswith('--'))
src, out = args[0], args[1]
FILL = float(opt.get('fill') or 0.7)
info = subprocess.run([FF, '-i', src], capture_output=True, text=True).stderr
VW, VH = map(int, re.search(r', (\d{3,4})x(\d{3,4})', info).groups())
raw = subprocess.run([FF, '-v', 'error', '-i', src, '-vf', 'fps=5', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, VH, VW, 3)
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
lm = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=os.environ['TEMP'] + '/mp/pose.task'), running_mode=vision.RunningMode.IMAGE))
pts = []
for f in F:
    q = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(f))).pose_landmarks
    if q: pts += [(p.x * VW, p.y * VH) for p in q[0]]
if not pts: sys.exit('no body found')
P = np.array(pts)
x0, y0 = np.percentile(P, 0.5, axis=0); x1, y1 = np.percentile(P, 99.5, axis=0)
sh = max(y1 - y0, (x1 - x0) * 0.25)
y0 -= 0.12 * sh; x0 -= 0.04 * (x1 - x0); x1 += 0.04 * (x1 - x0)   # the crown above the top landmark, a little room for hands/feet
bh, bw = y1 - y0, x1 - x0
ch = bh / FILL; cw = ch * 16 / 9
if cw < bw * 1.08: cw = bw * 1.08; ch = cw * 9 / 16
cw, ch = min(cw, VW), min(ch, VH)
cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
X = int(round(min(max(cx - cw / 2, 0), VW - cw))) // 2 * 2; Y = int(round(min(max(cy - ch / 2, 0), VH - ch))) // 2 * 2
W, H = int(cw) // 2 * 2, int(ch) // 2 * 2
subprocess.run([FF, '-y', '-v', 'error', '-i', src, '-an', '-vf', f'crop={W}:{H}:{X}:{Y},scale=1280:720:flags=lanczos,setsar=1', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', out], check=True)
if opt.get('jpg'):
    subprocess.run([FF, '-y', '-v', 'error', '-i', out, '-frames:v', '1', '-vf', 'scale=320:-2', opt['jpg']], check=True)
print(json.dumps({'crop': [W, H, X, Y], 'fill': round(bh / H, 2), 'frames': len(F)}))
