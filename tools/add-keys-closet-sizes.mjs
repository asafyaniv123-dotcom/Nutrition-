/* tools/patches/closet-sizes/keys.json into every language. Safe to run again: node tools/add-keys-closet-sizes.mjs */
import fs from 'fs';
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), { langs, keys } = J(new URL('./patches/closet-sizes/keys.json', import.meta.url));
langs.forEach((l, i) => { const f = 'data/lang/' + l + '.json', d = J(f); for (const k in keys) d[k] = keys[k][i]; fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n'); });
