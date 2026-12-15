/* The workout screen's part headings (15 Dec 2026, tools/patches/fwl-warm-cool.mjs): a workout from a video can now have a warm-up,
 * a main part, a finisher and a cool-down, and the list heads each one. Warm-up and cool-down already had their keys; these are the
 * main part and the finisher. Nouns, so nothing to say differently to her, to him or to several (he-f, he-x).
 *   node tools/lang-fit-warm-cool.mjs */
import fs from 'fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const A = {
  'אימון|חלק עיקרי': ['Main workout', 'Hauptteil', 'Parte principal', 'Partie principale', 'Parte centrale', 'Parte principal', 'メイン', '主训练', '主訓練', 'التمرين الرئيسي'],
  'סיום|חלק באימון': ['Finisher', 'Finisher', 'Final', 'Finisher', 'Finale', 'Finalização', 'フィニッシャー', '收尾', '收尾', 'الختام'],
};
for (let i = 0; i < L.length; i++) {
  const f = 'data/lang/' + L[i] + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const k in A) d[k] = A[k][i];
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
console.log('ok');
