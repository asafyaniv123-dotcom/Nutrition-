/* The day's own evening question (27 Dec 2026, tools/patches/rf-day-ask.mjs), in every shipped language
 * and in Hebrew's plural form (the feminine is spelled the same).
 *   node tools/lang-rf-day-ask.mjs */
import fs from 'fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const A = {
  'שאלה מהיום שלך': ['A question from your day', 'Eine Frage aus deinem Tag', 'Una pregunta de tu día', 'Une question tirée de ta journée', 'Una domanda dalla tua giornata', 'Uma pergunta do seu dia', '今日のあなたへの質問', '来自你今天的一个问题', '來自你今天的一個問題', 'سؤال من يومك'],
  'אפילו משפט אחד.': ['Even one sentence.', 'Auch nur ein Satz.', 'Aunque sea una frase.', 'Même une seule phrase.', 'Anche una sola frase.', 'Nem que seja uma frase.', 'ひとことだけでも。', '哪怕只有一句话。', '哪怕只有一句話。', 'ولو جملة واحدة.'],
  'חזרה לשאלות המקוריות': ['Back to the original questions', 'Zurück zu den ursprünglichen Fragen', 'Volver a las preguntas originales', 'Revenir aux questions d’origine', 'Torna alle domande originali', 'Voltar às perguntas originais', '最初の質問に戻す', '恢复最初的问题', '恢復最初的問題', 'العودة إلى الأسئلة الأصلية'],
  'היום יום ההולדת של {name}. איזה זיכרון משותף עולה?': ['It’s {name}’s birthday today. What memory of the two of you comes to mind?', 'Heute hat {name} Geburtstag. Welche gemeinsame Erinnerung kommt dir in den Sinn?', 'Hoy es el cumpleaños de {name}. ¿Qué recuerdo compartido te viene a la mente?', 'C’est l’anniversaire de {name} aujourd’hui. Quel souvenir commun te revient ?', 'Oggi è il compleanno di {name}. Quale ricordo insieme ti viene in mente?', 'Hoje é aniversário de {name}. Que lembrança de vocês vem à mente?', '今日は{name}さんの誕生日です。どんな思い出が浮かびますか？', '今天是{name}的生日。你想起了哪段共同的回忆？', '今天是{name}的生日。你想起了哪段共同的回憶？', 'اليوم عيد ميلاد {name}. أي ذكرى مشتركة تخطر ببالك؟'],
  'כתבת היום: "{what}". מה עוד היה ברגע הזה?': ['Earlier today you wrote: “{what}”. What else was in that moment?', 'Du hast heute geschrieben: „{what}“. Was gehörte noch zu diesem Moment?', 'Hoy escribiste: «{what}». ¿Qué más hubo en ese momento?', 'Aujourd’hui, tu as écrit : « {what} ». Qu’y avait-il d’autre dans ce moment ?', 'Oggi hai scritto: «{what}». Cos’altro c’era in quel momento?', 'Hoje você escreveu: “{what}”. O que mais havia nesse momento?', '今日「{what}」と書きましたね。その時、ほかにどんなことがありましたか？', '你今天写下了：“{what}”。那一刻还有什么？', '你今天寫下了：「{what}」。那一刻還有什麼？', 'كتبتَ اليوم: «{what}». ماذا كان أيضًا في تلك اللحظة؟'],
  'דיברת היום עם {name}. מה נשאר איתך מהשיחה?': ['You talked with {name} today. What stayed with you from the conversation?', 'Du hast heute mit {name} gesprochen. Was ist dir vom Gespräch geblieben?', 'Hoy hablaste con {name}. ¿Qué se te quedó de la conversación?', 'Tu as parlé avec {name} aujourd’hui. Que gardes-tu de cette conversation ?', 'Oggi hai parlato con {name}. Cosa ti è rimasto della conversazione?', 'Você falou com {name} hoje. O que ficou da conversa?', '今日は{name}さんと話しましたね。会話で心に残ったことは？', '你今天和{name}聊过。这次谈话留给你什么？', '你今天和{name}聊過。這次談話留給你什麼？', 'تحدثتَ اليوم مع {name}. ما الذي بقي معك من الحديث؟'],
  'בתוכנית של היום היה "{what}". איך זה היה?': ['“{what}” was on your plan today. How was it?', '„{what}“ stand heute auf deinem Plan. Wie war es?', 'En tu plan de hoy estaba «{what}». ¿Qué tal fue?', '« {what} » était au programme aujourd’hui. Comment c’était ?', 'Nel programma di oggi c’era «{what}». Com’è andata?', '“{what}” estava no seu plano de hoje. Como foi?', '今日の予定に「{what}」がありました。どうでしたか？', '今天的计划里有“{what}”。感觉怎么样？', '今天的計畫裡有「{what}」。感覺怎麼樣？', 'كان في خطة اليوم «{what}». كيف كان؟'],
  'התאמנת היום: {what}. איך הגוף והראש הרגישו אחרי?': ['You trained today: {what}. How did your body and mind feel afterwards?', 'Du hast heute trainiert: {what}. Wie haben sich Körper und Kopf danach angefühlt?', 'Hoy entrenaste: {what}. ¿Cómo se sintieron el cuerpo y la mente después?', 'Séance du jour : {what}. Comment te sentais-tu après, dans ton corps et dans ta tête ?', 'Allenamento di oggi: {what}. Come si sentivano corpo e mente dopo?', 'Você treinou hoje: {what}. Como o corpo e a mente ficaram depois?', '今日はトレーニングをしました：{what}。終わったあと、体と気持ちはどうでしたか？', '你今天训练了：{what}。练完后身体和心情怎么样？', '你今天訓練了：{what}。練完後身體和心情怎麼樣？', 'تدربتَ اليوم: {what}. كيف شعر جسدك وذهنك بعدها؟'],
  'הלכת היום {n} צעדים, יותר מהרגיל. לאן הם לקחו אותך?': ['You walked {n} steps today, more than usual. Where did they take you?', 'Du bist heute {n} Schritte gegangen, mehr als sonst. Wohin haben sie dich geführt?', 'Hoy diste {n} pasos, más de lo habitual. ¿Adónde te llevaron?', 'Tu as fait {n} pas aujourd’hui, plus que d’habitude. Où t’ont-ils mené ?', 'Oggi hai fatto {n} passi, più del solito. Dove ti hanno portato?', 'Você deu {n} passos hoje, mais do que o normal. Aonde eles levaram você?', '今日は{n}歩、いつもより多く歩きました。どこへ行きましたか？', '你今天走了{n}步，比平时多。都去了哪里？', '你今天走了{n}步，比平時多。都去了哪裡？', 'مشيتَ اليوم {n} خطوة، أكثر من المعتاد. إلى أين أخذتك؟'],
  'אכלת היום {what}. איפה זה היה, ועם מי?': ['You had {what} today. Where was it, and who was with you?', 'Bei dir gab es heute {what}. Wo war das, und mit wem?', 'Hoy comiste {what}. ¿Dónde fue y con quién?', 'Au menu aujourd’hui : {what}. C’était où, et avec qui ?', 'Oggi hai mangiato {what}. Dov’eri, e con chi?', 'Você comeu {what} hoje. Onde foi, e com quem?', '今日は{what}を食べましたね。どこで、誰と？', '你今天吃了{what}。在哪里，和谁一起？', '你今天吃了{what}。在哪裡，和誰一起？', 'أكلتَ اليوم {what}. أين كان ذلك، ومع من؟'],
};
const OLD = 'חזרה לארבע המקוריות';
for (let i = 0; i < L.length; i++) {
  const f = 'data/lang/' + L[i] + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const k in A) d[k] = A[k][i];
  delete d[OLD];
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
const X = {
  'שאלה מהיום שלך': 'שאלה מהיום שלכם',
  'כתבת היום: "{what}". מה עוד היה ברגע הזה?': 'כתבתם היום: "{what}". מה עוד היה ברגע הזה?',
  'דיברת היום עם {name}. מה נשאר איתך מהשיחה?': 'דיברתם היום עם {name}. מה נשאר איתכם מהשיחה?',
  'התאמנת היום: {what}. איך הגוף והראש הרגישו אחרי?': 'התאמנתם היום: {what}. איך הגוף והראש הרגישו אחרי?',
  'הלכת היום {n} צעדים, יותר מהרגיל. לאן הם לקחו אותך?': 'הלכתם היום {n} צעדים, יותר מהרגיל. לאן הם לקחו אתכם?',
  'אכלת היום {what}. איפה זה היה, ועם מי?': 'אכלתם היום {what}. איפה זה היה, ועם מי?',
};
const f = 'data/he-x.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
Object.assign(d, X);
fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
console.log('ok');
