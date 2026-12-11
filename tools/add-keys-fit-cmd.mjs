// node tools/add-keys-fit-cmd.mjs - the fitness command line's keys (11 Dec), in ten languages
import fs from 'fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const K = {
  '{n} סבבים': [
    { one: '{n} round', other: '{n} rounds' }, { one: '{n} Runde', other: '{n} Runden' }, { one: '{n} ronda', other: '{n} rondas' },
    { one: '{n} tour', other: '{n} tours' }, { one: '{n} giro', other: '{n} giri' }, { one: '{n} rodada', other: '{n} rodadas' },
    { other: '{n}ラウンド' }, { other: '{n} 轮' }, { other: '{n} 輪' },
    { zero: '{n} جولة', one: 'جولة واحدة', two: 'جولتان', few: '{n} جولات', many: '{n} جولة', other: '{n} جولة' }],
  'אחר|אימון': ['Another one', 'Ein anderes', 'Otro', 'Un autre', 'Un altro', 'Outro', '別のメニュー', '换一个', '換一個', 'غيره'],
  'זה לא שייך לכושר. לשלוח לשורה של מסך הבית?': ['That isn’t about fitness. Send it to the line on the home screen?',
    'Das gehört nicht zu Fitness. An die Zeile auf dem Startbildschirm schicken?', 'Esto no es de entrenamiento. ¿Enviarlo a la línea de la pantalla de inicio?',
    'Ce n’est pas du sport. L’envoyer à la ligne de l’écran d’accueil ?', 'Non riguarda l’allenamento. Mandarlo alla riga della schermata iniziale?',
    'Isso não é de treino. Enviar para a linha da tela inicial?', 'これはフィットネスの内容ではありません。ホーム画面の入力欄に送りますか？',
    '这不属于健身。发送到主屏幕的输入栏吗？', '這不屬於健身。傳送到主畫面的輸入欄嗎？', 'هذا لا يخص اللياقة. أرسله إلى سطر الشاشة الرئيسية؟'],
  'לא מצאתי תרגיל כזה.': ['No exercise like that found.', 'Keine passende Übung gefunden.', 'No encontré un ejercicio así.', 'Aucun exercice de ce genre trouvé.',
    'Nessun esercizio del genere trovato.', 'Não encontrei um exercício assim.', '該当する種目が見つかりません。', '没有找到这样的动作。', '沒有找到這樣的動作。', 'لم أجد تمرينًا كهذا.'],
  'לרשום': ['Log it', 'Eintragen', 'Registrar', 'Enregistrer', 'Registra', 'Registrar', '記録する', '记录', '記錄', 'سجّل'],
  'לרשום {name}?': ['Log {name}?', '{name} eintragen?', '¿Registrar {name}?', 'Enregistrer {name} ?', 'Registrare {name}?', 'Registrar {name}?',
    '{name}を記録しますか？', '记录{name}吗？', '記錄{name}嗎？', 'تسجيل {name}؟'],
  'לשלוח': ['Send', 'Senden', 'Enviar', 'Envoyer', 'Invia', 'Enviar', '送る', '发送', '傳送', 'إرسال'],
  'מה עשית, או מה בא לך לעשות…': ['What you did, or what you’d like to do…', 'Was du gemacht hast oder machen möchtest…', 'Lo que hiciste, o lo que te apetece hacer…',
    'Ce que tu as fait, ou ce que tu veux faire…', 'Cosa hai fatto, o cosa ti va di fare…', 'O que você fez, ou o que quer fazer…',
    'やったこと、またはやりたいこと…', '做了什么，或想做什么…', '做了什麼，或想做什麼…', 'ما فعلته، أو ما تريد فعله…'],
  'תרגילים מתאימים': ['Matching exercises', 'Passende Übungen', 'Ejercicios que encajan', 'Exercices correspondants', 'Esercizi adatti', 'Exercícios que combinam',
    '該当する種目', '匹配的动作', '符合的動作', 'تمارين مطابقة'],
};
L.forEach((l, i) => {
  const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const k in K) d[k] = K[k][i];
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
});
console.log('done', Object.keys(K).length);
