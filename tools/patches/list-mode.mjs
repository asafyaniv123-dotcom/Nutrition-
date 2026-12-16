// node tools/patches/list-mode.mjs [--reverse] - Asaf, 16 Dec: workout.mjs gets a LIST mode (a file of links, each one video of ONE
//   exercise, 8-17 s, clean), the pace rules, the kettlebell ballistic rule, the new gym equipment as pilots, and the equipment tag
//   on every gym exercise. Text edits on four files by unique anchors, plus equipment.json by its parsed form (written back with
//   the same JSON.stringify(_, null, 1) + '\n' it was written with - asserted before touching it). --reverse undoes all of it.
import fs from 'node:fs';
const rev = process.argv.includes('--reverse');
const W = 'tools/sheets/workout.mjs', A = 'tools/sheets/workout-after.mjs', SH = 'tools/sheets/workout-ship.mjs', EQF = 'tools/sheets/equipment.json';
const P = { [W]: [], [A]: [], [SH]: [] };
const r = (f, a, b) => P[f].push([a, b]);

// ── workout.mjs ──
r(W, `//   node tools/sheets/workout.mjs --failures              the failure table (below): every failure seen, the check that now catches it`,
`//   node tools/sheets/workout.mjs --list=<file.txt>       LIST mode (Asaf, 16 Dec): a file of links, one per line ('#' lines are
//                                                         comments), each a video of ONE exercise (8-17 s, clean, no captions). The
//                                                         list's id is L-<file name>; per link: download at full quality, scan (cuts,
//                                                         text), one move = the whole video; then the SAME stages: one repetition
//                                                         (r <= 1.2, body and equipment whole in the frame, 15% over the head), match
//                                                         by motion and equipment ('exists' = our demo beside it, skipped), the clip,
//                                                         ONE gate page. Caps: 220 credits for the list, 10 a move.
//   node tools/sheets/workout.mjs --failures              the failure table (below): every failure seen, the check that now catches it`);
r(W, `const CAP_MOVE = 10, CAP_VIDEO = 150, PRICE = 2, POOL = 4;`,
`const CAP_MOVE = 10, CAP_LIST = 220, PRICE = 2, POOL = 4;
const LIST = typeof opt.list === 'string' ? opt.list : null, CAP_VIDEO = LIST ? CAP_LIST : 150;`);
r(W, `const link = pos[0]; if (!link) { console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\\n').filter((l) => l.startsWith('//')).join('\\n')); process.exit(1); }
const ID = (link.match(/(?:v=|youtu\\.be\\/|shorts\\/)([\\w-]{11})/) || [])[1] || (/^[\\w-]{11}$/.test(link) ? link : null);
if (!ID) throw new Error('not a YouTube link or id: ' + link);`,
`const vidOf = (s) => (String(s).match(/(?:v=|youtu\\.be\\/|shorts\\/)([\\w-]{11})/) || [])[1] || (/^[\\w-]{11}$/.test(String(s).trim()) ? String(s).trim() : null);
// LIST: the links, in the file's order; a '# name' line names the source of the links under it (OPEX, PureGym)
const LINKS = LIST ? (() => { let grp = ''; const out = [];
  for (const l of fs.readFileSync(LIST, 'utf8').split(/\\r?\\n/).map((x) => x.trim()).filter(Boolean)) {
    if (l.startsWith('#')) { grp = l.replace(/^#+\\s*/, ''); continue; }
    const v = vidOf(l); if (!v) throw new Error('not a YouTube link or id in the list: ' + l); if (!out.some((x) => x.id === v)) out.push({ id: v, group: grp }); }
  if (!out.length) throw new Error('the list is empty: ' + LIST); return out; })() : null;
const link = LIST ? 'list' : pos[0]; if (!link) { console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\\n').filter((l) => l.startsWith('//')).join('\\n')); process.exit(1); }
const ID = LIST ? 'L-' + path.basename(LIST).replace(/\\.[^.]+$/, '').replace(/[^\\w-]/g, '-') : vidOf(link);
if (!ID) throw new Error('not a YouTube link or id: ' + link);`);
r(W, `const log = (...a) => console.log('[' + ID + ']', ...a);`,
`const log = (...a) => console.log('[' + ID + ']', ...a);
// one source per move: the video itself, or in LIST mode the move's own video (n = its place in the list) - every stage reads
//   SRC(n) / SCAN(n) where it read dl / scan
const SRC = (n) => (LIST ? dl.items[n - 1] : dl), SCAN = (n) => (LIST ? scan.items[n - 1] : scan);
// a library title, not a sentence: 'How To Do A Barbell Back Squat | PureGym' -> 'Barbell Back Squat'
const cleanTitle = (t) => String(t || '').replace(/\\s*[|:–—-]\\s*(OPEX|PureGym|Pure Gym)\\b.*$/i, '').replace(/^(OPEX|PureGym)\\s*(Exercise Library|Fitness)?\\s*[:|–—-]\\s*/i, '')
  .replace(/^(how to( properly| correctly)?( do| perform)?( an?| the)?|exercise (guide|library|demo)\\s*[:|-]?)\\s+/i, '').replace(/\\s*\\((tutorial|demo|how to)[^)]*\\)\\s*$/i, '').replace(/\\s+/g, ' ').trim();`);
