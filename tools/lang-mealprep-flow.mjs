// lang-mealprep-flow: the new strings of tools/patches/mealprep-flow.mjs, in every shipped language.
// English is the original; the rest are written from it. Informal address where the language has a choice.
// Run: node tools/lang-mealprep-flow.mjs
import fs from 'node:fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const K = {
  'האוכל של השבוע': ["This week's food", 'Das Essen der Woche', 'La comida de la semana', 'Les repas de la semaine', 'I pasti della settimana', 'A comida da semana', '今週の食事', '本周饮食', '本週飲食', 'طعام الأسبوع'],
  'כמה דקות עכשיו, ואחר כך כל השבוע יודעים מה אוכלים ומה קונים.': [
    'A few minutes now, and all week you know what you’re eating and what to buy.',
    'Ein paar Minuten jetzt, und die ganze Woche weißt du, was du isst und was du einkaufst.',
    'Unos minutos ahora, y toda la semana sabes qué comes y qué compras.',
    'Quelques minutes maintenant, et toute la semaine tu sais ce que tu manges et ce que tu achètes.',
    'Pochi minuti ora, e per tutta la settimana sai cosa mangi e cosa comprare.',
    'Alguns minutos agora, e a semana inteira você sabe o que vai comer e o que comprar.',
    '今の数分で、一週間ずっと何を食べて何を買うかがわかります。',
    '现在花几分钟，这一周都知道吃什么、买什么。',
    '現在花幾分鐘，這一週都知道吃什麼、買什麼。',
    'بضع دقائق الآن، وطوال الأسبوع تعرف ماذا تأكل وماذا تشتري.'],
  'לכמה ימים לתכנן?': ['How many days to plan?', 'Für wie viele Tage planen?', '¿Para cuántos días planificar?', 'Pour combien de jours planifier ?', 'Per quanti giorni pianificare?', 'Para quantos dias planejar?', '何日分を計画しますか？', '要计划几天？', '要計畫幾天？', 'لكم يومًا تخطط؟'],
  'לחיצה על יום מוסיפה אותו.': ['Tap a day to add it.', 'Tippe auf einen Tag, um ihn hinzuzufügen.', 'Toca un día para añadirlo.', 'Touche un jour pour l’ajouter.', 'Tocca un giorno per aggiungerlo.', 'Toque em um dia para adicioná-lo.', '日をタップして追加します。', '点一天即可加入。', '點一天即可加入。', 'اضغط على يوم لإضافته.'],
  'אילו ארוחות לתכנן?': ['Which meals to plan?', 'Welche Mahlzeiten planen?', '¿Qué comidas planificar?', 'Quels repas planifier ?', 'Quali pasti pianificare?', 'Quais refeições planejar?', 'どの食事を計画しますか？', '要计划哪几餐？', '要計畫哪幾餐？', 'أي وجبات تخطط؟'],
  'לחיצה על ארוחה מוסיפה אותה.': ['Tap a meal to add it.', 'Tippe auf eine Mahlzeit, um sie hinzuzufügen.', 'Toca una comida para añadirla.', 'Touche un repas pour l’ajouter.', 'Tocca un pasto per aggiungerlo.', 'Toque em uma refeição para adicioná-la.', '食事をタップして追加します。', '点一餐即可加入。', '點一餐即可加入。', 'اضغط على وجبة لإضافتها.'],
  '{n} ארוחות': [{ one: '{n} meal', other: '{n} meals' }, { one: '{n} Mahlzeit', other: '{n} Mahlzeiten' }, { one: '{n} comida', other: '{n} comidas' },
    { one: '{n} repas', other: '{n} repas' }, { one: '{n} pasto', other: '{n} pasti' }, { one: '{n} refeição', other: '{n} refeições' },
    { other: '{n}食' }, { other: '{n} 餐' }, { other: '{n} 餐' },
    { zero: '{n} وجبة', one: 'وجبة واحدة', two: 'وجبتان', few: '{n} وجبات', many: '{n} وجبة', other: '{n} وجبة' }],
  'לעקוב אחרי הערכים התזונתיים?': ['Follow the nutritional values?', 'Die Nährwerte verfolgen?', '¿Seguir los valores nutricionales?', 'Suivre les valeurs nutritionnelles ?', 'Seguire i valori nutrizionali?', 'Acompanhar os valores nutricionais?', '栄養価を記録しますか？', '要跟踪营养数值吗？', '要追蹤營養數值嗎？', 'هل تتابع القيم الغذائية؟'],
  'ולראות מראש כמה אוכלים בכל יום.': ['And see in advance how much you’ll eat each day.', 'Und vorher sehen, wie viel du an jedem Tag isst.', 'Y ver de antemano cuánto comerás cada día.', 'Et voir à l’avance combien tu mangeras chaque jour.', 'E vedere in anticipo quanto mangerai ogni giorno.', 'E ver antes quanto você vai comer em cada dia.', '毎日どれだけ食べるかを前もって確認できます。', '提前看到每天会吃多少。', '提前看到每天會吃多少。', 'وترى مسبقًا كم ستأكل في كل يوم.'],
  'היעד שלך: {kcal} קק"ל · {p} חלבון': ['Your target: {kcal} kcal · {p} protein', 'Dein Ziel: {kcal} kcal · {p} Protein', 'Tu objetivo: {kcal} kcal · {p} de proteína', 'Ton objectif : {kcal} kcal · {p} de protéines', 'Il tuo obiettivo: {kcal} kcal · {p} di proteine', 'Sua meta: {kcal} kcal · {p} de proteína', '目標：{kcal} kcal · たんぱく質 {p}', '你的目标：{kcal} 千卡 · 蛋白质 {p}', '你的目標：{kcal} 大卡 · 蛋白質 {p}', 'هدفك: {kcal} سعرة · {p} بروتين'],
  'לשנות באזור התזונה': ['Change it in Nutrition', 'In Ernährung ändern', 'Cambiarlo en Nutrición', 'Le modifier dans Nutrition', 'Cambialo in Alimentazione', 'Mudar em Nutrição', '栄養で変更', '在“营养”中修改', '在「營養」中修改', 'غيّره في التغذية'],
  'עוד אין יעד אישי. אפשר לקבוע אותו באזור התזונה.': ['No personal target yet. You can set one in Nutrition.', 'Noch kein persönliches Ziel. Du kannst es in Ernährung festlegen.', 'Aún no hay un objetivo personal. Puedes fijarlo en Nutrición.', 'Pas encore d’objectif personnel. Tu peux en fixer un dans Nutrition.', 'Ancora nessun obiettivo personale. Puoi impostarlo in Alimentazione.', 'Ainda não há uma meta pessoal. Você pode definir uma em Nutrição.', 'まだ個人の目標がありません。栄養で設定できます。', '还没有个人目标。可以在“营养”中设定。', '還沒有個人目標。可以在「營養」中設定。', 'لا يوجد هدف شخصي بعد. يمكنك تحديده في التغذية.'],
  'לקבוע יעד': ['Set a target', 'Ziel festlegen', 'Fijar un objetivo', 'Fixer un objectif', 'Imposta un obiettivo', 'Definir uma meta', '目標を設定', '设定目标', '設定目標', 'حدّد هدفًا'],
  'לא, רק לתכנן': ['No, just plan', 'Nein, nur planen', 'No, solo planificar', 'Non, juste planifier', 'No, solo pianificare', 'Não, só planejar', 'いいえ、計画だけ', '不用，只做计划', '不用，只做計畫', 'لا، التخطيط فقط'],
  'הערכים מגיעים ממה שנרשם בפועל, וממתכונים ומוצרים ששמרת עם ערכים.': [
    'Values come from what you actually log, and from recipes and products you saved with values.',
    'Die Werte kommen aus dem, was du wirklich einträgst, und aus Rezepten und Produkten, die du mit Werten gespeichert hast.',
    'Los valores salen de lo que registras de verdad y de las recetas y productos que guardaste con valores.',
    'Les valeurs viennent de ce que tu enregistres vraiment, et des recettes et produits enregistrés avec leurs valeurs.',
    'I valori vengono da ciò che registri davvero e dalle ricette e dai prodotti salvati con i loro valori.',
    'Os valores vêm do que você registra de fato e das receitas e produtos que salvou com valores.',
    '数値は実際に記録したものと、数値付きで保存したレシピや商品から来ます。',
    '数值来自你实际记录的内容，以及保存时带有数值的食谱和产品。',
    '數值來自你實際記錄的內容，以及儲存時帶有數值的食譜和產品。',
    'تأتي القيم مما تسجّله فعلًا، ومن الوصفات والمنتجات التي حفظتها مع قيمها.'],
  'איך נראית ארוחת הבוקר שלך?': ['What does your breakfast look like?', 'Wie sieht dein Frühstück aus?', '¿Cómo es tu desayuno?', 'À quoi ressemble ton petit-déjeuner ?', 'Com’è la tua colazione?', 'Como é o seu café da manhã?', '朝ごはんはどんな感じですか？', '你的早餐通常是什么样？', '你的早餐通常是什麼樣？', 'كيف يبدو فطورك؟'],
  'איך נראית ארוחת הצהריים שלך?': ['What does your lunch look like?', 'Wie sieht dein Mittagessen aus?', '¿Cómo es tu almuerzo?', 'À quoi ressemble ton déjeuner ?', 'Com’è il tuo pranzo?', 'Como é o seu almoço?', '昼ごはんはどんな感じですか？', '你的午餐通常是什么样？', '你的午餐通常是什麼樣？', 'كيف يبدو غداؤك؟'],
  'איך נראית ארוחת הערב שלך?': ['What does your dinner look like?', 'Wie sieht dein Abendessen aus?', '¿Cómo es tu cena?', 'À quoi ressemble ton dîner ?', 'Com’è la tua cena?', 'Como é o seu jantar?', '夜ごはんはどんな感じですか？', '你的晚餐通常是什么样？', '你的晚餐通常是什麼樣？', 'كيف يبدو عشاؤك؟'],
  'איך נראה החטיף שלך?': ['What does your snack look like?', 'Wie sieht dein Snack aus?', '¿Cómo es tu tentempié?', 'À quoi ressemble ton en-cas ?', 'Com’è il tuo spuntino?', 'Como é o seu lanche?', '間食はどんな感じですか？', '你的加餐通常是什么样？', '你的點心通常是什麼樣？', 'كيف تبدو وجبتك الخفيفة؟'],
  'אחת או כמה. הן יתחלפו לאורך הימים.': ['One or several. They’ll take turns across the days.', 'Eins oder mehrere. Sie wechseln sich über die Tage ab.', 'Una o varias. Se irán turnando a lo largo de los días.', 'Un ou plusieurs. Ils alterneront au fil des jours.', 'Uno o più. Si alterneranno nei vari giorni.', 'Uma ou várias. Elas vão se revezar ao longo dos dias.', '一つでも複数でも。日ごとに交代で入ります。', '一种或几种都可以，会在这几天里轮流安排。', '一種或幾種都可以，會在這幾天裡輪流安排。', 'واحدة أو أكثر. ستتناوب على الأيام.'],
  'עוד סוג': ['Another kind', 'Noch eine Sorte', 'Otro tipo', 'Une autre sorte', 'Un altro tipo', 'Outro tipo', '別の種類', '再加一种', '再加一種', 'نوع آخر'],
  'או מכאן': ['Or from here', 'Oder von hier', 'O de aquí', 'Ou d’ici', 'Oppure da qui', 'Ou daqui', 'またはこちらから', '或从这里选', '或從這裡選', 'أو من هنا'],
  'אוכלים בחוץ': ['Eating out', 'Auswärts essen', 'Comer fuera', 'Au restaurant', 'Mangiare fuori', 'Comer fora', '外食', '在外面吃', '在外面吃', 'الأكل في الخارج'],
  'מתי אוכלים?': ['When do you eat it?', 'Wann isst du?', '¿A qué hora comes?', 'À quelle heure tu manges ?', 'A che ora mangi?', 'Que horas você come?', 'いつ食べますか？', '几点吃？', '幾點吃？', 'متى تأكل؟'],
  'כמה זמן להכין?': ['How long does it take to make?', 'Wie lange dauert die Zubereitung?', '¿Cuánto tarda en prepararse?', 'Combien de temps pour le préparer ?', 'Quanto ci vuole a prepararlo?', 'Quanto tempo leva para preparar?', '作るのにどれくらいかかりますか？', '做好要多久？', '做好要多久？', 'كم يستغرق تحضيرها؟'],
  'חצי שעה ומעלה': ['Half an hour or more', 'Eine halbe Stunde oder mehr', 'Media hora o más', 'Une demi-heure ou plus', 'Mezz’ora o più', 'Meia hora ou mais', '30分以上', '半小时以上', '半小時以上', 'نصف ساعة أو أكثر'],
  'מתי מכינים?': ['When is it made?', 'Wann wird es zubereitet?', '¿Cuándo se prepara?', 'Quand est-ce préparé ?', 'Quando si prepara?', 'Quando é preparado?', 'いつ作りますか？', '什么时候做？', '什麼時候做？', 'متى تُحضَّر؟'],
  'באותו יום': ['The same day', 'Am selben Tag', 'El mismo día', 'Le jour même', 'Lo stesso giorno', 'No mesmo dia', '当日', '当天', '當天', 'في اليوم نفسه'],
  'ערב לפני': ['The evening before', 'Am Abend vorher', 'La noche anterior', 'La veille au soir', 'La sera prima', 'Na noite anterior', '前の晩', '前一晚', '前一晚', 'في المساء السابق'],
  'לדלג': ['Skip', 'Überspringen', 'Omitir', 'Passer', 'Salta', 'Pular', 'スキップ', '跳过', '略過', 'تخطٍّ'],
  'שאריות': ['Leftovers', 'Reste', 'Sobras', 'Restes', 'Avanzi', 'Sobras', '残り物', '剩菜', '剩菜', 'بقايا'],
  'ב{day} חסרים כ-{g} חלבון.': ['{day} is about {g} short on protein.', 'Am {day} fehlen etwa {g} Protein.', 'Al {day} le faltan unos {g} de proteína.', 'Il manque environ {g} de protéines {day}.', 'A {day} mancano circa {g} di proteine.', 'Na {day} faltam cerca de {g} de proteína.', '{day}はたんぱく質が約{g}足りません。', '{day}蛋白质还差约 {g}。', '{day}蛋白質還差約 {g}。', 'ينقص يوم {day} نحو {g} من البروتين.'],
  'אפשר להוסיף {x} כחטיף.': ['You could add {x} as a snack.', 'Du könntest {x} als Snack hinzufügen.', 'Podrías añadir {x} como tentempié.', 'Tu pourrais ajouter {x} en en-cas.', 'Potresti aggiungere {x} come spuntino.', 'Você pode adicionar {x} como lanche.', '{x}を間食に加えられます。', '可以加一份{x}当加餐。', '可以加一份{x}當點心。', 'يمكنك إضافة {x} كوجبة خفيفة.'],
  'לא תודה': ['No thanks', 'Nein danke', 'No, gracias', 'Non merci', 'No grazie', 'Não, obrigado', '結構です', '不用了', '不用了', 'لا، شكرًا'],
  '{day} יוצא {n} קק"ל מעל היעד.': ['{day} comes out {n} kcal over the target.', '{day} liegt {n} kcal über dem Ziel.', 'El {day} queda {n} kcal por encima del objetivo.', '{day} dépasse l’objectif de {n} kcal.', '{day} supera l’obiettivo di {n} kcal.', '{day} fica {n} kcal acima da meta.', '{day}は目標を{n} kcal超えます。', '{day}比目标多出 {n} 千卡。', '{day}比目標多出 {n} 大卡。', 'يتجاوز يوم {day} الهدف بـ {n} سعرة.'],
  '{x} במקום {y} יקרב אותו ליעד.': ['{x} instead of {y} would bring it closer.', '{x} statt {y} bringt dich näher ans Ziel.', '{x} en lugar de {y} lo acercaría al objetivo.', '{x} à la place de {y} le rapprocherait de l’objectif.', '{x} al posto di {y} lo avvicinerebbe all’obiettivo.', '{x} no lugar de {y} deixaria mais perto da meta.', '{y}の代わりに{x}にすると目標に近づきます。', '用{x}代替{y}，会更接近目标。', '用{x}代替{y}，會更接近目標。', '{x} بدلًا من {y} يقرّبه من الهدف.'],
  'להחליף': ['Swap', 'Tauschen', 'Cambiar', 'Remplacer', 'Sostituisci', 'Trocar', '入れ替える', '换掉', '換掉', 'استبدل'],
  'להשאיר': ['Keep it', 'Beibehalten', 'Dejarlo', 'Garder', 'Lascia così', 'Manter', 'そのままにする', '保留', '保留', 'أبقِه'],
  'לתכנן מחדש': ['Plan again', 'Neu planen', 'Planificar de nuevo', 'Replanifier', 'Pianifica di nuovo', 'Planejar de novo', '計画し直す', '重新计划', '重新計畫', 'خطط من جديد'],
  'לתפריט של השבוע': ['The week’s menu', 'Zum Wochenmenü', 'El menú de la semana', 'Le menu de la semaine', 'Il menù della settimana', 'O cardápio da semana', '今週のメニュー', '本周菜单', '本週菜單', 'قائمة الأسبوع'],
  'לתכנן מה אוכלים, ולקבל רשימת קניות.': ['Plan what you’ll eat, and get a shopping list.', 'Plane, was du isst, und bekomm eine Einkaufsliste.', 'Planifica qué vas a comer y recibe una lista de la compra.', 'Planifie ce que tu vas manger et reçois une liste de courses.', 'Pianifica cosa mangerai e ricevi una lista della spesa.', 'Planeje o que vai comer e receba uma lista de compras.', '何を食べるか計画して、買い物リストを受け取ります。', '计划吃什么，再拿到一份购物清单。', '計畫吃什麼，再拿到一份購物清單。', 'خطّط لما ستأكله، واحصل على قائمة تسوّق.'],
};
for (let i = 0; i < L.length; i++) {
  const p = `data/lang/${L[i]}.json`, o = JSON.parse(fs.readFileSync(p, 'utf8'));
  for (const k in K) if (!(k in o)) o[k] = K[k][i];
  fs.writeFileSync(p, JSON.stringify(o, null, 2) + '\n');
}
console.log('ok', Object.keys(K).length);
