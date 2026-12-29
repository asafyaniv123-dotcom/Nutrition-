/* The way into a talk about the workout (29 Dec), in every language. Run once: node tools/add-keys-fit-talk.mjs */
import fs from 'fs';
const A = { en: 'Let’s talk about your workout', de: 'Reden wir über dein Training', es: 'Hablemos del entrenamiento', fr: 'Parlons de ta séance', it: 'Parliamo dell’allenamento',
  pt: 'Vamos falar do treino', ja: 'トレーニングについて話そう', 'zh-Hans': '聊聊这次训练', 'zh-Hant': '聊聊這次訓練', ar: 'لنتحدث عن التمرين' };
for (const [l, v] of Object.entries(A)) { const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8')); d['נדבר על האימון'] = v; fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n'); }