r(W, `const dl = await stage('download', async () => {
  const find = (stem) =>`, `const dl = await stage('download', async () => {
  if (LIST) {   // every link at full quality and a light copy, two at a time (the session rule: heavy work one or two at a time)
    const items = await pool(LINKS, async (L, i) => { const M = path.join(T, 'yt-' + L.id); fs.mkdirSync(M, { recursive: true });
      const fnd = (stem) => fs.readdirSync(M).find((f) => f.startsWith(stem + '.') && !/\\.(json|vtt|part|ytdl)$/.test(f));
      const YT = ['-m', 'yt_dlp', '--no-playlist', '--no-progress', '-q'];
      if (!fnd('uhd')) execFileSync(PY, ['-I', ...YT, '-f', 'bestvideo', '--write-info-json', '-o', path.join(M, 'uhd.%(ext)s'), 'https://youtu.be/' + L.id], { stdio: 'inherit' });
      if (!fnd('light')) execFileSync(PY, ['-I', ...YT, '-f', 'bv*[height<=720][ext=mp4]/bv*[height<=720]', '-o', path.join(M, 'light.%(ext)s'), 'https://youtu.be/' + L.id], { stdio: 'inherit' });
      const infoF = fs.readdirSync(M).find((f) => f.endsWith('.info.json')), info = infoF ? JSON.parse(fs.readFileSync(path.join(M, infoF), 'utf8')) : {};
      const uhd = path.join(M, fnd('uhd')), light = path.join(M, fnd('light')), pu = probe(uhd), pl = probe(light), su = pu.streams[0], sl = pl.streams[0];
      log(\`  \${i + 1}. \${L.id} \${su.width}x\${su.height} \${(+pu.format.duration).toFixed(1)} s  \${info.title || ''}\`);
      return { n: i + 1, id: L.id, group: L.group, url: 'https://youtu.be/' + L.id, title: info.title || '', channel: info.channel || info.uploader || L.group, description: (info.description || '').slice(0, 1500),
        duration: +pu.format.duration, uhd, uhd_size: [su.width, su.height], uhd_codec: su.codec_name, light, light_size: [sl.width, sl.height], dir: M };
    }, 2);
    const long = items.filter((d) => d.duration > 30);
    if (long.length) log('  longer than one exercise (> 30 s), read as one move anyway:', long.map((d) => d.n + '. ' + d.id).join(', '));
    return { list: LIST, id: ID, title: path.basename(LIST), channel: [...new Set(items.map((d) => d.group || d.channel))].join(' + '), description: '', items, checked: new Date().toISOString().slice(0, 10) };
  }
  const find = (stem) =>`);
r(W, `const scan = await stage('scan', async () => {
  const out = path.join(WK, 'scan.json');`, `const scan = await stage('scan', async () => {
  if (LIST) return { items: await pool(dl.items, async (d) => { const wk = path.join(d.dir, 'w'); fs.mkdirSync(wk, { recursive: true }); const o = path.join(wk, 'scan.json');
    await pyAsync([path.join(S, 'workout-scan.py'), d.light, o, '--probe=8', '--sheet=' + path.join(wk, 'labels.jpg')]); return { n: d.n, ...JSON.parse(fs.readFileSync(o, 'utf8')) }; }, 2) };
  const out = path.join(WK, 'scan.json');`);
