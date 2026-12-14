// lang-mealprep-parts-pro: the new strings of tools/patches/mealprep-parts-pro.mjs, in every shipped language.
// Two group headings on the shopping list: what the planned dishes need (worked out by Olimei), and pantry
// staples worth checking before shopping. A line shown while the dishes are being broken down. And the door
// of meal prep for someone without Pro ({name} is "Olimei Pro", kept in English as the product's name).
// Run: node tools/lang-mealprep-parts-pro.mjs
import fs from 'node:fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const GONE = [];
const K = {
  'בשביל המנות שתכננת': ['For the dishes you planned', 'Für deine geplanten Gerichte', 'Para los platos que planeaste',
    'Pour les plats prévus', 'Per i piatti che hai pianificato', 'Para os pratos que você planejou',
    '予定した料理のために', '为你计划的菜', '為你計畫的菜', 'للأطباق التي خططت لها'],
  'כדאי לבדוק שיש בבית': ['Check you have these at home', 'Schau, ob du das zu Hause hast', 'Comprueba si lo tienes en casa',
    'À vérifier à la maison', 'Controlla di averli in casa', 'Confira se tem em casa',
    '家にあるか確認', '看看家里有没有', '看看家裡有沒有', 'تأكد أنها موجودة في البيت'],
  'אולימיי מפרקת את המנות למצרכים…': ['Olimei is working out what each dish needs…', 'Olimei sucht die Zutaten für jedes Gericht heraus…',
    'Olimei está calculando qué necesita cada plato…', 'Olimei détaille les ingrédients de chaque plat…',
    'Olimei sta ricavando gli ingredienti di ogni piatto…', 'A Olimei está separando os ingredientes de cada prato…',
    'Olimei が料理ごとの材料を割り出しています…', 'Olimei 正在列出每道菜需要的食材…', 'Olimei 正在列出每道菜需要的食材…',
    'Olimei تحدد مكونات كل طبق…'],
  'התכנון של השבוע ורשימת הקניות הם חלק מ־{name}.': ['Planning the week and the shopping list are part of {name}.',
    'Die Wochenplanung und die Einkaufsliste gehören zu {name}.', 'La planificación de la semana y la lista de la compra son parte de {name}.',
    'La planification de la semaine et la liste de courses font partie de {name}.', 'La pianificazione della settimana e la lista della spesa fanno parte di {name}.',
    'O planejamento da semana e a lista de compras fazem parte do {name}.', '1週間の献立と買い物リストは {name} の機能です。',
    '一周的计划和购物清单属于 {name}。', '一週的計畫和購物清單屬於 {name}。', 'تخطيط الأسبوع وقائمة المشتريات جزء من {name}.'],
};
for (let i = 0; i < L.length; i++) {
  const p = `data/lang/${L[i]}.json`, o = JSON.parse(fs.readFileSync(p, 'utf8'));
  for (const k of GONE) delete o[k];
  for (const k in K) if (!(k in o)) o[k] = K[k][i];
  fs.writeFileSync(p, JSON.stringify(o, null, 2) + '\n');
}
console.log('ok', Object.keys(K).length);
