// lang-mealprep-form-days: the new strings of tools/patches/mealprep-form-days.mjs, in every shipped language.
// 'לבשל: {x}' is a line in a day's schedule - the time to cook a dish (Cook: pasta with tuna).
// Run: node tools/lang-mealprep-form-days.mjs
import fs from 'node:fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const K = {
  'לבשל: {x}': ['Cook: {x}', 'Kochen: {x}', 'Cocinar: {x}', 'Cuisiner : {x}', 'Cucinare: {x}', 'Cozinhar: {x}', '調理：{x}', '烹饪：{x}', '烹飪：{x}', 'الطهي: {x}'],
  'מתי מבשלים?': ['When do you cook it?', 'Wann wird gekocht?', '¿Cuándo se cocina?', 'Quand le cuisiner ?', 'Quando si cucina?', 'Quando cozinhar?', 'いつ作る？', '什么时候做？', '什麼時候做？', 'متى يُطهى؟'],
};
for (let i = 0; i < L.length; i++) {
  const p = `data/lang/${L[i]}.json`, o = JSON.parse(fs.readFileSync(p, 'utf8'));
  for (const k in K) if (!(k in o)) o[k] = K[k][i];
  fs.writeFileSync(p, JSON.stringify(o, null, 2) + '\n');
}
console.log('ok', Object.keys(K).length);