r(W, `const structure = await stage('structure', async () => {   // (async: workout-same.py per repeat)`,
`const structure = await stage('structure', async () => {   // (async: workout-same.py per repeat)
  // LIST: one move per video, the whole video, named from its title; nothing repeats - the same exercise twice in a list is two
  //   links, and the motion stage marks the second 'exists' or 'similar' like any other
  if (LIST) return { list: true, work_s: null, rest_s: null, blocks: [], dropped: [], moves: dl.items.map((d) => ({ n: d.n, label: cleanTitle(d.title) || d.id, title: d.title, src: d.url,
    start: 0, end: +d.duration.toFixed(2), len: +d.duration.toFixed(2), side: null, cuts: SCAN(d.n).cuts || [], pip: SCAN(d.n).pip || [] })) };`);
r(W, `const LIBKIT = { bodyweight: ['משקל גוף'], mat: ['מזרן'],`, `const LIBKIT = { barbell: ['מוט'], bench: ['ספסל'], cable: ['פולי'], machine: ['מכונה'], 'battle-ropes': ['חבל קרב'], bodyweight: ['משקל גוף'], mat: ['מזרן'],`);
r(W, `    const kinds = [...new Set([...kindsIn(m.label), ...(kindsIn(m.label).length ? [] : videoKinds)])];`,
`    const kinds = [...new Set([...kindsIn(m.label), ...(kindsIn(m.label).length ? [] : LIST ? kindsIn(SRC(m.n).description) : videoKinds)])];`);
r(W, `    const WEIGHTS = new Set(['משקולות יד', 'קטלבל', 'מוט', 'כדור כוח', 'גומייה', 'רצועות TRX', 'כדור פיזיו']);`,
`    const WEIGHTS = new Set(['משקולות יד', 'קטלבל', 'מוט', 'כדור כוח', 'גומייה', 'רצועות TRX', 'כדור פיזיו', 'פולי', 'מכונה', 'חבל קרב', 'סמית׳', 'מוט EZ']);`);
r(W, `const OVER = () => {   // the overlay boxes as fractions of the frame, grown by half a line; text regions, bars, and previews`,
`const OVER = (n) => { const scan = SCAN(n);   // the overlay boxes (of move n's video) as fractions of the frame, grown by half a line`);
r(W, `// the pace (Asaf, 15 Dec): a strength repetition plays in 1.5-4 s; an alternating cycle (both sides) in at most 6 s
const PACE = (label, L) => ALT(label) ? Math.min(L, 6) : Math.min(4, Math.max(1.5, L));
const KB = (n) => (match.items.find((i) => i.n === n) || { kinds: [] }).kinds.includes('kettlebell');`,
`// the pace (Asaf, 15-16 Dec): exactly one repetition in the loop, at her pace held inside a range - strength 1.5-4 s, control
//   (pilates, holds turned into moves, balance, slow core) 2.5-4.5 s, a kettlebell ballistic (swing, snatch, clean) 2.2-3 s even when
//   the trainer is faster (the swing at 1.7-1.8 s read too fast, 16 Dec); an alternating cycle (both sides) at most 6 s.
//   notes.control = [n...] marks a control move the label does not name.
const KB = (n) => (match.items.find((i) => i.n === n) || { kinds: [] }).kinds.includes('kettlebell');
const BALLISTIC = /SWING|SNATCH|CLEAN/i, CONTROL_RX = /PILATES|BIRD ?DOG|DEAD ?BUG|PLANK|HOLLOW|BALANCE|SLOW|TEMPO|STRETCH|MOBILITY|CAT ?COW|ROLL ?(UP|DOWN)|TEASER|CONTROLLED/i;
const PACE_RANGE = (label, n) => KB(n) && BALLISTIC.test(label) ? [2.2, 3] : (CONTROL_RX.test(label) || (notes.control || []).includes(n)) ? [2.5, 4.5] : [1.5, 4];
const PACE = (label, L, n) => { if (ALT(label)) return Math.min(L, 6); const [lo, hi] = PACE_RANGE(label, n); return Math.min(hi, Math.max(lo, L)); };`);
r(W, `const ranges = await stage('ranges', async () => {
  const mask = OVER().map((o) => o.box.map((v) => v.toFixed(3)).join(',')).join(';');`,
`const ranges = await stage('ranges', async () => {
  const maskOf = (n) => OVER(n).map((o) => o.box.map((v) => v.toFixed(3)).join(',')).join(';');`);
