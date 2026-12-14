# usage: python -I ve-loop.py <edit.mp4> <loop.mp4> --sent=<s> --factor=<f> [--min=2.5] [--strip=<frames.jpg>]
# The loop from a video-edit result (Asaf, 14 Dec - replaces ve-final.py's cut / pingpong / speed-back): "the motion in the
#   final loops is sharp and cut off, like a bug; the model's animation is smooth - the local processing breaks it".
#   1. the WHOLE repetition: every frame the model made for the sent clip (0 .. --sent; kling pads the paid duration with a
#      hold after it). The sent clip is one full repetition from phases.json, so the loop is never shorter than the repetition.
#   2. pace: --factor = source length / sent length. Below 1 (a short clip slowed to ~3.1 s before sending) the model's pace
#      STAYS - no speeding back. Above 1 (sped up before sending) it returns to the source pace. Then never shorter than
#      --min seconds per repetition (2.5 for Pilates and BOSU). Slowing fills the frames by motion-compensated interpolation.
#   3. the seam: r = the last frame against the first (% of the silhouettes that differ), over the clip's own median step.
#      r <= 1.5: a direct join (the last frame is dropped when it is the first again). Above: synthesised frames move the figure
#      from the last pose back to the first, round(r)-1 of them (r = the gap in frames of the clip's own motion, up to 15), so
#      the bridge runs at the speed of the movement - a fixed 0.3-0.6 s stalled a near-closed seam. No forward-and-
#      back, no cut with a jump. The bridge is ffmpeg minterpolate (mci, bidirectional) - the RIFE binary may not run here;
#      --strip shows its frames so a body that tears or doubles is seen before it ships.
#   4. 24 fps, the model's own rate. 540x540, the square crop around the figure as before. Writes <loop>.json and -join.jpg.
import sys, os, subprocess, tempfile, glob, re, json
import numpy as np
from PIL import Image, ImageFilter
FF = os.environ['TEMP'] + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe'
args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = dict((a[2:] + '=').split('=')[:2] for a in sys.argv[1:] if a.startswith('--'))
src, out = args
sent, f, mn, FPS = float(opt['sent']), float(opt.get('factor', '1')), float(opt.get('min', '2.5')), 24
# where the RESULT's repetition ends: kling does not keep the clip's timing exactly (15: at 3.1 s the trainer's leg is back up,
# the figure's still down; it STRETCHES the repetition over the whole paid duration - 15 is back at 3.8-4.0 s of 4.04), so the
# end is the frame most like the first, searched from 90% of the sent length to the end of the file.
def gray_sil(path, t=None):
    d = tempfile.mkdtemp(); subprocess.run([FF, '-v', 'error', '-y'] + (['-t', str(t)] if t else []) + ['-i', path, '-vf', 'scale=180:-2,format=gray', d + '/g%04d.png'], check=True)
    return [np.asarray(Image.open(p).filter(ImageFilter.GaussianBlur(1.5))) > 55 for p in sorted(glob.glob(d + '/g*.png'))]
G0 = gray_sil(src)
def gd(a, b):
    u = (G0[a] | G0[b]).sum(); return float((G0[a] ^ G0[b]).sum() * 100 / u) if u else 0.0
lo, hi = int(0.9 * sent * FPS), len(G0) - 1
jend = min(range(lo, hi + 1), key=lambda j: gd(0, j)) if hi > lo else int(sent * FPS)
rep_end = (jend + 1) / FPS
mult = f if f > 1 else 1.0                       # sped up before sending -> back to the source pace; slowed -> stays
if rep_end * mult < mn: mult = mn / rep_end      # never a repetition shorter than --min
run = lambda a: subprocess.run([FF, '-v', 'error', '-y'] + a, check=True)
info = subprocess.run([FF, '-i', src], capture_output=True, text=True).stderr
W, H = map(int, re.search(r'(\d{3,4})x(\d{3,4})', info).groups())
tmp = tempfile.mkdtemp()
run(['-t', f'{rep_end:.3f}', '-i', src, '-vf', 'fps=4,scale=320:-2,format=gray', tmp + '/f%03d.png'])
acc = None
for p in sorted(glob.glob(tmp + '/f*.png')):
    a = np.asarray(Image.open(p)) > 70
    acc = a if acc is None else (acc | a)
