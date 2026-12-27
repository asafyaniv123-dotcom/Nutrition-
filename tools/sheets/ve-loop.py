# usage: python -I ve-loop.py <edit.mp4> <loop.mp4> --sent=<s> --factor=<f> [--min=2.5] [--strip=<frames.jpg>]
#                     [--keep=a-b[,c-d]] [--target=<s>] [--direct] [--frames=<dir>]
#   --direct (Asaf, 16 Dec): never in-between frames - the end joins the start as it is and r is only reported; the caller
#   (best-rep.py) has already picked the repetition that closes, and a loop over 1.2 is marked 'did not close', not bridged.
#   15 Dec (Asaf: "the final loop is exactly one repetition, as long as the trainer's repetition"): --target = her rep length
#   (rep-lengths.py); the pace is then the one uniform speed that makes the whole loop, seams included, that long - --min and the
#   factor rule step aside. --keep = the repetition's own span in the result, in seconds, when it is not 0..the frame most like
#   the first; two spans drop what lies between them (a pause the model added that hers does not have), the splice gets the
#   same interpolated seam as the loop's end. Then tools/sheets/loop-check.py decides whether the loop may go on a page.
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
KEEP = [tuple(map(float, x.split('-'))) for x in opt['keep'].split(',')] if opt.get('keep') else [(0.0, rep_end)]
rep_end = sum(b - a for a, b in KEEP)
mult = f if f > 1 else 1.0                       # sped up before sending -> back to the source pace; slowed -> stays
if rep_end * mult < mn: mult = mn / rep_end      # never a repetition shorter than --min
TARGET = float(opt['target']) if opt.get('target') else None
DIRECT = 'direct' in opt
if TARGET: mult = TARGET / rep_end
run = lambda a: subprocess.run([FF, '-v', 'error', '-y'] + a, check=True)
info = subprocess.run([FF, '-i', src], capture_output=True, text=True).stderr
W, H = map(int, re.search(r'(\d{3,4})x(\d{3,4})', info).groups())
tmp = tempfile.mkdtemp()
run(['-ss', f'{KEEP[0][0]:.3f}', '-t', f'{KEEP[-1][1] - KEEP[0][0]:.3f}', '-i', src, '-vf', 'fps=4,scale=320:-2,format=gray', tmp + '/f%03d.png'])
acc = None
for p in sorted(glob.glob(tmp + '/f*.png')):
    a = np.asarray(Image.open(p)) > 70
    acc = a if acc is None else (acc | a)
ys, xs = np.nonzero(acc); s = W / acc.shape[1]
x0, x1 = xs.min() * s, xs.max() * s
cx, bw = (x0 + x1) / 2, (x1 - x0) * 1.1
cw = int(min(W, max(H, bw))) // 2 * 2
cx0 = int(min(max(cx - cw / 2, 0), W - cw)) // 2 * 2
def make(mult, tag):
    vf = f'setpts={mult:.4f}*PTS'
    if mult > 1.001: vf += f',minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1'
    vf += f',crop={cw}:{H}:{cx0}:0'
    if cw > H: vf += f',pad={cw}:{cw}:0:{int((cw - H) * 0.6) // 2 * 2}:black'
    vf += f',scale=540:540,fps={FPS}'
    spans = []
    for si, (ka, kb) in enumerate(KEEP):
        dd = f'{tmp}/{tag}{si}'; os.makedirs(dd)
        run(['-ss', f'{ka:.3f}', '-t', f'{kb - ka:.3f}', '-i', src, '-an', '-vf', vf, '-fps_mode', 'cfr', dd + '/p%04d.png'])
        spans.append(sorted(glob.glob(dd + '/p*.png')))
    fr = [p for sp in spans for p in sp]
    S = {p: np.asarray(Image.open(p).convert('L').resize((180, 180)).filter(ImageFilter.GaussianBlur(1.5))) > 55 for p in fr}
    def md(a, b):
        u = (S[a] | S[b]).sum(); return float((S[a] ^ S[b]).sum() * 100 / u) if u else 0.0
    step = float(np.median([md(sp[k], sp[k + 1]) for sp in spans for k in range(len(sp) - 1)])) or 1e-6
    def seam(pa, pb, name):   # in-between frames from pa to pb, as many as the motion itself needs for that gap
        r = md(pa, pb) / step
        if r <= 1.5 or DIRECT: return r, []
        k = int(min(15, max(1, round(r) - 1))); span = (k + 1) / FPS; bd = f'{tmp}/{tag}{name}'
        os.makedirs(bd); Image.open(pa).save(bd + '/0.png'); Image.open(pb).save(bd + '/1.png'); Image.open(pb).save(bd + '/2.png')
        run(['-framerate', f'{1 / span:.6f}', '-i', bd + '/%d.png', '-vf',
             f'minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none', '-frames:v', str(k + 2), bd + '/m%03d.png'])
        return r, sorted(glob.glob(bd + '/m*.png'))[1:k + 1]
    seq, splices = [], []
    for si, sp in enumerate(spans):
        seq += sp
        if si + 1 < len(spans):
            rr, bb = seam(sp[-1], spans[si + 1][0], f'j{si}'); seq += bb; splices.append({'r': round(rr, 2), 'bridge': len(bb)})
    diff = md(fr[-1], fr[0]); r, bridge = seam(fr[-1], fr[0], 'end')
    if r <= 1.5 or DIRECT:
        mode = 'direct'
        if diff <= step * 0.5: seq = seq[:-1]
    else: seq, mode = seq + bridge, 'bridge'
    return seq, bridge, fr, dict(mode=mode, r=r, diff=diff, step=step, N=len(fr), splices=splices)
