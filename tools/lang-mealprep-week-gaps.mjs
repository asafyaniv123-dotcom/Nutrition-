// lang-mealprep-week-gaps: the strings of tools/patches/mealprep-week-gaps.mjs. The value screen shows one
// planned day at a time (a tab row above says which), so its cards speak about "this day"; one line under the
// tabs lists the plan's days that are short on protein ({days} is a list of weekday names, already joined by
// Intl.ListFormat). Retired: the two sentences that named the day themselves.
// Run: node tools/lang-mealprep-week-gaps.mjs
import fs from 'node:fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const GONE = ['ב{day} חסרים כ-{g} חלבון.', '{day} יוצא {n} קק"ל מעל היעד.'];
const K = {
  'בכל הימים שתוכננו חסר חלבון.': ['Every planned day is short on protein.', 'An jedem geplanten Tag fehlt Eiweiß.',
    'A todos los días planificados les falta proteína.', 'Il manque des protéines chaque jour prévu.', 'In tutti i giorni pianificati mancano proteine.',
    'Em todos os dias planejados falta proteína.', '予定したどの日もたんぱく質が足りません。', '计划的每一天蛋白质都不足。', '計畫的每一天蛋白質都不足。',
    'كل الأيام المخطط لها ينقصها البروتين.'],
  'ימים שחסר בהם חלבון: {days}': ['Days short on protein: {days}', 'Tage mit zu wenig Eiweiß: {days}', 'Días con poca proteína: {days}',
    'Jours où il manque des protéines : {days}', 'Giorni con poche proteine: {days}', 'Dias com pouca proteína: {days}',
    'たんぱく質が足りない日：{days}', '蛋白质不足的日子：{days}', '蛋白質不足的日子：{days}', 'أيام ينقصها البروتين: {days}'],
  'ביום הזה חסרים כ-{g} חלבון.': ['This day is about {g} short on protein.', 'An diesem Tag fehlen etwa {g} Eiweiß.',
    'A este día le faltan unos {g} de proteína.', 'Il manque environ {g} de protéines ce jour-là.', 'In questa giornata mancano circa {g} di proteine.',
    'Neste dia faltam cerca de {g} de proteína.', 'この日はたんぱく質が約{g}足りません。', '这一天蛋白质还差约{g}。', '這一天蛋白質還差約{g}。',
    'ينقص هذا اليوم نحو {g} من البروتين.'],
  'ביום הזה חסרים כ-{g} חלבון, וגם הקלוריות נמוכות מהיעד.': [
    'This day is about {g} short on protein, and under the calorie target too.',
    'An diesem Tag fehlen etwa {g} Eiweiß, und auch die Kalorien liegen unter dem Ziel.',
    'A este día le faltan unos {g} de proteína, y las calorías también quedan por debajo del objetivo.',
    'Il manque environ {g} de protéines ce jour-là, et les calories restent aussi sous l’objectif.',
    'In questa giornata mancano circa {g} di proteine, e anche le calorie sono sotto l’obiettivo.',
    'Neste dia faltam cerca de {g} de proteína, e as calorias também ficam abaixo da meta.',
    'この日はたんぱく質が約{g}足りず、カロリーも目標を下回ります。',
    '这一天蛋白质还差约{g}，热量也低于目标。', '這一天蛋白質還差約{g}，熱量也低於目標。',
    'ينقص هذا اليوم نحو {g} من البروتين، والسعرات أيضًا أقل من الهدف.'],
  'חטיף עם חלבון, כמו יוגורט, ביצים או קטניות, יקרב את שניהם.': [
    'A snack with protein, like yogurt, eggs or legumes, brings both closer.',
    'Ein Snack mit Eiweiß, etwa Joghurt, Eier oder Hülsenfrüchte, bringt beides näher.',
    'Un tentempié con proteína, como yogur, huevos o legumbres, acerca las dos cosas.',
    'Un en-cas protéiné, comme un yaourt, des œufs ou des légumineuses, rapproche les deux.',
    'Uno spuntino proteico, come yogurt, uova o legumi, avvicina entrambi.',
    'Um lanche com proteína, como iogurte, ovos ou leguminosas, aproxima os dois.',
    'ヨーグルトや卵、豆類など、たんぱく質のある間食で両方が近づきます。',
    '加一份含蛋白质的零食，比如酸奶、鸡蛋或豆类，两者都会更接近目标。',
    '加一份含蛋白質的點心，比如優格、雞蛋或豆類，兩者都會更接近目標。',
    'وجبة خفيفة فيها بروتين، مثل اللبن أو البيض أو البقوليات، تقرّب الاثنين.'],
  'היום הזה יוצא {n} קק"ל מעל היעד.': ['This day comes out {n} kcal over the target.', 'Dieser Tag liegt {n} kcal über dem Ziel.',
    'Este día queda {n} kcal por encima del objetivo.', 'Cette journée dépasse l’objectif de {n} kcal.', 'Questa giornata supera l’obiettivo di {n} kcal.',
    'Este dia fica {n} kcal acima da meta.', 'この日は目標を{n} kcal上回ります。', '这一天比目标多{n}千卡。', '這一天比目標多{n}大卡。',
    'هذا اليوم أعلى من الهدف بـ{n} سعرة.'],
};
for (let i = 0; i < L.length; i++) {
  const p = `data/lang/${L[i]}.json`, o = JSON.parse(fs.readFileSync(p, 'utf8'));
  for (const k of GONE) delete o[k];
  for (const k in K) if (!(k in o)) o[k] = K[k][i];
  fs.writeFileSync(p, JSON.stringify(o, null, 2) + '\n');
}
console.log('ok', Object.keys(K).length);
