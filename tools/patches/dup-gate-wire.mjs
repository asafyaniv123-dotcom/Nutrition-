// node tools/patches/dup-gate-wire.mjs - 28 Dec: the duplicate gate (tools/sheets/dup-check.mjs) is required by the three page builders, and every card shows the closest demo
import fs from 'node:fs';
const edit = (f, pairs) => { let s = fs.readFileSync(f, 'utf8'); const crlf = s.includes('\r\n'); if (crlf) s = s.replace(/\r\n/g, '\n'); for (const [a, b] of pairs) { if (s.split(a).length !== 2) throw new Error(f + ': anchor ' + (s.split(a).length - 1) + 'x: ' + a.slice(0, 70)); s = s.replace(a, () => b); } fs.writeFileSync(f, crlf ? s.replace(/\n/g, '\r\n') : s); console.log(f, pairs.length); };
edit('tools/sheets/dup-check.mjs', [
  ['export function requireDups(keys) {', `const blank = { _: 'dup-check.mjs: every candidate against every exercise that plays a demo; demos = the stamp of the demo list it was checked against', items: {} };
// checks the keys and writes them down; returns {key: verdict}
export function recordDups(keys, D = loadDemos()) {
  const pool = POOLS.flatMap((f) => J(f).items), S = fs.existsSync(OUT) ? J(OUT) : blank, res = {};
  for (const k of keys) { res[k] = check(candidate(k, D, pool), D); S.items[k] = { ...res[k], demos: D.stamp, at: new Date().toISOString().slice(0, 16) + 'Z' }; }
  fs.writeFileSync(OUT, JSON.stringify(S, null, 1) + '\\n'); return res;
}
export function requireDups(keys) {`],
  [`  const S = fs.existsSync(OUT) ? J(OUT) : { _: 'dup-check.mjs: every candidate against every exercise that plays a demo; demos = the stamp of the demo list it was checked against', items: {} }, res = {};
  for (const k of keys) { const v = check(candidate(k, D, pool), D); res[k] = v; S.items[k] = { ...v, demos: D.stamp, at: new Date().toISOString().slice(0, 16) + 'Z' }; line(k, v); }
  fs.writeFileSync(OUT, JSON.stringify(S, null, 1) + '\\n');`, `  const res = recordDups(keys, D); for (const k of keys) line(k, res[k]);`]]);
edit('tools/sheets/batch-page.mjs', [
  [`import { voidBlock } from './review-kit.mjs';`, `import { voidBlock } from './review-kit.mjs'; import { requireDups } from './dup-check.mjs';`],
  [`//   Refuses a move that is not in the pool,`, `//   Refuses a batch whose moves did not pass the duplicate gate (dup-check.mjs <run:n> ... first); every card shows the closest demo we have.\n//   Refuses a move that is not in the pool,`],
  [`if (bad.length) { console.error('batch refused:`, `let DG = {}; if (!bad.length) try { DG = requireDups(items.map((i) => i.run + ':' + i.n)); } catch (e) { bad.push(e.message); }\nif (bad.length) { console.error('batch refused:`],
  [`fs.copyFileSync(i.small, f); files.push(f); }`, `fs.copyFileSync(i.small, f); files.push(f); i.closest = DG[i.run + ':' + i.n].closest;
  const d = path.join(dir, 'd' + i.closest.plays + '.mp4'); fs.copyFileSync(path.join(R, i.closest.video), d); if (!files.includes(d)) files.push(d); }`],
  [`· הקטע שאישרת:</p><video src="b\${i.key}.mp4" autoplay loop muted playsinline preload="auto"></video></div>`, `</p><div class="two"><figure><video src="b\${i.key}.mp4" autoplay loop muted playsinline preload="auto"></video><figcaption>הקטע של המאמן</figcaption></figure><figure><video src="d\${i.closest.plays}.mp4" autoplay loop muted playsinline preload="auto"></video><figcaption>הכי קרוב שכבר יש: \${esc(i.closest.he)}</figcaption></figure></div></div>`],
  [`.card h3{margin:0 0 6px;font-size:16px}`, `.card h3{margin:0 0 6px;font-size:16px}.two{display:flex;gap:6px}.two figure{margin:0;flex:1;min-width:0}.two figcaption{font-size:13px;color:#bbb;text-align:center;margin-top:4px}`]]);