seq, bridge, fr, M = make(mult, 'a')
if TARGET:   # one uniform pace, seams included: correct it until the whole loop is the target (+-2%)
    for it in range(4):
        if abs(len(seq) / FPS - TARGET) <= 0.02 * TARGET: break
        mult *= (TARGET - (len(seq) - M['N']) / FPS) / (M['N'] / FPS)
        seq, bridge, fr, M = make(mult, 'b' + str(it))
mode, r, diff, step, N = M['mode'], M['r'], M['diff'], M['step'], M['N']
for i, p in enumerate(seq): Image.open(p).save(f'{tmp}/s{i:04d}.png')
if opt.get('frames'):   # the loop's frames before the encode, lossless (27 Dec: a before / after pair is compared pixel by pixel on them)
    os.makedirs(opt['frames'], exist_ok=True)
    for i, p in enumerate(seq): Image.open(p).convert('RGB').save(f"{opt['frames']}/{i + 1:04d}.png")
run(['-framerate', str(FPS), '-i', tmp + '/s%04d.png', '-c:v', 'libx264', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out])
base = os.path.splitext(out)[0]
info = {'mode': mode, 'r': round(r, 2), 'diff': round(diff, 2), 'step': round(step, 2), 'pace': round(mult, 3), 'frames': N,
        'bridge': len(bridge), 'rep_end': round(rep_end, 2), 'len': round(len(seq) / FPS, 2), 'fps': FPS}
if KEEP != [(0.0, rep_end)] or len(KEEP) > 1: info['keep'] = KEEP; info['splices'] = M['splices']
if TARGET: info['target'] = TARGET
json.dump(info, open(base + '.json', 'w'))
a, b = Image.open(f'{tmp}/s{len(seq) - 1:04d}.png'), Image.open(f'{tmp}/s0000.png')
j = Image.new('RGB', (1088, 540), 'white'); j.paste(a, (0, 0)); j.paste(b, (548, 0)); j.resize((540, 268)).save(base + '-join.jpg', quality=85)
if opt.get('strip') and bridge:
    e0 = len(seq) - len(bridge)
    ims = [Image.open(f'{tmp}/s{e0 - 1:04d}.png')] + [Image.open(f'{tmp}/s{e0 + i:04d}.png') for i in range(len(bridge))] + [Image.open(f'{tmp}/s0000.png')]
    w = 160; st = Image.new('RGB', (w * len(ims) + 4 * (len(ims) - 1), w), 'white')
    for i, im in enumerate(ims): st.paste(im.resize((w, w)), (i * (w + 4), 0))
    st.save(opt['strip'], quality=88)
print(json.dumps(info))
