// node tools/add-keys-dictation-mic.mjs - the five keys of the microphone in the writing fields (12 Dec), in ten languages
import fs from 'fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const K = {
  'לדבר במקום לכתוב': ['Speak instead of typing', 'Sprechen statt tippen', 'Hablar en lugar de escribir', 'Parler au lieu d’écrire', 'Parla invece di scrivere', 'Falar em vez de digitar', '入力の代わりに話す', '用说的代替打字', '用說的代替打字', 'تحدّث بدل الكتابة'],
  'לעצור את ההקלטה': ['Stop recording', 'Aufnahme beenden', 'Detener la grabación', 'Arrêter l’enregistrement', 'Interrompi la registrazione', 'Parar a gravação', '録音を止める', '停止录音', '停止錄音', 'إيقاف التسجيل'],
  'מקשיב': ['Listening', 'Hört zu', 'Escuchando', 'À l’écoute', 'In ascolto', 'Ouvindo', '聞いています', '正在听', '正在聽', 'يستمع'],
  'אין גישה למיקרופון. אפשר לאשר אותה בהגדרות.': ['No access to the microphone. You can allow it in Settings.', 'Kein Zugriff auf das Mikrofon. Du kannst ihn in den Einstellungen erlauben.', 'No hay acceso al micrófono. Puedes permitirlo en Ajustes.', 'Pas d’accès au micro. Tu peux l’autoriser dans les Réglages.', 'Nessun accesso al microfono. Puoi consentirlo nelle Impostazioni.', 'Sem acesso ao microfone. Você pode permitir nos Ajustes.', 'マイクへのアクセスがありません。設定で許可できます。', '无法使用麦克风。可以在设置中允许。', '無法使用麥克風。可以在設定中允許。', 'لا يوجد وصول إلى الميكروفون. يمكنك السماح به من الإعدادات.'],
  'זיהוי הדיבור לא זמין כרגע.': ['Speech recognition isn’t available right now.', 'Die Spracherkennung ist gerade nicht verfügbar.', 'El reconocimiento de voz no está disponible ahora.', 'La reconnaissance vocale n’est pas disponible pour le moment.', 'Il riconoscimento vocale non è disponibile al momento.', 'O reconhecimento de voz não está disponível agora.', '音声認識は今は利用できません。', '语音识别暂时不可用。', '語音辨識暫時無法使用。', 'التعرّف على الكلام غير متاح الآن.'],
};
L.forEach((l, i) => {
  const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const k in K) d[k] = K[k][i];
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
});
console.log('done', Object.keys(K).length);
