// lang-mealprep-flow-calm: the new strings of tools/patches/mealprep-flow-calm.mjs, in every shipped language,
// and the note it replaced (values come from what you write now, not only from what was logged).
// Run: node tools/lang-mealprep-flow-calm.mjs
import fs from 'node:fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const GONE = ['עוד סוג', 'הערכים מגיעים ממה שנרשם בפועל, וממתכונים ומוצרים ששמרת עם ערכים.'];
const K = {
  'הערכים מוערכים לפי מה שכתבת, ומתדייקים לפי מה שנרשם בפועל.': [
    'Values are estimated from what you write, and sharpen with what you actually log.',
    'Die Werte werden aus deinen Angaben geschätzt und mit dem, was du tatsächlich einträgst, genauer.',
    'Los valores se estiman a partir de lo que escribes y se afinan con lo que registras de verdad.',
    'Les valeurs sont estimées d’après ce que vous écrivez, puis s’affinent avec ce que vous notez vraiment.',
    'I valori sono stimati da ciò che scrivi e diventano più precisi con ciò che registri davvero.',
    'Os valores são estimados a partir do que você escreve e ficam mais precisos com o que você registra de fato.',
    '値は書いた内容から見積もり、実際に記録した内容でより正確になります。',
    '数值根据你写的内容估算，并随你实际记录的内容变得更准确。',
    '數值依你寫的內容估算，並隨你實際記錄的內容變得更準確。',
    'تُقدَّر القيم مما تكتبه، وتزداد دقة مع ما تسجّله فعلًا.'],
};
for (let i = 0; i < L.length; i++) {
  const p = `data/lang/${L[i]}.json`, o = JSON.parse(fs.readFileSync(p, 'utf8'));
  for (const k of GONE) delete o[k];
  for (const k in K) if (!(k in o)) o[k] = K[k][i];
  fs.writeFileSync(p, JSON.stringify(o, null, 2) + '\n');
}
console.log('ok', Object.keys(K).length);