r(W, `    let lo = m.start + Math.min(12, (m.end - m.start) * 0.2), hi = m.end - (alt ? 1 : 2);`,
`    let lo = m.start + Math.min(12, (m.end - m.start) * (LIST ? 0.1 : 0.2)), hi = m.end - (alt || LIST ? 1 : 2);   /* a list video is the exercise: 10% and 1 s */`);
r(W, `[path.join(S, 'workout-range.py'), dl.light, String(A), String(B), '--mask=' + mask,`, `[path.join(S, 'workout-range.py'), SRC(it.n).light, String(A), String(B), '--mask=' + maskOf(it.n),`);
r(W, `[path.join(S, 'workout-motion.py'), dl.light, String(b.start), String(b.end)]`, `[path.join(S, 'workout-motion.py'), SRC(it.n).light, String(b.start), String(b.end)]`);
r(W, `  const boxes = OVER(), M = 0.02, hit =`, `  const M = 0.02, hit =`);
r(W, `'--kbscan', dl.light, String(r.best.start)`, `'--kbscan', SRC(r.n).light, String(r.best.start)`);
r(W, `    const b = r.best.box, k = kb && kb.box, body =`, `    const boxes = OVER(r.n), b = r.best.box, k = kb && kb.box, body =`);
r(W, `  return { boxes, items };
});`, `  return { items };
});`);
r(W, `  const [UW, UH] = dl.uhd_size;
  // only what will be produced`, `  // only what will be produced`);
r(W, `    const ov = overlay.items.find((o) => o.n === r.n) || { blank: [] };`, `    const ov = overlay.items.find((o) => o.n === r.n) || { blank: [] }, [UW, UH] = SRC(r.n).uhd_size;`);
r(W, `ff(['-ss', String(pre), '-i', dl.uhd,`, `ff(['-ss', String(pre), '-i', SRC(r.n).uhd,`);
r(W, `pace = +PACE(label, L).toFixed(3);`, `pace = +PACE(label, L, r.n).toFixed(3);`);
r(W, `ff(['-ss', String(hs), '-t', String(hl), '-i', dl.light,`, `ff(['-ss', String(hs), '-t', String(hl), '-i', SRC(it.n).light,`);
r(W, `<h1>\${esc(dl.channel)} - <span dir="ltr">\${esc(dl.title)}</span></h1>
<p><b>המבנה:</b> \${structure.moves.length} תרגילים,`, `<h1>\${esc(dl.channel)} - <span dir="ltr">\${esc(dl.title)}</span></h1>
\${LIST ? \`<p><b>רשימה:</b> \${structure.moves.length} סרטונים, תרגיל אחד בכל אחד. כל קטע נחתך מהמקור באיכות המלאה שלו. ציוד חדר כושר (מוט, ספסל, כבל, מכונה) מקבל תגית ציוד בספרייה.</p>\` : \`<p><b>המבנה:</b> \${structure.moves.length} תרגילים,`);
r(W, `הקטעים נחתכו ממנו. חוזרים / צד שני: \${rep || 'אין'}.</p>`, `הקטעים נחתכו ממנו. חוזרים / צד שני: \${rep || 'אין'}.</p>\`}`);
r(W, `    const head = \`<h3>\${it.n}. <span dir="ltr">\${esc(it.label)}</span> <span class="n"><bdi dir="ltr">\${mmss(m.start)}–\${mmss(m.end)}</bdi> · \${it.kinds.join(', ')}</span></h3>\`;`,
`    const pr = PACE_RANGE(it.label, it.n);
    const head = \`<h3>\${it.n}. <span dir="ltr">\${esc(it.label)}</span> <span class="n"><bdi dir="ltr">\${LIST ? \`<a href="\${esc(m.src)}">\${esc(m.src.split('/').pop())}</a> · \${m.len} s\` : \`\${mmss(m.start)}–\${mmss(m.end)}\`}</bdi> · \${it.kinds.join(', ')} · קצב \${ALT(it.label) ? 'עד 6' : pr.join('–')} ש'</span></h3>\`;`);

