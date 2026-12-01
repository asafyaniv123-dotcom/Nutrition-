/* Drop every answer that the template no longer asks for, from every language file.
     node tools/drop-unasked.mjs          # list them
     node tools/drop-unasked.mjs --go     # drop them
   The plural of drop-key.mjs, for when a whole screen leaves at once. First used on 1 Dec for the
   fourteen strings of the single-workout generator (tools/patches/fit-dead-gen.mjs).
   Only keys absent from _template.json go; a file that does not hold a key is left as it is. */
import fs from 'fs';
const go = process.argv.includes('--go');
const asked = new Set(Object.keys(JSON.parse(fs.readFileSync('data/lang/_template.json', 'utf8'))));
const files = fs.readdirSync('data/lang').filter(f => f.endsWith('.json') && !f.startsWith('_')).map(f => 'data/lang/' + f);
const gone = new Set();
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8'), d = JSON.parse(raw);
  const drop = Object.keys(d).filter(k => !asked.has(k));
  if (!drop.length) continue;
  drop.forEach(k => gone.add(k));
  console.log(f + ': ' + drop.length);
  if (go) { drop.forEach(k => delete d[k]); fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n'); }
}
console.log([...gone].map(k => JSON.stringify(k)).join('\n'));
