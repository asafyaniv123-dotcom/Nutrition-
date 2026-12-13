// lang-mealprep-flow-fixes: the new strings of tools/patches/mealprep-flow-fixes.mjs, in every shipped language.
// Run: node tools/lang-mealprep-flow-fixes.mjs
import fs from 'node:fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const K = {
  'לפרק למצרכים': ['Break into ingredients', 'In Zutaten aufteilen', 'Separar en ingredientes', 'Décomposer en ingrédients', 'Dividi in ingredienti', 'Separar em ingredientes', '材料に分ける', '拆成食材', '拆成食材', 'قسّمها إلى مكونات'],
  'בשביל {x}': ['For {x}', 'Für {x}', 'Para {x}', 'Pour {x}', 'Per {x}', 'Para {x}', '{x}用', '做{x}用', '做{x}用', 'من أجل {x}'],
  'לערוך': ['Edit', 'Bearbeiten', 'Editar', 'Modifier', 'Modifica', 'Editar', '編集', '编辑', '編輯', 'تعديل'],
  'המצרכים בשביל {x}:': ['Ingredients for {x}:', 'Zutaten für {x}:', 'Ingredientes para {x}:', 'Ingrédients pour {x} :', 'Ingredienti per {x}:', 'Ingredientes para {x}:', '{x}の材料：', '{x}的食材：', '{x}的食材：', 'مكونات {x}:'],
  'למשל: ביצים, עגבניות, בצל': ['e.g. eggs, tomatoes, onion', 'z. B. Eier, Tomaten, Zwiebel', 'p. ej. huevos, tomates, cebolla', 'ex. : œufs, tomates, oignon', 'es. uova, pomodori, cipolla', 'ex.: ovos, tomates, cebola', '例：卵、トマト、玉ねぎ', '例如：鸡蛋、番茄、洋葱', '例如：雞蛋、番茄、洋蔥', 'مثلًا: بيض، طماطم، بصل'],
};
for (let i = 0; i < L.length; i++) {
  const p = `data/lang/${L[i]}.json`, o = JSON.parse(fs.readFileSync(p, 'utf8'));
  for (const k in K) if (!(k in o)) o[k] = K[k][i];
  fs.writeFileSync(p, JSON.stringify(o, null, 2) + '\n');
}
console.log('ok', Object.keys(K).length);
