// node tools/add-keys-set-screen.mjs - the one new key of screen 5 (the strength set, 1 Dec): the title of the effort wheel
import fs from 'fs';
const K = 'כמה קשה היה?';
const A = {
  en: 'How hard was it?', de: 'Wie anstrengend war es?', es: '¿Qué tan duro fue?', fr: 'C’était dur comment ?',
  it: 'Quanto è stato duro?', pt: 'Quão difícil foi?', ja: 'きつさはどのくらい？', 'zh-Hans': '有多吃力？',
  'zh-Hant': '有多吃力？', ar: 'ما مدى صعوبته؟',
};
for (const [l, v] of Object.entries(A)) {
  const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  d[K] = v; fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
console.log('done');
