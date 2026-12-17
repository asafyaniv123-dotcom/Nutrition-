// node tools/patches/manual-range.mjs [--undo] - notes.range[n]: a range given by hand where the finder found none (Asaf, 17 Dec, wave 1:
// 7 walking lunge with a twist, 13 lateral walk, 14 monster walk - she TRAVELS, so the grey-frame period finder returns
// 'window too short' and the move got no clip). The cycle comes from gait-period.py (limbs measured relative to the hips) or from a
// strip looked at frame by frame, and is written with its source:
//   notes.range["13"] = { start, end, window: [a, b], moving: [...], facing: 'front'|'side', posture: 'standing', src: '...' }
// It fills ONLY a move whose range has no best - it never overrides a range the finder chose - and is applied in memory every run,
// before the clips stage, so `--reclip=n` cuts it.
import fs from 'node:fs';
const F = 'tools/sheets/workout.mjs', UNDO = process.argv.includes('--undo');
const A = 'const RECLIP = opt.reclip ? String(opt.reclip).split(\',\').map(Number) : null, OLDCLIPS = RECLIP ? load(\'clips\') : null;';
const B = `for (const [k, mr] of Object.entries(notes.range || {})) { const r = ranges.items.find((x) => x.n === +k); if (!r || r.best) continue;   // notes.range: by hand, only where none was found (manual-range.mjs)
  Object.assign(r, { window: mr.window || [mr.start, mr.end], manual: mr.src || true, best: { start: mr.start, end: mr.end, len: +(mr.end - mr.start).toFixed(3), moving: mr.moving || ['hip', 'knee'], posture: mr.posture || 'standing', facing: mr.facing || 'front', pass: true, manual: true } }); }
` + A;
let s = fs.readFileSync(F, 'utf8'); const [f, t] = UNDO ? [B, A] : [A, B];
const n = s.split(f).length - 1; if (n !== 1) { console.error('anchor count ' + n); process.exit(1); }
fs.writeFileSync(F, s.replace(f, () => t)); console.log(UNDO ? 'undone' : 'applied');
