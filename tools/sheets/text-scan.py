# usage: python -I text-scan.py <sent.mp4> [--json=<out.json>] [--zoom=<out.jpg>] [--conf=0.5] [--box=x0,y0,x1,y1]   - EVERY frame read for text
#   (Asaf, 17 Dec, L-swissball: "scan every frame, including text that fades in or out", and "show on the page, zoomed, where the text was
#   and what was done"). workout-verify.py reads three frames; a caption that fades out after the first second (L-swissball 12) or
#   fades in at the end is seen there by luck. This reads all of them, the text DETECTOR on every frame (a fading caption is faint, and the detector needs no word), the words read once per box,
#   and prints one JSON: {clip, frames, hits:[{f, t, text, conf, box}], boxes:[{text, box, first, last, n}], pass}. boxes merges the
#   hits by overlap - the shape the page and the cover want. --zoom: the frame with the most text, each box outlined and blown up
#   beside it (x3), for the eye. --box: read only inside this box (fractions) - after a cover, where the text WAS.
#   A reader, not an eraser: it changes nothing.
import sys, json, subprocess
import numpy as np, cv2
args = [a for a in sys.argv[1:] if not a.startswith('--')]; o = dict((x[2:] + '=').split('=')[:2] for x in sys.argv[1:] if x.startswith('--'))
clip = args[0]; CONF = float(o.get('conf') or 0.5)
from rapidocr_onnxruntime import RapidOCR
ocr = RapidOCR()
pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height,avg_frame_rate', '-of', 'json', clip],
                               capture_output=True, text=True, check=True).stdout)['streams'][0]
W, H = pr['width'], pr['height']; a, b = pr['avg_frame_rate'].split('/'); FPS = float(a) / float(b or 1)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', clip, '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True, check=True).stdout
frames = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
B = [float(v) for v in o['box'].split(',')] if o.get('box') else None
hits = []
for i, im in enumerate(frames):
    x0 = y0 = 0; sub = im
    if B: x0, y0 = int(B[0] * W), int(B[1] * H); sub = im[y0:int(B[3] * H), x0:int(B[2] * W)]
    r, _ = ocr(sub, use_cls=False, use_rec=False)   # detection only on every frame (~1 s); the words are read once per box, below
    for q in (r or []):
        q = np.array(q[0] if len(q) and np.ndim(q[0]) == 2 else q)
        hits.append({'f': i, 't': round(i / FPS, 2), 'box': [round(float(v), 3) for v in ((q[:, 0].min() + x0) / W, (q[:, 1].min() + y0) / H, (q[:, 0].max() + x0) / W, (q[:, 1].max() + y0) / H)]})
def over(p, q): return not (p[2] < q[0] or q[2] < p[0] or p[3] < q[1] or q[3] < p[1])
# one box = one piece of text: merged only when they share a third of the smaller (a caption and the shoe beside it are two)
def same(p, q):
    iw, ih = min(p[2], q[2]) - max(p[0], q[0]), min(p[3], q[3]) - max(p[1], q[1])
    if iw <= 0 or ih <= 0: return False
    return iw * ih >= 0.3 * min((p[2] - p[0]) * (p[3] - p[1]), (q[2] - q[0]) * (q[3] - q[1]))
boxes = []
for h in hits:
    m = next((g for g in boxes if same(g['box'], h['box'])), None)
    if m: m['box'] = [min(m['box'][0], h['box'][0]), min(m['box'][1], h['box'][1]), max(m['box'][2], h['box'][2]), max(m['box'][3], h['box'][3])]; m['last'] = h['t']; m['n'] += 1
    else: boxes.append({'box': list(h['box']), 'first': h['t'], 'last': h['t'], 'n': 1})
# the words: each box read in full on the frame where it was found largest; a box with no word at CONF is a texture, not text
for g in boxes:
    hs = [h for h in hits if same(g['box'], h['box'])]; h = max(hs, key=lambda h: (h['box'][2] - h['box'][0]) * (h['box'][3] - h['box'][1]))
    x0_, y0_, x1_, y1_ = int(max(0, g['box'][0] - 0.01) * W), int(max(0, g['box'][1] - 0.01) * H), int(min(1, g['box'][2] + 0.01) * W), int(min(1, g['box'][3] + 0.01) * H)
    r, _ = ocr(frames[h['f']][y0_:y1_, x0_:x1_])
    g['text'] = ' / '.join(s for q, s, c in (r or []) if c >= CONF and len(s.strip()) >= 2)[:120]
    g.pop('texts', None)
boxes = [g for g in boxes if g['text']]
hits = [h for h in hits if any(same(g['box'], h['box']) for g in boxes)]
if o.get('zoom') and hits:
    from collections import Counter
    f = Counter(h['f'] for h in hits).most_common(1)[0][0]; im = frames[f].copy(); parts = []
    for g in boxes:
        x0, y0, x1, y1 = int(g['box'][0] * W), int(g['box'][1] * H), int(g['box'][2] * W), int(g['box'][3] * H)
        cv2.rectangle(im, (x0, y0), (x1, y1), (0, 0, 255), 3)
        p = frames[f][max(0, y0 - 20):min(H, y1 + 20), max(0, x0 - 20):min(W, x1 + 20)]
        if p.size: parts.append(cv2.resize(p, None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC))
    side = im if not parts else np.vstack([cv2.resize(im, (960, int(960 * H / W)))] + [cv2.resize(p, (960, max(1, int(960 * p.shape[0] / p.shape[1])))) for p in parts])
    cv2.imwrite(o['zoom'], side, [cv2.IMWRITE_JPEG_QUALITY, 85])
out = {'clip': clip, 'frames': len(frames), 'hits': hits, 'boxes': boxes, 'pass': not hits}
if o.get('json'): open(o['json'], 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False))
print(json.dumps({k: v for k, v in out.items() if k != 'hits'} | {'hits': len(hits)}, ensure_ascii=False))
