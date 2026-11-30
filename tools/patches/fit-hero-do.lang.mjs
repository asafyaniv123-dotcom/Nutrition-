// the one new key of fit-hero-do.mjs, in every shipped language
import fs from 'node:fs';
const K = 'לבצע אימון';
const T = { en: 'Work out', de: 'Trainieren', es: 'Entrenar', fr: "S'entraîner", it: 'Allenarsi', pt: 'Treinar',
  ja: 'トレーニングする', 'zh-Hans': '开始训练', 'zh-Hant': '開始訓練', ar: 'بدء التمرين' };
for (const [lang, v] of Object.entries(T)) {
  const f = 'data/lang/' + lang + '.json', raw = fs.readFileSync(f, 'utf8'), j = JSON.parse(raw);
  j[K] = v; fs.writeFileSync(f, JSON.stringify(j, null, 2) + (raw.endsWith('\n') ? '\n' : ''));
}
console.log('ok');
