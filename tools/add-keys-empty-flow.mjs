// node tools/add-keys-empty-flow.mjs - the button that puts the exercise on screen into the open workout (27 Dec); two keys nothing asks for are dropped
import fs from 'fs';
const A = {
  'הוסף לאימון': {
    en: 'Add to workout', de: 'Zum Training hinzufügen', es: 'Añadir al entrenamiento', fr: 'Ajouter à la séance',
    it: 'Aggiungi all’allenamento', pt: 'Adicionar ao treino', ja: 'トレーニングに追加', 'zh-Hans': '加入训练',
    'zh-Hant': '加入訓練', ar: 'أضف إلى التمرين',
  },
};
const DROP = ['עוד לא רשמת את התרגיל הזה. אחרי האימון הראשון יופיע כאן איפה אתה עומד.'];
for (const l of Object.keys(A['הוסף לאימון'])) {
  const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const k in A) d[k] = A[k][l];
  for (const k of DROP) delete d[k];
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
console.log('done');
