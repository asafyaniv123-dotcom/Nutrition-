/* The workout library's four sentences (30 Nov 2026, tools/patches/fit-library.mjs), in every
 * shipped language. None of them turns for gender in Hebrew.
 *   node tools/lang-fit-library.mjs */
import fs from 'fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const A = {
  'מאגר האימונים': ['Workout library', 'Trainingsbibliothek', 'Biblioteca de entrenamientos', 'Bibliothèque de séances', 'Libreria di allenamenti', 'Biblioteca de treinos', 'トレーニング集', '训练库', '訓練庫', 'مكتبة التمارين'],
  'אימונים מוכנים, עם הדגמה לכל תרגיל': ['Ready-made workouts, with a demo for every exercise', 'Fertige Trainings, mit einer Vorführung für jede Übung', 'Entrenamientos listos, con una demostración de cada ejercicio', 'Des séances toutes prêtes, avec une démonstration pour chaque exercice', 'Allenamenti pronti, con una dimostrazione per ogni esercizio', 'Treinos prontos, com uma demonstração de cada exercício', 'すぐに始められるトレーニング。全種目にお手本つき', '现成的训练，每个动作都有示范', '現成的訓練，每個動作都有示範', 'تمارين جاهزة، مع عرض لكل تمرين'],
  'להתחיל את האימון': ['Start the workout', 'Training starten', 'Empezar el entrenamiento', 'Commencer la séance', 'Inizia l’allenamento', 'Começar o treino', 'トレーニングを始める', '开始训练', '開始訓練', 'ابدأ التمرين'],
  'אימונים חדשים יתווספו כאן עם הזמן.': ['New workouts will be added here over time.', 'Mit der Zeit kommen hier neue Trainings dazu.', 'Con el tiempo se irán añadiendo aquí nuevos entrenamientos.', 'De nouvelles séances s’ajouteront ici au fil du temps.', 'Col tempo qui si aggiungeranno nuovi allenamenti.', 'Com o tempo, novos treinos serão adicionados aqui.', '新しいトレーニングは、ここに少しずつ追加されます。', '新的训练会陆续添加到这里。', '新的訓練會陸續加入這裡。', 'ستُضاف تمارين جديدة هنا مع الوقت.'],
};
for (let i = 0; i < L.length; i++) {
  const f = 'data/lang/' + L[i] + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const k in A) d[k] = A[k][i];
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
console.log('ok');
