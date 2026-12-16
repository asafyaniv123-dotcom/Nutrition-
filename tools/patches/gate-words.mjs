// node tools/patches/gate-words.mjs [--reverse] - the gate page in words (Asaf, 16 Dec: "the gate page is not clear to me, so I have
//   not clicked yet"), built by tools/sheets/gate-page.mjs. Applies on top of dups-tags.mjs and pilot-fill.mjs. The old page body is a
//   block of ~45 lines; it is cut between two anchors and kept beside this patch (gate-words.orig.txt) so --reverse puts it back
//   byte for byte. And in workout-after.mjs: a 'similar' card's yes now means produce, like every other card (before: yes = use our
//   demo); and a clip with writing left in it is not queued until it has been covered (notes.cover[n]) and checked again.
import fs from 'node:fs'; import path from 'node:path';
const REV = process.argv.includes('--reverse'), HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
const ORIG = path.join(HERE, 'gate-words.orig.txt');
const F = 'tools/sheets/workout.mjs', A = '  const init = {}, verdict = {};\n', Z = '${kit.bar}${kit.js}`;\n';
const NEW = "  const at = new Date().toISOString();   // the publish time: a decision saved before it is not an answer to this page\n" +
  "  const pilot = pilotPick();\n" +
  "  const pilotCost = Object.values(pilot).flat().filter((p) => !p.exists).reduce((s, p) => s + ((clips.items.find((c) => c.n === p.n) || {}).est || 0), 0);\n" +
  "  const G = buildGate({ ID, match, structure, clips, ranges, overlay, dl, LIST, esc, put, reviewKit, at, TAGS, PATTERNS, DUP, pilot, PILOT_KINDS, PACE_RANGE, ALT, WK, R, DM, ff, SRC, CSS, CAP_MOVE, EQ });\n" +
  "  const verdict = G.verdict, html = G.html, ex = G.notNow.map((n) => ({ n })), cost = G.canProduce.reduce((s, n) => s + ((clips.items.find((c) => c.n === n) || {}).est || 0), 0);\n";
const HDR = ["//   Free until the gate. Nothing here spends a credit: the paid calls are Higgsfield tools, run by hand from prod-queue.json.\n",
  "//   Free until the gate. Nothing here spends a credit: the paid calls are Higgsfield tools, run by hand from prod-queue.json.\n" +
  "//   Three words, on every page from 16 Dec (Asaf): 'להפיק' = made in Higgsfield with our figure, for credits; 'הדגמה' = the video\n" +
  "//   of our figure; 'קטע' = the trainer's video. A page never says r, edge or similar: a problem is said in words, with a recommendation.\n"];
const IMP = ["import { dupCheck, proposeTags, PATTERNS } from './workout-dups.mjs';", "import { dupCheck, proposeTags, PATTERNS } from './workout-dups.mjs'; import { buildGate } from './gate-page.mjs';"];
const AFTER = 'tools/sheets/workout-after.mjs', P2 = [
  ["      else if (it.status === 'similar') { if (ok) useExisting[it.n] = it.ref; else produce.push(it.n); }",
   "      else if (it.status === 'similar') { if (ok) produce.push(it.n); else useExisting[it.n] = it.ref; }   // the words page (16 Dec): yes = 'להפיק'"],
  ["      if (!cl) { deferred.push({ n, why: 'no clip' }); continue; }",
   "      if (!cl) { deferred.push({ n, why: 'no clip' }); continue; }\n      if (cl.verify && cl.verify.text.length && !((notes.cover || {})[n])) { miss.push(`${n}: writing left in the clip (${[...new Set(cl.verify.text.map((t) => t.text))].slice(0, 2).join(' / ')}) - cover it, check the sent clip again, then notes.cover[\"${n}\"] = true`); continue; }"],
];
let s = fs.readFileSync(F, 'utf8'), a = fs.readFileSync(AFTER, 'utf8');
const one = (str, x, y, f) => { const k = str.split(x).length - 1; if (k !== 1) throw new Error(`${f}: ${k} matches: ${x.slice(0, 70)}`); return str.replace(x, y); };
if (!REV) {
  const i = s.indexOf(A), j = s.indexOf(Z, i); if (i < 0 || j < 0 || s.indexOf(A, i + 1) >= 0) throw new Error('anchors');
  fs.writeFileSync(ORIG, s.slice(i, j + Z.length));
  s = s.slice(0, i) + NEW + s.slice(j + Z.length); s = one(s, IMP[0], IMP[1], F); s = one(s, HDR[0], HDR[1], F);
  for (const [x, y] of P2) a = one(a, x, y, AFTER);
} else {
  const i = s.indexOf(NEW); if (i < 0) throw new Error('not applied');
  s = s.slice(0, i) + fs.readFileSync(ORIG, 'utf8') + s.slice(i + NEW.length); s = one(s, IMP[1], IMP[0], F); s = one(s, HDR[1], HDR[0], F);
  for (const [x, y] of [...P2].reverse()) a = one(a, y, x, AFTER);
}
fs.writeFileSync(F, s); fs.writeFileSync(AFTER, a); console.log(REV ? 'reversed' : 'applied');
