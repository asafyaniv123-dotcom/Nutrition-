// usage: node tools/sheets/self-check.mjs <run> [--write]   (then: workout.mjs --from=gate --to=gate rebuilds the page without the held cards)
// The self-check before any card reaches Asaf (17 Dec 18:23): "כרטיס שלא עובר את הבדיקה לא מגיע אליי. מחפשים לו חלופה ישר, ורק אם אין,
//   הוא מגיע עם הסבר." His eight points, each answered by a measure or by a look:
//   1 a full rep, both sides in a one-sided move  -> LOOK (notes.eye)   - range-of-motion numbers did not separate his 'לא' from his 'כן'
//   2 the whole body and the equipment in every frame -> edge_frames = 0, the square crop's check, and LOOK for the equipment
//   3 a sharp picture                              -> LOOK              - Laplacian sharpness scored his "blurry" 22 like approved cards
//   4 no explanations and no cuts inside the clip  -> verify.cuts, and LOOK for talking / explaining
//   5 no writing, or writing already covered       -> the per-frame text scan of the clip that is sent
//   6 a loop that closes, up to 1.2                -> the range's seam r
//   7 a pace in range                              -> the clip's pace, 2-4.5 s per rep
//   8 not shown on an earlier page                 -> the video id, the library id and the name against every other run
// A look is recorded per card in notes.eye: {"n": {"ok": true} | {"ok": false, "t": "what I saw"}}. A card without one REFUSES the
//   whole run: the looking is the half the numbers cannot do, so it cannot be skipped. {"ok": true, "clear": ["אדם נוסף"], "t": "..."}
//   clears a measure the look showed to be a misreading (a weight rack read as a person); what was cleared stays in selfcheck.json. A returning card (notes.his_note) is exempt from 8.
// --write puts the result in notes.held = {n: {why: [...]}}; gate-page.mjs leaves those cards off his page and names how many.
//   notes.held[n].show = true keeps a card ON the page with its reasons (no alternative was found - his "רק אם אין").
import fs from 'node:fs'; import path from 'node:path';
const [ID] = process.argv.slice(2).filter((a) => !a.startsWith('--')), WRITE = process.argv.includes('--write'), CAL = process.argv.includes('--calibrate');   // --calibrate: the measures alone, for a run with known answers; never writes
if (!ID) { console.error('usage: node tools/sheets/self-check.mjs <run> [--write]'); process.exit(2); }
const ROOT = 'exercise-sheets/workouts', W = path.join(ROOT, ID, 'w'), J = (f) => JSON.parse(fs.readFileSync(path.join(W, f), 'utf8'));
const notes = fs.existsSync(path.join(W, 'notes.json')) ? J('notes.json') : {};
const dl = J('01-download.json'), match = J('04-match.json'), ranges = J('05-ranges.json'), clips = J('08-clips.json');
// a hand range (notes.range) is read too, and wins - the same rule as workout.mjs (18 Dec: a move with one was reported 'no whole repetition')
await (await import('./manual-range.mjs')).applyManualRanges(ranges, notes);
const norm = (s) => String(s || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
// 8: what every OTHER run has already put on a page
const seen = { vid: new Map(), ref: new Map(), name: new Map() };
for (const r of fs.readdirSync(ROOT)) {
  if (r === ID || !fs.existsSync(path.join(ROOT, r, 'w', '09-gate.json'))) continue;   // only runs whose page was built
  const f = (x) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, r, 'w', x), 'utf8')); } catch (e) { return null; } };
  const d = f('01-download.json'), m = f('04-match.json'); if (!d) continue;
  for (const it of d.items || []) if (it.id) seen.vid.set(it.id, `${r} #${it.n}`);
  for (const it of (m && m.items) || []) { if (it.ref && (it.status === 'target' || it.status === 'new')) seen.ref.set(it.ref, `${r} #${it.n}`); seen.name.set(norm(it.label), `${r} #${it.n}`); }
}
const eye = notes.eye || {}, out = {}, missing = [];
for (const it of match.items) {
  if (it.status === 'dup') continue;
  const n = it.n, why = [], r = ranges.items.find((x) => x.n === n), b = r && r.best, cl = clips.items.find((x) => x.n === n);
  const d = (dl.items || []).find((x) => x.n === n) || {}, back = (notes.his_note || {})[n];
  if (!b) why.push('אין בסרטון חזרה שלמה ורציפה');
  if (b && b.r > 1.2) why.push(`הלולאה לא נסגרת (${b.r} מעל 1.2)`);
  if (b && Math.abs((b.zoom || 1) - 1) > 0.08) why.push('המצלמה מתקרבת או מתרחקת בתוך הקטע');
  if (b && b.edge_frames) why.push(`הגוף נוגע בגבול הצילום ב-${b.edge_frames} פריימים`);
  if (cl && cl.crop && cl.crop.check && !cl.crop.check.pass) why.push('בחיתוך לריבוע חלק מהגוף או מהציוד נחתך');
  if (cl && cl.verify && cl.verify.cuts.length) why.push('חיתוך מצלמה בתוך הקטע');
  if (cl && cl.scan && !cl.scan.pass) why.push('כיתוב בקטע שיישלח: ' + [...new Set((cl.scan.boxes || []).map((x) => x.text))].slice(0, 2).join(', '));
  if (cl && cl.figures && cl.figures.multi_pose >= 3) why.push(`אדם נוסף בקטע (${cl.figures.multi_pose} פריימים)`);
  if (cl && (cl.pace < 2 || cl.pace > 4.5)) why.push(`קצב ${cl.pace} שניות לחזרה, מחוץ ל-2 עד 4.5`);
  if (!cl) why.push('לא נחתך קטע');
  if (!back) {
    const s = seen.vid.get(d.id) || (it.ref && seen.ref.get(it.ref)) || seen.name.get(norm(it.label));
    if (s) why.push('כבר הוצג בדף קודם: ' + s);
  }
  const e = eye[n];
  if (!e) missing.push(n); else if (!e.ok) why.push('במבט: ' + e.t);
  const cleared = e && e.ok && e.clear ? why.filter((w) => e.clear.some((c) => w.startsWith(c))) : [];   // a measure the look showed was wrong
  const left = why.filter((w) => !cleared.includes(w));
  out[n] = { label: it.label, why: left, cleared: cleared.length ? { what: cleared, seen: e.t } : undefined, pass: !left.length, back: !!back };
}
if (CAL && WRITE) { console.error('--calibrate never writes'); process.exit(2); }
if (missing.length && !CAL) { console.error(`REFUSED: no look recorded (notes.eye) for ${missing.join(', ')} - look at every card's frames first`); process.exit(1); }
const held = Object.fromEntries(Object.entries(out).filter(([, v]) => !v.pass).map(([n, v]) => [n, { why: v.why, ...(((notes.held || {})[n] || {}).show ? { show: true } : {}) }]));
for (const [n, v] of Object.entries(out)) console.log(`${String(n).padStart(2)} ${v.pass ? 'עובר ' : 'נעצר '} ${v.label}${v.why.length ? ' - ' + v.why.join(' · ') : ''}`);
console.log(`\n${Object.keys(out).length - Object.keys(held).length} pass, ${Object.keys(held).length} held`);
fs.writeFileSync(path.join(W, 'selfcheck.json'), JSON.stringify({ at: new Date().toISOString(), items: out }, null, 1) + '\n');
if (WRITE) { notes.held = held; fs.writeFileSync(path.join(W, 'notes.json'), JSON.stringify(notes, null, 1) + '\n'); console.log('notes.held written'); }
