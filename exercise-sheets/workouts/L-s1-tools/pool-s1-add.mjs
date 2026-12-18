// node exercise-sheets/workouts/L-s1-tools/pool-s1-add.mjs <run> [decisions-file] [--check] - session 1's gym prep (Asaf, 17 Dec
//   night): every card he swiped 'כן' on an L-s1-* gate page goes into exercise-sheets/lists/pool-s1.json, which session 2 produces
//   from. Nothing is produced here. An approval is only ever HIS click as saved from the server (w/decisions-gate.json, written by
//   tools/sheets/review-save.mjs / review-notes.mjs); a 'לא' never enters, and a card he later turned to 'לא' leaves the pool unless
//   it was already produced. The entry has the shape of session 2's l100-pool.json (tools/sheets/pool-add.mjs - not changed, it
//   writes only its own pool) plus what a card carried: the Hebrew name, the tags and the pattern.
import fs from 'fs'; import path from 'path';
const args = process.argv.slice(2), CHECK = args.includes('--check'), [RUN, DEC] = args.filter((a) => !a.startsWith('--'));
if (!RUN || !/^L-s1-/.test(RUN)) { console.error('usage: pool-s1-add.mjs <L-s1-run> [decisions-file] [--check]'); process.exit(2); }
const W = path.join('exercise-sheets/workouts', RUN, 'w'), POOL = 'exercise-sheets/lists/pool-s1.json';
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const notes = J(path.join(W, 'notes.json'));
if (!notes.pool) { console.error(RUN + ' is not a pool run (notes.pool)'); process.exit(1); }
const dec = J(DEC || path.join(W, 'decisions-gate.json')), match = J(path.join(W, '04-match.json'));
const clips = fs.existsSync(path.join(W, '08-clips.json')) ? J(path.join(W, '08-clips.json')).items : [];
const dl = J(path.join(W, '01-download.json')).items || [];
const pool = fs.existsSync(POOL) ? J(POOL) : { _: 'Approved clips of session 1 gym prep (Asaf, 17 Dec night): barbell, machines, cable, Smith, bench. Written only by exercise-sheets/workouts/L-s1-tools/pool-s1-add.mjs from his saved clicks. Session 2 produces from it; produced: set when a batch makes it.', items: [] };
const before = JSON.stringify(pool);
let added = 0, removed = 0;
for (const it of dec.items || []) {
  const n = Number(it.move ?? it.id); if (!Number.isFinite(n)) continue;
  const key = RUN + ':' + n, at = pool.items.findIndex((p) => p.key === key);
  const yes = it.decision === 'כן';
  if (!yes) { if (at >= 0 && !pool.items[at].produced) { pool.items.splice(at, 1); removed++; } continue; }
  if (at >= 0) continue;
  const m = match.items.find((i) => i.n === n) || {}, c = clips.find((x) => x.n === n) || {}, d = dl.find((x) => x.n === n) || {};
  const he = String((notes.show || {})[n] || '').split(' - ')[0];
  pool.items.push({ key, run: RUN, n, lib_id: (notes.lib_id || {})[n] || null, label: it.name || m.label || '', he,
    link: it.link || d.url || '', kinds: (notes.kinds || {})[n] || [], tags: (notes.tags || {})[n] || null,
    clip: c.start != null ? { from: c.start, to: c.end, reps: c.reps_sent, pace: (notes.slow || {})[n] || c.pace, ...((notes.slow || {})[n] ? { slowed: true } : {}) } : null,   // notes.slow (slow.mjs): the rep length he approved on the page
    cover: (notes.cover || {})[n] || null, note: it.note || '', approved_at: dec.sent_at || null, page: dec.page || null, produced: null });
  added++;
}
const after = JSON.stringify(pool);
console.log(`${RUN}: +${added} -${removed}, pool ${pool.items.length}${after === before ? ' (unchanged)' : ''}`);
if (CHECK) process.exit(after === before ? 0 : 1);
if (after !== before) fs.writeFileSync(POOL, JSON.stringify(pool, null, 1) + '\n');
