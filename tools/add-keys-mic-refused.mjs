// node tools/add-keys-mic-refused.mjs - the two lines of a refused microphone; the sheet's words are gone (28 Dec).
import fs from 'fs';
const K = ['אין אישור למיקרופון. אפשר לאשר אותו בהגדרות של האייפון, תחת {app}.', 'אין אישור למיקרופון. אפשר לאשר אותו ליד הכתובת של האתר.'];
const GONE = ['לא נמצא מיקרופון במכשיר.', 'המיקרופון לא נפתח. אפשר לנסות שוב.', 'המיקרופון לא נפתח', 'לא הופיעה שאלה? בהגדרות של האייפון: אפליקציות, ספארי, מיקרופון, ולבחור "לשאול".', 'אולי הוא תפוס בשיחה או באפליקציה אחרת. סוגרים אותה ומנסים שוב.',
  'בהגדרות של האייפון: אפליקציות, {app}, ולהדליק את המיקרופון ואת זיהוי הדיבור.', 'לוחצים על הסמל שליד הכתובת של האתר, ומאשרים את המיקרופון.',
  'סוגרים את האפליקציה לגמרי, פותחים שוב ולוחצים על המיקרופון. כשהאייפון שואל, מאשרים.', 'אם הגעת לכאן מאפליקציה אחרת, צריך לפתוח את הדף בספארי. שם האייפון ישאל, ומאשרים.', 'לפתוח בספארי', 'לנסות שוב'];
const A = {
  en: ['The microphone isn’t allowed. You can allow it in iPhone Settings, under {app}.', 'The microphone isn’t allowed. You can allow it next to the site’s address.'],
  de: ['Das Mikrofon ist nicht erlaubt. Du kannst es in den iPhone-Einstellungen unter {app} erlauben.', 'Das Mikrofon ist nicht erlaubt. Du kannst es neben der Adresse der Website erlauben.'],
  es: ['El micrófono no está permitido. Puedes permitirlo en Ajustes del iPhone, en {app}.', 'El micrófono no está permitido. Puedes permitirlo junto a la dirección del sitio.'],
  fr: ['Le micro n’est pas autorisé. Tu peux l’autoriser dans les Réglages de l’iPhone, sous {app}.', 'Le micro n’est pas autorisé. Tu peux l’autoriser à côté de l’adresse du site.'],
  it: ['Il microfono non è consentito. Puoi consentirlo nelle Impostazioni dell’iPhone, in {app}.', 'Il microfono non è consentito. Puoi consentirlo accanto all’indirizzo del sito.'],
  pt: ['O microfone não está permitido. Você pode permitir nos Ajustes do iPhone, em {app}.', 'O microfone não está permitido. Você pode permitir ao lado do endereço do site.'],
  ja: ['マイクが許可されていません。iPhoneの「設定」の{app}で許可できます。', 'マイクが許可されていません。サイトのアドレスの横で許可できます。'],
  'zh-Hans': ['麦克风未获允许。可以在 iPhone 的“设置”中的 {app} 里允许。', '麦克风未获允许。可以在网站地址旁边允许。'],
  'zh-Hant': ['麥克風未獲允許。可以在 iPhone「設定」中的 {app} 裡允許。', '麥克風未獲允許。可以在網站網址旁邊允許。'],
  ar: ['الميكروفون غير مسموح به. يمكن السماح به في إعدادات الآيفون، ضمن {app}.', 'الميكروفون غير مسموح به. يمكن السماح به بجانب عنوان الموقع.'],
};
for (const [l, v] of Object.entries(A)) {
  const f = `data/lang/${l}.json`, raw = fs.readFileSync(f, 'utf8'), ind = (raw.match(/\n( +)"/) || [0, '  '])[1].length, d = JSON.parse(raw);
  K.forEach((k, i) => { d[k] = v[i]; });
  GONE.forEach((k) => { delete d[k]; });
  fs.writeFileSync(f, JSON.stringify(d, null, ind) + (raw.endsWith('\n') ? '\n' : ''));
}
console.log('done');
