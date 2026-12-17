// node tools/patches/dups-ball.mjs [--reverse] - L-swissball (Asaf, 17 Dec): the duplicate step learns three things.
//   1. a ball's names are equipment, like 'dumbbell': Swiss / Stability / Physio / Gym / Exercise Ball are taken out of the name, so
//      'Swiss Ball Pikes' meets 'Stability Ball Pike' (x345) - the kit test answers the equipment.
//   2. a library exercise WITHOUT a demo, the same equipment and the same name: status 'target' - "the demo goes to it, not to a new
//      exercise" (x345, the only ball exercise in the library).
//   3. "a ball exercise is not the same exercise as a bench or floor one, even with a similar name": a partial match whose equipment
//      differs, for a move on the large ball, is status 'near' - shown with its link, produced as new.
import fs from 'node:fs';
const F = new URL('../sheets/workout-dups.mjs', import.meta.url), A = new URL('../sheets/workout-after.mjs', import.meta.url);
const EDITS = [
  [F, "|EZ|WITH|ON|THE|A|AN|USE|USING|HOW|TO|DO|EXERCISE|LIBRARY|WONDERING)\\b/gi;",
    "|EZ|WITH|ON|THE|A|AN|USE|USING|HOW|TO|DO|EXERCISE|LIBRARY|WONDERING|SWISS|STABILITY|PHYSIO|GYM|BALLS?)\\b/gi;   // a ball's names are equipment too (L-swissball, 17 Dec)"],
  [F, "    const g1 = GRIP(it.label);\n",
    "    const g1 = GRIP(it.label);\n" +
    "    // a library exercise with no demo, the same equipment and the same name: the demo goes to it (Asaf, 17 Dec: x345 'Stability\n" +
    "    //   Ball Pike' - \"if one of these is the same exercise, the demo goes to x345, not to a new exercise\")\n" +
    "    const tgt = L.lib.filter((e) => !e.demo && kitSame(it.kinds, e.q || []) && strongName(it.label, e.en) >= 0.9).sort((a, b) => strongName(it.label, b.en) - strongName(it.label, a.en))[0];\n" +
    "    if (tgt) { res[it.n] = { status: 'target', ref: tgt.id, where: tgt.where, en: tgt.en, score: +strongName(it.label, tgt.en).toFixed(2) }; continue; }\n"],
  [F, "    if (hit) res[it.n] = hit;\n",
    "    // \"a ball exercise is not the same exercise as a bench or floor one, even with a similar name\" (Asaf, 17 Dec): a partial match\n" +
    "    //   with other equipment is shown, with its link, and produced as new\n" +
    "    if (hit && hit.partial && !hit.kit_same && it.kinds.includes('ball-large')) hit.status = 'near';\n" +
    "    if (hit) res[it.n] = hit;\n"],
  [F, "        also: lm.slice(1, 4).map((x) => ({ ref: x.ref, en: x.en, kit_same: x.kit_same })) };\n      continue; }",
    "        also: lm.slice(1, 4).map((x) => ({ ref: x.ref, en: x.en, kit_same: x.kit_same })) };\n" +
    "      if (res[it.n] && !res[it.n].kit_same && it.kinds.includes('ball-large')) res[it.n].status = 'near';   // see 'near' below\n      continue; }"],
  // 4. a leg curl is not a biceps curl (L-swissball 7, Swiss Ball Hamstring Curls, was matched to x94 Barbell Curl by the word CURL)
  [F, "    const heads = [...lh].filter((h) => eh.has(h));\n",
    "    const heads = [...lh].filter((h) => eh.has(h));\n    if (lh.has('curl') && eh.has('curl') && LEGCURL.test(label) !== names.some((x) => LEGCURL.test(x))) continue;\n"],
  [F, "const headsOf = (t) =>", "const LEGCURL = /HAMSTRING|LEG CURL/i;   // a leg curl and an arm curl share only the word (L-swissball, 17 Dec)\nconst headsOf = (t) =>"],
  [A, "if (!(h.partial && gate.dups && gate.dups.items && gate.dups.items[n] && gate.dups.items[n].ref === h.ref))",
    "if (!((h.partial || h.status === 'target') && gate.dups && gate.dups.items && gate.dups.items[n] && gate.dups.items[n].ref === h.ref))"],
];
const rev = process.argv.includes('--reverse');
for (const [f, a, b] of EDITS) {
  const s = fs.readFileSync(f, 'utf8'), [from, to] = rev ? [b, a] : [a, b];
  if (s.split(from).length !== 2) { console.error('anchor not found once in', f.pathname, ':', from.slice(0, 80)); process.exit(1); }
  fs.writeFileSync(f, s.replace(from, () => to));
}
console.log(rev ? 'reversed' : 'applied', EDITS.length, 'edits');
