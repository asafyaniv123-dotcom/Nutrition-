// node tools/sheets/workout.mjs <youtube link | id> [--from=<stage>] [--uhd=<file> --light=<file>] [--out=<dir>] - one workout video,
//   from the link to dev, the fast way (Asaf, 15 Dec: "one command, not a new script per video"). Every stage writes
//   <out>/<NN-stage>.json; a re-run skips what is written and continues where it stopped (--from=<stage> redoes it and all after).
//   Free until the gate. Nothing here spends a credit: the paid calls are Higgsfield tools, run by hand from prod-queue.json.
//
//   1 download   best quality there is (-f bestvideo -> uhd.*) + a light 720p copy on the same timeline (light.*)   $TEMP/yt-<id>/
//   2 scan       workout-scan.py on the light copy: camera cuts, on-screen text regions (OCR), thin bars, preview windows, segments
//   3 structure  the moves in order from the segments: name from the screen, side, repeat of, work/rest seconds
//   4 match      against data/exercises.json and EX_DEMO, by name AND equipment (a demo needing more equipment is not 'exists')
//   5 ranges     workout-range.py, 4 at a time: one repetition mid-set, from one shot, never in the preview window; pose r, zoom, edges
//   6 overlay    the boxes to blank, each checked against the body's box over the range (blank only where she never comes)
//   7 clips      cut from the FULL-quality source (decoded only over the range), blanked, sped/slowed, ve-crop.py; then
//                workout-verify.py measures the coverage on the clip that will be sent (OCR again) and the cuts
//   8 gate       ONE page: matching + clips + phases; a clip that passed every check is pre-approved ✅, the exceptions on top with why
//   --- stops. Asaf decides on the page: his clicks -> /review on the server, the only source (rule of 16 Dec) ---
//   9 decide     node workout.mjs <id> --decide=gate
//   10 prod      prompts (base + posture + equipment + feet), reference image by posture, cost -> prod-queue.json; refuses while
//                notes.json lacks a posture sentence or the shoes; equipment still in 'pilot' runs only its pilot_moves
//   --- the Higgsfield calls, 4 at a time, by hand: upload sent.mp4 + ref, estimate, generate; record with --job/--result ---
//   11 post      per result, as it lands (--result=<n>=<url>): download, figures, jumps (a flip is unflipped locally), pose check, loop
//   12 products  the products page, pre-approved where every check passed and the equipment questions are answered in notes.json
//   13 ship      after --decide=products: workout-ship.mjs (library in 11 languages, EX_DEMO dev, the timed workout, browser check)
//
//   node tools/sheets/workout.mjs --list=<file.txt>       LIST mode (Asaf, 16 Dec): a file of links, one per line ('#' lines are
//                                                         comments), each a video of ONE exercise (8-17 s, clean, no captions). The
//                                                         list's id is L-<file name>; per link: download at full quality, scan (cuts,
//                                                         text), one move = the whole video; then the SAME stages: one repetition
//                                                         (r <= 1.2, body and equipment whole in the frame, 15% over the head), match
//                                                         by motion and equipment ('exists' = our demo beside it, skipped), the clip,
//                                                         ONE gate page. Caps: 220 credits for the list, 10 a move.
//   node tools/sheets/workout.mjs --failures              the failure table (below): every failure seen, the check that now catches it
//   node tools/sheets/workout.mjs --promote <kind> <id>   equipment from 'pilot' to 'catalog' after Asaf approved its pilot
//   Pages go to the server when REVIEW_BASE and REVIEW_KEY are set (push-server /review); otherwise they stay local.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync, spawn } from 'node:child_process';
import { reviewKit } from './review-kit.mjs';
import { dupCheck, proposeTags, PATTERNS } from './workout-dups.mjs'; import crypto from 'node:crypto';

// ── THE FAILURE TABLE ── a failure that is new is written here, between videos, with the check that now catches it; never a new
//   script. `check` names the place in this tool (or the tool it calls) that stops it.
export const FAILURES = [
  { id: 'low-res', date: '2026-12-15', video: 'M0nREQKiAdo', what: 'downloaded with a 720p cap while the source had 4K; the page looked poor', check: 'download: -f bestvideo, the resolution printed and stored' },
  { id: 'setup-not-reps', date: '2026-12-15', video: 'M0nREQKiAdo', what: 'clips of her setting up the band, changing side, taking her place', check: 'ranges: window starts 12 s into the set, ends 2 s before; r <= 1.2 between two equal poses' },
  { id: 'preview-window', date: '2026-12-15', video: 'M0nREQKiAdo', what: 'the next-move preview (picture in picture) inside a range', check: 'scan: framed-rectangle detector; ranges: preview seconds removed from the window' },
  { id: 'camera-cut', date: '2026-12-15', video: 'M0nREQKiAdo', what: 'the camera changes angle mid-move', check: 'ranges: longest shot without a cut; clips: workout-verify.py cuts' },
  { id: 'overlay-slipped', date: '2026-12-15', video: 'M0nREQKiAdo', what: 'the progress bar and its grey track were left in the sent clip, twice', check: 'scan: thin-bar detector; clips: workout-verify.py OCR + bars on the sent clip' },
  { id: 'period-min', date: '2026-12-15', video: 'M0nREQKiAdo', what: 'rep-period.py stuck on --min (first dip = noise or half a move)', check: 'workout-range.py: deepest dip at 5 fps, refined at 25 fps' },
  { id: 'zoom', date: '2026-12-15', video: 'M0nREQKiAdo', what: 'a range that closes in pixels while the camera zooms between its ends', check: 'workout-range.py: torso ratio end/start beyond 8% fails' },
  { id: 'slow-crop', date: '2026-12-15', video: 'M0nREQKiAdo', what: 'cutting a clip took ~2 min (the whole 4K decoded)', check: 'clips: -ss before -i on the 4K, detection on the light copy' },
  { id: 'half-cycle', date: '2026-12-13', video: 'fJQmoPKvjTg', what: 'only the lateral half of Lateral to Front Raise was sent', check: 'gate: five phase frames of every clip on the page' },
  { id: 'ends-open', date: '2026-12-13', video: 'fJQmoPKvjTg', what: 'x364, the alternating row, Lateral to Front: loops that never closed', check: 'ranges: pose r <= 1.2, both ends side by side on the page' },
  { id: 'under-3s', date: '2026-12-13', video: 'fJQmoPKvjTg', what: 'the model refuses a clip under 3 s', check: 'clips: slowed to 3.1 s; the loop returns to her pace (factor)' },
  { id: 'cropped-equipment', date: '2026-12-14', video: 'vJCex3OdKtE', what: 'the BOSU cut at the frame edge in 19 and 21 while the body check passed', check: 'gate: equipment crops for the eye; products: the equipment questions of its kind' },
  { id: 'second-platform', date: '2026-12-14', video: 'vJCex3OdKtE', what: 'BOSU #4 came back with a second platform', check: 'equipment.json: count and orientation in the sentence; products: parts answered beside the crops' },
  { id: 'sneakers-barefoot', date: '2026-12-14', video: 'vJCex3OdKtE', what: 'a laced sneaker where she is barefoot (#9)', check: 'prod: refuses without notes.shoes; the feet sentence in every prompt; products: feet sheet' },
  { id: 'mirror-figure', date: '2026-12-14', video: 'AnYl6Nk9GOA', what: 'her reflection can come back as a second figure', check: 'prod: the one-figure sentence; post: ve-count.py on every frame' },
  { id: 'flip-mid-clip', date: '2026-12-14', video: 'AnYl6Nk9GOA', what: '2 and 12 flipped head-left to head-right at frame 49', check: 'post: ve-jumps.py; a flip is fixed by ve-unflip.py, never re-run' },
  { id: 'loop-short', date: '2026-12-14', video: 'AnYl6Nk9GOA', what: 've-final cut 4 at 1.3 s of a 1.88 s repetition', check: 'post: a loop under 90% of her repetition goes to ve-loop.py' },
  { id: 'label-dropped', date: '2026-12-15', video: 'M0nREQKiAdo', what: 'LUNGE OPENER OPP. (a 30 s move) missing from the scan: its label sat over a camera change and every piece was under 3 s', check: 'OPEN - scan: pieces of 1 s join a group by ink; only a group of 3 s is read. Still missing after that, so the gate page lists every gap over 20 s that no rest explains (M0nREQKiAdo: 5, incl. 241-282; AnYl6Nk9GOA: 0)' },
  { id: 'label-split', date: '2026-12-15', video: 'M0nREQKiAdo', what: 'KICK BACK read as three segments (957-969, 982-1012) and DL for RDL', check: 'OPEN - scan: same text within 15 s is one segment; the gaps here are longer' },
  { id: 'names-dont-match', date: '2026-12-15', video: 'AnYl6Nk9GOA', what: 'a video already produced (x434-x445 in dev) read as 3 new + 4 similar: the library names describe the motion, her labels do not', check: 'match: a video whose src is in data/workouts.json maps by position (AnYl6Nk9GOA: 15 of 15 exist, each id as in dev). OPEN for a new video: names stay a proposal, the gate shows her beside our demo' },
  { id: 'no-label-ring', date: '2026-12-15', video: 'VCcar3MA07w', what: 'no name on screen while she works (only NEXT in the rest, a caption at the start): the scan found 0 moves', check: 'scan: a timer-ring mode - the set is the rise of the ring\'s fill, the ring with the most resets; the name by OCR round the start' },
  { id: 'timer-in-label', date: '2026-12-15', video: 'VCcar3MA07w', what: 'the timer\'s digits chained into the label region and the opening \'15 MINS\' moved the ring\'s centre 100 px', check: 'scan: digits cluster only with digits; the ring centre is the median digit box' },
  { id: 'mask-chained', date: '2026-12-15', video: 'VCcar3MA07w', what: 'one text region grew over most of the frame: every range read as a hold, every move \'label on the body\'', check: 'OVER: a region over 15% of the frame is masked by its own boxes' },
  { id: 'hinge-floor', date: '2026-12-15', video: 'VCcar3MA07w', what: 'Romanian deadlift and bent-over row read as \'floor\'', check: 'range + motion: standing = hips well above the ankles' },
  { id: 'alternating-half', date: '2026-12-15', video: 'VCcar3MA07w', what: 'an alternating lunge cut to half a cycle (r 17.6)', check: 'ranges: --nohalf for ALT / ALTERNATING' },
  { id: 'short-set-window', date: '2026-12-15', video: 'VCcar3MA07w', what: 'a 27 s set left no window after 12 s of setting up', check: 'ranges: the window starts at min(12 s, 20% of the set)' },
  { id: 'kb-cut-by-crop', date: '2026-12-15', video: 'VCcar3MA07w', what: 'the kettlebell cut at the top of the frame in 19 (lying triceps press) while every body point passed, and smeared by the timer\'s blank box', check: 'overlay + clips: the kettlebell found in every frame (ve-crop.py --kb): never blanked over, inside the crop with the margin; still cut uncropped = not sent' },
  { id: 'timer-box-huge', date: '2026-12-15', video: 'VCcar3MA07w', what: 'the timer\'s blank box covered the left third of the frame (its region took in the opening caption): left uncovered in 3 because she crossed it, a smear over the kettlebell in 19', check: 'OVER: a ring timer is masked by the ring itself (centre and 2.1 digit widths)' },
  { id: 'three-swings', date: '2026-12-15', video: 'VCcar3MA07w', what: 'the swing range was 5 s - three swings of 1.67', check: 'workout-range.py: a dip at a half, third or quarter of the period, nearly as deep, is the repetition; the pace rule 1.5-4 s' },
  { id: 'alt-one-side', date: '2026-12-15', video: 'VCcar3MA07w', what: 'the alternating lunge with a pass-under sent one side only (r 13.34): the cycle (~6-7 s) was beyond --max 7', check: 'ranges: ALT / ALTERNATING searches up to 12 s over the whole set; a cycle over 6 s is sped to 6' },
  { id: 'model-fills-time', date: '2026-12-15', video: 'VCcar3MA07w', what: 'a 3.1 s clip in a 4 s call: the goblet squat came back with a second dip, the press stalled at the chest and never lowered', check: 'clips: the sent clip is exactly the paid length (4.0 / 5.0 s), one uniform speed change' },
  { id: 'stale-decision', date: '2026-12-15', video: 'VCcar3MA07w', what: 'the products stage reused the pilot\'s page and its saved decision, and approved 8 results he never saw', check: 'decisions(..., since): a decision older than its page is none; the products page is rebuilt when its results change' },
  { id: 'first-rep-raw', date: '2026-12-16', video: 'VCcar3MA07w', what: 'the swing (two swings in the result) was cut to its first one by a plain trim: 1280x720, no seam measured, her 1.68 s copied - and the cut still held the model\'s extra drop after the swing; Asaf: too fast', check: 'post: the first repetition goes through ve-loop.py --keep --target like any loop; workout.mjs PACE: a kettlebell ballistic plays at 2.2-3 s' },
  { id: 'bridge-shipped', date: '2026-12-16', video: 'VCcar3MA07w', what: 'five loops in main are bridges over r 5-10.7 (x477-x480, x482), made before the r <= 1.2 rule; the products page did not flag them', check: 'post verdict: bridge with r > 1.2 = a loop failure (workout-after.mjs, 15 Dec)' },
  { id: 'decision-not-clicked', date: '2026-12-16', video: 'VCcar3MA07w', what: '14-ship was written from a line copied out of his message (--line), and an untouched page could save its own initial marks as if they were his', check: 'standing rule: decisions() reads the server only, refuses --line and a page with no publish time, and takes nothing without _by.click - set by the review kit from a trusted user event alone' },
  { id: 'kb-see-through', date: '2026-12-15', video: 'VCcar3MA07w', what: 'lying triceps (19): the kettlebell came out as outlines only, see-through, on the floor reference', check: 'by eye on the kettlebell crops (notes.eq); no automatic check yet' },
  { id: 'bridge-morph', date: '2026-12-15', video: 'VCcar3MA07w', what: 'alternating lunge (3): the loop closed with a 10-frame bridge at r 11 - the figure morphs back to standing', check: 'products: a bridge over r 1.2 is a loop failure; no artificial loop when the result never returns - one attempt at a longer paid length' },
  { id: 'kb-out-overhead', date: '2026-12-15', video: 'VCcar3MA07w', what: 'at the top of the press the result\'s kettlebell left the frame: the model places the figure as in the clip, which had 6% above the bell', check: 'clips: ve-crop --headroom=0.15 (a wall-coloured band on top when the crop cannot give it); post: ve-crop --check --kbenv on the result' },
  { id: 'goblet-is-swing', date: '2026-12-15', video: 'VCcar3MA07w', what: 'a goblet squat matched the swing demo; KETTLEBELLSWINGS (OCR glued) matched no name', check: 'motion: every moving joint\'s range must agree; match: the name score also compares letters without spaces' },
];

