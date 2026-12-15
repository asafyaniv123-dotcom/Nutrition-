/* The library's equipment tag BOSU (15 Dec 2026, tools/patches/bosu-tag.mjs; the vJCex3OdKtE class, x458-x471). A product name,
 * the trainer's own word for the half ball, written the same in every language - as the steps of x458-x471 write it in all eleven.
 *   node tools/lang-bosu.mjs */
import fs from 'fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
for (const l of L) {
  const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  d['BOSU'] = 'BOSU';
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
console.log('ok');
