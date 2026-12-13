// lang-mealprep-stars-products: the strings of the stars, the products door and the product sheet
// (tools/patches/mealprep-stars-products.mjs), in every shipped language. None addresses her by gender,
// so he-f and he-x are untouched. Adds only keys that are missing.
// Run: node tools/lang-mealprep-stars-products.mjs
import fs from 'node:fs';
const K = ['{n} קק"ל ל-{w}', 'גודל אריזה', 'חסר שם למוצר', 'לא הצלחתי לקרוא את התווית. אפשר לכתוב את הערכים ביד.',
  'למחוק את המוצר?', 'לקרוא מהתווית', 'מוצר חדש', 'מוצר ששווה לזכור', 'מוצרים',
  'עוד אין כאן מוצרים. מוצר שמצלמים נשמר כאן.', 'ערכים ל-{w}', 'צילום אחד, כדי לקנות אותו שוב', 'קוראת את התווית…'];
const T = {
  en: ['{n} kcal per {w}', 'Package size', 'The product needs a name', 'I couldn’t read the label. You can type the values in.',
    'Delete this product?', 'Read from the label', 'New product', 'A product worth remembering', 'Products',
    'No products here yet. A product you photograph is saved here.', 'Values per {w}', 'One photo, so you can buy it again', 'Reading the label…'],
  de: ['{n} kcal je {w}', 'Packungsgröße', 'Das Produkt braucht einen Namen', 'Ich konnte das Etikett nicht lesen. Du kannst die Werte selbst eintragen.',
    'Dieses Produkt löschen?', 'Vom Etikett lesen', 'Neues Produkt', 'Ein Produkt, das man sich merkt', 'Produkte',
    'Hier sind noch keine Produkte. Ein Produkt, das du fotografierst, wird hier gespeichert.', 'Werte je {w}', 'Ein Foto, damit du es wieder kaufen kannst', 'Etikett wird gelesen…'],
  es: ['{n} kcal por {w}', 'Tamaño del envase', 'El producto necesita un nombre', 'No pude leer la etiqueta. Puedes escribir los valores a mano.',
    '¿Eliminar este producto?', 'Leer de la etiqueta', 'Producto nuevo', 'Un producto que vale la pena recordar', 'Productos',
    'Aún no hay productos. Un producto que fotografías se guarda aquí.', 'Valores por {w}', 'Una foto, para volver a comprarlo', 'Leyendo la etiqueta…'],
  fr: ['{n} kcal pour {w}', 'Taille de l’emballage', 'Le produit a besoin d’un nom', 'Je n’ai pas pu lire l’étiquette. Tu peux saisir les valeurs à la main.',
    'Supprimer ce produit ?', 'Lire l’étiquette', 'Nouveau produit', 'Un produit à retenir', 'Produits',
    'Pas encore de produits ici. Un produit que tu photographies est enregistré ici.', 'Valeurs pour {w}', 'Une photo, pour le racheter', 'Lecture de l’étiquette…'],
  it: ['{n} kcal per {w}', 'Dimensione della confezione', 'Il prodotto ha bisogno di un nome', 'Non è stato possibile leggere l’etichetta. Puoi scrivere i valori a mano.',
    'Eliminare questo prodotto?', 'Leggi dall’etichetta', 'Nuovo prodotto', 'Un prodotto da ricordare', 'Prodotti',
    'Ancora nessun prodotto qui. Un prodotto che fotografi viene salvato qui.', 'Valori per {w}', 'Una foto, per ricomprarlo', 'Lettura dell’etichetta…'],
  pt: ['{n} kcal por {w}', 'Tamanho da embalagem', 'O produto precisa de um nome', 'Não consegui ler o rótulo. Você pode digitar os valores.',
    'Excluir este produto?', 'Ler do rótulo', 'Novo produto', 'Um produto que vale lembrar', 'Produtos',
    'Ainda não há produtos aqui. Um produto que você fotografa fica salvo aqui.', 'Valores por {w}', 'Uma foto, para comprar de novo', 'Lendo o rótulo…'],
  ja: ['{w}あたり{n}kcal', '内容量', '商品名が必要です', 'ラベルを読み取れませんでした。値は手で入力できます。',
    'この商品を削除しますか？', 'ラベルから読み取る', '新しい商品', '覚えておきたい商品', '商品',
    'まだ商品はありません。撮影した商品はここに保存されます。', '{w}あたりの値', '写真を一枚。また買えるように', 'ラベルを読み取り中…'],
  'zh-Hans': ['每{w} {n} 千卡', '包装规格', '商品需要一个名称', '没能读出标签。可以手动填写数值。',
    '删除这个商品？', '从标签读取', '新商品', '值得记住的商品', '商品',
    '这里还没有商品。拍下的商品会保存在这里。', '每{w}的数值', '拍一张照片，下次就能再买', '正在读取标签…'],
  'zh-Hant': ['每{w} {n} 大卡', '包裝規格', '商品需要一個名稱', '沒能讀出標籤。可以手動填寫數值。',
    '刪除這個商品？', '從標籤讀取', '新商品', '值得記住的商品', '商品',
    '這裡還沒有商品。拍下的商品會儲存在這裡。', '每{w}的數值', '拍一張照片，下次就能再買', '正在讀取標籤…'],
  ar: ['{n} سعرة لكل {w}', 'حجم العبوة', 'المنتج يحتاج إلى اسم', 'لم أتمكن من قراءة الملصق. يمكنك كتابة القيم يدويًا.',
    'حذف هذا المنتج؟', 'القراءة من الملصق', 'منتج جديد', 'منتج يستحق التذكّر', 'المنتجات',
    'لا توجد منتجات هنا بعد. المنتج الذي تصوّره يُحفظ هنا.', 'القيم لكل {w}', 'صورة واحدة، لتشتريه مرة أخرى', 'جارٍ قراءة الملصق…'],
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
