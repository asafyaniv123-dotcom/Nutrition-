# usage: python -I loop-pair.py <video.mp4> [--head=1.5] [--tail=2.0] [--top=5]
# Where a video-edit result closes into a loop (Asaf, 13 Dec, x367): compares every frame of the first --head seconds with
#   every frame of the last --tail seconds (mean absolute difference at 192 px wide, grey) and prints the closest pairs as
#   "start_frame end_frame diff seconds". Cut [start, end) and the last frame flows into the first. Free; no model.
import sys, subprocess, os, tempfile, glob
import numpy as np
from PIL import Image
args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = {a.split('=')[0][2:]: a.split('=')[1] for a in sys.argv[1:] if a.startswith('--')}
FF = os.environ.get('FFMPEG') or os.path.join(os.environ['TEMP'], 'fftool/node_modules/ffmpeg-static/ffmpeg.exe')
d = tempfile.mkdtemp()
subprocess.run([FF, '-v', 'error', '-i', args[0], '-vf', 'scale=192:-2', os.path.join(d, '%04d.png')], check=True)
fr = [np.array(Image.open(f).convert('L')).astype(np.float32) for f in sorted(glob.glob(os.path.join(d, '*.png')))]
out = subprocess.run([FF, '-i', args[0]], capture_output=True, text=True).stderr
fps = float([t for t in out.split(',') if ' fps' in t][0].split()[0])
n = len(fr); H = int(float(opt.get('head', 1.5)) * fps); T = int(float(opt.get('tail', 2.0)) * fps)
res = sorted((np.abs(fr[i] - fr[j]).mean(), i, j) for i in range(min(H, n)) for j in range(max(n - T, i + 1), n))
for dv, i, j in res[:int(opt.get('top', 5))]:
    print(i, j, '%.2f' % dv, '%.2f s' % ((j - i) / fps))
print('frames', n, 'fps', fps)
