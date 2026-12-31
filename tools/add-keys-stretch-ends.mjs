/* The stretches as the last screen of a workout, and their end (31 Dec), in every language. Run once: node tools/add-keys-stretch-ends.mjs */
import fs from 'fs';
const K = ['סיימת את המתיחות', 'למתיחות', 'למסך הבית'];
const A = {
  en: ['Stretching done', 'Go to the stretches', 'Go to Home'],
  de: ['Dehnen geschafft', 'Zu den Dehnübungen', 'Zum Startbildschirm'],
  es: ['Estiramientos terminados', 'Ir a los estiramientos', 'Ir al inicio'],
  fr: ['Étirements terminés', 'Voir les étirements', 'Aller à l’accueil'],
  it: ['Stretching completato', 'Vai allo stretching', 'Vai alla home'],
  pt: ['Alongamento concluído', 'Ir para os alongamentos', 'Ir para o início'],
  ja: ['ストレッチ完了', 'ストレッチへ', 'ホームへ'],
  'zh-Hans': ['拉伸完成', '去拉伸', '回到主页'],
  'zh-Hant': ['伸展完成', '去伸展', '回到首頁'],
  ar: ['انتهت الإطالات', 'إلى الإطالات', 'إلى الشاشة الرئيسية'],
};
for (const [l, v] of Object.entries(A)) { const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8')); delete d['חזרה לסיכום האימון']; K.forEach((k, i) => { d[k] = v[i]; }); fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n'); }