// ── workout-after.mjs: the loop is one repetition at the target pace, always through ve-loop (the crop, the seam r) ──
r(A, `  // the loop: ve-final by default; ve-loop when the model stretched the repetition (rep_end > sent +10%) or ve-final cut under 90% of her rep
  const tryF = path.join(dir, 'vl-try.mp4');
  await step('ve-loop', [path.join(S, 've-loop.py'), edit, tryF, '--sent=' + it.sent_s, '--factor=' + it.factor]);
  const VL = JSON.parse(fs.readFileSync(tryF.replace(/\\.mp4$/, '.json'), 'utf8')), loop = path.join(dir, 'loop.mp4');
  const veLoop = async () => { await step('ve-loop', [path.join(S, 've-loop.py'), edit, loop, '--sent=' + it.sent_s, '--factor=' + it.factor, '--strip=' + path.join(dir, 'loop-strip.jpg')]); return J('loop.json'); };
  let tool = 've-final', L;
  if (VL.rep_end > it.sent_s * 1.1) { tool = 've-loop'; L = await veLoop(); }
  else {
    await step('ve-final', [path.join(S, 've-final.py'), edit, loop, '--factor=' + it.factor, '--trim=' + it.sent_s]); L = J('loop.json');
    if (L.r > 3) { const a = L; await step('ve-final', [path.join(S, 've-final.py'), edit, loop, '--factor=' + it.factor, '--trim=' + it.sent_s, '--sym']); L = J('loop.json');
      if (L.r > a.r) { await step('ve-final', [path.join(S, 've-final.py'), edit, loop, '--factor=' + it.factor, '--trim=' + it.sent_s]); L = J('loop.json'); } }
    if (L.len < it.len * 0.9) { tool = \`ve-loop (ve-final cut \${L.len} s < rep \${it.len} s)\`; L = await veLoop(); }
  }`,
`  // the loop (Asaf, 16 Dec): exactly one repetition, at it.len - her pace held inside the move's range (workout.mjs PACE) - one
  //   uniform speed with interpolated frames, 24 fps, the square crop; always ve-loop.py --target (ve-final copied her pace as it
  //   was and could not hold a range). keep = the repetition's span in the result when it is not 0..the frame most like the first.
  const loop = path.join(dir, 'loop.mp4');
  const veLoop = async (keep) => { await step('ve-loop', [path.join(S, 've-loop.py'), edit, loop, '--sent=' + it.sent_s, '--factor=' + it.factor, '--target=' + it.len,
    ...(keep ? ['--keep=' + keep] : []), '--strip=' + path.join(dir, 'loop-strip.jpg')]); return J('loop.json'); };
  let tool = 've-loop --target=' + it.len, L = await veLoop();`);
r(A, `  // more than one repetition (VCcar3MA07w 2: the model swung twice in its 4 s, a second figure flashing in the second swing): the
  //   loop is the result's FIRST repetition - from its start to its first return to the start pose - at the pace rule
  if (!reps.error && !reps.pass) {
    const raw_ = await R_(edit), t1 = raw_.returns && raw_.returns[0];
    if (t1 && t1 >= it.sent_s * 0.4) {
      const k = it.len / t1;
      ff(['-i', edit, '-an', '-vf', \`trim=end=\${t1.toFixed(3)},setpts=(PTS-STARTPTS)*\${k.toFixed(4)}\`, '-r', '24', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', loop]);
      cut = { at: t1, pace: it.len }; reps = { ...(await R_(loop)), cut_at: t1 };
      L = { ...L, mode: 'first-rep', len: it.len, r: null };
    }
  }`,
`  // more than one repetition (VCcar3MA07w 2: the model swung twice in its 4 s): the loop is the result's FIRST repetition - from
  //   its start to its first return to the start pose - through ve-loop like any loop (16 Dec: the plain trim this was before had no
  //   square crop, no seam measure, and copied her too-fast pace: the swing came out 1280x720 at 1.68 s)
  if (!reps.error && !reps.pass) {
    const raw_ = await R_(edit), t1 = raw_.returns && raw_.returns[0];
    if (t1 && t1 >= it.sent_s * 0.4) {
      L = await veLoop('0-' + t1.toFixed(3)); cut = { at: t1, pace: it.len }; reps = { ...(await R_(loop)), cut_at: t1 };
      tool += ' --keep=0-' + t1.toFixed(2) + ' (first repetition)'; L = { ...L, mode: L.mode + ' first-rep' };
    }
  }`);

