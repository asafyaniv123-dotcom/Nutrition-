/* The follow player's way out, under back · pause · next (15 Dec 2026, tools/patches/player-skip.mjs). A noun, not a verb, so the
 * Hebrew needs no feminine or plural form; "back", "pause", "next" and "up next" were already answered everywhere.
 *   node tools/lang-player-skip.mjs */
import fs from 'fs';
const A = { en: 'End workout', de: 'Training beenden', es: 'Terminar entrenamiento', fr: 'Terminer la séance', it: "Termina l'allenamento",
  pt: 'Terminar treino', ja: 'ワークアウトを終了', 'zh-Hans': '结束训练', 'zh-Hant': '結束訓練', ar: 'إنهاء التمرين' };
for (const [l, v] of Object.entries(A)) {
  const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  d['סיום האימון'] = v;
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
console.log('ok');
