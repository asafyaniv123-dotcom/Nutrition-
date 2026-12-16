# usage: python -I seam-scan.py <out.json> <a.mp4> [b.mp4 ...]   - the seam of every demo loop (Asaf, 16 Dec: "the jumps in the loops").
#   A loop plays its last frame and then its first, so the seam is one more step of the motion - and it shows as a jump when that step
#   is much larger than the loop's own steps, or as a hitch when it is zero (the same picture twice: the figure stops for a frame).
#   Grey 96 px wide, mean absolute difference: steps d(i,i+1) inside the loop, seam d(last, first); ratio = seam / median step.
#   The step is the median over the steps that MOVE (> 0.05): older loops repeat frames, and a median over repeats is zero.
#   jump: ratio > 3; hitch: ratio < 0.2; still: nothing moves (a hold shown as a picture) and the seam is invisible. Also what a player meets at the seam: the stream's start time (not 0 = an edit list, which
#   Safari plays as a pause at every turn) and an audio track. Prints one line per file and writes the JSON.
import sys, json, re, subprocess, numpy as np
FF = 'ffmpeg'
def frames(p):
    info = subprocess.run([FF, '-hide_banner', '-i', p], capture_output=True, text=True).stderr
    m = re.search(r'Stream #\S+: Video: .*?, (\d+)x(\d+)', info)
    w, h = int(m.group(1)), int(m.group(2)); W = 96; H = max(2, round(h * W / w / 2) * 2)
    raw = subprocess.run([FF, '-v', 'error', '-i', p, '-vf', f'scale={W}:{H}', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
    st = re.search(r'start: (-?[\d.]+)', info); fps = re.search(r'([\d.]+) fps', info)
    return a, {'start': float(st.group(1)) if st else None, 'fps': float(fps.group(1)) if fps else None,
               'audio': 'Audio:' in info, 'size': f'{w}x{h}'}
out = {}
for p in sys.argv[2:]:
    a, meta = frames(p)
    d = np.abs(np.diff(a, axis=0)).mean(axis=(1, 2)); seam = float(np.abs(a[-1] - a[0]).mean())
    mv = d[d > 0.05]   # the steps where something moves: older loops repeat frames (a 12 fps motion in a 20 fps file), and a median over the
    dup = float((d <= 0.05).mean())   # repeats is zero, which would call every seam a jump
    med = float(np.median(mv)) if len(mv) >= 3 else 0.0
    r = seam / med if med else 0.0
    flag = ('still' if seam <= 0.05 else 'jump') if not med else 'jump' if r > 3 else 'hitch' if r < 0.2 else 'ok'
    if meta['start'] not in (None, 0.0): flag += '+start'
    out[p.replace('\\', '/').split('/')[-1]] = {**meta, 'frames': len(a), 'dur': round(len(a) / (meta['fps'] or 24), 2),
        'median_step': round(med, 2), 'repeated': round(dup, 2), 'seam': round(seam, 2), 'ratio': round(r, 2), 'flag': flag}
    o = out[p.replace('\\', '/').split('/')[-1]]
    print(f"{p.split('/')[-1]:>10}  {o['frames']:4d} fr  {o['dur']:5.2f}s  seam {o['seam']:6.2f}  step {o['median_step']:5.2f}  rep {o['repeated']:.2f}  x{o['ratio']:5.2f}  start {o['start']}  {o['flag']}")
json.dump(out, open(sys.argv[1], 'w'), indent=1)
