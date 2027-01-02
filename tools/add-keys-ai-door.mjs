/* The privacy text and the one approval (2 Jan), in every language, and the Hebrew plural forms. Texts: tools/ai-door-texts.json. Safe to run again. */
import fs from 'node:fs';
const S = JSON.parse(fs.readFileSync(new URL('./ai-door-texts.json', import.meta.url), 'utf8'));
const put = (f, o) => { const raw = fs.readFileSync(f, 'utf8'), ind = /^\{\r?\n( *)/.exec(raw); fs.writeFileSync(f, JSON.stringify({ ...JSON.parse(raw), ...o }, null, ind ? ind[1].length : 0) + (raw.endsWith('\n') ? '\n' : '')); };
for (const l of Object.keys(Object.values(S.texts)[0])) put('data/lang/' + l + '.json', Object.fromEntries(Object.entries(S.texts).map(([k, v]) => [k, v[l]])));
put('data/he-x.json', S['he-x']);
console.log(Object.keys(S.texts).length + ' texts');
