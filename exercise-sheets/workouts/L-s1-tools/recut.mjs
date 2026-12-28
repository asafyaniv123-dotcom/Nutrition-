// node recut.mjs <run>:<n> --range=<start>,<end> --sent=<4|5> [--facing=front|side] [--cover=none] --src="why this range"   (free, local; from the repo root)
//   One approved clip cut again to one whole repetition (or one to each side), set by eye: writes notes.range / notes.sent and the clip's own numbers in
//   08-clips.json. The files themselves come from rebuild-clips.mjs <run>:<n>, which reads those numbers and runs the same checks as the clips stage.
import fs from 'node:fs';
const [tok, ...r] = process.argv.slice(2), o = Object.fromEntries(r.map((a) => { const [k, ...v] = a.replace(/^--/, '').split('='); return [k, v.join('=')]; }));
const [run, n] = tok.split(':'), W = `exercise-sheets/workouts/${run}/w/`, rd = (f) => JSON.parse(fs.readFileSync(W + f, 'utf8')), wr = (f, j) => fs.writeFileSync(W + f, JSON.stringify(j, null, 1) + '\n');
const [start, end] = o.range.split(',').map(Number), span = +(end - start).toFixed(3), sent = +o.sent; if (!(span > .8 && [4, 5].includes(sent) && o.src)) throw new Error('usage: see line 1');
const C = rd('08-clips.json'), c = C.items.find((x) => x.n === +n), N = rd('notes.json'), old = (rd('05-ranges.json').items.find((x) => x.n === +n) || {}).best || {};
Object.assign(c, { start, end, len: span, span, reps_sent: 1, rep_start: start, sent, factor: +(span / sent).toFixed(4), pace: span, pace_factor: +(span / sent).toFixed(4), duration: sent, est: sent * 2, recut: '27 Dec: ' + o.src });
(N.range ??= {})[n] = { start, end, moving: ((N.range || {})[n] || old).moving || ['hip', 'knee'], posture: ((N.range || {})[n] || old).posture || 'standing', facing: o.facing || ((N.range || {})[n] || old).facing || 'side', src: o.src };
(N.sent ??= {})[n] = sent; if (o.cover === 'none' && (N.cover || {})[n]) { (N.cover_dropped ??= {})[n] = N.cover[n]; delete N.cover[n]; }
wr('08-clips.json', C); wr('notes.json', N); console.log(tok, start, end, span + ' s ->', sent, 's,', c.est, 'credits if produced');
