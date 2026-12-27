/* The first run that opens on the person's own day (27 Dec 2026, tools/patches/door-day-first.mjs), in every shipped
 * language and in Hebrew's plural form.   node tools/lang-door-day-first.mjs */
import fs from 'fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const A = {
  'איך הרגשת אתמול?': ['How did you feel yesterday?', 'Wie hast du dich gestern gefühlt?', '¿Cómo te sentiste ayer?', 'Comment te sentais-tu hier ?', 'Come ti sentivi ieri?', 'Como você se sentiu ontem?', '昨日はどんな気分でしたか？', '你昨天感觉怎么样？', '你昨天感覺怎麼樣？', 'كيف كان شعورك أمس؟'],
  'מה היה הרגע הכי טוב שלך אתמול?': ['What was the best moment of your day yesterday?', 'Was war gestern dein schönster Moment?', '¿Cuál fue tu mejor momento de ayer?', 'Quel a été ton meilleur moment hier ?', 'Qual è stato il tuo momento più bello di ieri?', 'Qual foi o seu melhor momento de ontem?', '昨日いちばん良かった瞬間は？', '你昨天最美好的时刻是什么？', '你昨天最美好的時刻是什麼？', 'ما أجمل لحظة في يومك أمس؟'],
  'שתי שאלות קטנות, וככה מתחיל היומן שלך.': ['Two small questions, and your journal begins.', 'Zwei kleine Fragen, und dein Tagebuch beginnt.', 'Dos preguntas pequeñas, y así empieza tu diario.', 'Deux petites questions, et ton journal commence.', 'Due piccole domande, e il tuo diario comincia.', 'Duas perguntinhas, e o seu diário começa.', '小さな質問がふたつ。ここからあなたの日記が始まります。', '两个小问题，你的日记就从这里开始。', '兩個小問題，你的日記就從這裡開始。', 'سؤالان صغيران، وهكذا تبدأ يومياتك.'],
  'שתי דקות בסוף כל יום, וכל יום נשמר כדף כזה.': ['Two minutes at the end of each day, and every day is kept as a page like this.', 'Zwei Minuten am Ende jedes Tages, und jeder Tag bleibt als Seite wie diese.', 'Dos minutos al final de cada día, y cada día se guarda como una página así.', 'Deux minutes à la fin de chaque journée, et chaque jour est gardé sur une page comme celle-ci.', 'Due minuti alla fine di ogni giornata, e ogni giorno resta in una pagina come questa.', 'Dois minutos no fim de cada dia, e cada dia fica guardado numa página como esta.', '一日の終わりに2分。毎日がこんなページとして残ります。', '每天结束时两分钟，每一天都会像这样留成一页。', '每天結束時兩分鐘，每一天都會像這樣留成一頁。', 'دقيقتان في نهاية كل يوم، ويُحفَظ كل يوم في صفحة كهذه.'],
};
L.forEach((l, i) => { const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8')); for (const k in A) d[k] = A[k][i]; fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n'); });
const f = 'data/he-x.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
Object.assign(d, { 'איך הרגשת אתמול?': 'איך הרגשתם אתמול?', 'מה היה הרגע הכי טוב שלך אתמול?': 'מה היה הרגע הכי טוב שלכם אתמול?', 'שתי שאלות קטנות, וככה מתחיל היומן שלך.': 'שתי שאלות קטנות, וככה מתחיל היומן שלכם.' });
fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n'); console.log('ok');
