// node pool-relayed.mjs - 27 Dec: what Asaf decided on phone previews, relayed by the project's coordinator (no click on the server), goes into the two pools:
//   the replacement clips he approved enter beside the clip they replace, which is marked replaced_by; batch 8's four rejected clips are marked rejected.
//   approved_by says it is relayed: such an entry still needs his own click on a batch page before anything is produced. Safe to run again.
import fs from 'node:fs';
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), W = 'exercise-sheets/workouts/';
const P = { s1: 'exercise-sheets/lists/pool-s1.json', l100: 'exercise-sheets/l100-pool.json' }, pools = Object.fromEntries(Object.entries(P).map(([k, f]) => [k, J(f)]));
const find = (key) => { for (const k in pools) { const i = pools[k].items.find((x) => (x.key || x.run + ':' + x.n) === key); if (i) return [k, i]; } throw new Error('not in a pool: ' + key); };
const cards = J(W + 'L-s2-alt1/replace-preview/cards.json').items, dec = J(W + 'L-s2-alt1/w/decisions-replace-relayed.json'), b8 = J(W + 'L-l100-w2/w/decisions-batch8-relayed.json');
for (const key of dec.relayed_yes) {
  const [run, n] = key.split(':'), c = cards.find((x) => x.run === run && x.n === +n), [k, old] = find(c.replaces);
  old.replaced_by = key;
  if (pools[k].items.some((x) => x.key === key)) continue;
  const cl = J(`${W}${run}/w/08-clips.json`).items.find((x) => x.n === +n);
  pools[k].items.push({ key, run, n: +n, lib_id: old.lib_id || null, label: c.he, he: c.he, link: c.link, kinds: old.kinds || [], tags: old.tags || null,
    clip: { from: cl.start, to: cl.end, reps: cl.reps_sent, pace: cl.pace }, cover: null, note: '', replaces: c.replaces, fault: c.fault || '', approved_at: dec.at, approved_by: 'relayed (coordinator, 27 Dec) - the clip only, no credits', page: 'L-s2-alt1/replace', produced: null });
}
for (const [key, why] of Object.entries(b8.relayed_no)) find(key)[1].rejected = { at: '2026-12-27T12:45:00Z', by: 'relayed (coordinator)', why };
for (const k in P) fs.writeFileSync(P[k], JSON.stringify(pools[k], null, 1) + '\n');
console.log(Object.entries(pools).map(([k, p]) => k + ' ' + p.items.length).join(', '));
