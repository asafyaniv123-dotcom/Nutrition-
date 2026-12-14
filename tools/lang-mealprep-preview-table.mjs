// lang-mealprep-preview-table: the new strings of tools/patches/mealprep-preview-table.mjs, in every shipped
// language, and the ones it retired ("כמה תאכל" and the ring's line, the week-wide protein note).
// 'לו"ז' is a tab beside "Meals" over the week: the day as a schedule. '{g} חלבון' is a dish's protein, {g}
// already a formatted weight ("18 g"). The observations speak about one planned day, not about today.
// Run: node tools/lang-mealprep-preview-table.mjs
import fs from 'node:fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const GONE = ['כמה תאכל', 'מתוך {n} קק"ל', 'מעט חלבון ב{days}'];
const K = {
  'לו"ז': ['Schedule', 'Zeitplan', 'Horario', 'Horaire', 'Orari', 'Horário', 'スケジュール', '日程', '日程', 'الجدول'],
  'איך היום ייסגר': ['How the day will close', 'So endet der Tag', 'Cómo cerrará el día', 'Le bilan de la journée', 'Come si chiuderà la giornata', 'Como o dia vai fechar', 'この日の見通し', '这一天会怎样收尾', '這一天會怎樣收尾', 'كيف سينتهي اليوم'],
  '{g} חלבון': ['{g} protein', '{g} Eiweiß', '{g} de proteína', '{g} de protéines', '{g} di proteine', '{g} de proteína', 'たんぱく質 {g}', '蛋白质 {g}', '蛋白質 {g}', '{g} بروتين'],
  'היום הזה יוצא נמוך מהיעד. אפשר להוסיף חטיף או להגדיל מנה.': [
    'This day comes in under the target. You could add a snack or make a portion bigger.',
    'Dieser Tag liegt unter dem Ziel. Ein Snack mehr oder eine größere Portion würde helfen.',
    'Este día queda por debajo del objetivo. Puedes añadir un tentempié o una ración más grande.',
    'Cette journée reste sous l’objectif. Vous pouvez ajouter un en-cas ou une portion plus grande.',
    'Questa giornata resta sotto l’obiettivo. Puoi aggiungere uno spuntino o una porzione più grande.',
    'Este dia fica abaixo da meta. Dá para adicionar um lanche ou aumentar uma porção.',
    'この日は目標を下回ります。間食を足すか、量を増やしてもいいかもしれません。',
    '这一天低于目标。可以加一份零食，或把某餐的分量加大。',
    '這一天低於目標。可以加一份點心，或把某餐的份量加大。',
    'هذا اليوم أقل من الهدف. يمكن إضافة وجبة خفيفة أو تكبير حصة.'],
  'הרבה שומן ביום הזה, בעיקר מ{x}.': [
    'A lot of fat this day, mostly from {x}.', 'Viel Fett an diesem Tag, vor allem aus {x}.', 'Mucha grasa este día, sobre todo de {x}.',
    'Beaucoup de lipides ce jour-là, surtout dans {x}.', 'Molti grassi in questa giornata, soprattutto da {x}.', 'Muita gordura neste dia, principalmente de {x}.',
    'この日は脂質が多め。主に{x}から。', '这一天脂肪偏多，主要来自{x}。', '這一天脂肪偏多，主要來自{x}。', 'دهون كثيرة في هذا اليوم، معظمها من {x}.'],
  'הרבה פחמימה ביום הזה, בעיקר מ{x}.': [
    'A lot of carbs this day, mostly from {x}.', 'Viele Kohlenhydrate an diesem Tag, vor allem aus {x}.', 'Muchos carbohidratos este día, sobre todo de {x}.',
    'Beaucoup de glucides ce jour-là, surtout dans {x}.', 'Molti carboidrati in questa giornata, soprattutto da {x}.', 'Muito carboidrato neste dia, principalmente de {x}.',
    'この日は炭水化物が多め。主に{x}から。', '这一天碳水偏多，主要来自{x}。', '這一天碳水偏多，主要來自{x}。', 'كربوهيدرات كثيرة في هذا اليوم، معظمها من {x}.'],
  'היום הזה מאוזן ביחס ליעד.': [
    'This day is balanced against the target.', 'Dieser Tag passt gut zum Ziel.', 'Este día está equilibrado respecto al objetivo.',
    'Cette journée est équilibrée par rapport à l’objectif.', 'Questa giornata è in equilibrio con l’obiettivo.', 'Este dia está equilibrado em relação à meta.',
    'この日は目標に対してバランスが取れています。', '这一天和目标相比很均衡。', '這一天和目標相比很均衡。', 'هذا اليوم متوازن مقارنة بالهدف.'],
};
for (let i = 0; i < L.length; i++) {
  const p = `data/lang/${L[i]}.json`, o = JSON.parse(fs.readFileSync(p, 'utf8'));
  for (const k of GONE) delete o[k];
  for (const k in K) if (!(k in o)) o[k] = K[k][i];
  fs.writeFileSync(p, JSON.stringify(o, null, 2) + '\n');
}
console.log('ok', Object.keys(K).length);