const R = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..', '..');
const S = path.join(R, 'tools', 'sheets'), T = process.env.TEMP || '/tmp', PY = path.join(T, 'rbg', 'Scripts', 'python');
const STAGES = ['download', 'scan', 'structure', 'match', 'ranges', 'motion', 'overlay', 'clips', 'gate', 'decide', 'prod', 'post', 'products', 'ship'];
const argv = process.argv.slice(2), opt = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : true]; }));
const pos = argv.filter((a) => !a.startsWith('--'));
const EQ = JSON.parse(fs.readFileSync(path.join(S, 'equipment.json'), 'utf8'));
const CAP_MOVE = 10, CAP_LIST = 220, PRICE = 2, POOL = 4;
const LIST = typeof opt.list === 'string' ? opt.list : null, CAP_VIDEO = LIST ? CAP_LIST : 150;

if (opt.failures) { for (const f of FAILURES) console.log(`${f.date}  ${f.id.padEnd(18)} ${f.video.padEnd(12)} ${f.what}\n${' '.repeat(32)}-> ${f.check}`); process.exit(0); }
if (opt.promote) {
  const [kind, vid] = [opt.promote === true ? pos[0] : opt.promote, opt.promote === true ? pos[1] : pos[0]];
  const k = EQ.kinds[kind]; if (!k) throw new Error('no such kind: ' + kind); if (!vid) throw new Error('which video proved it?');
  k.status = 'catalog'; k.since = new Date().toISOString().slice(0, 10); k.proven = [...new Set([...(k.proven || []), vid])];
  fs.writeFileSync(path.join(S, 'equipment.json'), JSON.stringify(EQ, null, 1) + '\n'); console.log(kind, '-> catalog', k.proven); process.exit(0);
}
const vidOf = (s) => (String(s).match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/) || [])[1] || (/^[\w-]{11}$/.test(String(s).trim()) ? String(s).trim() : null);
// LIST: the links, in the file's order; a '# name' line names the source of the links under it (OPEX, PureGym)
const LINKS = LIST ? (() => { let grp = ''; const out = [];
  for (const l of fs.readFileSync(LIST, 'utf8').split(/\r?\n/).map((x) => x.trim()).filter(Boolean)) {
    if (l.startsWith('#')) { grp = l.replace(/^#+\s*/, ''); continue; }
    const v = vidOf(l); if (!v) throw new Error('not a YouTube link or id in the list: ' + l); if (!out.some((x) => x.id === v)) out.push({ id: v, group: grp }); }
  if (!out.length) throw new Error('the list is empty: ' + LIST); return out; })() : null;
const link = LIST ? 'list' : pos[0]; if (!link) { console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).join('\n')); process.exit(1); }
const ID = LIST ? 'L-' + path.basename(LIST).replace(/\.[^.]+$/, '').replace(/[^\w-]/g, '-') : vidOf(link);
if (!ID) throw new Error('not a YouTube link or id: ' + link);
const OUT = path.resolve(opt.out || path.join(R, 'exercise-sheets', 'workouts', ID, 'w')), MED = path.join(T, 'yt-' + ID), WK = path.join(MED, 'w');
for (const d of [OUT, MED, WK]) fs.mkdirSync(d, { recursive: true });
const FROM = opt.from ? STAGES.indexOf(opt.from) : 99;
if (opt.from && FROM < 0) throw new Error('no stage ' + opt.from + ' - one of ' + STAGES.join(' '));

