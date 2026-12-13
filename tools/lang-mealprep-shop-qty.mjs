// lang-mealprep-shop-qty: the one new string of tools/patches/mealprep-shop-qty.mjs, in every shipped language.
// Run: node tools/lang-mealprep-shop-qty.mjs
import fs from 'node:fs';
const K = 'השבוע מוכן. התפריט של היום מחכה כאן.';
const T = { en: 'Your week is ready. Today’s menu is waiting here.', de: 'Deine Woche steht. Das Menü für heute wartet hier.',
  es: 'Tu semana está lista. El menú de hoy te espera aquí.', fr: 'Ta semaine est prête. Le menu du jour t’attend ici.',
  it: 'La tua settimana è pronta. Il menù di oggi ti aspetta qui.', pt: 'Sua semana está pronta. O cardápio de hoje está esperando aqui.',
  ja: '一週間の準備ができました。今日のメニューはここにあります。', 'zh-Hans': '这一周安排好了。今天的菜单在这里等你。',
  'zh-Hant': '這一週安排好了。今天的菜單在這裡等你。', ar: 'أسبوعك جاهز. قائمة اليوم بانتظارك هنا.' };
for (const l in T) { const p = `data/lang/${l}.json`, o = JSON.parse(fs.readFileSync(p, 'utf8'));
  if (!(K in o)) o[K] = T[l]; fs.writeFileSync(p, JSON.stringify(o, null, 2) + '\n'); }
console.log('ok');
