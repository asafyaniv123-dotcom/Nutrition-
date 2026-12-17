// usage: node tools/patches/decide-from.mjs [--undo] - his click on ANOTHER page decides a run (L-swissball-alt, 17 Dec: the five
//   alternatives were shown on L-swissball/sb2 beside their originals, and their own runs have no page of his). notes.decide_from =
//   {id, page, map: {"<key on that page>": "<move here>"}}: the decision is still read from the server only, still only a click,
//   still only newer than this run's gate; keys outside the map are dropped, so nothing else on that page decides here.
import fs from 'node:fs';
const F = 'tools/sheets/workout-after.mjs', undo = process.argv.includes('--undo');
const E = [
  ["async function decisions(c, page, all, since) {\n",
   "async function decisions(c, page, all, since) {\n  const DF = c.notesDF || null;   // notes.decide_from (17 Dec): his click on another page, keys mapped to this run's moves\n"],
  ["  const r = await fetch(`${B}/review/d/${c.ID}/${page}`, { headers: { Authorization: 'Bearer ' + K } });\n  if (r.status === 404) return null;\n  const j = await r.json(), D = j.decisions || {};",
   "  const r = await fetch(`${B}/review/d/${DF && page === 'gate' ? DF.id + '/' + DF.page : c.ID + '/' + page}`, { headers: { Authorization: 'Bearer ' + K } });\n  if (r.status === 404) return null;\n  const j = await r.json(), D0 = j.decisions || {};\n  const D = DF && page === 'gate' ? Object.fromEntries(Object.entries(D0).filter(([k]) => k[0] === '_' || DF.map[k]).map(([k, v]) => [k[0] === '_' ? k : String(DF.map[k]), v])) : D0;"],
  ["  const notesF = path.join(OUT, 'notes.json'), notes = fs.existsSync(notesF) ? JSON.parse(fs.readFileSync(notesF, 'utf8')) : {};\n",
   "  const notesF = path.join(OUT, 'notes.json'), notes = fs.existsSync(notesF) ? JSON.parse(fs.readFileSync(notesF, 'utf8')) : {};\n  c.notesDF = notes.decide_from || null;\n"],
  ["  const rejected = new Set(Object.entries(D).filter(([k, v]) => k[0] !== '_' && v && v.no).map(([k]) => k));\n",
   "  const rejected = new Set(Object.entries(D).filter(([k, v]) => k[0] !== '_' && v && v.no).map(([k]) => k));\n  if (DF && page === 'gate') for (const x of all) if (!(x in D)) rejected.add(x);   // a move no key of his maps to is never a yes\n"],
];
let s = fs.readFileSync(F, 'utf8');
for (const [a, b] of E) { const [x, y] = undo ? [b, a] : [a, b]; if (s.split(x).length !== 2) throw new Error('anchor not once: ' + x.slice(0, 60)); s = s.replace(x, y); }
fs.writeFileSync(F, s); console.log(undo ? 'undone' : 'applied');
