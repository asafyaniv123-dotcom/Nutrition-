/* node tools/test-both-sides.mjs [dev/index.html] - an exercise whose own instructions say "change side" has to be in ST_SIDES or EX_SIDES,
   or the clock gives one leg its time and walks on (Asaf, 31 Dec: the front shin stretch). ALT is where both sides happen inside one set. */
import fs from 'node:fs';
const src = fs.readFileSync(process.argv[2] || 'dev/index.html', 'utf8'), J = JSON.parse(fs.readFileSync('data/exercises.json', 'utf8')).exercises;
const st = new Set((src.match(/var ST_SIDES=\{([^}]*)\}/) || ['', ''])[1].match(/x\d+/g)), exs = new Set((src.match(/EX_SIDES=\{\};([\s\S]*?)\.split/) || ['', ''])[1].replace(/\/\*.*?\*\//g, '').replace(/[^\d ]/g, '').split(' ').filter(Boolean).map((n) => 'x' + n));
/* read one by one, 31 Dec: legs or hands that take turns inside the set */
const ALT = new Set('x70 x195 x204 x354 x355 x429 x499 x316 x325 x358 x416 x465 x522'.split(' '));   // and the demo shows both
const ONE = /החלף (צד|רגל|יד|את הצד)|צד אחד|לצד השני בסט|אחר(י|) (הסט|כך) (עבור|החלף)|בצע צד אחד|ואז החלף|עבור ל(רגל|צד) השני/;
let bad = 0, n = 0;
for (const e of J) {
  const t = (e.s || []).join(' ');
  if (!ONE.test(t) && !(e.st && /לסירוגין|לרגל השנייה|הצד השני/.test(t))) continue;
  if (!e.st && (/לסירוגין|מהר|בכל חזרה|בקצב/.test(t) || ALT.has(e.id))) continue;
  n++;
  if (!(e.st ? st : exs).has(e.id)) { bad++; console.log('  ONE SIDE ONLY ' + e.id + ' ' + e.n + '  | ' + t.slice(-90)); }
}
console.log(n + ' one-sided by their instructions, ' + bad + ' given one side only');
process.exit(bad ? 1 : 0);
