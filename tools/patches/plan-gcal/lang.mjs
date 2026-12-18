// node tools/patches/plan-gcal/lang.mjs - her calendar in the planner: its strings in every shipped language, written from
//   the English, plus the Hebrew plural (he-x) answers. Nothing here speaks to her with a verb, so he-f has nothing to
//   answer. Adds a key only where it is missing, so it can be run again; then node tools/build-lang-template.mjs --check.
import fs from 'node:fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const S = {
 'מהיומן שלך': ['From your calendar', 'Aus deinem Kalender', 'De tu calendario', 'De ton agenda', 'Dal tuo calendario', 'Do seu calendário', 'あなたのカレンダーから', '来自你的日历', '來自你的行事曆', 'من تقويمك'],
 '{time} · המתכנן מציע': ['{time} · The planner suggests', '{time} · Vorschlag des Planers', '{time} · Sugerencia del planificador', '{time} · Suggestion du planificateur', '{time} · Suggerimento del planner', '{time} · Sugestão do planejador', '{time} · プランナーの提案', '{time} · 规划助手的建议', '{time} · 規劃助手的建議', '{time} · اقتراح المخطِّط'],
 '+ ליומן שלי': ['+ To my calendar', '+ In meinen Kalender', '+ A mi calendario', '+ Dans mon agenda', '+ Nel mio calendario', '+ No meu calendário', '+ カレンダーに追加', '+ 加到我的日历', '+ 加到我的行事曆', '+ إلى تقويمي'],
 'תפוס': ['Busy', 'Beschäftigt', 'Ocupado', 'Occupé', 'Occupato', 'Ocupado', '予定あり', '忙碌', '忙碌', 'مشغول'],
 'נכנס ליומן שלך': ['Added to your calendar', 'In deinem Kalender eingetragen', 'Añadido a tu calendario', 'Ajouté à ton agenda', 'Aggiunto al tuo calendario', 'Adicionado ao seu calendário', 'カレンダーに追加しました', '已加到你的日历', '已加到你的行事曆', 'أُضيف إلى تقويمك'],
 'ביומן שלך ביום הזה': ['In your calendar this day', 'In deinem Kalender an diesem Tag', 'En tu calendario este día', 'Dans ton agenda ce jour-là', 'Nel tuo calendario questo giorno', 'No seu calendário neste dia', 'この日のカレンダー', '这一天的日历', '這一天的行事曆', 'في تقويمك هذا اليوم'],
 'אין כלום ביומן שלך ביום הזה': ['Nothing in your calendar this day', 'Nichts in deinem Kalender an diesem Tag', 'Nada en tu calendario este día', 'Rien dans ton agenda ce jour-là', 'Niente nel tuo calendario questo giorno', 'Nada no seu calendário neste dia', 'この日のカレンダーに予定はありません', '这一天的日历里没有安排', '這一天的行事曆沒有安排', 'لا شيء في تقويمك هذا اليوم'],
 'צריך להתחבר שוב ליומן': ['Your calendar needs reconnecting', 'Der Kalender muss neu verbunden werden', 'Hay que volver a conectar el calendario', 'Il faut reconnecter l’agenda', 'Serve ricollegare il calendario', 'É preciso reconectar o calendário', 'カレンダーの再接続が必要です', '需要重新连接日历', '需要重新連接行事曆', 'يلزم ربط التقويم من جديد'],
 'היומן שלך': ['Your calendar', 'Dein Kalender', 'Tu calendario', 'Ton agenda', 'Il tuo calendario', 'Seu calendário', 'あなたのカレンダー', '你的日历', '你的行事曆', 'تقويمك'],
 'היומן שלך מחובר': ['Your calendar is connected', 'Dein Kalender ist verbunden', 'Tu calendario está conectado', 'Ton agenda est connecté', 'Il tuo calendario è collegato', 'Seu calendário está conectado', 'カレンダーを接続しました', '你的日历已连接', '你的行事曆已連接', 'تقويمك متصل'],
 'הדגמה בלי חשבון': ['Demo, no account', 'Demo ohne Konto', 'Demostración sin cuenta', 'Démo sans compte', 'Demo senza account', 'Demonstração sem conta', 'アカウントなしのデモ', '无账号演示', '無帳號示範', 'عرض تجريبي بلا حساب'],
 'יומן Google': ['Google Calendar', 'Google Kalender', 'Google Calendar', 'Google Agenda', 'Google Calendar', 'Google Agenda', 'Google カレンダー', 'Google 日历', 'Google 日曆', 'تقويم Google'],
 'מה שמתוכנן כאן עם שעה נכנס ליומן שלך מעצמו.': ['Anything planned here with a time goes into your calendar by itself.', 'Was hier mit Uhrzeit geplant ist, landet von selbst in deinem Kalender.', 'Lo que se planea aquí con hora entra solo en tu calendario.', 'Ce qui est prévu ici avec une heure entre tout seul dans ton agenda.', 'Ciò che è pianificato qui con un orario entra da solo nel tuo calendario.', 'O que for planejado aqui com horário entra sozinho no seu calendário.', 'ここで時間を決めた予定は、自動でカレンダーに入ります。', '在这里定了时间的安排，会自动进入你的日历。', '在這裡定了時間的安排，會自動進入你的行事曆。', 'كل ما يُخطَّط هنا بوقت محدد يدخل تقويمك تلقائيًا.'],
 'להתחבר שוב': ['Reconnect', 'Neu verbinden', 'Volver a conectar', 'Reconnecter', 'Ricollega', 'Reconectar', '再接続', '重新连接', '重新連接', 'إعادة الربط'],
 'לנתק': ['Disconnect', 'Trennen', 'Desconectar', 'Déconnecter', 'Scollega', 'Desconectar', '接続を解除', '断开连接', '中斷連接', 'فصل'],
 'לחבר את היומן שלך?': ['Connect your calendar?', 'Deinen Kalender verbinden?', '¿Conectar tu calendario?', 'Connecter ton agenda ?', 'Collegare il tuo calendario?', 'Conectar seu calendário?', 'カレンダーを接続しますか？', '要连接你的日历吗？', '要連接你的行事曆嗎？', 'هل تريد ربط تقويمك؟'],
 'מה שכבר קבוע אצלך יופיע כאן, והמתכנן יציע רק בזמן הפנוי. מה שמאשרים כאן נכנס ליומן שלך.': [
   'What’s already in your calendar shows up here, and the planner only suggests things in your free time. Whatever you approve here goes into your calendar.',
   'Was bei dir schon feststeht, erscheint hier, und der Planer schlägt nur in deiner freien Zeit etwas vor. Was du hier bestätigst, kommt in deinen Kalender.',
   'Lo que ya tienes fijo aparece aquí, y el planificador solo sugiere en tu tiempo libre. Lo que apruebes aquí entra en tu calendario.',
   'Ce qui est déjà prévu chez toi apparaît ici, et le planificateur ne propose que sur ton temps libre. Ce que tu valides ici entre dans ton agenda.',
   'Ciò che hai già in programma appare qui, e il planner propone solo nel tuo tempo libero. Ciò che approvi qui entra nel tuo calendario.',
   'O que você já tem marcado aparece aqui, e o planejador só sugere no seu tempo livre. O que você aprovar aqui entra no seu calendário.',
   'すでに決まっている予定がここに表示され、プランナーは空いている時間にだけ提案します。ここで承認したものはカレンダーに入ります。',
   '你已经定好的安排会显示在这里，规划助手只在你的空闲时间提出建议。你在这里确认的内容会进入你的日历。',
   '你已經定好的安排會顯示在這裡，規劃助手只在你的空閒時間提出建議。你在這裡確認的內容會進入你的行事曆。',
   'ما هو ثابت لديك يظهر هنا، ولا يقترح المخطِّط إلا في وقت فراغك. وما توافق عليه هنا يدخل تقويمك.'],
 'היומן של האייפון': ['iPhone Calendar', 'iPhone-Kalender', 'Calendario del iPhone', 'Calendrier de l’iPhone', 'Calendario dell’iPhone', 'Calendário do iPhone', 'iPhone のカレンダー', 'iPhone 日历', 'iPhone 行事曆', 'تقويم iPhone'],
 'היומן של האייפון יגיע עם האפליקציה לאייפון.': ['The iPhone Calendar comes with the iPhone app.', 'Der iPhone-Kalender kommt mit der iPhone-App.', 'El calendario del iPhone llegará con la app para iPhone.', 'Le calendrier de l’iPhone arrivera avec l’app iPhone.', 'Il calendario dell’iPhone arriverà con l’app per iPhone.', 'O calendário do iPhone virá com o app para iPhone.', 'iPhone のカレンダーは iPhone アプリで使えるようになります。', 'iPhone 日历会随 iPhone 应用一起推出。', 'iPhone 行事曆會隨 iPhone App 一起推出。', 'سيأتي تقويم iPhone مع تطبيق iPhone.'],
 'האירועים נקראים בטלפון שלך בלבד. אנחנו לא שומרים אותם.': ['Your events are read on your phone only. We don’t keep them.', 'Deine Termine werden nur auf deinem Handy gelesen. Wir speichern sie nicht.', 'Tus eventos solo se leen en tu teléfono. No los guardamos.', 'Tes événements ne sont lus que sur ton téléphone. Nous ne les conservons pas.', 'I tuoi eventi vengono letti solo sul tuo telefono. Non li conserviamo.', 'Seus eventos são lidos só no seu celular. Não os guardamos.', '予定はあなたのスマートフォンの中だけで読み取ります。保存はしません。', '你的日程只在你的手机上读取，我们不会保存。', '你的行程只在你的手機上讀取，我們不會保存。', 'تُقرأ أحداثك على هاتفك فقط. لا نحتفظ بها.'],
 'היומן לא התחבר. אפשר לנסות שוב.': ['The calendar didn’t connect. You can try again.', 'Der Kalender wurde nicht verbunden. Du kannst es noch einmal versuchen.', 'El calendario no se conectó. Puedes intentarlo de nuevo.', 'L’agenda ne s’est pas connecté. Tu peux réessayer.', 'Il calendario non si è collegato. Puoi riprovare.', 'O calendário não se conectou. Você pode tentar de novo.', 'カレンダーに接続できませんでした。もう一度お試しください。', '日历没有连接成功，可以再试一次。', '行事曆沒有連接成功，可以再試一次。', 'لم يتصل التقويم. يمكنك المحاولة مرة أخرى.'],
};
const HEX = {
 'מהיומן שלך': 'מהיומן שלכם',
 'נכנס ליומן שלך': 'נכנס ליומן שלכם',
 'ביומן שלך ביום הזה': 'ביומן שלכם ביום הזה',
 'אין כלום ביומן שלך ביום הזה': 'אין כלום ביומן שלכם ביום הזה',
 'היומן שלך': 'היומן שלכם',
 'היומן שלך מחובר': 'היומן שלכם מחובר',
 'מה שמתוכנן כאן עם שעה נכנס ליומן שלך מעצמו.': 'מה שמתוכנן כאן עם שעה נכנס ליומן שלכם מעצמו.',
 'לחבר את היומן שלך?': 'לחבר את היומן שלכם?',
 'מה שכבר קבוע אצלך יופיע כאן, והמתכנן יציע רק בזמן הפנוי. מה שמאשרים כאן נכנס ליומן שלך.': 'מה שכבר קבוע אצלכם יופיע כאן, והמתכנן יציע רק בזמן הפנוי. מה שמאשרים כאן נכנס ליומן שלכם.',
 'האירועים נקראים בטלפון שלך בלבד. אנחנו לא שומרים אותם.': 'האירועים נקראים בטלפון שלכם בלבד. אנחנו לא שומרים אותם.',
};
function put(file, add) {
  const raw = fs.readFileSync(file, 'utf8'), j = JSON.parse(raw), nl = /\r\n/.test(raw) ? '\r\n' : '\n';
  const ind = (raw.match(/\n( +)"/) || [, '  '])[1];
  let n = 0;
  for (const k in add) if (!(k in j)) { j[k] = add[k]; n++; }
  const keys = Object.keys(j).sort((a, b) => a < b ? -1 : a > b ? 1 : 0), o = {};
  const sorted = Object.keys(JSON.parse(raw)).every((k, i, a) => !i || a[i - 1] <= k);
  for (const k of (sorted ? keys : Object.keys(j))) o[k] = j[k];
  fs.writeFileSync(file, JSON.stringify(o, null, ind.length).replace(/\n/g, nl) + (raw.endsWith('\n') ? nl : ''));
  console.log(file, '+' + n, sorted ? '(sorted)' : '(appended)');
}
L.forEach((l, i) => { const add = {}; for (const k in S) add[k] = S[k][i]; put('data/lang/' + l + '.json', add); });
put('data/he-x.json', HEX);