ys, xs = np.nonzero(acc); s = W / acc.shape[1]
x0, x1 = xs.min() * s, xs.max() * s
cx, bw = (x0 + x1) / 2, (x1 - x0) * 1.1
cw = int(min(W, max(H, bw))) // 2 * 2
cx0 = int(min(max(cx - cw / 2, 0), W - cw)) // 2 * 2
vf = f'setpts={mult:.4f}*PTS'
if mult > 1.001: vf += f',minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1'
vf += f',crop={cw}:{H}:{cx0}:0'
if cw > H: vf += f',pad={cw}:{cw}:0:{int((cw - H) * 0.6) // 2 * 2}:black'
vf += f',scale=540:540,fps={FPS}'
run(['-t', f'{rep_end:.3f}', '-i', src, '-an', '-vf', vf, '-vsync', 'cfr', tmp + '/p%04d.png'])
fr = sorted(glob.glob(tmp + '/p*.png'))
S = [np.asarray(Image.open(p).convert('L').resize((180, 180)).filter(ImageFilter.GaussianBlur(1.5))) > 55 for p in fr]
def md(a, b):
    u = (S[a] | S[b]).sum(); return float((S[a] ^ S[b]).sum() * 100 / u) if u else 0.0
N = len(fr); step = float(np.median([md(k, k + 1) for k in range(N - 1)])) or 1e-6
diff = md(N - 1, 0); r = diff / step
bridge = []
if r <= 1.5:
    seq, mode = (fr[:-1] if md(N - 1, 0) <= step * 0.5 else fr), 'direct'
else:
    k = int(min(15, max(1, round(r) - 1)))           # as many in-between frames as the motion itself needs for that gap
    span = (k + 1) / FPS
    os.makedirs(tmp + '/b'); Image.open(fr[-1]).save(tmp + '/b/0.png'); Image.open(fr[0]).save(tmp + '/b/1.png'); Image.open(fr[0]).save(tmp + '/b/2.png')
    run(['-framerate', f'{1 / span:.6f}', '-i', tmp + '/b/%d.png', '-vf',
         f'minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none', '-frames:v', str(k + 2), tmp + '/b/m%03d.png'])
    bridge = sorted(glob.glob(tmp + '/b/m*.png'))[1:k + 1]
    seq, mode = fr + bridge, 'bridge'
for i, p in enumerate(seq): os.replace(p, f'{tmp}/s{i:04d}.png') if p in bridge else Image.open(p).save(f'{tmp}/s{i:04d}.png')
run(['-framerate', str(FPS), '-i', tmp + '/s%04d.png', '-c:v', 'libx264', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out])
base = os.path.splitext(out)[0]
info = {'mode': mode, 'r': round(r, 2), 'diff': round(diff, 2), 'step': round(step, 2), 'pace': round(mult, 3), 'frames': N,
        'bridge': len(bridge), 'rep_end': round(rep_end, 2), 'len': round(len(seq) / FPS, 2), 'fps': FPS}
json.dump(info, open(base + '.json', 'w'))
a, b = Image.open(f'{tmp}/s{len(seq) - 1:04d}.png'), Image.open(f'{tmp}/s0000.png')
j = Image.new('RGB', (1088, 540), 'white'); j.paste(a, (0, 0)); j.paste(b, (548, 0)); j.resize((540, 268)).save(base + '-join.jpg', quality=85)
if opt.get('strip') and bridge:
    ims = [Image.open(f'{tmp}/s{N - 1:04d}.png')] + [Image.open(f'{tmp}/s{N + i:04d}.png') for i in range(len(bridge))] + [Image.open(f'{tmp}/s0000.png')]
    w = 160; st = Image.new('RGB', (w * len(ims) + 4 * (len(ims) - 1), w), 'white')
    for i, im in enumerate(ims): st.paste(im.resize((w, w)), (i * (w + 4), 0))
    st.save(opt['strip'], quality=88)
print(json.dumps(info))
