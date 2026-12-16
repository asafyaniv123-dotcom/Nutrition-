# usage: python -I mirror-loop.py <edit.mp4> <out-dir> [--a=0.75-1.4] [--b=3.0-4.2] - x476 (Asaf, 16 Dec): one complete side of the
#   paid result, then the same span flipped left-right as the other side; no in-between frames. Searches the cut points (start and
#   end standing) for the lowest seam: r = the silhouettes' difference at each join over the span's own median frame step - the same
#   measure as ve-loop.py. With a straight mirror both joins are the same picture flipped, so one r answers both.
import sys, os, subprocess, tempfile, glob, json
import numpy as np
from PIL import Image, ImageFilter, ImageOps
FF = os.environ['TEMP'] + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe'
args = [a for a in sys.argv[1:] if not a.startswith('--')]; opt = dict((a[2:] + '=').split('=')[:2] for a in sys.argv[1:] if a.startswith('--'))
src, out = args; os.makedirs(out, exist_ok=True); FPS = 24
A = [float(x) for x in opt.get('a', '0.75-1.4').split('-')]; B = [float(x) for x in opt.get('b', '3.0-4.2').split('-')]
run = lambda a: subprocess.run([FF, '-v', 'error', '-y'] + a, check=True)
d = tempfile.mkdtemp(); run(['-i', src, '-vf', f'fps={FPS},format=gray,scale=320:-2', d + '/g%04d.png'])
G = [np.asarray(Image.open(p)) for p in sorted(glob.glob(d + '/g*.png'))]
acc = np.zeros_like(G[0], bool)
for g in G[int(A[0] * FPS):int(B[1] * FPS) + 1]: acc |= g > 70
ys, xs = np.nonzero(acc); W0 = G[0].shape[1]; cx = (xs.min() + xs.max()) / 2
H0 = G[0].shape[0]; cw = min(W0, max(H0, int((xs.max() - xs.min()) * 1.1))); x0 = int(min(max(cx - cw / 2, 0), W0 - cw))
def sil(g, flip=False):
    im = Image.fromarray(g[:, x0:x0 + cw]).resize((180, 180)).filter(ImageFilter.GaussianBlur(1.5))
    if flip: im = ImageOps.mirror(im)
    return np.asarray(im) > 55
S = [sil(g) for g in G]; F = [sil(g, True) for g in G]
md = lambda a, b: float((a ^ b).sum() * 100 / max(1, (a | b).sum()))
step = float(np.median([md(S[k], S[k + 1]) for k in range(int(A[0] * FPS), int(B[1] * FPS))]))
best = []
for i in range(int(A[0] * FPS), int(A[1] * FPS) + 1):
    for j in range(int(B[0] * FPS), min(len(G) - 1, int(B[1] * FPS)) + 1):
        best.append((md(S[j], F[i]) / step, i, j))
best.sort(); r, i, j = best[0]
res = {'step': round(step, 2), 'best': [{'r': round(x[0], 2), 'a': round(x[1] / FPS, 3), 'b': round((x[2] + 1) / FPS, 3)} for x in best[:5]], 'crop_x_frac': [x0 / W0, (x0 + cw) / W0]}
# the loop: [a, b] then the same span mirrored; the seam frames side by side for the eye
X0 = x0 / W0
vf = f"crop=iw*{cw / W0:.5f}:ih:iw*{X0:.5f}:0,pad=iw:iw:0:(ow-ih)*0.3:black,scale=540:540"
ta, tb = i / FPS, (j + 1) / FPS
run(['-ss', f'{ta:.3f}', '-t', f'{tb - ta:.3f}', '-i', src, '-an', '-filter_complex',
     f"[0:v]fps={FPS},{vf},split[s1][s2];[s2]hflip[m];[s1][m]concat=n=2:v=1[o]", '-map', '[o]', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', out + '/loop.mp4'])
run(['-ss', f'{ta:.3f}', '-t', f'{tb - ta:.3f}', '-i', src, '-an', '-vf', f'fps={FPS},{vf}', out + '/s%03d.png'])
fr = sorted(glob.glob(out + '/s*.png')); a0, b0 = Image.open(fr[0]), Image.open(fr[-1])
j1 = Image.new('RGB', (1080, 540)); j1.paste(b0, (0, 0)); j1.paste(ImageOps.mirror(a0), (540, 0)); j1.save(out + '/join1.jpg')
j2 = Image.new('RGB', (1080, 540)); j2.paste(ImageOps.mirror(b0), (0, 0)); j2.paste(a0, (540, 0)); j2.save(out + '/join2.jpg')
for p in fr: os.remove(p)
res.update(a=ta, b=tb, r=round(r, 2), frames=2 * (j - i + 1)); json.dump(res, open(out + '/mirror.json', 'w')); print(json.dumps(res))
