// node tools/add-keys-ppl-no-since.mjs - האנשים שלי without 'how long since you spoke' (Asaf, 25 Dec): the tour and welcome lines
// that promised it, rewritten without the promise. English first; each language keeps the voice of the line it replaces.
import fs from 'fs';
const put = (f, K) => { const raw = fs.readFileSync(f, 'utf8'), ind = (raw.match(/\n( +)"/) || [0, '  '])[1].length, d = JSON.parse(raw); Object.assign(d, K); fs.writeFileSync(f, JSON.stringify(d, null, ind) + (raw.endsWith('\n') ? '\n' : '')); };
const K = ['כאן שומרים את מי שחשוב: מה קורה איתו וימי הולדת.', 'שם, מה הוא בשבילך ומאיפה אתם מכירים.', 'לפי שם, מקום או תפקיד.', 'שם רושמים זיכרונות ותאריכים חשובים.', 'תזכורת לימי הולדת ולתאריכים חשובים'];
const A = {
  en: ['Here you keep the people who matter: what’s going on with them, and their birthdays.', 'A name, what they mean to you, and where you know them from.', 'By name, place or role.', 'That’s where you keep memories and important dates.', 'A reminder for birthdays and important dates'],
  de: ['Hier hältst du die Menschen fest, die dir wichtig sind: was bei ihnen los ist, und ihre Geburtstage.', 'Ein Name, was die Person dir bedeutet und woher ihr euch kennt.', 'Nach Name, Ort oder Rolle.', 'Dort hältst du Erinnerungen und wichtige Daten fest.', 'Eine Erinnerung an Geburtstage und wichtige Daten'],
  es: ['Aquí guardas a las personas que importan: qué les pasa y sus cumpleaños.', 'Un nombre, lo que esa persona significa para ti y de dónde os conocéis.', 'Por nombre, lugar o rol.', 'Ahí guardas recuerdos y fechas importantes.', 'Un aviso para cumpleaños y fechas importantes'],
  fr: ['Ici, tu gardes les personnes qui comptent : ce qui se passe pour elles, et leurs anniversaires.', 'Un nom, ce que cette personne représente pour toi, et d’où vous vous connaissez.', 'Par nom, lieu ou rôle.', 'C’est là que tu gardes les souvenirs et les dates importantes.', 'Un rappel pour les anniversaires et les dates importantes'],
  it: ['Qui custodisci le persone che contano: cosa succede loro, e i compleanni.', 'Un nome, cosa rappresenta per te e dove vi siete conosciuti.', 'Per nome, luogo o ruolo.', 'Lì custodisci ricordi e date importanti.', 'Un promemoria per compleanni e date importanti'],
  pt: ['Aqui você guarda as pessoas que importam: o que está acontecendo com elas e os aniversários.', 'Um nome, o que a pessoa significa para você e de onde vocês se conhecem.', 'Por nome, lugar ou papel.', 'É lá que você guarda memórias e datas importantes.', 'Um lembrete para aniversários e datas importantes'],
  ja: ['ここには大切な人をとっておけるよ。最近どうしているか、それに誕生日。', '名前、その人がどんな存在か、どこで知り合ったか。', '名前、場所、関係で。', 'そこに思い出と大切な日付を残せるよ。', '誕生日と大切な日のお知らせ'],
  'zh-Hans': ['这里存放对你重要的人：他们的近况和生日。', '名字、对你意味着什么，以及你们是在哪里认识的。', '按名字、地点或身份。', '在那里记下回忆和重要的日子。', '生日和重要日子的提醒'],
  'zh-Hant': ['這裡存放對你重要的人：他們的近況和生日。', '名字、對你意味著什麼，以及你們是在哪裡認識的。', '按名字、地點或身分。', '在那裡記下回憶和重要的日子。', '生日和重要日子的提醒'],
  ar: ['هنا يُحفظ من يهمّك: أخبارهم وأعياد ميلادهم.', 'الاسم، وماذا يعني لك، ومن أين تعرفان بعضكما.', 'حسب الاسم أو المكان أو الدور.', 'هناك تُحفظ الذكريات والتواريخ المهمة.', 'تذكير بأعياد الميلاد والتواريخ المهمة'],
};
for (const [l, v] of Object.entries(A)) {
  if (v.length !== K.length) throw new Error(l);
  put(`data/lang/${l}.json`, Object.fromEntries(K.map((k, i) => [k, v[i]])));
}
console.log('done');
