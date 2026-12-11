// node tools/add-keys-fit-small-three.mjs - the one new sentence of fit-small-three (11 Dec), in ten languages
import fs from 'fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const K = {
  'לא נרשם אף סט, אז האימון לא נשמר.': ['No sets were logged, so the workout wasn’t saved.',
    'Es wurde kein Satz eingetragen, daher wurde das Training nicht gespeichert.',
    'No registraste ninguna serie, así que el entrenamiento no se guardó.',
    'Aucune série n’a été notée, donc la séance n’a pas été enregistrée.',
    'Non hai registrato nessuna serie, quindi l’allenamento non è stato salvato.',
    'Nenhuma série foi registrada, então o treino não foi salvo.',
    'セットが記録されていないため、トレーニングは保存されませんでした。',
    '没有记录任何一组，所以这次训练没有保存。',
    '沒有記錄任何一組，所以這次訓練沒有儲存。',
    'لم تسجّل أي مجموعة، لذلك لم يُحفظ التمرين.'],
};
L.forEach((l, i) => {
  const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const k in K) d[k] = K[k][i];
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
});
console.log('done', Object.keys(K).length);