const file = (st) => path.join(OUT, String(STAGES.indexOf(st) + 1).padStart(2, '0') + '-' + st + '.json');
const load = (st) => (fs.existsSync(file(st)) ? JSON.parse(fs.readFileSync(file(st), 'utf8')) : null);
const save = (st, v) => { fs.writeFileSync(file(st), JSON.stringify(v, null, 1)); return v; };
const notesF = path.join(OUT, 'notes.json'), notes = fs.existsSync(notesF) ? JSON.parse(fs.readFileSync(notesF, 'utf8')) : {};
const py = (args, o = {}) => execFileSync(PY, ['-I', '-X', 'utf8', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', o.err ? 'inherit' : 'ignore'], maxBuffer: 1 << 28 }).trim();
const lastJson = (s) => JSON.parse(s.trim().split('\n').filter((l) => l.startsWith('{')).pop());
const pyAsync = (args) => new Promise((res, rej) => { const p = spawn(PY, ['-I', '-X', 'utf8', ...args]); const o = [], e = [];
  p.stdout.on('data', (d) => o.push(d)); p.stderr.on('data', (d) => e.push(d)); p.on('close', (c) => (c ? rej(new Error(args[0] + ': ' + Buffer.concat(e).toString('utf8').slice(-600))) : res(Buffer.concat(o).toString('utf8')))); });
async function pool(items, fn, n = POOL) { const out = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); } })); return out; }
const probe = (f) => JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height,r_frame_rate,codec_name:format=duration', '-of', 'json', f], { encoding: 'utf8' }));
const ff = (args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args]);
const norm = (t) => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/L/g, 'I');
const SIDE = /\(?\b(RIGHT|LEFT|R|L|OPP\.?|OPPOSITE ?(LEG|ARM|SIDE)?|SWITCH ?(LEG|ARM|SIDE)?|OTHER SIDE|\+ ?OPP\.?)\b\)?/gi;
const base = (t) => norm(String(t).replace(SIDE, ''));
const log = (...a) => console.log('[' + ID + ']', ...a);
// one source per move: the video itself, or in LIST mode the move's own video (n = its place in the list) - every stage reads
//   SRC(n) / SCAN(n) where it read dl / scan
const SRC = (n) => (LIST ? dl.items.find((d) => d.n === n) : dl), SCAN = (n) => (LIST ? scan.items.find((d) => d.n === n) : scan);
// a library title, not a sentence: 'How To Do A Barbell Back Squat | PureGym' -> 'Barbell Back Squat'
const cleanTitle = (t) => String(t || '').replace(/\s*[|:–—-]\s*(OPEX|PureGym|Pure Gym)\b.*$/i, '').replace(/^(OPEX|PureGym)\s*(Exercise Library|Fitness)?\s*[:|–—-]\s*/i, '')
  .replace(/^(how to( properly| correctly)?( do| perform)?( an?| the)?|exercise (guide|library|demo)\s*[:|-]?)\s+/i, '').replace(/\s*\((tutorial|demo|how to)[^)]*\)\s*$/i, '').replace(/\s+/g, ' ').trim();

async function stage(st, fn) {
  const i = STAGES.indexOf(st); const have = load(st);
  if (have && i < FROM) return have;
  log('stage', i + 1, st, '...'); const t0 = Date.now();
  const v = await fn(); if (v === undefined) return undefined;
  v._took_s = Math.round((Date.now() - t0) / 1000); save(st, v); log('  done', st, v._took_s + ' s');
  if (opt.to === st) { log('stopped after', st, '(--to)'); process.exit(0); }   // a cheap stage re-checked without the heavy ones after it
  return v;
}

// 1 ─ download
const dl = await stage('download', async () => {
  if (LIST) {   // every link at full quality and a light copy, two at a time (the session rule: heavy work one or two at a time)
    const failed = [], get = (args) => { try { execFileSync(PY, args, { stdio: ['ignore', 'inherit', 'pipe'] }); return null; } catch (e) { return String(e.stderr || e.message).split('\n').find((l) => /ERROR/.test(l)) || 'failed'; } };
    const all = await pool(LINKS, async (L, i) => { const M = path.join(T, 'yt-' + L.id); fs.mkdirSync(M, { recursive: true });
      const fnd = (stem) => fs.readdirSync(M).find((f) => f.startsWith(stem + '.') && !/\.(json|vtt|part|ytdl)$/.test(f));
      const YT = ['-m', 'yt_dlp', '--no-playlist', '--no-progress', '-q'];
      for (const [stem, fmt, extra] of [['uhd', 'bestvideo', ['--write-info-json']], ['light', 'bv*[height<=720][ext=mp4]/bv*[height<=720]', []]]) {
        if (fnd(stem)) continue; const args = ['-I', ...YT, '-f', fmt, ...extra, '-o', path.join(M, stem + '.%(ext)s'), 'https://youtu.be/' + L.id];
        let err = get(args); if (err) { await new Promise((r) => setTimeout(r, 20000)); err = get(args); }
        if (err) { log(`  ${i + 1}. ${L.id} NOT downloaded: ${err.slice(0, 120)}`); failed.push({ n: i + 1, id: L.id, url: 'https://youtu.be/' + L.id, why: err.slice(0, 300) }); return null; } }
      const infoF = fs.readdirSync(M).find((f) => f.endsWith('.info.json')), info = infoF ? JSON.parse(fs.readFileSync(path.join(M, infoF), 'utf8')) : {};
      const uhd = path.join(M, fnd('uhd')), light = path.join(M, fnd('light')), pu = probe(uhd), pl = probe(light), su = pu.streams[0], sl = pl.streams[0];
      log(`  ${i + 1}. ${L.id} ${su.width}x${su.height} ${(+pu.format.duration).toFixed(1)} s  ${info.title || ''}`);
      return { n: i + 1, id: L.id, group: L.group, url: 'https://youtu.be/' + L.id, title: info.title || '', channel: info.channel || info.uploader || L.group, description: (info.description || '').slice(0, 1500),
        duration: +pu.format.duration, uhd, uhd_size: [su.width, su.height], uhd_codec: su.codec_name, light, light_size: [sl.width, sl.height], dir: M };
    }, 2), items = all.filter(Boolean);
    const long = items.filter((d) => d.duration > 30);
    if (long.length) log('  longer than one exercise (> 30 s), read as one move anyway:', long.map((d) => d.n + '. ' + d.id).join(', '));
    return { list: LIST, id: ID, title: path.basename(LIST), channel: [...new Set(items.map((d) => d.group || d.channel))].join(' + '), description: '', items, failed, checked: new Date().toISOString().slice(0, 10) };
  }
  const find = (stem) => fs.readdirSync(MED).find((f) => f.startsWith(stem + '.') && !/\.(json|vtt|part|ytdl)$/.test(f));
  let uhd = opt.uhd || (find('uhd') && path.join(MED, find('uhd'))), light = opt.light || (find('light') && path.join(MED, find('light')));
  const YT = ['-m', 'yt_dlp', '--no-playlist', '--no-progress', '-q'];
  if (!uhd) { execFileSync(PY, ['-I', ...YT, '-f', 'bestvideo', '--write-info-json', '--write-auto-subs', '--sub-langs', 'en.*', '-o', path.join(MED, 'uhd.%(ext)s'), 'https://youtu.be/' + ID], { stdio: 'inherit' }); uhd = path.join(MED, find('uhd')); }
  if (!light) { execFileSync(PY, ['-I', ...YT, '-f', 'bv*[height<=720][ext=mp4]/bv*[height<=720]', '-o', path.join(MED, 'light.%(ext)s'), 'https://youtu.be/' + ID], { stdio: 'inherit' }); light = path.join(MED, find('light')); }
  const infoF = fs.readdirSync(MED).find((f) => f.endsWith('.info.json'));
  const info = infoF ? JSON.parse(fs.readFileSync(path.join(MED, infoF), 'utf8')) : {};
  const pu = probe(uhd), pl = probe(light), su = pu.streams[0], sl = pl.streams[0];
  const du = +pu.format.duration, dl_ = +pl.format.duration;
  if (Math.abs(du - dl_) > 1.5) throw new Error(`the two copies differ in length (${du} / ${dl_}): not the same timeline`);
  log(`  source ${su.width}x${su.height} ${su.codec_name}, light ${sl.width}x${sl.height}`);
  return { id: ID, url: 'https://youtu.be/' + ID, title: info.title || '', channel: info.channel || info.uploader || '', views: info.view_count || null,
    duration: du, chapters: (info.chapters || []).map((c) => ({ t: c.start_time, title: c.title })), description: (info.description || '').slice(0, 4000),
    uhd, uhd_size: [su.width, su.height], uhd_codec: su.codec_name, light, light_size: [sl.width, sl.height], checked: new Date().toISOString().slice(0, 10) };
});

// 2 ─ scan
const scan = await stage('scan', async () => {
  if (LIST) return { items: await pool(dl.items, async (d) => { const wk = path.join(d.dir, 'w'); fs.mkdirSync(wk, { recursive: true }); const o = path.join(wk, 'scan.json');
    await pyAsync([path.join(S, 'workout-scan.py'), d.light, o, '--probe=8', '--sheet=' + path.join(wk, 'labels.jpg')]); return { n: d.n, ...JSON.parse(fs.readFileSync(o, 'utf8')) }; }, 2) };
  const out = path.join(WK, 'scan.json');
  py([path.join(S, 'workout-scan.py'), dl.light, out, '--sheet=' + path.join(WK, 'labels.jpg'), '--cache=' + path.join(WK, 'scan-cache.npz')]);
  return JSON.parse(fs.readFileSync(out, 'utf8'));
});

