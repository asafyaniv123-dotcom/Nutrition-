// node tools/patches/x380-x389-into-build.mjs - writes the nine rows (x380-x388; x389 left out, the video does not show it) of x380-x389-src.mjs (copied from x379-into-build.mjs, anchors moved past
//   x379) into the build's own sources, so a rebuild of the library carries them: the RAW rows (build-exercises.mjs), the Hebrew and
//   English how-to (exercise-howto.mjs, exercise-howto-en.mjs), the nine names (exercise-names-3.mjs), the family of each and the levels
//   (exercise-families-data.mjs). Runs once: it refuses if any of the nine is already there. Undo is `git checkout` of those five files.
//   Only INSERTS: every existing byte stays as it was. Each insertion uses the line ending found at its own anchor.
import fs from 'node:fs';
import { ROWS } from './x380-x389-src.mjs';
const q = (s) => "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
const arr = (a) => '[' + a.map(q).join(',') + ']';
const files = ['tools/build-exercises.mjs', 'tools/exercise-howto.mjs', 'tools/exercise-howto-en.mjs', 'tools/exercise-names-3.mjs', 'tools/exercise-families-data.mjs'];
const src = Object.fromEntries(files.map((f) => [f, fs.readFileSync(f, 'utf8')]));
const all = Object.values(src).join('');
for (const r of ROWS) if (all.includes("'" + r[0] + "'") || all.includes("'" + r[4] + "'") || all.includes("'" + r[1] + "'")) throw new Error(r[0] + ' already there');
// insert at the single match of re (before its named group `tail`), using the EOL of the matched text
const ins = (f, re, build) => {
  const s = src[f], m = [...s.matchAll(new RegExp(re.source, 'g'))];
  if (m.length !== 1) throw new Error(f + ': anchor matched ' + m.length + ' times: ' + re);
  const eol = /\r\n/.test(m[0][0]) ? '\r\n' : '\n', at = m[0].index + m[0][0].length - (m[0].groups?.tail || '').length;
  src[f] = s.slice(0, at) + build(eol) + s.slice(at);
};
// 1. RAW: a comma after the x379 row, then the new rows
ins('tools/build-exercises.mjs', /'x379'\](?<tail>\r?\n\];)/, (e) => ',' + e + '/* x380-x388 the two-in-one moves of the same video (x389, the star plank, is left out: the video does not show it). */' + e +
  ROWS.map((r) => `[${q(r[1])},${r[2].length > 1 ? arr(r[2]) : q(r[2][0])},${arr(r[3])},${q(r[4])},${arr(r[5])},${q(r[0])}]`).join(',' + e));
// 2. Hebrew how-to, after the last entry (the couch stretch)
ins('tools/exercise-howto.mjs', /'הזדקפות בכוח לפני שהירך מוכנה\.'\]\}(?<tail>\r?\n\};)/,
  (e) => ROWS.map((r) => ',' + e + q(r[1]) + ':{' + e + '  s:' + arr(r[9].s) + ',' + e + '  m:' + arr(r[9].m) + '}').join(''));
// 3. English how-to, same place
ins('tools/exercise-howto-en.mjs', /'Forcing the torso upright before the hip is ready\.'\] \}(?<tail>\r?\n\};)/,
  (e) => ROWS.map((r) => ',' + e + '  ' + q(r[1]) + ': {' + e + '  s: [' + r[10].s.map(q).join(',' + e + '      ') + '],' + e + '  m: [' + r[10].m.map(q).join(',' + e + '      ') + '] }').join(''));
// 4. names, after the last entry
ins('tools/exercise-names-3.mjs', /\},(?<tail>\r?\n\};\s*$)/,   // the last entry keeps its trailing comma, and so does each new one
  (e) => ROWS.map((r) => e + q(r[4]) + ':{' + Object.entries(r[8]).map(([l, v]) => (l.includes('-') ? q(l) : l) + ':' + q(v)).join(',') + '},').join(''));
// 5. families (the file quotes rows two ways) and levels
let F = src['tools/exercise-families-data.mjs'];
for (const r of ROWS) {
  const name = r[6].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp("(\\[(['\"])" + name + "\\2, \\2[^'\"]*\\2, \\[[^\\]]*\\], \\2)([0-9 ]+)(\\2)");
  if (!re.test(F)) throw new Error('family not found: ' + r[6]);
  F = F.replace(re, (all, a, qq, ids, b) => a + ids + ' ' + r[0].slice(1) + b);
}
const lv = (name, ids) => { const re = new RegExp('(const ' + name + " = nums\\(')([0-9 ]+)(')"); if (!re.test(F)) throw new Error(name); F = F.replace(re, (m, a, x, b) => a + x + ' ' + ids + b); };
const lvIf = (n, ids) => ids && lv(n, ids);  // an empty list would leave a stray space
lvIf('EASY', ROWS.filter((r) => r[7] === 'מתחיל').map((r) => r[0].slice(1)).join(' '));
lvIf('HARD', ROWS.filter((r) => r[7] === 'מתקדם').map((r) => r[0].slice(1)).join(' '));
src['tools/exercise-families-data.mjs'] = F;
for (const f of files) fs.writeFileSync(f, src[f]);
console.log('written', files.length, 'files');