edit('exercise-sheets/workouts/L-s1-tools/card-page.mjs', [
  [`import { swipeKit } from '../../../tools/sheets/review-kit.mjs';`, `import { swipeKit } from '../../../tools/sheets/review-kit.mjs'; import { requireDups } from '../../../tools/sheets/dup-check.mjs';`],
  [`//   $TEMP in a path is expanded.`, `//   A card of a trainer's clip carries key: "<run>:<n>" and must have passed the duplicate gate (tools/sheets/dup-check.mjs); the closest demo is put\n//   beside its clip. Only a page of finished loops says "results": true in its spec, and is not asked for it.\n//   $TEMP in a path is expanded.`],
  [`const cards = S.cards.map((c) => {`, `if (!S.results && S.cards.some((c) => !/^L-[\\w-]+:\\d+$/.test(c.key || ''))) throw new Error('every card needs key "<run>:<n>" (or "results": true for a page of finished loops)');
const DG = S.results ? {} : requireDups(S.cards.map((c) => c.key));
const cards = S.cards.map((c) => { const near = (DG[c.key] || {}).closest; if (near) c = { ...c, videos: [c.videos[0], [near.video, 'הכי קרוב שכבר יש: ' + near.he], ...c.videos.slice(1)] };`]]);
edit('tools/sheets/workout.mjs', [
  [`import { buildGate } from './gate-page.mjs';`, `import { buildGate } from './gate-page.mjs'; import { recordDups } from './dup-check.mjs';`],
  [`  const TAGS = Object.fromEntries(match.items.filter((i) => i.status !== 'dup')`, `  // the duplicate gate: a movement the app already demonstrates gets no card, and every other card shows the closest demo
  { const G = recordDups(match.items.map((i) => ID + ':' + i.n)); for (const it of match.items) { const g = G[ID + ':' + it.n]; it.closest = g.closest; it.dup_blocked = g.verdict === 'BLOCKED' ? g.why : null;
    if (it.dup_blocked && it.status !== 'dup') Object.assign(it, { status: 'exists', ref: g.closest.id, dup: { ...(it.dup || {}), en: g.closest.en, partial: false } }); if (it.dup_blocked) log('  blocked, already shown in the app:', it.n, it.label, '->', g.closest.id, g.closest.en); } }
  const TAGS = Object.fromEntries(match.items.filter((i) => i.status !== 'dup')`]]);
edit('tools/sheets/gate-page.mjs', [
  [`match.items.filter((it) => it.status !== 'dup' && !(HELD`, `match.items.filter((it) => it.status !== 'dup' && !it.dup_blocked && !(HELD`],
  [`&& !(it.dup && it.dup.where === 'branch-run') ? ourDemo(it.ref) : null;
      const her = vid(`, `&& !(it.dup && it.dup.where === 'branch-run') ? ourDemo(it.ref) : null, near = !demo && it.closest ? ourDemo(it.closest.plays) : null;
      const her = vid(`],
  [`\${vid(demo, it.ref + '.mp4')}</div>\` : her,`, `\${vid(demo, it.ref + '.mp4')}</div>\` : near ? \`<div class="sw-row">\${her}\${vid(near, it.closest.plays + '.mp4')}</div>\` : her,`],
  [`(what ? \`<p><b>\${esc(what)}</b></p>\` : '') + (show`, `(what ? \`<p><b>\${esc(what)}</b></p>\` : '') + (near ? \`<p>הכי קרוב שכבר יש, משמאל: \${esc(it.closest.he)} (\${esc(it.closest.id)})</p>\` : '') + (show`],
  [`<figcaption>הקטע שלה, כפי שיישלח</figcaption></figure></div>\${probs}\``, `<figcaption>הקטע שלה, כפי שיישלח</figcaption></figure>\${it.closest && ourDemo(it.closest.plays) ? \`<figure><video src="\${put(ourDemo(it.closest.plays), it.closest.plays + '.mp4')}" autoplay loop muted playsinline></video><figcaption>הכי קרוב שכבר יש: \${esc(it.closest.he)}</figcaption></figure>\` : ''}</div>\${probs}\``]]);
