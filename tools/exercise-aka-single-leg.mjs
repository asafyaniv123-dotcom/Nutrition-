// node tools/exercise-aka-single-leg.mjs - the words that reach the single leg RDL (x152, already in the app with a demo). Asaf, 31 Dec, looked for it and it was not found:
//   its Hebrew name never says רומני, and it carried no words of its own. Run once, then tools/split-exercises.mjs.
import fs from 'node:fs';
const F = 'data/exercises.json', raw = fs.readFileSync(F, 'utf8'), J = JSON.parse(raw);
const e = J.exercises.find((x) => x.id === 'x152');
e.aka = ['דדליפט רומני על רגל אחת', 'דדליפט רומני רגל אחת', 'סינגל לג rdl', 'סינגל לג דדליפט', 'single leg rdl', 'one leg rdl'];
fs.writeFileSync(F, JSON.stringify(J) + (raw.endsWith('\n') ? '\n' : ''));
