/* The four words of the fitness hub's cards as the approved comp has them (30 Nov 2026,
 * tools/patches/fit-comp.mjs), in every shipped language.
 *   node tools/lang-fit-comp.mjs */
import fs from 'fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const A = {
  'טיימר': ['Timer', 'Timer', 'Temporizador', 'Minuteur', 'Timer', 'Temporizador', 'タイマー', '计时器', '計時器', 'المؤقت'],
  'תזמון אימונים': ['Time your workouts', 'Training timen', 'Cronometra tus entrenos', 'Chronométrer ses séances', 'Cronometra gli allenamenti', 'Cronometre seus treinos', 'トレーニングの時間を計る', '为训练计时', '為訓練計時', 'توقيت التمارين'],
  'שחרור וגמישות': ['Release and mobility', 'Lockern und Beweglichkeit', 'Soltura y movilidad', 'Détente et mobilité', 'Scioltezza e mobilità', 'Soltura e mobilidade', 'ほぐしと柔軟性', '放松与灵活性', '放鬆與靈活性', 'الاسترخاء والمرونة'],
  'האימונים המועדפים שלי': ['My favourite workouts', 'Meine Lieblingstrainings', 'Mis entrenos favoritos', 'Mes séances préférées', 'I miei allenamenti preferiti', 'Meus treinos favoritos', 'お気に入りのトレーニング', '我最喜欢的训练', '我最喜歡的訓練', 'تماريني المفضلة'],
};
for (let i = 0; i < L.length; i++) {
  const f = 'data/lang/' + L[i] + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const k in A) d[k] = A[k][i];
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
console.log('ok');
