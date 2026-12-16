/* The player's empty demo frame (16 Dec 2026, tools/patches/player-nodemo.mjs): an exercise whose demo is not made yet.
 *   node tools/lang-player-nodemo.mjs */
import fs from 'fs';
const A = { en: 'No demo for this exercise yet', de: 'Für diese Übung gibt es noch keine Vorführung', es: 'Todavía no hay demostración de este ejercicio',
  fr: 'Pas encore de démonstration pour cet exercice', it: "Non c'è ancora una dimostrazione per questo esercizio", pt: 'Ainda não há demonstração deste exercício',
  ja: 'この種目のお手本はまだありません', 'zh-Hans': '这个动作还没有示范', 'zh-Hant': '這個動作還沒有示範', ar: 'لا يوجد عرض توضيحي لهذا التمرين بعد' };
for (const [l, v] of Object.entries(A)) {
  const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  d['אין עדיין הדגמה לתרגיל הזה'] = v;
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
console.log('ok');
