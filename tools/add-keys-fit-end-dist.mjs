/* The distance in the treadmill's summary (29 Dec), in every language. Run once: node tools/add-keys-fit-end-dist.mjs */
import fs from 'fs';
const K = ['המרחק שעברת', 'איזה מרחק הראה ההליכון?', 'לתקן את המרחק', 'שיא חדש'];
const A = { en: ['Distance covered', 'What did the treadmill show?', 'Correct the distance', 'New record'],
  de: ['Zurückgelegte Strecke', 'Was hat das Laufband angezeigt?', 'Strecke korrigieren', 'Neuer Rekord'],
  es: ['Distancia recorrida', '¿Qué marcó la cinta?', 'Corregir la distancia', 'Nuevo récord'],
  fr: ['Distance parcourue', 'Qu’affichait le tapis ?', 'Corriger la distance', 'Nouveau record'],
  it: ['Distanza percorsa', 'Cosa segnava il tapis roulant?', 'Correggi la distanza', 'Nuovo record'],
  pt: ['Distância percorrida', 'O que marcou a passadeira?', 'Corrigir a distância', 'Novo recorde'],
  ja: ['進んだ距離', 'ランニングマシンの表示は？', '距離を直す', '新記録'],
  'zh-Hans': ['完成的距离', '跑步机显示多少？', '更正距离', '新纪录'], 'zh-Hant': ['完成的距離', '跑步機顯示多少？', '更正距離', '新紀錄'],
  ar: ['المسافة التي قطعتها', 'ما المسافة التي أظهرها جهاز المشي؟', 'تصحيح المسافة', 'رقم قياسي جديد'] };
for (const [l, v] of Object.entries(A)) {
  const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  K.forEach((k, i) => { d[k] = v[i]; }); delete d['מהירות ממוצעת']; delete d['מרחק ({u})']; fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