// 3 ─ structure
const structure = await stage('structure', async () => {   // (async: workout-same.py per repeat)
  // LIST: one move per video, the whole video, named from its title; nothing repeats - the same exercise twice in a list is two
  //   links, and the motion stage marks the second 'exists' or 'similar' like any other
  if (LIST) return { list: true, work_s: null, rest_s: null, blocks: [], dropped: [], moves: dl.items.map((d) => ({ n: d.n, label: cleanTitle(d.title) || d.id, title: d.title, src: d.url,
    start: 0, end: +d.duration.toFixed(2), len: +d.duration.toFixed(2), side: null, cuts: SCAN(d.n).cuts || [], pip: SCAN(d.n).pip || [] })) };
  const caption = (s) => s.end - s.start < 12 || /[,.!?]$/.test(s.text.trim()) || s.text.split(/\s+/).length > 6;
  const segs = scan.segments.filter((s) => (s.text || s.by === 'ring') && !s.rest);
  const moves = [];
  for (let s of segs) {
    // a set the timer ring found is a set even when its words read like a caption ('LAST TIME... LET'S GO!!'): it keeps no name
    if (s.by === 'ring' && (!s.text || caption(s))) s = { ...s, text: '?' };   // named on the gate page from the picture
    else if (caption(s)) continue;
    // OCR cuts a word's head off at a frame edge ('ELL SWINGS'): a reading of the same set that contains this one is the name
    const longer = (s.also || []).filter((t) => norm(t).length > norm(s.text).length && norm(t).includes(norm(s.text))).sort((a, b) => b.length - a.length)[0];
    if (longer && s.text !== '?') s = { ...s, text: longer };
    const side = (s.text.match(/\bRIGHT\b|\bR\b/i) ? 'right' : s.text.match(/\bLEFT\b|\bL\b/i) ? 'left' : /OPP|SWITCH/i.test(s.text) ? 'other' : null);
    const m = { n: moves.length + 1, label: s.text.trim(), start: s.start, end: s.end, len: s.end - s.start, side, cuts: s.cuts, pip: s.pip };
    const first = moves.find((x) => base(x.label) === base(m.label));
    if (first) { if (side && first.side !== side) m.other_side_of = first.other_side_of || first.n; else m.repeat_of = first.repeat_of || first.n; }
    moves.push(m);
  }
  // the same name is not the same move (Pamela Reif: OBLIQUE CRUNCH lying at 4:13, seated at 5:44): every repeat and second side
  //   is compared with its first by the body (workout-same.py); a different body makes it a move of its own
  //   is compared by the body (workout-same.py) with each earlier move of that name that leads a group, until one matches; none
  //   matching makes it a move - and a group - of its own
  const win = (x) => [x.start + 12, Math.max(x.start + 14, x.end - 2)].map(String);
  for (const m of moves) {
    if (!m.repeat_of && !m.other_side_of) continue;
    delete m.repeat_of; delete m.other_side_of;
    const leaders = moves.filter((x) => x.n < m.n && !x.repeat_of && !x.other_side_of && base(x.label) === base(m.label));
    for (const f of leaders) {
      const j = lastJson(await pyAsync([path.join(S, 'workout-same.py'), dl.light, ...win(f), ...win(m)]));
      if (j.same !== false) { m.same = j; if (m.side && f.side !== m.side) m.other_side_of = f.n; else m.repeat_of = f.n; break; }
      m.same_name_differs = [...(m.same_name_differs || []), { n: f.n, ...j }];
    }
  }
  const med = (a) => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };
  const gaps = moves.slice(1).map((m, i) => m.start - moves[i].end);
  const work = Math.round(med(moves.map((m) => m.len)) / 5) * 5, rest = Math.max(0, Math.round(med(gaps) / 5) * 5);
  const blocks = []; let cur = [];
  moves.forEach((m, i) => { if (i && gaps[i - 1] > Math.max(20, rest * 2 + 5)) { blocks.push(cur); cur = []; } cur.push(m.n); }); if (cur.length) blocks.push(cur);
  return { work_s: work, rest_s: rest, blocks, moves, dropped: scan.segments.filter((s) => s.text && (s.rest || caption(s))).map((s) => [s.start, s.end, s.text, s.rest ? 'rest' : 'caption']) };
});

// equipment: the video's words, then each move's label
const kindsIn = (text) => Object.entries(EQ.kinds).filter(([k, v]) => (v.words || []).some((w) => new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + 's?\\b', 'i').test(text))).map(([k]) => k);
const LIBKIT = { barbell: ['מוט'], bench: ['ספסל'], cable: ['פולי'], machine: ['מכונה'], 'battle-ropes': ['חבל קרב'], bodyweight: ['משקל גוף'], mat: ['מזרן'], 'dumbbell-single': ['משקולות יד'], 'dumbbell-pair': ['משקולות יד'], kettlebell: ['קטלבל'],
  'band-long': ['גומייה'], 'band-mini': ['גומייה'], 'ball-large': ['כדור פיזיו'], 'medicine-ball': ['כדור כוח'], trx: ['רצועות TRX'], 'bosu-dome-up': [], 'bosu-platform-up': [], 'ball-small': [], 'pilates-ring': [] };

// 4 ─ match
let match = await stage('match', async () => {
  const lib = JSON.parse(fs.readFileSync(path.join(R, 'data', 'exercises.json'), 'utf8')).exercises;
  const demos = new Set(); for (const f of ['dev/index.html', 'index.html']) { const m = fs.readFileSync(path.join(R, f), 'utf8').match(/EX_DEMO=\{([^}]*)\}/); if (m) for (const id of m[1].match(/x\d+/g) || []) demos.add(id); }
  const videoKinds = kindsIn([dl.title, dl.description.slice(0, 1500)].join(' '));
  const kitOf = (kinds) => new Set(['מזרן', 'משקל גוף', ...kinds.flatMap((k) => LIBKIT[k] || [])]);
  const STOP = new Set(['WITH', 'AND', 'THE', 'TO', 'W', 'OPP', 'RIGHT', 'LEFT', 'ONE', 'ARM', 'LEG', 'BANDED', 'BAND', 'DB', 'KB']);
  const toks = (t) => new Set(String(t).toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').split(/\s+/).map((w) => w.replace(/S$/, '')).filter((w) => w.length > 1 && !STOP.has(w)));
  const jac = (a, b) => { const i = [...a].filter((x) => b.has(x)).length; return i / (a.size + b.size - i || 1); };
  const glue = (t) => [...toks(t)].sort().join(''), flat = (t) => String(t).toUpperCase().replace(/[^A-Z]/g, '').replace(/S\b|S$/g, '');
  const nameScore = (a, b) => Math.max(jac(toks(a), toks(b)), flat(a) && flat(b) && (flat(a).includes(flat(b)) || flat(b).includes(flat(a))) ? 0.9 : 0);
  // a video already produced is in data/workouts.json by its src: its moves map by position, and the library's descriptive
  //   names ('Floor-to-Crunch, Hands Behind Head') would never match her labels ('CRUNCH') - AnYl6Nk9GOA read 3 new, 4 similar
  const prevW = (JSON.parse(fs.readFileSync(path.join(R, 'data', 'workouts.json'), 'utf8')).workouts || []).find((w) => String(w.src || '').includes(ID));
  const prevEx = prevW && prevW.timed ? prevW.timed.blocks.flatMap((b) => b.ex) : null;
  const byPos = prevEx && prevEx.length === structure.moves.length ? Object.fromEntries(structure.moves.map((m, i) => [m.n, prevEx[i]])) : null;
  if (prevW && !byPos) log(`  ${prevW.id} is in workouts.json with ${prevEx ? prevEx.length : 0} moves, the scan reads ${structure.moves.length}: matching by name`);
  const items = structure.moves.filter((m) => !m.repeat_of && !m.other_side_of).map((m) => {
    const kinds = [...new Set([...kindsIn(m.label), ...(kindsIn(m.label).length ? [] : LIST ? kindsIn(SRC(m.n).description) : videoKinds)])];
    const kit = kitOf(kinds), tk = toks(m.label);
    // equipment first (Asaf, 15 Dec): a demo counts only if it needs no more equipment than she uses, and a weight she holds
    //   (kettlebell, dumbbells, bar...) is the same weight in the demo - a kettlebell swing is not a dumbbell swing. A demo whose
    //   kit lists her weight AND another (x130: dumbbells or kettlebell) may show the other one: at most 'similar', by eye.
    const WEIGHTS = new Set(['משקולות יד', 'קטלבל', 'מוט', 'כדור כוח', 'גומייה', 'רצועות TRX', 'כדור פיזיו', 'פולי', 'מכונה', 'חבל קרב', 'סמית׳', 'מוט EZ']);
    const herW = [...kit].filter((q) => WEIGHTS.has(q));
    const kitTest = (q) => { const dW = q.filter((x) => WEIGHTS.has(x));
      if (herW.length && !dW.some((x) => herW.includes(x))) return 'no';            // she holds a weight, the demo another / none
      if (!herW.length && dW.length) return 'no';                                   // the demo needs a weight she does not use
      if (q.some((x) => !kit.has(x) && !WEIGHTS.has(x))) return 'no';               // a bench, a machine she does not use
      return dW.some((x) => !herW.includes(x)) ? 'alt' : 'ok'; };
    const GRIP = (t) => ({ one: /\b(SINGLE|ONE|1)[ -]?(ARM|HAND)|\bSA\b|UNILATERAL/i.test(t), two_bells: /\bDOUBLE\b|\b2 ?(KB|KETTLEBELL)S?\b|\bTWO KETTLEBELL/i.test(t) });
    const cands = lib.filter((e) => demos.has(e.id)).map((e) => ({ id: e.id, en: e.en, q: e.q || [], demo: true, score: +nameScore(m.label, e.en).toFixed(2), kit: kitTest(e.q || []) }))
      .filter((c) => c.kit !== 'no').map((c) => { const g1 = GRIP(m.label), g2 = GRIP(c.en); return { ...c, kit_ok: c.kit === 'ok', grip_ok: g1.one === g2.one && g1.two_bells === g2.two_bells }; })
      .sort((a, b) => b.score - a.score).slice(0, herW.length ? 8 : 6);   // the motion stage reads each; a weight narrows the library to a few
    const best = cands.find((c) => c.demo && c.kit_ok);
    if (byPos && byPos[m.n]) return { n: m.n, label: m.label, kinds: kinds.length ? kinds : ['bodyweight'], status: demos.has(byPos[m.n]) ? 'exists' : 'similar', ref: byPos[m.n], by: prevW.id, cands };
    return { n: m.n, label: m.label, kinds: kinds.length ? kinds : ['bodyweight'], status: 'pending', ref: null, cands };   // the motion stage decides
  });
  return { video_kinds: videoKinds, items, note: 'candidates by equipment; exists / similar / new is decided by motion (stage motion), and shown on the gate page beside our demo' };
});

