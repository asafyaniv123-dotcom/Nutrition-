# usage: python -I audit.py <map.json> <out.json> [x...] - the posture and range check on every shipped demo of the six dev workouts
#   (Asaf, 18 Dec: 'כפיפות בטן הפוכות: הברכיים לא מגיעות לחזה, והאגן כמעט לא עולה'). tools/sheets/ve-pose-check.py, unchanged, twice:
#   A  sent clip vs the result (edit.mp4): angles, posture, facing - what the tool was built for;
#   B  sent clip vs the SHIPPED LOOP (assets/exdemo/x.mp4): only its RANGE line counts. ve-pose-check reads range over the whole
#      result, so a loop cut from half a repetition passed (x185); range is timing-free, so the loop can be read on its own.
#   The sent clip: sent.mp4, clip*.mp4, fJQmoPKvjTg clips/<name>*.mp4, VCcar3MA07w c<n>/sent.mp4 - the one whose length is
#   nearest the edit's (the result keeps the sent clip's timing). --moving from the run's prod.json where it declares it.
import sys, os, glob, json, subprocess, re
M = json.load(open(sys.argv[1])); OUT = sys.argv[2]; ONLY = sys.argv[3:]
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../..'))
PY = os.environ['TEMP'] + '/rbg/Scripts/python'; FF = os.environ['TEMP'] + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe'
CHK = R + '/tools/sheets/ve-pose-check.py'
def dur(f):
    m = re.search(r'Duration: ([\d:.]+)', subprocess.run([FF, '-i', f], capture_output=True, text=True).stderr)
    return sum(float(x) * 60 ** i for i, x in enumerate(reversed(m.group(1).split(':')))) if m else 0
def moving(wid, d):
    p = f'{R}/exercise-sheets/workouts/{wid}/prod.json'
    if not os.path.exists(p): return []
    try: items = json.load(open(p, encoding='utf8')).get('items') or []
    except Exception: return []
    name = os.path.basename(d); n = name.split('-')[0]
    for it in items:
        if str(it.get('n')) == n or (it.get('dir') or '').replace('\\', '/').endswith('/' + name):
            return it.get('moving') or []
    return []
res = json.load(open(OUT)) if os.path.exists(OUT) else {}
for x, v in M.items():
    if ONLY and x not in ONLY: continue
    if x in res and not ONLY: continue
    if not v.get('from') or v['d'] is None or v['d'] >= 10 or (v.get('second') or 99) / max(v['d'], 0.01) < 1.3:
        res[x] = {'workouts': v['workouts'], 'verdict': 'no-source', 'why': ['made before these videos: no trainer clip to compare']}; continue
    d = os.path.dirname(v['from']); wid = v['workouts'][0]
    edits = [f for f in glob.glob(d + '/edit*.mp4') if 'raw' not in f]
    lo = os.path.basename(v['from'])
    edit = next((f for f in edits if 'zz' in lo and 'zze' in f), None) or (d + '/edit.mp4' if os.path.exists(d + '/edit.mp4') else (edits[0] if edits else None))
    sc = glob.glob(d + '/sent.mp4') + [f for f in glob.glob(d + '/clip*.mp4') if 'cover' not in f]
    b = os.path.basename(d)
    sc += glob.glob(f'{R}/exercise-sheets/workouts/{wid}/clips/{b}*.mp4')
    if re.fullmatch(r'p\d+', b): sc += glob.glob(os.path.dirname(d) + '/c' + b[1:] + '/sent.mp4')
    if not edit or not sc:
        res[x] = {'workouts': v['workouts'], 'verdict': 'no-source', 'why': ['no sent clip or result found in ' + d]}; continue
    de = dur(edit); sent = min(sc, key=lambda f: abs(dur(f) - de))
    mv = moving(wid, d)
    def run(resf, keep_range_only):
        a = [PY, '-I', CHK, sent, resf, '--json=' + os.environ['TEMP'] + '/s1/snd/pc-' + x + '.json'] + (['--moving=' + ','.join(mv)] if mv else [])
        r = subprocess.run(a, capture_output=True, text=True)
        try: j = json.load(open(os.environ['TEMP'] + '/s1/snd/pc-' + x + '.json'))
        except Exception: return {'verdict': 'error', 'why': [r.stderr[-300:]]}
        os.remove(os.environ['TEMP'] + '/s1/snd/pc-' + x + '.json')
        if keep_range_only:
            w = [y for y in j['why'] if y.startswith('range')]
            return {'verdict': 'fail' if w else ('unread' if j['verdict'] == 'unread' else 'pass'), 'why': w, 'rom': j['rom']}
        return {'verdict': j['verdict'], 'why': j['why'], 'rom': j['rom'], 'posture': j['posture']}
    A = run(edit, False); B = run(v['ship'], True)
    verdict = 'fail' if 'fail' in (A['verdict'], B['verdict']) else ('eye' if 'eye' in (A['verdict'], B['verdict']) or 'unread' in (A['verdict'], B['verdict']) else 'pass')
    res[x] = {'workouts': v['workouts'], 'dir': d, 'sent': sent, 'edit': edit, 'loop': v['from'], 'moving': mv, 'A': A, 'B': B, 'verdict': verdict}
    print(x, wid, verdict, '| A', A['verdict'], A['why'], '| B', B['verdict'], B['why'], flush=True)
    json.dump(res, open(OUT, 'w'), indent=1)
json.dump(res, open(OUT, 'w'), indent=1)
