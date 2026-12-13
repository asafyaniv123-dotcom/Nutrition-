// lang-mealprep-values-shop: the strings of how-much-you'll-eat and the shopping list
// (tools/patches/mealprep-values-shop.mjs), in every shipped language; he-f and he-x for the one that
// addresses her. Adds only keys that are missing, and drops the one the patch retired.
// Run: node tools/lang-mealprep-values-shop.mjs
import fs from 'node:fs';
const K = ['{day} · מה שתוכנן, מול היעד', '{n} כבר בבית', '{n} פריטים',
  'אפשר להוסיף לאחת הארוחות מקור חלבון, כמו יוגורט, ביצים או קטניות.', 'ביום הזה עוד לא תוכנן כלום.',
  'החלקה על פריט מסמנת שיש אותו בבית', 'הרשימה הועתקה', 'חלק מהארוחות עוד בלי ערכים, אז המספר נמוך מהאמת.',
  'יש בבית', 'כמה תאכל', 'לא להציג לי את המסך הזה', 'להוסיף פריט', 'להציג שוב את הערכים מראש', 'לרשימת הקניות',
  'מעט חלבון ב{days}', 'מתוך {n} קק"ל', 'עוד אין מה לקנות: השבוע ריק.', 'רשימת קניות', 'שיתוף', 'שם הפריט'];