// 5 ─ ranges
const OVER = (n) => { const scan = SCAN(n);   // the overlay boxes (of move n's video) as fractions of the frame, grown by half a line
  const [W, H] = scan.ocr_size, g = (b, p) => [Math.max(0, (b[0] - p) / W), Math.max(0, (b[1] - p) / H), Math.min(1, (b[2] + p) / W), Math.min(1, (b[3] + p) / H)];
  // a region that grew over 15% of the frame (VCcar3MA07w: NEXT, the captions and the title chained into one box over her body)
  //   is masked by its own text boxes, never by the union
  const big = (b) => (b[2] - b[0]) * (b[3] - b[1]) > 0.15 * W * H;
  // a ring timer is masked by the ring: its region also took in the opening '15 MINS' and grew over a third of the frame
  const ring = scan.ring && !scan.ring.error ? (() => { const t = scan.regions.find((r) => r.kind === 'timer'); if (!t) return null;
    const D = (t.boxes || []).filter((b) => b[2] - b[0] < 120), med = (a) => a.sort((x, y) => x - y)[a.length >> 1];
    if (!D.length) return null; const w = Math.max(med(D.map((b) => b[2] - b[0])), med(D.map((b) => b[3] - b[1]))), R_ = 2.1 * w, [cx, cy] = scan.ring.center;
    return [cx - R_, cy - R_, cx + R_, cy + R_]; })() : null;
  return [...scan.regions.flatMap((r) => ring && r.kind === 'timer' ? [{ kind: 'timer', box: g(ring, 0) }] : big(r.box) && r.boxes ? r.boxes.map((b) => ({ kind: r.kind, box: g(b, (r.h || 12) * 0.6) })) : [{ kind: r.kind, box: g(r.box, (r.h || 12) * 0.6) }]),
    ...scan.bars.map((b) => ({ kind: 'bar', box: g(b, 6) }))];
};
// notes.produce_all (Asaf, 15 Dec, VCcar3MA07w: "every kettlebell move gets its own demo, the swing too"): an existing demo stays in
//   the library as it is, and the move is produced anyway
const ALL = !!notes.produce_all;
const prodMoves = () => match.items.filter((i) => ALL || i.status !== 'exists');
const ALT = (label) => /\bALT(ERNATING)?\b|ALTERNATE|^ALT/i.test(label);
// the pace (Asaf, 15-16 Dec): exactly one repetition in the loop, at her pace held inside a range - strength 1.5-4 s, control
//   (pilates, holds turned into moves, balance, slow core) 2.5-4.5 s, a kettlebell ballistic (swing, snatch, clean) 2.2-3 s even when
//   the trainer is faster (the swing at 1.7-1.8 s read too fast, 16 Dec); an alternating cycle (both sides) at most 6 s.
//   notes.control = [n...] marks a control move the label does not name.
const KB = (n) => (match.items.find((i) => i.n === n) || { kinds: [] }).kinds.includes('kettlebell');
const BALLISTIC = /SWING|SNATCH|CLEAN/i, CONTROL_RX = /PILATES|BIRD ?DOG|DEAD ?BUG|PLANK|HOLLOW|BALANCE|SLOW|TEMPO|STRETCH|MOBILITY|CAT ?COW|ROLL ?(UP|DOWN)|TEASER|CONTROLLED/i;
const PACE_RANGE = (label, n) => KB(n) && BALLISTIC.test(label) ? [2.2, 3] : (CONTROL_RX.test(label) || (notes.control || []).includes(n)) ? [2.5, 4.5] : [1.5, 4];
const PACE = (label, L, n) => { if (ALT(label)) return Math.min(L, 6); const [lo, hi] = PACE_RANGE(label, n); return Math.min(hi, Math.max(lo, L)); };
const ranges = await stage('ranges', async () => {
  const maskOf = (n) => OVER(n).map((o) => o.box.map((v) => v.toFixed(3)).join(',')).join(';');
  const res = await pool(prodMoves(), async (it) => {
    const m = structure.moves.find((x) => x.n === it.n);
    // the window: 12 s into the set (setting up, the preview) to 2 s before its end, without preview seconds; the longest
    //   stretch between camera cuts, and from that its middle 15 s (mid-set, in rhythm)
    // a 30 s set (VCcar3MA07w 19) cannot spend 12 s setting up: min(12 s, 20% of the set)
    const alt = ALT(it.label);
    let lo = m.start + Math.min(12, (m.end - m.start) * (LIST ? 0.1 : 0.2)), hi = m.end - (alt || LIST ? 1 : 2);   /* a list video is the exercise: 10% and 1 s */ const cut = [...m.cuts, ...m.pip.flatMap((p) => p)].filter((c) => c > lo && c < hi).sort((a, b) => a - b);
    const parts = [lo, ...cut, hi].slice(1).map((e, i, a) => [i ? a[i - 1] : lo, e]).filter(([a, b]) => !m.pip.some(([p0, p1]) => a >= p0 - 0.5 && b <= p1 + 0.5));
    const [a, b] = parts.sort((x, y) => (y[1] - y[0]) - (x[1] - x[0]))[0] || [lo, hi];
    const c = (a + b) / 2, w = Math.min(b - a, alt ? 24 : LIST ? 60 : 15), A = +(c - w / 2).toFixed(2), B = +(c + w / 2).toFixed(2);
    if (B - A < 3) return { n: it.n, window: [A, B], error: 'no 3 s of one shot mid-set' };
    const jpg = path.join(WK, `ends-${it.n}.jpg`);
    const j = lastJson(await pyAsync([path.join(S, 'workout-range.py'), SRC(it.n).light, String(A), String(B), '--mask=' + maskOf(it.n), '--jpg=' + jpg, ...(alt ? ['--nohalf', '--max=12'] : [])]));
    return { n: it.n, ...j, best: (j.cands || [])[0] || null, ends: jpg };
  });
  return { items: res };
});

// 5b ─ motion: her repetition and each candidate demo read the same way (workout-motion.py), compared. exists = the same motion,
//   the same equipment and grip; similar = the same motion with a kit that may differ, or a close motion; else new.
const DM = path.join(os.tmpdir(), 'wk-demo-motion'); fs.mkdirSync(DM, { recursive: true });
const motion = await stage('motion', async () => {
  const demoM = async (id) => { const mp = path.join(R, 'assets', 'exdemo', id + '.mp4'), f = path.join(DM, id + '-' + crypto.createHash('md5').update(fs.readFileSync(mp)).digest('hex').slice(0, 10) + '.json');
    if (!fs.existsSync(f)) fs.writeFileSync(f, (await pyAsync([path.join(S, 'workout-motion.py'), mp])).trim().split('\n').pop());
    return f; };
  const items = await pool(match.items, async (it) => {
    if (it.status !== 'pending') return it;   // mapped by position from a workout already produced
    const r = ranges.items.find((x) => x.n === it.n), b = r && r.best;
    if (!b || !it.cands.length) return { ...it, status: 'new', motion: b ? null : 'no range' };
    const hf = path.join(WK, `motion-${it.n}.json`);
    fs.writeFileSync(hf, (await pyAsync([path.join(S, 'workout-motion.py'), SRC(it.n).light, String(b.start), String(b.end)])).trim().split('\n').pop());
    const cmp = [];
    for (const c of it.cands) { const d = await demoM(c.id); cmp.push({ ...c, ...JSON.parse((await pyAsync([path.join(S, 'workout-motion.py'), '--compare', hf, d])).trim().split('\n').pop()) }); }
    const same = cmp.filter((c) => c.same).sort((a, b) => (b.kit_ok && b.grip_ok) - (a.kit_ok && a.grip_ok) || b.score - a.score);
    const close = cmp.filter((c) => c.close).sort((a, b) => b.jaccard - a.jaccard || b.score - a.score);
    const pick = same[0] || close[0];
    const status = same[0] && same[0].kit_ok && same[0].grip_ok && same[0].score >= 0.34 ? 'exists' : pick ? 'similar' : 'new';
    const note = !pick ? '' : status === 'exists' ? '' : [!pick.same && 'תנועה קרובה, לא זהה: ' + pick.why.join(', '), !pick.kit_ok && 'ההדגמה עשויה להראות ציוד אחר (' + pick.q.join(' / ') + ')',
      !pick.grip_ok && 'אחיזה או מספר קטלבלים שונים', pick.same && pick.score < 0.34 && 'אותה תנועה, שם אחר'].filter(Boolean).join(' · ');
    return { ...it, status, ref: pick ? pick.id : null, note, her_motion: JSON.parse(fs.readFileSync(hf, 'utf8')), cands: cmp };
  });
  return { video_kinds: match.video_kinds, items };
});
match = motion;

