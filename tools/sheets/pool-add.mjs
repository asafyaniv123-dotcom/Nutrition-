// node tools/sheets/pool-add.mjs <run> [decisions-file] [--check] - the approved-clip pool of the L-100 plan (Asaf, 17 Dec): every move
//   he approved on a pool gate page ('לאשר את הקטע') goes into exercise-sheets/l100-pool.json, ready to produce in a batch. Nothing is
//   produced here. An approval is only ever HIS click as saved from the server (w/decisions-gate.json by default, see review-notes.mjs);
//   a 'fix' (the right exercise, find another video) and a 'no' never enter, and a move he later turned to no leaves the pool.
//   The entry keeps what a batch needs: his number, the library id it fills (part A), the label and link, the kinds, the clip window.
import fs from 'fs'; import path from 'path';
const args = process.argv.slice(2), CHECK = args.includes('--check'), [RUN, DEC] = args.filter((a) => !a.startsWith('--'));
if (!RUN) { console.error('usage: pool-add.mjs <run> [decisions-file]'); process.exit(2); }
const W = path.join('exercise-sheets/workouts', RUN, 'w'), POOL = 'exercise-sheets/l100-pool.json';
const notes = JSON.parse(fs.readFileSync(path.join(W, 'notes.json'), 'utf8'));
if (!notes.pool) { console.error(RUN + ' is not a pool run (notes.pool)'); process.exit(1); }
const dec = JSON.parse(fs.readFileSync(DEC || path.join(W, 'decisions-gate.json'), 'utf8'));
const match = JSON.parse(fs.readFileSync(path.join(W, '04-match.json'), 'utf8'));
const clips = fs.existsSync(path.join(W, '08-clips.json')) ? JSON.parse(fs.readFileSync(path.join(W, '08-clips.json'), 'utf8')) : {};
const pool = fs.existsSync(POOL) ? JSON.parse(fs.readFileSync(POOL, 'utf8')) : { _: 'Approved clips of the L-100 list (Asaf, 17 Dec). Written only by tools/sheets/pool-add.mjs from his saved clicks. produced: set when a batch makes it.', items: [] };
const before = JSON.stringify(pool);
const clipOf = (n) => { const c = clips.clips || clips.items || clips; const x = Array.isArray(c) ? c.find((i) => i.n === n) : c[n]; return x ? { from: x.from ?? x.a ?? null, to: x.to ?? x.b ?? null } : null; };
let added = 0, removed = 0;
for (const it of dec.items || []) {
  const n = Number(it.move ?? it.id); if (!Number.isFinite(n)) continue;
  const key = RUN + ':' + n, at = pool.items.findIndex((p) => p.key === key);
  const yes = it.decision === 'כן' && !/לחפש|fix/i.test(String(it.question || '') + String(it.decision_word || ''));
  if (!yes) { if (at >= 0 && !pool.items[at].produced) { pool.items.splice(at, 1); removed++; } continue; }
  if (at >= 0) continue;
  const m = (match.items || []).find((i) => i.n === n) || {};
  pool.items.push({ key, run: RUN, n, his_n: (notes.his_n || {})[n] ?? null, lib_id: (notes.lib_id || {})[n] || (m.status === 'target' ? m.ref : null),
    label: it.name || m.label || '', link: it.link || '', kinds: (notes.kinds || {})[n] || [], clip: clipOf(n), note: it.note || '',
    approved_at: dec.sent_at || null, page: dec.page || null, produced: null });
  added++;
}
const changed = JSON.stringify(pool) !== before;
if (CHECK) { console.log(changed ? `pool is stale: +${added} -${removed}` : 'pool current: ' + pool.items.length + ' approved clips'); process.exit(changed ? 1 : 0); }
if (changed) fs.writeFileSync(POOL, JSON.stringify(pool, null, 1) + '\n');
const byKind = {}; for (const p of pool.items) for (const k of p.kinds) byKind[k] = (byKind[k] || 0) + 1;
console.log(`pool: +${added} -${removed} -> ${pool.items.length} approved clips;`, Object.entries(byKind).map(([k, v]) => k + ' ' + v).join(', '));
