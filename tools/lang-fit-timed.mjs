/* The follow-along workout's setup screen (1 Dec 2026, tools/patches/fit-timed.mjs), in every shipped
 * language. Hebrew: "שבחרת" is written the same for her and for him, and he-x already holds the plural;
 * "בוחרים ... ומתאמנים" is the impersonal present the sheet's other rows use.
 *   node tools/lang-fit-timed.mjs */
import fs from 'fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const A = {
  'בוחרים זמן, קושי וציוד, ומתאמנים יחד עם ההדגמה': ['Pick the time, the difficulty and your equipment, then train along with the demo', 'Zeit, Schwierigkeit und Ausrüstung wählen und mit der Vorführung mittrainieren', 'Elige el tiempo, la dificultad y tu equipo, y entrena junto a la demostración', 'Choisissez la durée, la difficulté et votre matériel, puis entraînez-vous avec la démonstration', 'Scegli il tempo, la difficoltà e l’attrezzatura, poi allenati insieme alla dimostrazione', 'Escolha o tempo, a dificuldade e o seu equipamento, e treine junto com a demonstração', '時間・強度・器具を選んで、お手本と一緒にトレーニング', '选好时长、难度和器械，跟着示范一起练', '選好時長、難度和器材，跟著示範一起練', 'اختر الوقت والصعوبة والمعدّات، وتمرّن مع العرض'],
  'רמת קושי': ['Difficulty', 'Schwierigkeit', 'Dificultad', 'Difficulté', 'Difficoltà', 'Dificuldade', '強度', '难度', '難度', 'الصعوبة'],
  'בינוני|קושי': ['Medium', 'Mittel', 'Media', 'Moyen', 'Media', 'Média', 'ふつう', '中等', '中等', 'متوسط'],
  'הציוד שיש לי': ['Equipment I have', 'Meine Ausrüstung', 'El equipo que tengo', 'Mon matériel', 'L’attrezzatura che ho', 'O equipamento que tenho', '手元にある器具', '我有的器械', '我有的器材', 'المعدّات المتوفرة لديّ'],
  'חבל קפיצה': ['Jump rope', 'Springseil', 'Comba', 'Corde à sauter', 'Corda per saltare', 'Corda de pular', '縄跳び', '跳绳', '跳繩', 'حبل القفز'],
  'כדור פילאטיס': ['Exercise ball', 'Gymnastikball', 'Fitball', 'Ballon de gym', 'Palla da pilates', 'Bola de pilates', 'バランスボール', '健身球', '健身球', 'كرة التمارين'],
  'כדור קטן': ['Mini ball', 'Kleiner Ball', 'Pelota pequeña', 'Petit ballon', 'Pallina', 'Bola pequena', 'ミニボール', '小球', '小球', 'كرة صغيرة'],
  'טבעת פילאטיס': ['Pilates ring', 'Pilates-Ring', 'Aro de pilates', 'Cercle de Pilates', 'Anello pilates', 'Anel de pilates', 'ピラティスリング', '普拉提圈', '普拉提圈', 'حلقة البيلاتس'],
  'רולר': ['Foam roller', 'Faszienrolle', 'Rodillo de espuma', 'Rouleau de massage', 'Rullo', 'Rolo de espuma', 'フォームローラー', '泡沫轴', '滾筒', 'أسطوانة التدليك'],
  'משקולות קרסול': ['Ankle weights', 'Gewichtsmanschetten', 'Tobilleras con peso', 'Poids de chevilles', 'Cavigliere', 'Caneleiras', 'アンクルウェイト', '绑腿沙袋', '綁腿沙袋', 'أوزان الكاحل'],
  'שחרור|סוף אימון': ['Cool-down', 'Cool-down', 'Vuelta a la calma', 'Retour au calme', 'Defaticamento', 'Desaquecimento', 'クールダウン', '放松', '放鬆', 'التهدئة'],
  'אין תרגילים מתאימים לציוד שבחרת': ['No exercises fit the equipment you picked', 'Für die gewählte Ausrüstung passen keine Übungen', 'No hay ejercicios para el equipo que elegiste', 'Aucun exercice ne convient au matériel choisi', 'Nessun esercizio adatto all’attrezzatura scelta', 'Nenhum exercício combina com o equipamento escolhido', '選んだ器具に合う種目がありません', '没有适合所选器械的动作', '沒有適合所選器材的動作', 'لا توجد تمارين تناسب المعدّات التي اخترتها'],
};
for (let i = 0; i < L.length; i++) {
  const f = 'data/lang/' + L[i] + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const k in A) d[k] = A[k][i];
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
console.log('ok');