// 6 ─ overlay: blank a box only where the body never comes over the whole range
const overlay = await stage('overlay', async () => {
  const M = 0.02, hit = (a, b) => a[0] < b[2] + M && a[2] > b[0] - M && a[1] < b[3] + M && a[3] > b[1] - M;
  // the kettlebell is part of the body here: a box it passes through is never blanked (VCcar3MA07w 19: a smear over it)
  const items = await pool(ranges.items.filter((r) => r.best && r.best.box && prodMoves().some((i) => i.n === r.n)), async (r) => {
    const kb = KB(r.n) ? lastJson(await pyAsync([path.join(S, 've-crop.py'), '--kbscan', SRC(r.n).light, String(r.best.start), String(r.best.end), '--jpg=' + path.join(WK, `kb-${r.n}.jpg`)])) : null;
    const boxes = OVER(r.n), b = r.best.box, k = kb && kb.box, body = k ? [Math.min(b[0], k[0]), Math.min(b[1], k[1]), Math.max(b[2], k[2]), Math.max(b[3], k[3])] : b;
    const blank = boxes.filter((o) => !hit(o.box, body)), onBody = boxes.filter((o) => hit(o.box, body));
    return { n: r.n, kb, body, blank: blank.map((o) => o.box), on_body: onBody.map((o) => ({ kind: o.kind, box: o.box })) };
  });
  return { items };
});

