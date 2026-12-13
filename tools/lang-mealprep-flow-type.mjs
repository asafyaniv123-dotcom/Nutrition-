// lang-mealprep-flow-type: the new strings of tools/patches/mealprep-flow-type.mjs, in every shipped language.
// Run: node tools/lang-mealprep-flow-type.mjs
import fs from 'node:fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const K = {
  'לדוגמה: יוגורט עם גרנולה': ['e.g. yogurt with granola', 'z. B. Joghurt mit Granola', 'p. ej. yogur con granola', 'ex. : yaourt et granola', 'es. yogurt con granola', 'ex.: iogurte com granola', '例：ヨーグルトとグラノーラ', '例如：酸奶配燕麦脆', '例如：優格配穀麥', 'مثلًا: زبادي مع جرانولا'],
  'לדוגמה: עוף עם אורז': ['e.g. chicken with rice', 'z. B. Hähnchen mit Reis', 'p. ej. pollo con arroz', 'ex. : poulet et riz', 'es. pollo con riso', 'ex.: frango com arroz', '例：鶏肉とごはん', '例如：鸡肉配米饭', '例如：雞肉配白飯', 'مثلًا: دجاج مع أرز'],
  'לדוגמה: סלט וחביתה': ['e.g. salad and an omelette', 'z. B. Salat und Omelett', 'p. ej. ensalada y tortilla', 'ex. : salade et omelette', 'es. insalata e frittata', 'ex.: salada e omelete', '例：サラダとオムレツ', '例如：沙拉和煎蛋卷', '例如：沙拉和煎蛋捲', 'مثلًا: سلطة وعجة'],
  'לדוגמה: תפוח': ['e.g. an apple', 'z. B. ein Apfel', 'p. ej. una manzana', 'ex. : une pomme', 'es. una mela', 'ex.: uma maçã', '例：りんご', '例如：一个苹果', '例如：一顆蘋果', 'مثلًا: تفاحة'],
  'כמה חטיפים ביום?': ['How many snacks a day?', 'Wie viele Snacks am Tag?', '¿Cuántos tentempiés al día?', 'Combien d’en-cas par jour ?', 'Quanti spuntini al giorno?', 'Quantos lanches por dia?', '間食は1日何回？', '每天几次加餐？', '每天幾次點心？', 'كم وجبة خفيفة في اليوم؟'],
};
for (let i = 0; i < L.length; i++) {
  const p = `data/lang/${L[i]}.json`, o = JSON.parse(fs.readFileSync(p, 'utf8'));
  for (const k in K) if (!(k in o)) o[k] = K[k][i];
  fs.writeFileSync(p, JSON.stringify(o, null, 2) + '\n');
}
console.log('ok', Object.keys(K).length);
