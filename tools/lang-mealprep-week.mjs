// lang-mealprep-week: the 25 strings of the week's menu (tools/patches/mealprep-week.mjs), in every shipped
// language, plus he-x for the three that address a person. Adds only keys that are missing.
// Run: node tools/lang-mealprep-week.mjs
import fs from 'node:fs';
const K = [
  '{day}, יום התכנון שלך', '{meal}, {day}', 'או לכתוב מה אוכלים', 'אכלתי {x}', 'הועתק לימים שהיו ריקים',
  'התפריט נשמר', 'יום אחד בכל פעם', 'יום התכנון', 'כל הימים כבר מלאים',
  'לא הצלחתי להוסיף. אפשר לכתוב את זה בשורה למטה.', 'לא השבוע', 'להוסיף ליומן: {x}', 'להסיר',
  'להעתיק את היום הזה לימים אחרים', 'לכל השבוע', 'מבשלים ביום', 'מהמתכונים שלך', 'מהתפריט שלך, להיום',
  'מוכן מראש', 'מוצרים ששמרת', 'מכינים מראש', 'ממלאים את השבוע, ומקבלים את הערכים מראש ורשימת קניות.',
  'ממלאים את השבוע, ומקבלים רשימת קניות.', 'נוסף', 'נתכנן את האוכל של השבוע?',
];
const T = {
  en: ['{day}, your planning day', '{meal}, {day}', 'Or write what you’ll eat', 'I ate {x}', 'Copied to the days that were empty',
    'Menu saved', 'One day at a time', 'Planning day', 'Every day is already filled',
    'Couldn’t add it. You can write it in the line below.', 'Not this week', 'Log {x}', 'Remove',
    'Copy this day to the other days', 'For the whole week', 'Cook on the day', 'From your recipes', 'From your menu, for today',
    'Made ahead', 'Products you saved', 'Make ahead', 'Fill in the week, and get the values ahead of time and a shopping list.',
    'Fill in the week, and get a shopping list.', 'Added', 'Shall we plan this week’s food?'],
  de: ['{day}, dein Planungstag', '{meal}, {day}', 'Oder schreib, was du isst', 'Ich habe {x} gegessen', 'In die Tage kopiert, die leer waren',
    'Menü gespeichert', 'Ein Tag nach dem anderen', 'Planungstag', 'Alle Tage sind schon gefüllt',
    'Konnte es nicht hinzufügen. Du kannst es unten in die Zeile schreiben.', 'Nicht diese Woche', '{x} eintragen', 'Entfernen',
    'Diesen Tag auf die anderen Tage kopieren', 'Für die ganze Woche', 'Am Tag kochen', 'Aus deinen Rezepten', 'Aus deinem Menü, für heute',
    'Vorgekocht', 'Deine gespeicherten Produkte', 'Vorkochen', 'Füll die Woche aus – dann bekommst du die Werte im Voraus und eine Einkaufsliste.',
    'Füll die Woche aus – dann bekommst du eine Einkaufsliste.', 'Hinzugefügt', 'Sollen wir das Essen für diese Woche planen?'],
  es: ['{day}, tu día de planificar', '{meal}, {day}', 'O escribe qué vas a comer', 'Comí {x}', 'Copiado a los días que estaban vacíos',
    'Menú guardado', 'Un día a la vez', 'Día de planificar', 'Todos los días ya están completos',
    'No pude añadirlo. Puedes escribirlo en la línea de abajo.', 'Esta semana no', 'Registrar {x}', 'Quitar',
    'Copiar este día a los demás días', 'Para toda la semana', 'Cocinar ese día', 'De tus recetas', 'De tu menú, para hoy',
    'Preparado antes', 'Productos que guardaste', 'Preparar antes', 'Llena la semana y recibe los valores por adelantado y una lista de la compra.',
    'Llena la semana y recibe una lista de la compra.', 'Añadido', '¿Planeamos la comida de esta semana?'],
  fr: ['{day}, ton jour de planification', '{meal}, {day}', 'Ou écris ce que tu vas manger', 'J’ai mangé {x}', 'Copié dans les jours qui étaient vides',
    'Menu enregistré', 'Un jour à la fois', 'Jour de planification', 'Tous les jours sont déjà remplis',
    'Impossible de l’ajouter. Tu peux l’écrire dans la ligne en bas.', 'Pas cette semaine', 'Noter {x}', 'Retirer',
    'Copier ce jour sur les autres jours', 'Pour toute la semaine', 'Cuisiner le jour même', 'De tes recettes', 'De ton menu, pour aujourd’hui',
    'Préparé à l’avance', 'Produits enregistrés', 'Préparer à l’avance', 'Remplis la semaine, et reçois les valeurs à l’avance et une liste de courses.',
    'Remplis la semaine, et reçois une liste de courses.', 'Ajouté', 'On planifie les repas de la semaine ?'],
  it: ['{day}, il tuo giorno per pianificare', '{meal}, {day}', 'Oppure scrivi cosa mangerai', 'Ho mangiato {x}', 'Copiato nei giorni che erano vuoti',
    'Menù salvato', 'Un giorno alla volta', 'Giorno per pianificare', 'Tutti i giorni sono già pieni',
    'Impossibile aggiungerlo. Puoi scriverlo nella riga qui sotto.', 'Non questa settimana', 'Registra {x}', 'Rimuovi',
    'Copia questo giorno sugli altri giorni', 'Per tutta la settimana', 'Cucinare il giorno stesso', 'Dalle tue ricette', 'Dal tuo menù, per oggi',
    'Preparato prima', 'Prodotti che hai salvato', 'Preparare prima', 'Compila la settimana e ricevi i valori in anticipo e una lista della spesa.',
    'Compila la settimana e ricevi una lista della spesa.', 'Aggiunto', 'Pianifichiamo il cibo della settimana?'],
  pt: ['{day}, seu dia de planejar', '{meal}, {day}', 'Ou escreva o que vai comer', 'Comi {x}', 'Copiado para os dias que estavam vazios',
    'Cardápio salvo', 'Um dia de cada vez', 'Dia de planejar', 'Todos os dias já estão preenchidos',
    'Não consegui adicionar. Você pode escrever na linha abaixo.', 'Esta semana não', 'Registrar {x}', 'Remover',
    'Copiar este dia para os outros dias', 'Para a semana toda', 'Cozinhar no dia', 'Das suas receitas', 'Do seu cardápio, para hoje',
    'Preparado antes', 'Produtos que você salvou', 'Preparar antes', 'Preencha a semana e receba os valores com antecedência e uma lista de compras.',
    'Preencha a semana e receba uma lista de compras.', 'Adicionado', 'Vamos planejar a comida da semana?'],
  ja: ['{day}は計画の日', '{day}の{meal}', 'または食べるものを書く', '{x}を食べました', '空いていた日にコピーしました',
    '献立を保存しました', '一日ずつ', '計画する曜日', 'どの日もすでに埋まっています',
    '追加できませんでした。下の欄に書くこともできます。', '今週はしない', '{x}を記録', '外す',
    'この日をほかの日にコピー', '1週間すべてに', '当日に作る', 'あなたのレシピから', '今日の献立から',
    '作り置き', '保存した商品', '作り置きする', '1週間分を埋めると、栄養値の見通しと買い物リストができます。',
    '1週間分を埋めると、買い物リストができます。', '追加済み', '今週の食事を計画しましょうか？'],
  'zh-Hans': ['{day}，你的规划日', '{day}的{meal}', '或者写下要吃什么', '我吃了{x}', '已复制到空着的日子',
    '菜单已保存', '一次一天', '规划日', '每天都已经排满了',
    '没能添加。可以写在下面那一栏。', '这周先不了', '记录{x}', '移除',
    '把这一天复制到其他日子', '整周都用', '当天做', '来自你的食谱', '你今天的菜单',
    '提前做好', '你保存的商品', '提前做', '填好这一周，就能提前看到营养数值，还有购物清单。',
    '填好这一周，就能得到购物清单。', '已添加', '来规划这周吃什么吧？'],
  'zh-Hant': ['{day}，你的規劃日', '{day}的{meal}', '或者寫下要吃什麼', '我吃了{x}', '已複製到空著的日子',
    '菜單已儲存', '一次一天', '規劃日', '每天都已經排滿了',
    '沒能新增。可以寫在下面那一欄。', '這週先不要', '記錄{x}', '移除',
    '把這一天複製到其他日子', '整週都用', '當天做', '來自你的食譜', '你今天的菜單',
    '提前做好', '你儲存的商品', '提前做', '填好這一週，就能提前看到營養數值，還有購物清單。',
    '填好這一週，就能得到購物清單。', '已新增', '來規劃這週吃什麼吧？'],
  ar: ['{day}، يوم التخطيط الخاص بك', '{meal}، {day}', 'أو اكتب ما ستأكله', 'أكلت {x}', 'نُسخ إلى الأيام التي كانت فارغة',
    'تم حفظ القائمة', 'يومًا بيوم', 'يوم التخطيط', 'كل الأيام ممتلئة بالفعل',
    'تعذّرت الإضافة. يمكنك كتابتها في السطر أدناه.', 'ليس هذا الأسبوع', 'تسجيل {x}', 'إزالة',
    'نسخ هذا اليوم إلى الأيام الأخرى', 'لكل الأسبوع', 'الطبخ في اليوم نفسه', 'من وصفاتك', 'من قائمتك، لليوم',
    'محضّر مسبقًا', 'منتجات حفظتها', 'التحضير مسبقًا', 'املأ الأسبوع، واحصل على القيم مسبقًا وعلى قائمة تسوّق.',
    'املأ الأسبوع، واحصل على قائمة تسوّق.', 'أُضيف', 'هل نخطط لطعام هذا الأسبوع؟'],
};
const HEX = {
  '{day}, יום התכנון שלך': '{day}, יום התכנון שלכם',
  'מהתפריט שלך, להיום': 'מהתפריט שלכם, להיום',
  'מוצרים ששמרת': 'מוצרים ששמרתם',
};
function merge(path, add) {
  const o = JSON.parse(fs.readFileSync(path, 'utf8')); let n = 0;
  for (const k in add) if (!(k in o)) { o[k] = add[k]; n++; }
  fs.writeFileSync(path, JSON.stringify(o, null, 2) + '\n'); return n;
}
for (const l in T) {
  if (T[l].length !== K.length) throw new Error(l + ' has ' + T[l].length);
  const add = {}; K.forEach((k, i) => { add[k] = T[l][i]; });
  console.log(l, merge(`data/lang/${l}.json`, add));
}
console.log('he-x', merge('data/he-x.json', HEX));
