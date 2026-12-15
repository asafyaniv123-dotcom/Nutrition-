# usage: python -I ve-feet.py <sent.mp4> <edit.mp4> <out.jpg> --t=0.4,1.2,... [--part=hands]
#   --part=hands (Asaf, 15 Dec, the kettlebell): the hands and what they hold - elbows, wrists and fingers (13-22) plus 70% and at
#   least 30% of the frame height, so the kettlebell is in the box wherever it hangs; the questions are its count, its shape,
#   that it stays in the hand, and that it neither vanishes nor doubles at the top of the movement.
#   The feet, trainer beside result, at each given moment (Asaf, 14 Dec, BOSU #9: a laced sneaker came out where she is
#   barefoot, and only a close look at the foot shows it). MediaPipe finds the ankles, heels and toes (27-32) in each frame on
#   its own; the box is those points plus 60% and at least 22% of the frame height, square - or, when the feet are far
#   apart (a leg lifted high), one box per foot, the two stacked. A frame where no foot is found
#   shows its whole lower half instead - never a blank. Row = one moment: trainer left, result right.
import sys, os, subprocess
import numpy as np
from PIL import Image, ImageDraw
FF = os.environ['TEMP'] + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe'
args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = dict((a[2:] + '=').split('=')[:2] for a in sys.argv[1:] if a.startswith('--'))
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
LM = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=os.environ['TEMP'] + '/mp/pose.task'), running_mode=vision.RunningMode.IMAGE))
def grab(src, t):
    png = subprocess.run([FF, '-v', 'error', '-ss', f'{t:.3f}', '-i', src, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True, check=True).stdout
    import io; return Image.open(io.BytesIO(png)).convert('RGB')
HANDS = opt.get('part') == 'hands'
PTS = range(13, 23) if HANDS else range(27, 33)
def feet(im, P=None, S=300):
    W, H = im.size
    if P is None:
        q = LM.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(np.array(im)))).pose_landmarks
        if not q: return im.crop((0, H // 2, W, H)).resize((S * W // H * 2 // 2, S)), None
        P = np.array([(q[0][i].x * W, q[0][i].y * H) for i in PTS])
    def sq(pts, minside):
        (x0, y0), (x1, y1) = pts.min(0), pts.max(0)
        side = max(max(x1 - x0, y1 - y0) * 1.6, minside); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        return im.crop((int(cx - side / 2), int(cy - side / 2), int(cx + side / 2), int(cy + side / 2)))
    (x0, y0), (x1, y1) = P.min(0), P.max(0)
    if HANDS:
        side = max(max(x1 - x0, y1 - y0) * 1.7, 0.3 * H); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        return im.crop((int(cx - side / 2), int(cy - side / 2), int(cx + side / 2), int(cy + side / 2))).resize((S, S)), P
    if max(x1 - x0, y1 - y0) * 1.6 <= 0.45 * H:          # the two feet together
        return sq(P, 0.22 * H).resize((S, S)), P
    # far apart (a leg lifted high, BOSU 16): each foot on its own, one above the other
    L, R = P[[0, 2, 4]], P[[1, 3, 5]]
    out = Image.new('RGB', (S, S), 'black')
    out.paste(sq(L, 0.16 * H).resize((S // 2, S // 2)), (S // 4, 0)); out.paste(sq(R, 0.16 * H).resize((S // 2, S // 2)), (S // 4, S // 2))
    return out, P
rows = []
for t in [float(x) for x in opt['t'].split(',')]:
    # the result is cropped at the TRAINER's foot points: the video edit keeps her framing, MediaPipe misplaces the figure's
    # feet (BOSU 16: an empty box), and the same place side by side is the comparison wanted
    A_, B_ = grab(args[0], t), grab(args[1], t)
    a, fa = feet(A_); b, fb = feet(B_, None if fa is None else fa * [B_.width / A_.width, B_.height / A_.height])
    row = Image.new('RGB', (a.width + b.width + 12, max(a.height, b.height)), 'white')
    row.paste(a, (0, 0)); row.paste(b, (a.width + 12, 0)); rows.append(row)
W = max(r.width for r in rows); out = Image.new('RGB', (W, sum(r.height + 8 for r in rows)), 'white'); y = 0
for r in rows: out.paste(r, (0, y)); y += r.height + 8
out.save(args[2], quality=88); print(args[2])
