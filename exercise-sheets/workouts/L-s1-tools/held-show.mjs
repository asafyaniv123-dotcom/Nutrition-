// node exercise-sheets/workouts/L-s1-tools/held-show.mjs <L-s1-run> <n,..> - after self-check.mjs --write: keeps the listed held cards ON
//   his page with their reasons (notes.held[n].show, self-check.mjs line 16) - used where no alternative was found, or where the hold is
//   the self-check's own fault (it ignores notes.range, reported to session 2 on 18 Dec).
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), [run, list] = process.argv.slice(2);
const F = path.join(D, '..', run, 'w', 'notes.json'), N = JSON.parse(fs.readFileSync(F, 'utf8'));
for (const n of String(list || '').split(',').filter(Boolean)) { if (!(N.held || {})[n]) { console.log(run, n, 'not held'); continue; } N.held[n].show = true; }
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log(run, 'held:', Object.keys(N.held || {}).join(','), '| shown:', Object.keys(N.held || {}).filter((n) => N.held[n].show).join(','));
