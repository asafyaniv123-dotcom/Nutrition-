# usage: python -I match.py <out.json> - which run folder each shipped demo of the six dev workouts came from (Asaf, 18 Dec: the
#   posture, range and seam checks on every demo in 'בטן - 10 דקות' and the five other workouts in dev). The six are built in
#   six layouts, so the match is by CONTENT, not by name: a 24x24 grey picture of the shipped loop's first, middle and last
#   frame against every loop-like mp4 under those runs; the folder of the nearest is where sent.mp4 and edit.mp4 live.
import sys, os, glob, json, subprocess, re
import numpy as np
FF = os.environ['TEMP'] + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe'
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../..'))
IDS = ['fJQmoPKvjTg', '3guGRzS1oLA', 'AnYl6Nk9GOA', 'M0nREQKiAdo', 'vJCex3OdKtE', 'VCcar3MA07w']
W = json.load(open(R + '/data/workouts.json', encoding='utf8'))['workouts']
def exs(w):
    t = w.get('timed') or {}; o = []
    for p in [t, t.get('warm'), t.get('cool')]:
        if not p: continue
        for b in p.get('blocks') or [{'ex': p.get('ex') or []}]: o += b.get('ex') or []
    return list(dict.fromkeys(o))
def fp(f):
    raw = subprocess.run([FF, '-v', 'error', '-i', f, '-vf', 'fps=6,scale=24:24,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, 576).astype(np.float32) if raw else None
    return None if a is None or len(a) < 2 else a
def dist(a, b):
    # every frame of the shipped loop against its nearest frame in the candidate: a loop is a piece of the result
    return float(np.mean([np.min(np.mean(np.abs(b - x), axis=1)) for x in a]))
cands = []
for i in IDS:
    for f in glob.glob(f'{R}/exercise-sheets/workouts/{i}/ve/**/*.mp4', recursive=True) + glob.glob(os.environ['TEMP'] + f'/yt-{i}/w/p*/*.mp4'):
        b = os.path.basename(f)
        if b.startswith(('sent', 'clip', 'count')): continue
        cands.append((i, f))
FPC = {}
out = {}
for w in W:
    i = w['id'][2:]
    if i not in IDS: continue
    for x in exs(w):
        s = f'{R}/assets/exdemo/{x}.mp4'
        if not os.path.exists(s): out.setdefault(x, {'workouts': []})['workouts'].append(i); out[x]['ship'] = None; continue
        if x in out: out[x]['workouts'].append(i); continue
        a = fp(s); best = []
        for ci, f in cands:
            if ci != i: continue
            if f not in FPC: FPC[f] = fp(f)
            if FPC[f] is None: continue
            best.append((dist(a, FPC[f]), f))
        best.sort()
        d = os.path.dirname(best[0][1]) if best else None
        out[x] = {'workouts': [i], 'ship': s, 'from': best[0][1] if best else None, 'd': round(best[0][0], 1) if best else None,
                  'second': round(best[1][0], 1) if len(best) > 1 else None,
                  'sent': (d + '/sent.mp4') if d and os.path.exists(d + '/sent.mp4') else None,
                  'edit': (d + '/edit.mp4') if d and os.path.exists(d + '/edit.mp4') else None}
        print(x, i, out[x]['d'], out[x]['second'], (out[x]['from'] or '')[-60:], flush=True)
json.dump(out, open(sys.argv[1], 'w'), indent=1)
