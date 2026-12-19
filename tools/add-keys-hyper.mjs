// node tools/add-keys-hyper.mjs - the back-extension bench's name (Asaf, 19 Dec: a picker item with its name in all 11 languages).
// English first: the 45-degree bench a back extension is done on. The tag is a piece of kit, not an address, so no he-x.
import fs from 'fs';
const put = (f, K) => { const raw = fs.readFileSync(f, 'utf8'), ind = (raw.match(/\n( +)"/) || [0, '  '])[1].length, d = JSON.parse(raw); Object.assign(d, K); fs.writeFileSync(f, JSON.stringify(d, null, ind) + (raw.endsWith('\n') ? '\n' : '')); };
const A = { en: 'Back extension bench', de: 'Hyperextension-Bank', es: 'Banco de hiperextensiones', fr: 'Banc à lombaires', it: 'Panca per iperestensioni',
  pt: 'Banco de hiperextensão', ja: 'バックエクステンションベンチ', 'zh-Hans': '山羊挺身椅', 'zh-Hant': '山羊挺身椅', ar: 'مقعد تمديد الظهر' };
for (const [l, v] of Object.entries(A)) put(`data/lang/${l}.json`, { 'ספסל הרמת גב': v });
console.log('done');