// 7 ─ clips: from the full-quality source, the range only
const clips = await stage('clips', async () => {
  // only what will be produced: a range was read for every move (the motion stage needs it), a clip only for those not 'exists'
  const res = await pool(ranges.items.filter((r) => r.best && prodMoves().some((i) => i.n === r.n)), async (r) => {
    // the clip is EXACTLY the paid length (Asaf, 15 Dec: at 3.1 s in a 4 s call the model filled the rest with motion she never
    //   made - a second dip in the goblet squat, a stall in the press): one uniform speed change to 4.0 s, or 5.0 s past 8 s
    //   notes.sent[n] picks the paid length for one move (Asaf, 15 Dec: 3's alternating cycle at 5.0 s, so the model has time
    //   to come back to standing after the second side - at 4.0 s it never did, and a loop is never built out of no return)
    const b = r.best, L = +(b.end - b.start).toFixed(3), sent = +((notes.sent || {})[r.n] || (L > 8 ? 5 : 4)), sp = L / sent;
    const dir = path.join(WK, 'c' + r.n); fs.mkdirSync(dir, { recursive: true });
    const clip = path.join(dir, 'clip.mp4'), sentF = path.join(dir, 'sent.mp4');
    const ov = overlay.items.find((o) => o.n === r.n) || { blank: [] }, [UW, UH] = SRC(r.n).uhd_size;
    const dl_ = ov.blank.map(([x0, y0, x1, y1]) => { const X = Math.max(1, Math.floor(x0 * UW)), Y = Math.max(1, Math.floor(y0 * UH));
      return `delogo=x=${X}:y=${Y}:w=${Math.min(UW - X - 2, Math.ceil((x1 - x0) * UW))}:h=${Math.min(UH - Y - 2, Math.ceil((y1 - y0) * UH))}`; });
    const pre = Math.max(0, b.start - 2);   // fast seek to 2 s before, then exact: only the range is decoded
    ff(['-ss', String(pre), '-i', SRC(r.n).uhd, '-ss', (b.start - pre).toFixed(3), '-t', String(L), '-an', '-vf', [...dl_, `setpts=${(sent / L).toFixed(5)}*PTS`, 'tpad=stop_mode=clone:stop_duration=0.3'].join(',')   /* the last frame of a short read held to the paid length (3.92 -> 4.00) */,
      '-r', '25', '-t', String(sent), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', clip]);
    const crop = lastJson(await pyAsync([path.join(S, 've-crop.py'), clip, sentF, '--headroom=0.15', ...(KB(r.n) ? ['--kb'] : [])]));
    const ver = lastJson(await pyAsync([path.join(S, 'workout-verify.py'), sentF]));
    // a second person in what we send (her reflection in a mirror, AnYl6Nk9GOA) comes back as a second figure: counted before a credit
    const fig = (await pyAsync([path.join(S, 've-count.py'), sentF, path.join(dir, 'count.jpg'), '--json=' + path.join(dir, 'count.json')]), JSON.parse(fs.readFileSync(path.join(dir, 'count.json'), 'utf8')));
    const phases = [0, 0.25, 0.5, 0.75, 0.98].map((f, i) => { const o = path.join(dir, `ph${i}.jpg`);
      ff(['-ss', Math.min(f * sent, sent - 0.12).toFixed(3), '-i', sentF, '-frames:v', '1', '-vf', 'scale=320:-2', '-q:v', '4', o]); return { t: +(b.start + f * L).toFixed(2), f: o }; });
    const small = path.join(dir, 'small.mp4');
    ff(['-i', sentF, '-vf', 'scale=540:-2', '-c:v', 'libx264', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', small]);
    const dur = sent;
    const label = (match.items.find((i) => i.n === r.n) || {}).label || '', pace = +PACE(label, L, r.n).toFixed(3);
    return { n: r.n, start: b.start, end: b.end, len: L, sent, factor: +(L / sent).toFixed(4), pace, pace_factor: +(pace / sent).toFixed(4), duration: dur, est: dur * PRICE, dir, sentF, small, crop, verify: ver, figures: { multi_pose: fig.multi_pose.length, frames: fig.frames }, phases };
  });
  return { items: res };
});

// the gate's verdict for one move: every reason it is NOT pre-approved
function reasons(it) {
  const why = [], r = ranges.items.find((x) => x.n === it.n), c = clips.items.find((x) => x.n === it.n), o = overlay.items.find((x) => x.n === it.n);
  if (it.status === 'similar') why.push(`דומה ל-${it.ref}${it.note ? ' (' + it.note + ')' : ''} - צריך החלטה: להשתמש בהדגמה הקיימת או להפיק`);
  if (it.status === 'exists' && !ALL) return why;
  if (!r || r.error || !r.best) return [...why, 'לא נמצא טווח: ' + ((r && r.error) || 'אין מועמד')];
  // a hold is a body whose joints do not move: the pixel measure was calibrated where she filled the frame (AnYl6Nk9GOA) and read
  //   every VCcar3MA07w move as one - an upright row moves the elbow 150 deg
  const joints = (it.her_motion && !it.her_motion.error ? it.her_motion.moving : r.best.moving) || [];
  const mv = structure.moves.find((x) => x.n === it.n);
  if (LIST && mv && mv.len > 30 && (!joints.length || r.best.r > 1.2)) return [...why, `אין קטע נקי: בסרטון של ${Math.round(mv.len)} ש' לא נמצאה חזרה שלמה אחת ברצף, בלי חיתוך ועם תנועה (r ${r.best.r}, מפרקים זזים: ${joints.join(',') || 'אין'}) - לא מופק`];
  if (r.hold && !joints.length) why.push(`החזקה סטטית (תנועה ${r.motion}, אף מפרק לא זז): לפי הסקיל פריים FLUX אחד, לא עריכת וידאו`);
  if (r.best.r > 1.2) why.push(`הקצוות לא נסגרים: r ${r.best.r} (עד 1.2)`);
  if (Math.abs(r.best.zoom - 1) > 0.08) why.push(`זום בין הקצוות: ${r.best.zoom}`);
  if (r.best.edge_frames) why.push(`הגוף נוגע בקצה הפריים ב-${r.best.edge_frames} פריימים`);
  // text whose box crosses her body is left uncovered; it matters only if it is IN what we send (captions show at the start of a set,
  //   not mid-set where the range is) - the sent clip's own OCR answers that, two lines down
  if (o && o.on_body.length && c && c.verify.text.length) why.push(`כיתוב שהגוף נכנס אליו (${[...new Set(o.on_body.map((b) => b.kind))].join(', ')}) - לא כוסה`);
  if (c && !c.crop.check.pass) why.push(c.crop.check.kb_touching ? `הקטלבל יוצא מהפריים גם בלי חיתוך (${c.crop.check.kb_touching}/${c.crop.check.frames} פריימים) - לא נשלח` : `בדיקת הקצוות אחרי החיתוך נכשלה: ${c.crop.check.touching}/${c.crop.check.frames}`);
  if (c && KB(it.n) && c.crop.check.kb_found !== undefined && c.crop.check.kb_found < c.crop.check.frames * 0.6) why.push(`הקטלבל זוהה רק ב-${c.crop.check.kb_found}/${c.crop.check.frames} פריימים - לבדוק בעין`);
  if (c && c.verify.text.length) why.push('נשאר טקסט בקטע: ' + [...new Set(c.verify.text.map((t) => t.text))].slice(0, 3).join(' · '));
  if (c && c.figures && c.figures.multi_pose) why.push(`אדם שני בקטע ב-${c.figures.multi_pose} פריימים (מראה?) - חיתוך צר יותר או ve-mirror-cover.py`);
  if (c && c.verify.cuts.length) why.push('חיתוך מצלמה בתוך הקטע: ' + c.verify.cuts.join(', '));
  if (c && c.est > CAP_MOVE) why.push(`~${c.est} קרדיטים, מעל ${CAP_MOVE}`);
  for (const k of it.kinds) if (!EQ.kinds[k]) why.push('ציוד שלא בקטלוג: ' + k);
  return why;
}

// publishing: the server when it is set up, otherwise the folder
async function publish(page, files) {
  const B = process.env.REVIEW_BASE, K = process.env.REVIEW_KEY;
  if (!B || !K) return null;
  for (const f of files) {
    const r = await fetch(`${B}/review/p/${ID}/${path.basename(f)}`, { method: 'PUT', headers: { Authorization: 'Bearer ' + K }, body: fs.readFileSync(f) });
    if (!r.ok) throw new Error('upload ' + path.basename(f) + ': ' + r.status);
  }
  return `${B}/review/p/${ID}/${page}`;
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, '0')}`;
const CSS = `*{box-sizing:border-box}img,video{max-width:100%}h1,h3,p,li{overflow-wrap:anywhere}body{font:15px system-ui;background:#111;color:#eee;max-width:1100px;margin:auto;padding:12px}section{border-top:1px solid #333;padding:12px 0}
.n{color:#aaa;font-size:13px}.row{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start}video{width:540px;max-width:100%;border-radius:8px;background:#000}
.ph{display:flex;gap:6px;flex-wrap:wrap}.ph figure{margin:0;width:160px}.ph img{width:160px;border-radius:4px}figcaption{font-size:12px;color:#ccc}
.ends{max-width:100%;border-radius:4px}.ex{background:#2a1a1a;border:1px solid #733;border-radius:10px;padding:8px 12px}.ex li{margin:4px 0}
.why{color:#f99;font-size:14px}.pilot{color:#fc6;font-weight:600}.pil{background:#2a2410;border:1px solid #763;border-radius:10px;padding:8px 12px;margin:8px 0}table{border-collapse:collapse;font-size:13px}td{border-bottom:1px solid #333;padding:3px 8px}a{color:#8cf}`;

// the pilot (Asaf, 15 Dec): equipment not yet in the catalogue is produced first on three moves that stand for the rest - one
//   where it stays close to the body (a goblet squat), one with a swing, one overhead or passed between the hands. Read from the
//   label first, from the motion when the label says nothing. Only these go to production until the pilot passes (--promote).
const PILOT_KINDS = (it) => it.kinds.filter((k) => EQ.kinds[k] && EQ.kinds[k].status === 'pilot');
const PILOT_CAT = [
  ['close', 'צמוד לגוף', /GOBLET|SQUAT|DEADLIFT|\bDL\b|\bRDL\b|CARRY|HOLD|BRIDGE|LUNGE/i, (m) => m.together < 0.35 && m.overhead < 0.2 && m.rom.shoulder < 35],
  ['swing', 'תנופה', /SWING|CLEAN|SNATCH/i, (m) => m.overhead < 0.2 && m.rom.shoulder >= 45 && m.moving.includes('hip')],
  ['over', 'מעל הראש / מעבר בין ידיים', /PRESS|OVERHEAD|HALO|SWITCH|PASS|AROUND|FIGURE ?8|WINDMILL|GET ?UP|SNATCH|JERK/i, (m) => m.overhead >= 0.2]];
function pilotPick() {
  const out = {};
  for (const kind of [...new Set(match.items.flatMap(PILOT_KINDS))]) {
    // producible: a range that closes, and joints that move (the same hold rule as reasons() - the pixel measure alone said hold)
    const okR = (it) => { const r = ranges.items.find((x) => x.n === it.n); const j = (it.her_motion && !it.her_motion.error ? it.her_motion.moving : r && r.best && r.best.moving) || [];
      return r && r.best && r.best.pass && j.length > 0; };
    const pool_ = match.items.filter((it) => (ALL || it.status !== 'exists') && PILOT_KINDS(it).includes(kind) && clips.items.some((c) => c.n === it.n) && okR(it));
    const taken = new Set(), pick = [];
    for (const [cat, he, rx, fm] of PILOT_CAT) {
      const ok = (it) => !taken.has(it.n) && (rx.test(it.label) || (it.her_motion && !it.her_motion.error && fm(it.her_motion)));
      const done = match.items.find((x) => x.status === 'exists' && PILOT_KINDS(x).includes(kind) && rx.test(x.label));
      if (done && !ALL) { pick.push({ n: done.n, cat, he, exists: done.ref }); continue; }   // the swing is x167 already: it proves this one
      const it = pool_.find((x) => rx.test(x.label) && ok(x)) || pool_.find(ok);
      if (it) { taken.add(it.n); pick.push({ n: it.n, cat, he }); }
    }
    for (const it of pool_) if (pick.filter((p) => !p.exists).length < (EQ.kinds[kind].pilot_moves || 3) && !taken.has(it.n)) { taken.add(it.n); pick.push({ n: it.n, cat: 'other', he: 'תנועה אחרת עם הציוד' }); }
    out[kind] = pick.slice(0, EQ.kinds[kind].pilot_moves || 3);
    // notes.pilot: the moves Asaf named (VCcar3MA07w, 15 Dec: goblet squat, overhead press, swing - 'PASS' took the overhead place)
    if (Array.isArray(notes.pilot)) out[kind] = notes.pilot.map((n) => ({ n, cat: (pick.find((p) => p.n === n) || {}).cat || 'named', he: (pick.find((p) => p.n === n) || {}).he || 'בחירה של אסף' }));
  }
  return out;
}

// 8 ─ gate
const gate = await stage('gate', async () => {
  const pageDir = path.join(WK, 'gate'); fs.mkdirSync(pageDir, { recursive: true });
  for (const it of match.items) if ((notes.kinds || {})[it.n]) it.kinds = notes.kinds[it.n];   // a kind the words missed (L-opex-puregym 18: 'Battlerope', one word)
  const DUP = await dupCheck({ R, OUT, T, S, pyAsync, log, cacheDir: DM, items: match.items.filter((i) => i.status !== 'exists'),
    herMotion: (n) => { const f = path.join(WK, `motion-${n}.json`); return fs.existsSync(f) ? f : null; } });
  for (const it of match.items) { const h = DUP.items[it.n]; if (h) Object.assign(it, { status: h.status, ref: h.ref, dup: h }); }
  const TAGS = Object.fromEntries(match.items.filter((i) => i.status !== 'dup').map((i) => [i.n, proposeTags(i, DUP.L, notes)]));
  const nExist = match.items.filter((i) => i.status === 'exists').length, nDup = match.items.filter((i) => i.status === 'dup').length;
  const files = [], put = (f, name) => { const d = path.join(pageDir, name); fs.copyFileSync(f, d); files.push(d); return name; };
  const init = {}, verdict = {};
  for (const it of match.items) { const w = reasons(it); verdict[it.n] = { pre: !w.length && it.status !== 'exists' && it.status !== 'dup', why: w };
    if (it.status === 'exists') init[it.n] = { no: true, note: 'קיים - לא להפיק' }; else if (it.status !== 'dup' && w.length) init[it.n] = { no: true, note: w[0].slice(0, 80) }; }
  const at = new Date().toISOString();   // the publish time: a decision saved before it is not an answer to this page
  const kit = reviewKit('gate-' + ID, ID, { post: `/review/d/${ID}/gate`, init, version: at });
  const nNew = match.items.filter((i) => i.status !== 'exists' && i.status !== 'dup').length, cost = clips.items.filter((c) => { const i = match.items.find((x) => x.n === c.n); return i && i.status !== 'exists' && i.status !== 'dup'; }).reduce((s, c) => s + c.est, 0);
  const ex = match.items.filter((i) => !verdict[i.n].pre && i.status !== 'exists' && i.status !== 'dup');
  const pilot = pilotPick(), inPilot = (n) => Object.entries(pilot).find(([k, v]) => v.some((p) => p.n === n));
  const pilotCost = Object.values(pilot).flat().filter((p) => !p.exists).reduce((s, p) => s + ((clips.items.find((c) => c.n === p.n) || {}).est || 0), 0);
  let body = '';
  for (const it of match.items) {
    const m = structure.moves.find((x) => x.n === it.n), c = clips.items.find((x) => x.n === it.n), r = ranges.items.find((x) => x.n === it.n);
    const pr = PACE_RANGE(it.label, it.n);
    const head = `<h3>${it.n}. <span dir="ltr">${esc(it.label)}</span> <span class="n"><bdi dir="ltr">${LIST ? `<a href="${esc(m.src)}">${esc(m.src.split('/').pop())}</a> · ${m.len} s` : `${mmss(m.start)}–${mmss(m.end)}`}</bdi> · ${it.kinds.join(', ')} · קצב ${ALT(it.label) ? 'עד 6' : pr.join('–')} ש'</span></h3>`;
    const pk = inPilot(it.n), pp = pk && pk[1].find((p) => p.n === it.n && !p.exists);
    const why = (pp ? `<p class="pilot">🧪 פיילוט ${esc(pk[0])}: ${esc(pp.he)} - מופק ראשון</p>` : PILOT_KINDS(it).length && it.status !== 'exists' ? `<p class="n">ממתין לפיילוט של ${esc(PILOT_KINDS(it).join(', '))}: מופק רק אחרי שהפיילוט עבר</p>` : '') +
      (verdict[it.n].why.length ? `<p class="why">${verdict[it.n].why.map(esc).join('<br>')}</p>` : '') +
      (TAGS[it.n] ? `<p class="n">תיוג: <b>${esc(PATTERNS[TAGS[it.n].tags.pt] || '?')}</b> · עיקריים: ${esc((TAGS[it.n].tags.m || []).join(', ') || '?')} · משניים: ${esc((TAGS[it.n].tags.m2 || []).join(', ') || '?')} · ציוד: ${esc((TAGS[it.n].tags.q || []).join(', ') || '?')}${TAGS[it.n].missing.length ? ` <span class="why">- חסר: ${esc(TAGS[it.n].missing.join(', '))} (בלי זה לא נכנס)</span>` : ''}</p>` : '');
    if (it.status === 'dup') { body += `<section>${head}<p>🔁 כפול של ${it.ref} (<span dir="ltr">${esc(it.dup.en)}</span>): אותה תנועה ואותו ציוד - הפקה אחת, של ${it.ref}. לא מופק.</p></section>`; continue; }
    if (it.status === 'exists' && it.dup && it.dup.where === 'branch-run') { body += `<section>${head}${why}<p>✅ קיים בענף, עוד לא נכנס: ${esc(it.ref)} (<span dir="ltr">${esc(it.dup.en)}</span>). לא מופק.</p>${c ? kit.box(String(it.n), 'להפיק בכל זאת') : ''}</section>`; continue; }
    if (it.status === 'exists' || it.status === 'similar') {
      // her one repetition (the range the motion was read on) loops beside our demo; 5 s from mid-set when no range was found
      const hb = r && r.best, hs = hb ? hb.start : m.start + 12, hl = hb ? Math.max(1, hb.end - hb.start) : 5;
      const her = path.join(WK, `her-${it.n}.mp4`); ff(['-ss', String(hs), '-t', String(hl), '-i', SRC(it.n).light, '-an', '-vf', 'scale=540:-2', '-c:v', 'libx264', '-crf', '26', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', her]);
      let demo = path.join(R, 'assets', 'exdemo', it.ref + '.mp4'); if (!fs.existsSync(demo) && it.dup && it.dup.where !== 'branch-run') try { demo = DUP.L.demoFile(it.ref, DM); } catch (e) {}
      body += `<section>${head}${why}<p>${it.status === 'exists' ? '✅ קיים' : '⚠️ דומה'}: ${it.ref} - <span dir="ltr">${esc((it.dup && it.dup.en) || (it.cands.find((x) => x.id === it.ref) || {}).en || '')}</span>${it.dup && it.dup.motion ? ` <span class="n">(תנועה: ${esc(it.dup.motion === 'same' ? 'זהה' : it.dup.motion === 'close' ? 'קרובה' : it.dup.motion === 'not read' ? 'לא נקראה' : 'לא נקראה זהה - לפי השם והציוד; לבדוק בעין')})</span>` : ''}</p>
<div class="row"><figure><video src="${put(her, `her-${it.n}.mp4`)}" autoplay loop muted playsinline></video><figcaption>המאמנת</figcaption></figure>
${fs.existsSync(demo) ? `<figure><video src="${put(demo, it.ref + '.mp4')}" autoplay loop muted playsinline></video><figcaption>ההדגמה שלנו, ${it.ref}</figcaption></figure>` : ''}</div>
${it.status === 'exists' ? (c ? kit.box(String(it.n), 'להפיק בכל זאת (קיים כ-' + it.ref + ')') : '<p class="n">לא מופק. אין לו קטע חתוך; להפקה בכל זאת - לומר לי, ואחתוך.</p>') : kit.box(String(it.n), 'אישור = ההדגמה הקיימת; פסילה = להפיק חדש')}</section>`;
      if (it.status === 'exists') continue;
    }
    if (!c) { body += `<section>${head}${why}${kit.box(String(it.n), 'אין קטע')}</section>`; continue; }
    const b = r.best;
    body += `<section>${head}${why}<p class="n" dir="ltr">${b.start}–${b.end} s · ${c.len} s → sent ${c.sent} s · r ${b.r} · zoom ${b.zoom} · ${b.posture}/${b.facing} · moving ${b.moving.join(',')} · ~${c.est} cr</p>
<div class="row"><video src="${put(c.small, `c${it.n}.mp4`)}" autoplay loop muted playsinline></video>
<div class="ph">${c.phases.map((p, i) => `<figure><img src="${put(p.f, `c${it.n}-p${i}.jpg`)}"><figcaption>${p.t} ש'</figcaption></figure>`).join('')}</div></div>
<p class="n">הפריים הראשון והאחרון:</p><img class="ends" src="${put(r.ends, `c${it.n}-ends.jpg`)}">${it.status === 'new' || ALL ? kit.box(String(it.n), 'להפיק את הקטע הזה') : ''}</section>`;
  }
  const rep = structure.moves.filter((m) => m.repeat_of || m.other_side_of).map((m) => `${m.n}=${m.repeat_of || m.other_side_of}`).join(', ');
  const html = `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(dl.title)} - שער</title><style>${CSS}${kit.css}</style>
<h1>${esc(dl.channel)} - <span dir="ltr">${esc(dl.title)}</span></h1>
${nExist ? `<div class="ex" style="font-size:17px"><b>⚠️ ${nExist} תרגילים כבר קיימים</b> (בדיקה מול main ${DUP.main.slice(0, 7)}${DUP.pending_runs.length ? ' ומול ' + DUP.pending_runs.join(', ') + ' בענף' : ''}, לפי תנועה וציוד). ברירת המחדל: לא להפיק. מופק רק מה שתסמן 'להפיק בכל זאת'.<ul>${match.items.filter((i) => i.status === 'exists').map((i) => `<li><a href="#s${i.n}">${i.n}. <span dir="ltr">${esc(i.label)}</span></a> = ${esc(i.ref)}</li>`).join('')}</ul></div>` : ''}${nDup ? `<p><b>🔁 ${nDup} כפולים בתוך הרשימה</b> (שני קישורים של אותו תרגיל = הפקה אחת): ${match.items.filter((i) => i.status === 'dup').map((i) => `${i.n}=${i.ref}`).join(', ')}</p>` : ''}${DUP.unread.length ? `<p class="n">נבדקו לכפילות לפי השם והציוד בלבד (אין קריאת תנועה): ${DUP.unread.join(', ')}</p>` : ''}${LIST && !(dl.failed || []).length ? `<p>✅ כל ${structure.moves.length} הקישורים ירדו.</p>` : ''}${LIST ? `${(dl.failed || []).length ? `<div class="ex"><b>${dl.failed.length} קישורים לא ירדו:</b><ul>${dl.failed.map((x) => `<li>${x.n}. <a href="${esc(x.url)}">${esc(x.id)}</a> - <span dir="ltr">${esc(x.why)}</span></li>`).join('')}</ul></div>` : ''}<p><b>רשימה:</b> ${structure.moves.length} סרטונים, תרגיל אחד בכל אחד. כל קטע נחתך מהמקור באיכות המלאה שלו. ציוד חדר כושר (מוט, ספסל, כבל, מכונה) מקבל תגית ציוד בספרייה.</p>` : `<p><b>המבנה:</b> ${structure.moves.length} תרגילים, ${structure.work_s} ש' עבודה / ${structure.rest_s} ש' מנוחה, ${structure.blocks.length} חלקים. המקור ${dl.uhd_size.join('×')}; הקטעים נחתכו ממנו. חוזרים / צד שני: ${rep || 'אין'}.</p>`}
<p><b>ספירה:</b> ${match.items.filter((i) => i.status === 'exists').length} קיימים · ${match.items.filter((i) => i.status === 'similar').length} דומים · ${match.items.filter((i) => i.status === 'new').length} חדשים · ${nDup} כפולים · <b>עלות משוערת ${cost} קרדיטים</b> (${nNew} להפקה, עד ${CAP_MOVE} לתרגיל, ${CAP_VIDEO} לסרטון).</p>
${Object.keys(pilot).length ? `<div class="pil"><b>🧪 פיילוט - מופקים ראשונים, ורק אם עברו ממשיכים לשאר:</b><ul>${Object.entries(pilot).map(([k, v]) => `<li>${esc(k)}: ${v.map((p) => `<a href="#s${p.n}">${p.n}. <span dir="ltr">${esc(match.items.find((i) => i.n === p.n).label)}</span></a> (${esc(p.he)}${p.exists ? ` - קיים כבר כ-${p.exists}, לא מופק` : ''})`).join(' · ') || 'לא נמצא תרגיל מתאים'}</li>`).join('')}</ul>עלות הפיילוט: ~${pilotCost} קרדיטים.</div>` : ''}${ex.length ? `<div class="ex"><b>${ex.length} חריגים - רק אלה צריכים את העין שלך:</b><ul>${ex.map((i) => `<li><a href="#s${i.n}">${i.n}. <span dir="ltr">${esc(i.label)}</span></a> - ${esc(verdict[i.n].why.join(' · '))}</li>`).join('')}</ul></div>` : '<p>✅ אין חריגים: כל הקטעים עברו את כל הבדיקות.</p>'}
${body.replace(/<section><h3>(\d+)\./g, '<section id="s$1"><h3>$1.')}${kit.bar}${kit.js}`;
  const page = path.join(pageDir, 'gate.html'); fs.writeFileSync(page, html); files.push(page);
  const url = await publish('gate.html', files);
  log('  gate page:', url || page, `- ${ex.length} exceptions, ~${cost} credits`);
  return { page, url, verdict, cost, pilot, pilot_cost: pilotCost, exceptions: ex.map((i) => i.n), at, dups: { main: DUP.main, items: DUP.items }, tags: Object.fromEntries(Object.entries(TAGS).map(([n, t]) => [n, t.tags])) };
});
log('stopped at the gate. Next: node tools/sheets/workout.mjs', ID, '--decide=gate');
if (!opt.decide) process.exit(0);
// stages 9 onward: workout-after.mjs, so that this file stays the free half
for (const it of match.items) if ((notes.kinds || {})[it.n]) it.kinds = notes.kinds[it.n];
if (gate.dups) for (const it of match.items) { const h = gate.dups.items[it.n]; if (h) Object.assign(it, { status: h.status, ref: h.ref, dup: h }); }   // the statuses the page showed
await import('./workout-after.mjs').then((m) => m.after({ ALL, ID, OUT, WK, R, S, PY, T, DM, opt, load, save, stage, dl, scan, structure, match, ranges, clips, gate, EQ, pool, pyAsync, ff, esc, CSS, publish, log, reviewKit }));
