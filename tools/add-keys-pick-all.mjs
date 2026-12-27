// node tools/add-keys-pick-all.mjs - choosing a whole workout before it starts (27 Dec): three keys, and two nothing asks for any more
import fs from 'fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const A = {
  'התחל אימון': ['Start workout', 'Training starten', 'Empezar el entrenamiento', 'Commencer la séance', 'Inizia l’allenamento', 'Começar o treino', 'トレーニングを始める', '开始训练', '開始訓練', 'ابدأ التمرين'],
  'הסר מהאימון': ['Remove from workout', 'Aus dem Training entfernen', 'Quitar del entrenamiento', 'Retirer de la séance', 'Togli dall’allenamento', 'Tirar do treino', 'トレーニングから外す', '从训练中移除', '從訓練中移除', 'أزل من التمرين'],
  'בוחרים תרגילים ומתחילים': ['Pick your exercises and start', 'Übungen auswählen und loslegen', 'Eliges los ejercicios y empiezas', 'On choisit les exercices et on commence', 'Scegli gli esercizi e inizia', 'Escolha os exercícios e comece', '種目を選んで始める', '选好动作就开始', '選好動作就開始', 'اختر تمارينك وابدأ'],
};
const HE = { 'data/he-f.json': { 'התחל אימון': 'התחילי אימון', 'הסר מהאימון': 'הסירי מהאימון' }, 'data/he-x.json': { 'התחל אימון': 'התחילו אימון', 'הסר מהאימון': 'הסירו מהאימון' } };
const DROP = ['מוסיפים תרגילים תוך כדי', 'הוסף את התרגיל הראשון וההקלטה מתחילה.'];
const put = (f, add) => {
  const raw = fs.readFileSync(f, 'utf8'), d = JSON.parse(raw), ind = /^\{\n( +)/.exec(raw)[1].length;
  Object.assign(d, add); for (const k of DROP) delete d[k];
  fs.writeFileSync(f, JSON.stringify(d, null, ind) + (raw.endsWith('\n') ? '\n' : ''));
};
L.forEach((l, i) => put('data/lang/' + l + '.json', Object.fromEntries(Object.entries(A).map(([k, v]) => [k, v[i]]))));
for (const f in HE) put(f, HE[f]);
console.log('done');
