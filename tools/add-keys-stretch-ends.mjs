/* The end of the stretches (31 Dec), in every language. Run once: node tools/add-keys-stretch-ends.mjs */
import fs from 'fs';
const K = ['סיימת את המתיחות', 'חזרה לסיכום האימון'];
const A = {
  en: ['Stretching done', 'Back to the workout summary'],
  de: ['Dehnen geschafft', 'Zurück zur Trainingsübersicht'],
  es: ['Estiramientos terminados', 'Volver al resumen del entreno'],
  fr: ['Étirements terminés', 'Retour au bilan de la séance'],
  it: ['Stretching completato', 'Torna al riepilogo dell’allenamento'],
  pt: ['Alongamento concluído', 'Voltar ao resumo do treino'],
  ja: ['ストレッチ完了', 'トレーニングのまとめに戻る'],
  'zh-Hans': ['拉伸完成', '返回训练总结'],
  'zh-Hant': ['伸展完成', '返回訓練總結'],
  ar: ['انتهت الإطالات', 'العودة إلى ملخص التمرين'],
};
for (const [l, v] of Object.entries(A)) { const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8')); K.forEach((k, i) => { d[k] = v[i]; }); fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n'); }