const T = {
  en: ['{day} · what’s planned, against your target', { one: '{n} already at home', other: '{n} already at home' }, { one: '{n} item', other: '{n} items' },
    'You could add a protein source to one of the meals, like yogurt, eggs or legumes.', 'Nothing planned for this day yet.',
    'Swipe an item to mark it as already at home', 'List copied', 'Some meals have no values yet, so the number is lower than it will be.',
    'At home', 'How much you’ll eat', 'Don’t show me this screen', 'Add an item', 'Show the values ahead of time again', 'To the shopping list',
    'Little protein on {days}', 'of {n} kcal', 'Nothing to buy yet: the week is empty.', 'Shopping list', 'Share', 'Item name'],
  de: ['{day} · was geplant ist, im Vergleich zu deinem Ziel', { one: '{n} schon zu Hause', other: '{n} schon zu Hause' }, { one: '{n} Artikel', other: '{n} Artikel' },
    'Du könntest einer Mahlzeit eine Eiweißquelle hinzufügen, etwa Joghurt, Eier oder Hülsenfrüchte.', 'Für diesen Tag ist noch nichts geplant.',
    'Wisch über einen Artikel, um ihn als schon zu Hause zu markieren', 'Liste kopiert', 'Einige Mahlzeiten haben noch keine Werte, darum ist die Zahl zu niedrig.',
    'Zu Hause', 'Wie viel du isst', 'Diesen Bildschirm nicht mehr zeigen', 'Artikel hinzufügen', 'Die Werte im Voraus wieder zeigen', 'Zur Einkaufsliste',
    'Wenig Eiweiß am {days}', 'von {n} kcal', 'Noch nichts zu kaufen: die Woche ist leer.', 'Einkaufsliste', 'Teilen', 'Name des Artikels'],
  es: ['{day} · lo planeado, frente a tu objetivo', { one: '{n} ya en casa', other: '{n} ya en casa' }, { one: '{n} artículo', other: '{n} artículos' },
    'Podrías añadir una fuente de proteína a alguna comida, como yogur, huevos o legumbres.', 'Todavía no hay nada planeado para este día.',
    'Desliza un artículo para marcar que ya lo tienes en casa', 'Lista copiada', 'Algunas comidas aún no tienen valores, así que el número es más bajo de lo real.',
    'En casa', 'Cuánto vas a comer', 'No mostrarme esta pantalla', 'Añadir un artículo', 'Volver a mostrar los valores por adelantado', 'A la lista de la compra',
    'Poca proteína el {days}', 'de {n} kcal', 'Aún no hay nada que comprar: la semana está vacía.', 'Lista de la compra', 'Compartir', 'Nombre del artículo'],
  fr: ['{day} · ce qui est prévu, face à ton objectif', { one: '{n} déjà à la maison', other: '{n} déjà à la maison' }, { one: '{n} article', other: '{n} articles' },
    'Tu pourrais ajouter une source de protéines à l’un des repas, comme du yaourt, des œufs ou des légumineuses.', 'Rien de prévu pour ce jour pour l’instant.',
    'Glisse un article pour indiquer que tu l’as déjà à la maison', 'Liste copiée', 'Certains repas n’ont pas encore de valeurs, donc le chiffre est plus bas que la réalité.',
    'À la maison', 'Combien tu vas manger', 'Ne plus me montrer cet écran', 'Ajouter un article', 'Montrer à nouveau les valeurs à l’avance', 'Vers la liste de courses',
    'Peu de protéines {days}', 'sur {n} kcal', 'Rien à acheter pour l’instant : la semaine est vide.', 'Liste de courses', 'Partager', 'Nom de l’article'],
  it: ['{day} · cosa è previsto, rispetto al tuo obiettivo', { one: '{n} già a casa', other: '{n} già a casa' }, { one: '{n} articolo', other: '{n} articoli' },
    'Potresti aggiungere una fonte di proteine a uno dei pasti, come yogurt, uova o legumi.', 'Per questo giorno non è ancora previsto nulla.',
    'Scorri su un articolo per segnare che ce l’hai già a casa', 'Lista copiata', 'Alcuni pasti non hanno ancora valori, quindi il numero è più basso del reale.',
    'A casa', 'Quanto mangerai', 'Non mostrarmi questa schermata', 'Aggiungi un articolo', 'Mostra di nuovo i valori in anticipo', 'Alla lista della spesa',
    'Poche proteine {days}', 'su {n} kcal', 'Ancora niente da comprare: la settimana è vuota.', 'Lista della spesa', 'Condividi', 'Nome dell’articolo'],
  pt: ['{day} · o que está planejado, comparado à sua meta', { one: '{n} já em casa', other: '{n} já em casa' }, { one: '{n} item', other: '{n} itens' },
    'Você poderia acrescentar uma fonte de proteína a uma das refeições, como iogurte, ovos ou leguminosas.', 'Ainda não há nada planejado para este dia.',
    'Deslize um item para marcar que já está em casa', 'Lista copiada', 'Algumas refeições ainda não têm valores, então o número está abaixo do real.',
    'Em casa', 'Quanto você vai comer', 'Não me mostrar esta tela', 'Adicionar um item', 'Mostrar de novo os valores com antecedência', 'Para a lista de compras',
    'Pouca proteína {days}', 'de {n} kcal', 'Ainda não há nada para comprar: a semana está vazia.', 'Lista de compras', 'Compartilhar', 'Nome do item'],
  ja: ['{day}・予定した分と目標', { other: '{n}点は家にある' }, { other: '{n}点' },
    'どれかの食事にヨーグルト、卵、豆類などのたんぱく源を足してもよさそうです。', 'この日はまだ何も予定していません。',
    '品目をスワイプすると「家にある」になります', 'リストをコピーしました', 'まだ栄養値のない食事があるので、実際より少なく表示されています。',
    '家にある', 'どれくらい食べるか', 'この画面を表示しない', '品目を追加', '栄養値の見通しをまた表示する', '買い物リストへ',
    '{days}はたんぱく質が少なめ', '{n} kcal中', 'まだ買うものはありません。今週は空です。', '買い物リスト', '共有', '品目名'],
  'zh-Hans': ['{day} · 计划的量，对照你的目标', { other: '{n} 样家里已有' }, { other: '{n} 样' },
    '可以在某一餐里加点蛋白质，比如酸奶、鸡蛋或豆类。', '这一天还没有任何计划。',
    '滑动某一项，标记为家里已有', '清单已复制', '有些餐还没有营养数值，所以数字比实际低。',
    '家里有', '你会吃多少', '不再显示这个页面', '添加一项', '重新显示提前的营养数值', '去购物清单',
    '{days}蛋白质偏少', '共 {n} 千卡', '还没有要买的：这周是空的。', '购物清单', '分享', '名称'],
  'zh-Hant': ['{day} · 計畫的量，對照你的目標', { other: '{n} 樣家裡已有' }, { other: '{n} 樣' },
    '可以在某一餐裡加點蛋白質，比如優格、雞蛋或豆類。', '這一天還沒有任何計畫。',
    '滑動某一項，標記為家裡已有', '清單已複製', '有些餐還沒有營養數值，所以數字比實際低。',
    '家裡有', '你會吃多少', '不再顯示這個頁面', '新增一項', '重新顯示提前的營養數值', '前往購物清單',
    '{days}蛋白質偏少', '共 {n} 大卡', '還沒有要買的：這週是空的。', '購物清單', '分享', '名稱'],
  ar: ['{day} · المخطط له مقارنةً بهدفك',
    { zero: 'لا شيء في البيت', one: 'واحد موجود في البيت', two: 'اثنان موجودان في البيت', few: '{n} موجودة في البيت', many: '{n} موجودًا في البيت', other: '{n} موجود في البيت' },
    { zero: 'لا عناصر', one: 'عنصر واحد', two: 'عنصران', few: '{n} عناصر', many: '{n} عنصرًا', other: '{n} عنصر' },
    'يمكنك إضافة مصدر بروتين إلى إحدى الوجبات، مثل اللبن أو البيض أو البقوليات.', 'لا شيء مخطط لهذا اليوم بعد.',
    'اسحب عنصرًا لتحديد أنه موجود في البيت', 'تم نسخ القائمة', 'بعض الوجبات بلا قيم بعد، لذا الرقم أقل من الحقيقي.',
    'في البيت', 'كم ستأكل', 'لا تعرض لي هذه الشاشة', 'إضافة عنصر', 'عرض القيم مسبقًا مرة أخرى', 'إلى قائمة التسوّق',
    'بروتين قليل يوم {days}', 'من {n} سعرة', 'لا شيء للشراء بعد: الأسبوع فارغ.', 'قائمة التسوّق', 'مشاركة', 'اسم العنصر'],
};
const HEF = { 'כמה תאכל': 'כמה תאכלי' };
const HEX = { 'כמה תאכל': 'כמה תאכלו' };
const GONE = ['התפריט נשמר'];
function merge(path, add) {
  const o = JSON.parse(fs.readFileSync(path, 'utf8')); let n = 0;
  for (const g of GONE) if (g in o) { delete o[g]; n--; }
  for (const k in add) if (!(k in o)) { o[k] = add[k]; n++; }
  fs.writeFileSync(path, JSON.stringify(o, null, 2) + '\n'); return n;
}
for (const l in T) {
  if (T[l].length !== K.length) throw new Error(l + ' has ' + T[l].length);
  const add = {}; K.forEach((k, i) => { add[k] = T[l][i]; });
  console.log(l, merge(`data/lang/${l}.json`, add));
}
console.log('he-f', merge('data/he-f.json', HEF), 'he-x', merge('data/he-x.json', HEX));
