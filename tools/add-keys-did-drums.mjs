// node tools/add-keys-did-drums.mjs - the new keys of the rebuilt "a workout I already did" sheet (11 Dec), in ten languages
import fs from 'fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const K = {
  'מתי': ['When', 'Wann', 'Cuándo', 'Quand', 'Quando', 'Quando', 'いつ', '日期', '日期', 'متى'],
  'כוח, מהמאגר, על זמן או ספורט': ['Strength, the library, follow-along or a sport', 'Kraft, Bibliothek, Mitmachen oder Sport', 'Fuerza, biblioteca, guiado o un deporte', 'Force, bibliothèque, guidé ou un sport', 'Forza, libreria, guidato o uno sport', 'Força, biblioteca, guiado ou um esporte', '筋力・トレーニング集・ガイド付き・スポーツ', '力量、训练库、跟练或运动', '力量、訓練庫、跟練或運動', 'قوة، المكتبة، موجَّه أو رياضة'],
  'מהמאגר': ['From the library', 'Aus der Bibliothek', 'De la biblioteca', 'De la bibliothèque', 'Dalla libreria', 'Da biblioteca', 'トレーニング集から', '来自训练库', '來自訓練庫', 'من المكتبة'],
  'על זמן': ['Follow-along', 'Mitmachen', 'Guiado', 'Guidé', 'Guidato', 'Guiado', 'ガイド付き', '跟练', '跟練', 'موجَّه بالمؤقّت'],
  'ספורט ותנועה': ['Sport and movement', 'Sport und Bewegung', 'Deporte y movimiento', 'Sport et mouvement', 'Sport e movimento', 'Esporte e movimento', 'スポーツと運動', '运动与活动', '運動與活動', 'رياضة وحركة'],
  'עוד…': ['More…', 'Mehr…', 'Más…', 'Plus…', 'Altro…', 'Mais…', 'もっと見る…', '更多…', '更多…', 'المزيد…'],
};
L.forEach((l, i) => {
  const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const k in K) d[k] = K[k][i];
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
});
console.log('done', Object.keys(K).length);
