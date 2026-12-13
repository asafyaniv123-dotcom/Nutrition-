# usage: python -I ve-final.py <edit.mp4> <loop.mp4> --factor=<f> --trim=<s>
#   --trim    the length of the clip that was SENT. kling keeps the clip's timing and pads the paid duration with a hold at
#             the end (13 Dec: the row, 4.1 s sent, came back 5.04 s with 0.9 s of standing still), so the result is cut
#             to the sent length first; without it the loop pauses before it starts again.
# The app's demo from a video-edit result (Asaf, 13 Dec): the final pace, a square around the figure, and a loop.
#   --factor  time stretch against the EDIT: 1.6 when the clip was sped up before the run (x1.6 of the sped pace), 1 when it
#             was not, and <1 for a short clip slowed to ~3.1 s for the model (back to exactly the source pace: src_len/3.1 s).
#             Above 1 the missing frames are filled by minterpolate (mci, 30 fps).
#   square    the figure's glow over all frames (bright pixels) gives a box; the crop is the box's width (at least the
#             frame height) around its centre, and when it is wider than tall the dark ground is padded, 60% above and 40% below,
#             so the figure sits near the middle and the floor reflection fades into the ground.
#   loop      the whole clip, closed by a 0.25 s dissolve from its end into its first frame (xfade from two inputs of the
#             same file - split/trim on one input hung ffmpeg). 540x540, 20 fps, crf 26, like every demo. Free; no model.
import sys, os, subprocess, tempfile, glob, re
import numpy as np
from PIL import Image
FF = os.environ['TEMP'] + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe'
args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--'))
src, out = args
f = float(opt.get('factor', '1'))
trim = ['-t', opt['trim']] if 'trim' in opt else []
run = lambda a: subprocess.run([FF, '-v', 'error', '-y'] + a, check=True)
info = subprocess.run([FF, '-i', src], capture_output=True, text=True).stderr
W, H = map(int, re.search(r'(\d{3,4})x(\d{3,4})', info).groups())
tmp = tempfile.mkdtemp()
run(['-i', src, '-vf', 'fps=4,scale=320:-2,format=gray', tmp + '/f%03d.png'])
acc = None
for p in sorted(glob.glob(tmp + '/f*.png')):
    a = np.asarray(Image.open(p)) > 70
    acc = a if acc is None else (acc | a)
ys, xs = np.nonzero(acc)
s = W / acc.shape[1]
x0, x1 = xs.min() * s, xs.max() * s
cx, bw = (x0 + x1) / 2, (x1 - x0) * 1.1
cw = int(min(W, max(H, bw))) // 2 * 2
cx0 = int(min(max(cx - cw / 2, 0), W - cw)) // 2 * 2
vf = f'setpts={f}*PTS'
if f > 1: vf += ',minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1'
vf += f',crop={cw}:{H}:{cx0}:0'
if cw > H: vf += f',pad={cw}:{cw}:0:{int((cw - H) * 0.6) // 2 * 2}:black'
vf += ',scale=540:540,fps=20'
mid = tmp + '/paced.mp4'
run(trim + ['-i', src, '-an', '-vf', vf, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', mid])
d = float(re.search(r'Duration: (\d+):(\d+):([\d.]+)', subprocess.run([FF, '-i', mid], capture_output=True, text=True).stderr).group(3))
run(['-ss', '0.25', '-i', mid, '-t', '0.25', '-i', mid, '-filter_complex',
     f'[0]settb=1/20,fps=20[a];[1]settb=1/20,fps=20[b];[a][b]xfade=transition=fade:duration=0.25:offset={d - 0.5:.3f}',
     '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '26', '-movflags', '+faststart', out])
print(out, f'factor {f}', f'crop {cw}x{H}+{cx0}', f'{d - 0.25:.2f} s')
