/* The two questions at the end of a workout on a clock (29 Dec), in every language. Run once: node tools/add-keys-fit-start-end.mjs */
import fs from 'fs';
const K = ['איך הרגשת תוך כדי?', 'שיפוע מרבי', 'קל|מאמץ', 'רע|הרגשה', 'לא משהו|הרגשה'];
const A = { en: ['How did you feel during it?', 'Top incline', 'Easy', 'Bad', 'Not great'],
  de: ['Wie hast du dich dabei gefühlt?', 'Max. Steigung', 'Leicht', 'Schlecht', 'Nicht so gut'],
  es: ['¿Cómo te sentiste durante el entrenamiento?', 'Inclinación máx.', 'fácil', 'Mal', 'Regular'],
  fr: ['Comment te sentais-tu pendant la séance ?', 'Pente max.', 'facile', 'Mal', 'Pas terrible'],
  it: ['Come ti sentivi durante l’allenamento?', 'Pendenza max', 'facile', 'Male', 'Così così'],
  pt: ['Como te sentiste durante o treino?', 'Inclinação máx.', 'fácil', 'Mal', 'Mais ou menos'],
  ja: ['運動中の気分は？', '最大傾斜', '楽', '悪い', 'いまひとつ'],
  'zh-Hans': ['过程中感觉如何？', '最大坡度', '轻松', '很差', '不太好'], 'zh-Hant': ['過程中感覺如何？', '最大坡度', '輕鬆', '很差', '不太好'],
  ar: ['كيف شعرت أثناء التمرين؟', 'أقصى ميل', 'سهل', 'سيئ', 'ليس جيدًا'] };
for (const [l, v] of Object.entries(A)) {
  const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  K.forEach((k, i) => { d[k] = v[i]; }); fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
/* the old treadmill and follow-along endings' words, asked for no more */
for (const l of Object.keys(A)) {
  const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const k of Object.keys(d)) if (['זמן כולל', 'לשמור ביומן', 'נשמר ביומן האימונים, ונספר בשבוע.', 'נשמר ביומן האימונים, וסומן בתוכנית שלך.'].includes(k) || k.startsWith('חישבנו מהמהירות ומהזמן.')) delete d[k];
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