// ── workout-ship.mjs: a list ships no workout; a gym exercise carries its equipment tag ──
r(SH, `if (!/^[\\w-]{11}$/.test(ID || '')) throw new Error('usage: workout-ship.mjs <video id>');`, `if (!/^([\\w-]{11}|L-[\\w-]+)$/.test(ID || '')) throw new Error('usage: workout-ship.mjs <video id | L-<list>>');`);
r(SH, `const approved = new Set(ship.decided.approved.map(Number)), newIds = new Set(ROWS.map((r) => r[0]));`,
`const approved = new Set(ship.decided.approved.map(Number)), newIds = new Set(ROWS.map((r) => r[0]));
// the equipment tag (Asaf, 16 Dec): an exercise that needs gym equipment carries it in its kit, so the workout generator - which
//   asks for every kit item - never gives it to someone without that equipment
{ const GYM = { barbell: 'מוט', bench: 'ספסל', cable: 'פולי', machine: 'מכונה', 'battle-ropes': 'חבל קרב' }, mot = J('06-motion.json');
  for (const n of approved) { const it = mot.items.find((x) => x.n === n), row = ROWS.find((r) => r[0] === lib.map[n]); if (!it || !row) continue;
    for (const k of it.kinds) if (GYM[k] && !row[3].includes(GYM[k])) throw new Error(row[0] + ' (product ' + n + ') uses ' + k + ' but its kit lacks ' + GYM[k] + ': the generator would give it to someone without one'); } }`);
r(SH, `const WF = 'data/workouts.json', WID = 'w-' + ID, raw = fs.readFileSync(WF, 'utf8'), W = JSON.parse(raw);`,
`if (structure.list) { step('a list: no timed workout - the exercises go into the library only'); execFileSync('node', ['tools/sheets/dev-check.mjs', ...shipped], { stdio: 'inherit', env: { ...process.env, DEVCHECK_ROOT: process.cwd() } }); process.exit(0); }
const WF = 'data/workouts.json', WID = 'w-' + ID, raw = fs.readFileSync(WF, 'utf8'), W = JSON.parse(raw);`);

