// The weekly meal planner's name (Asaf, 28 Dec, on a card): 'האוכל של השבוע' is now
// 'תכנון ארוחות לשבוע'. Usage: node tools/patches/meal-plan-name.mjs [--reverse]
import fs from 'node:fs';
const rev = process.argv.includes('--reverse');
const NAME = ['האוכל של השבוע', 'תכנון ארוחות לשבוע'];
const ASK = ['נתכנן את האוכל של השבוע?', 'נתכנן את הארוחות לשבוע?'];
const T = { // [before, after]; the question keeps its answers, which already said it well
  en: ["This week's food", 'Weekly meal planning'],
  de: ['Das Essen der Woche', 'Essensplanung für die Woche'],
  es: ['La comida de la semana', 'Planificación semanal de comidas'],
  fr: ['Les repas de la semaine', 'Planning des repas de la semaine'],
  it: ['I pasti della settimana', 'Pianificazione dei pasti settimanali'],
  pt: ['A comida da semana', 'Planejamento semanal de refeições'],
  ja: ['今週の食事', '1週間の献立づくり'],
  'zh-Hans': ['本周饮食', '一周饮食计划'],
  'zh-Hant': ['本週飲食', '一週飲食計畫'],
  ar: ['طعام الأسبوع', 'تخطيط وجبات الأسبوع'],
};
const dir = p => rev ? [p[1], p[0]] : p;
function swap(file, pairs) {
  let s = fs.readFileSync(file, 'utf8');
  for (const [a, b, n] of pairs) {
    const got = s.split(a).length - 1;
    if (got !== n) { console.error(`${file}: expected ${n} of ${a}, found ${got}; nothing written`); process.exit(1); }
    s = s.split(a).join(b);
  }
  return () => fs.writeFileSync(file, s);
}
const q = p => dir(p).map(x => `_t('${x}')`);
const writes = [swap('dev/index.html', [[...q(NAME), 5], [...q(ASK), 1]])];
for (const [l, v] of Object.entries(T)) {
  const [ka, kb] = dir(NAME), [va, vb] = dir(v), [qa, qb] = dir(ASK);
  writes.push(swap(`data/lang/${l}.json`, [
    [`"${ka}": ${JSON.stringify(va)}`, `"${kb}": ${JSON.stringify(vb)}`, 1], [`"${qa}":`, `"${qb}":`, 1]]));
}
writes.forEach(w => w());
console.log(rev ? 'reversed' : 'done', writes.length, 'files');
