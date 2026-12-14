# usage: python -I ve-bridge.py <loop.mp4> <out.mp4> --r=<seam r from loop.json> [--sec=auto] [--strip=<frames.jpg>]
#   A loop that does not close (Asaf, 14 Dec): no jump, no forward-and-back, no dissolve - the figure MOVES back to the start.
#   Frames are synthesised between the loop's last frame and its first by motion-compensated interpolation (ffmpeg
#   minterpolate, mci + bidirectional motion estimation; the RIFE binary could not be run here) and appended to the loop, so
#   the end flows into the start. Length from the size of the gap: r <= 2 -> 0.3 s, r <= 4 -> 0.45 s, above -> 0.6 s.
#   --strip writes the bridge frames side by side (last frame, the synthesised ones, first frame) - the place to see whether
#   the body tears or doubles mid-way; if it does, the bridge is not used.
import sys, os, subprocess, tempfile, glob, re
from PIL import Image
FF = os.environ['TEMP'] + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe'
args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = dict((a[2:] + '=').split('=')[:2] for a in sys.argv[1:] if a.startswith('--'))
src, out = args
r = float(opt.get('r') or 3)
sec = float(opt['sec']) if opt.get('sec') else (0.3 if r <= 2 else 0.45 if r <= 4 else 0.6)
FPS = 20
d = tempfile.mkdtemp()
subprocess.run([FF, '-v', 'error', '-i', src, '-vsync', '0', f'{d}/f%04d.png'], check=True)
fr = sorted(glob.glob(f'{d}/f*.png'))
last, first = fr[-1], fr[0]
k = max(2, round(sec * FPS))                      # frames in the bridge, not counting the two ends
# two frames [last, first] one bridge-length apart, interpolated to FPS: k frames in between
os.makedirs(f'{d}/b'); Image.open(last).save(f'{d}/b/0.png'); Image.open(first).save(f'{d}/b/1.png'); Image.open(first).save(f'{d}/b/2.png')
span = (k + 1) / FPS
subprocess.run([FF, '-v', 'error', '-framerate', f'{1/span:.6f}', '-i', f'{d}/b/%d.png', '-vf',
                f'minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none', '-frames:v', str(k + 2),
                f'{d}/b/m%03d.png'], check=True)
mid = sorted(glob.glob(f'{d}/b/m*.png'))[1:k + 1]
seq = fr + mid
for i, f in enumerate(seq): os.replace(f, f'{d}/s{i:04d}.png')
subprocess.run([FF, '-v', 'error', '-y', '-framerate', str(FPS), '-i', f'{d}/s%04d.png', '-c:v', 'libx264', '-crf', '26',
                '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], check=True)
if opt.get('strip'):
    ims = [Image.open(f'{d}/s{len(fr) - 1:04d}.png')] + [Image.open(f'{d}/s{len(fr) + i:04d}.png') for i in range(len(mid))] + [Image.open(f'{d}/s0000.png')]
    w = 220; ims = [im.resize((w, w * im.height // im.width)) for im in ims]
    st = Image.new('RGB', (w * len(ims) + 4 * (len(ims) - 1), ims[0].height), 'white')
    for i, im in enumerate(ims): st.paste(im, (i * (w + 4), 0))
    st.save(opt['strip'], quality=88)
print({'frames': len(fr), 'bridge': len(mid), 'sec': round(len(mid) / FPS, 2), 'r': r, 'out': out})
