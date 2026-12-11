// node tools/add-keys-did-past.mjs - the new keys of "a workout I already did" on its own day (11 Dec), in ten languages
import fs from 'fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const K = {
  'מתי?': ['When?', 'Wann?', '¿Cuándo?', 'Quand ?', 'Quando?', 'Quando?', 'いつ？', '什么时候？', '什麼時候？', 'متى؟'],
  'תאריך אחר': ['Another date', 'Anderes Datum', 'Otra fecha', 'Autre date', 'Un’altra data', 'Outra data', '別の日付', '其他日期', '其他日期', 'تاريخ آخر'],
  'אימון כוח, עם תרגילים': ['Strength, with exercises', 'Kraft, mit Übungen', 'Fuerza, con ejercicios', 'Force, avec exercices', 'Forza, con esercizi', 'Força, com exercícios', '筋トレ（種目つき）', '力量训练（含动作）', '力量訓練（含動作）', 'قوة، مع التمارين'],
  'היום או יום אחר, עם תרגילים או בלי': ['Today or another day, with or without exercises', 'Heute oder an einem anderen Tag, mit oder ohne Übungen', 'Hoy u otro día, con o sin ejercicios', 'Aujourd’hui ou un autre jour, avec ou sans exercices', 'Oggi o un altro giorno, con o senza esercizi', 'Hoje ou outro dia, com ou sem exercícios', '今日でも別の日でも、種目つきでもなしでも', '今天或其他日子，可含动作也可不含', '今天或其他日子，可含動作也可不含', 'اليوم أو يوم آخر، مع التمارين أو بدونها'],
};
L.forEach((l, i) => {
  const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const k in K) d[k] = K[k][i];
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
});
console.log('done', Object.keys(K).length);