// ── equipment.json: the kettlebell ballistic pace, and the new gym kinds as pilots ──
const ADD = {
  barbell: { status: 'pilot', pilot_moves: 2, words: ['barbell', 'bar', 'olympic bar'],
    sentence: 'One straight black barbell: a single long rigid bar with one round black weight plate on each end, the same size on both sides, {HOLD}.',
    hold_default: 'held across both hands', ref: null,
    check: { crop: 'hands', parts: 1, compare: 'her phases beside the result phases',
      questions: ['מוט אחד, ישר ונוקשה, לא מתכופף בשום פריים', 'צלחת אחת בכל קצה, באותו גודל משני הצדדים', 'שתי הידיים על המוט באותו רוחב אחיזה כמו אצל המאמנת', 'שני קצות המוט בתוך הפריים בכל הפריימים'] } },
  bench: { status: 'pilot', pilot_moves: 1, words: ['bench', 'incline', 'decline', 'flat bench'],
    sentence: 'One black padded weight bench, {POS}, standing level on its legs on the floor; the figure touches it {HOLD}.',
    hold_default: 'flat', ref: null,
    check: { crop: 'body', parts: 1, compare: 'her phases beside the result phases',
      questions: ['ספסל אחד, באותה זווית (שטוח / משופע) כמו אצל המאמנת', 'עומד על הרגליים שלו על הרצפה, יציב ולא צף', 'הגוף נוגע בו באותן נקודות כמו אצל המאמנת (גב, יד, ברך)', 'הספסל כולו בתוך הפריים'] } },
  cable: { status: 'pilot', pilot_moves: 1, words: ['cable', 'pulley', 'cable machine', 'functional trainer'],
    sentence: 'One cable column stands beside the figure; a single thin black cable runs in one straight taut line from its pulley at {POS} to one handle {HOLD}.',
    hold_default: 'in the working hand', ref: null,
    check: { crop: 'hands', parts: 1, compare: 'her phases beside the result phases',
      questions: ['כבל אחד, רציף מהגלגלת עד הידית', 'מתוח וישר בכל הפריימים, לא רפוי ולא נעלם', 'הגלגלת באותו גובה כמו אצל המאמנת', 'אותה ידית (אחת / חבל / מוט קצר) באותה אחיזה'] } },
  machine: { status: 'pilot', pilot_moves: 1, words: ['machine', 'leg press', 'smith', 'lat pulldown', 'pec deck', 'hack squat', 'leg extension', 'leg curl'],
    sentence: 'One {MACHINE}, built exactly as in the source: the same frame, seat, pads, handles and weight stack, in the same places and the same number; the figure uses it {HOLD}.',
    hold_default: 'as the trainer does', ref: null,
    check: { crop: 'body', parts: 'as the source', compare: 'her phases beside the result phases, the machine crop beside the machine crop',
      questions: ['אותו מבנה כמו במקור: אותה מסגרת, מושב, כריות וידיות', 'אותו מספר חלקים, באותם מקומות - שום חלק לא נוסף ולא חסר', 'החלקים הזזים זזים כמו במקור (ידית, משענת, משטח)', 'הגוף נוגע במכונה באותן נקודות כמו אצל המאמנת'] },
    note: 'notes.machine[n] names the machine for {MACHINE} (e.g. "seated leg press machine"); prod refuses a machine move without it' },
  'battle-ropes': { status: 'pilot', pilot_moves: 1, words: ['battle rope', 'battle ropes', 'ropes', 'battling ropes'],
    sentence: 'Two thick dark battle ropes, one end in each hand; each rope runs as one continuous length along the floor to a single anchor point in front of the figure, where both are fixed.',
    hold_default: null, ref: null,
    check: { crop: 'body', parts: 2, compare: 'her phases beside the result phases',
      questions: ['שני חבלים, אחד בכל יד', 'כל חבל רציף לכל אורכו, בלי קטיעה ובלי קצה שלישי', 'שני החבלים מחוברים לנקודת עיגון אחת מלפנים', 'הגלים יוצאים מהידיים כמו אצל המאמנת'] } },
};
const KB_PACE = 'a ballistic move (swing, snatch, clean) plays at 2.2-3 s a repetition, even when the trainer is faster (Asaf, 16 Dec: the swing at 1.7-1.8 s read too fast)';

for (const [f, reps] of Object.entries(P)) {
  let s = fs.readFileSync(f, 'utf8'); const crlf = s.includes('\r\n'); if (crlf) s = s.replace(/\r\n/g, '\n');
  for (const [a, b] of rev ? [...reps].reverse() : reps) { const [x, y] = rev ? [b, a] : [a, b]; const n = x ? s.split(x).length - 1 : 0;
    if (n !== 1) throw new Error(f + ': anchor found ' + n + ' times: ' + x.slice(0, 90)); s = s.replace(x, () => y); }
  fs.writeFileSync(f, crlf ? s.replace(/\n/g, '\r\n') : s); console.log((rev ? 'reversed ' : 'patched ') + f);
}
{ const raw = fs.readFileSync(EQF, 'utf8'), crlf = raw.includes('\r\n'), E = JSON.parse(raw), ser = (o) => { const t = JSON.stringify(o, null, 1) + '\n'; return crlf ? t.replace(/\n/g, '\r\n') : t; };
  if (ser(E) !== raw) throw new Error(EQF + ' is not in the form it is written in - refusing (the reversal would not be byte for byte)');
  if (!rev) { for (const k of Object.keys(ADD)) if (E.kinds[k]) throw new Error(k + ' already in ' + EQF); Object.assign(E.kinds, ADD);
    if (E.kinds.kettlebell.check.pace) throw new Error('kettlebell pace already set'); E.kinds.kettlebell.check.pace = KB_PACE; }
  else { for (const k of Object.keys(ADD)) { if (JSON.stringify(E.kinds[k]) !== JSON.stringify(ADD[k])) throw new Error(k + ' changed since - not removed'); delete E.kinds[k]; }
    if (E.kinds.kettlebell.check.pace !== KB_PACE) throw new Error('kettlebell pace changed since'); delete E.kinds.kettlebell.check.pace; }
  fs.writeFileSync(EQF, ser(E)); console.log((rev ? 'reversed ' : 'patched ') + EQF); }
