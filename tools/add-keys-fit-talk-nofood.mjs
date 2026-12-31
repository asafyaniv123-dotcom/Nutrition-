/* The food question left the talk about a workout (31 Dec): its eight texts leave every language. Safe to run again. */
import fs from 'node:fs';
const K = ['מה כדאי לאכול עכשיו?', '{a} עד {b} גרם חלבון', 'בארוחה הקרובה', 'קופסת טונה', 'גביע קוטג׳, 250 גרם', 'חזה עוף, 120 גרם', 'לרשום ארוחה', 'נשארו לך היום {n} גרם חלבון.'];
for (const f of fs.readdirSync('data/lang').filter((f) => /^[a-zA-Z-]+\.json$/.test(f)).map((f) => 'data/lang/' + f).concat('data/he-x.json', 'data/he-f.json')) {
  const raw = fs.readFileSync(f, 'utf8'), d = JSON.parse(raw), had = K.filter((k) => k in d);
  if (!had.length) continue;
  const ind = /^\{\n( *)/.exec(raw); for (const k of had) delete d[k];
  fs.writeFileSync(f, JSON.stringify(d, null, ind ? ind[1].length : 0) + (raw.endsWith('\n') ? '\n' : ''));
  console.log(f, had.length);
}
