# usage: python -I workout-verify.py <sent.mp4> [<sent.mp4> ...] [--at=0.1,0.5,0.9]   - is the overlay REALLY covered? (Asaf, 15 Dec)
#   The coverage is measured, not assumed: after the boxes are blanked and the clip cropped, OCR runs again on the clip that will
#   be SENT, at --at fractions of its length, and every text box it still finds is reported (a label, a timer, a caption, a logo -
#   the model copies whatever is in the frame). Also a thin bright bar along an edge (a progress bar and its grey track slipped
#   past twice on 15 Dec) - a warning for the eye, since a mat's edge looks the same - and a camera cut inside the clip (grey 160x90 difference > 22 between neighbours). Prints one JSON per
#   clip: {clip, text:[{t, text, box}], bars:[t], cuts:[t], pass}.
import sys, json, subprocess
import numpy as np, cv2
args = [a for a in sys.argv[1:] if not a.startswith('--')]; o = dict((x[2:] + '=').split('=')[:2] for x in sys.argv[1:] if x.startswith('--'))
AT = [float(v) for v in (o.get('at') or '0.1,0.5,0.9').split(',')]
from rapidocr_onnxruntime import RapidOCR
ocr = RapidOCR()
for clip in args:
    pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', clip],
                                   capture_output=True, text=True, check=True).stdout)
    W, H, D = pr['streams'][0]['width'], pr['streams'][0]['height'], float(pr['format']['duration'])
    text, bars = [], []
    for f in AT:
        t = min(D - 0.05, D * f)
        b = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', clip, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True, check=True).stdout
        im = np.frombuffer(b, np.uint8).reshape(H, W, 3)
        r, _ = ocr(im)
        for q, s, c in (r or []):
            if c >= 0.6 and len(s.strip()) >= 2:
                q = np.array(q); text.append({'t': round(t, 2), 'text': s, 'box': [round(float(v), 3) for v in (q[:, 0].min() / W, q[:, 1].min() / H, q[:, 0].max() / W, q[:, 1].max() / H)]})
        g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); e = (cv2.Canny(g, 40, 120) > 0).astype(np.uint8)
        k, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(e, np.ones((3, 9), np.uint8)))
        for x, y, w, h, a in st[1:]:
            if w > W * 0.25 and h < H * 0.04 and (y < H * 0.12 or y + h > H * 0.88): bars.append(round(t, 2)); break
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', clip, '-vf', 'scale=160:90,format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    F = np.frombuffer(raw, np.uint8).reshape(-1, 90, 160).astype(np.float32)
    fps = len(F) / D if D else 25
    cuts = [round(k / fps, 2) for k in range(1, len(F)) if np.abs(F[k] - F[k - 1]).mean() > 22]
    print(json.dumps({'clip': clip, 'text': text, 'bars': sorted(set(bars)), 'cuts': cuts, 'pass': not text and not cuts}, ensure_ascii=False))
