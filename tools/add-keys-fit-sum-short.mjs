/* The short first screen of the summary (30 Dec), in every language, and the lines it no longer says. Run once: node tools/add-keys-fit-sum-short.mjs */
import fs from 'fs';
const K = ['{w} יותר', '{w} פחות', 'כמה אפשר להרים פעם אחת, בהערכה', 'היעד: {n} סטים בשבוע'];
const A = {
  en: ['{w} more', '{w} less', 'Estimated one-time lift', { one: 'Goal: {n} set a week', other: 'Goal: {n} sets a week' }],
  de: ['{w} mehr', '{w} weniger', 'Geschätztes Maximum für einmal', { one: 'Ziel: {n} Satz pro Woche', other: 'Ziel: {n} Sätze pro Woche' }],
  es: ['{w} más', '{w} menos', 'Máximo estimado a una repetición', { one: 'Objetivo: {n} serie por semana', other: 'Objetivo: {n} series por semana' }],
  fr: ['{w} de plus', '{w} de moins', 'Maximum estimé en une fois', { one: 'Objectif : {n} série par semaine', other: 'Objectif : {n} séries par semaine' }],
  it: ['{w} in più', '{w} in meno', 'Massimo stimato in una volta', { one: 'Obiettivo: {n} serie a settimana', other: 'Obiettivo: {n} serie a settimana' }],
  pt: ['{w} a mais', '{w} a menos', 'Máximo estimado de uma vez', { one: 'Meta: {n} série por semana', other: 'Meta: {n} séries por semana' }],
  ja: ['{w} 増', '{w} 減', '1回だけ挙げられる推定重量', { other: '目標：週 {n}セット' }],
  'zh-Hans': ['多 {w}', '少 {w}', '单次最大重量估算', { other: '目标：每周 {n} 组' }],
  'zh-Hant': ['多 {w}', '少 {w}', '單次最大重量估算', { other: '目標：每週 {n} 組' }],
  ar: ['{w} أكثر', '{w} أقل', 'أقصى وزن مقدّر لمرة واحدة', { zero: 'الهدف: {n} مجموعة في الأسبوع', one: 'الهدف: مجموعة في الأسبوع', two: 'الهدف: مجموعتان في الأسبوع', few: 'الهدف: {n} مجموعات في الأسبوع', many: 'الهدف: {n} مجموعة في الأسبوع', other: 'الهدف: {n} مجموعة في الأسبوع' }],
};
const T = JSON.parse(fs.readFileSync('data/lang/_template.json', 'utf8')), GONE = Object.keys(JSON.parse(fs.readFileSync('data/lang/en.json', 'utf8'))).filter((k) => !(k in T) && !K.includes(k));
if (GONE.length > 6) throw new Error('regenerate the template first: ' + GONE.length);
console.log('no longer said:', GONE);
for (const [l, v] of Object.entries(A)) { const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8')); K.forEach((k, i) => { d[k] = v[i]; }); GONE.forEach((k) => delete d[k]); fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n'); }
