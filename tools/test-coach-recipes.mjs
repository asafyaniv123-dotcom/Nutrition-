/* A recipe they made, counted from its own amounts (2 Jan 2027). Asaf's protein pancakes - 2 eggs, 12.5 g flour,
 * 12.5 g protein powder, a level teaspoon of baking powder, 25 ml milk 3%, half a teaspoon each of vanilla and lemon,
 * 25 g sweetener, maple syrup "to serve, optional" - were logged as 612 kcal and 46 g protein. The amounts come to
 * about 261 kcal and 24.5 g. Every recipe here has its figures worked out BY HAND from the reference values
 * (USDA FoodData Central, Israeli labels for milk 3%), so a wrong table or a wrong conversion fails it.
 * Runs through the real /coach handler; only the model's reply is faked - this proves the arithmetic and the
 * send-backs, not what the model reads.
 *
 *   node tools/test-coach-recipes.mjs [worker.js] [index.html]
 */
import fs from 'fs';
import vm from 'vm';
import { pathToFileURL } from 'url';
/* which tool the coach asked for: forced (Sonnet 5) or named in words at the end (the 5.6 models) */
const toolOf = (q) => (q.tool_choice && q.tool_choice.name) || ((JSON.stringify((q.messages.at(-1) || {}).content || '').match(/Answer by calling the (\w+) tool/) || [])[1]) || 'reply';
const here = (p) => new URL(p, import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const W = await import(pathToFileURL(process.argv[2] || here('../push-server/src/worker.js')).href);
const worker = W.default;
const app = fs.readFileSync(process.argv[3] || here('../dev/index.html'), 'utf8');

const kv = new Map();
const env = { AI_KEY: 'x', COACH_DAILY_CAP: 9999, COACH_IP_DAILY_CAP: 9999, SUBS: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); } } };
const PIC = [{ mime: 'image/jpeg', data: 'A'.repeat(800) }];
/* the model's replies, first and after each send-back (the last repeats); what it was told comes back too */
async function coach(body, replies) {
  let n = 0; const told = [];
  globalThis.fetch = async (url, init) => {
    if (!String(url).includes('api.anthropic.com')) return new Response('', { status: 404 });
    const q = JSON.parse(init.body), tool = toolOf(q), last = q.messages.at(-1).content;
    told.push(Array.isArray(last) ? last.map((x) => x.text || x.content || '').join(' ') : String(last));
    const input = tool === 'say' ? { message: 'SAID AGAIN' }
      : Object.assign({ photo_count: '', dish_bread: '', named_foods: [], action: 'add', date: '2027-01-02', message: 'רשמתי' },
        structuredClone(replies[Math.min(n++, replies.length - 1)]));
    return new Response(JSON.stringify({ content: [{ type: 'tool_use', id: 't' + n, name: tool, input }] }), { status: 200 });
  };
  const r = await worker.fetch(new Request('https://w/coach', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(Object.assign({ day: '2027-01-02', lang: 'he', message: 'עשיתי את המתכון הזה ואכלתי אותו', uid: 'test-' + Math.random() }, body)) }), env, { waitUntil: () => {} });
  const o = await r.json();
  return { o, told, it: (o.items || [])[0] || {} };
}
let bad = 0, count = 0;
const ok = (c, what) => { count++; if (!c) bad++; console.log((c ? '  ok   ' : '  FAIL ') + what); };
const line = (name, qty, unit, ref, more) => Object.assign({ name, qty, unit }, ref ? { ref } : {}, more);

/* THE PANCAKES, as the screenshot has them */
const PANCAKE = [
  line('ביצים (מופרדות)', 2, 'piece', 'egg'),
  line('קמח לבן', 12.5, 'g', 'wheat_flour_white'),
  line('אבקת חלבון בטעם טבעי', 12.5, 'g', 'whey_protein_powder'),
  line('אבקת אפייה', 1, 'tsp', 'baking_powder'),
  line('חלב 3%', 25, 'ml', 'milk_3pct'),
  line('תמצית וניל', 0.5, 'tsp', 'vanilla_extract'),
  line('מיץ לימון', 0.5, 'tsp', 'lemon_juice'),
  line('תחליף סוכר', 25, 'g', 'sweetener_zero_kcal'),
  line('סירופ מייפל', 1, 'tbsp', 'maple_syrup', { optional: true }),
];
const dish = (ingredients, more) => [Object.assign({ id: 'r', name: 'פנקייקי חלבון', quantity: 'כל המנה', from_words: true, ingredients }, more)];
/* by hand: eggs 100 g 143 kcal 12.6 g | flour 45.5, 1.29 | powder 47.5, 9.75 | baking powder 4.5 g 2.4 |
   milk 25.75 g 15.45, 0.85 | vanilla 2.2 g 6.3 | lemon 2.6 g 0.6 | sweetener 0 = 260.7 kcal, 24.5 g protein, 14.0 g carbs,
   11.0 g fat, 185 g raw */
let m = await coach({ history_images: [] }, [{ recipe_seen: true, items: dish(PANCAKE) }]);
ok(m.it.calories === 261 && m.it.protein === 24.5 && m.told.length === 1, "ASAF'S PANCAKES, from the recipe's amounts: " + m.it.calories + ' kcal, ' + m.it.protein + ' g (want 261, 24.5; was logged as 612, 46)');
ok(m.it.carbs === 14 && m.it.fat === 11, 'carbs and fat from the same lines: ' + m.it.carbs + ' g, ' + m.it.fat + ' g (want 14, 11)');
const syrup = (m.it.parts || []).find((q) => q.n === 'סירופ מייפל');
ok(syrup && syrup.x === 1 && syrup.k === 0, 'the maple syrup "to serve, optional" is listed and not counted');
ok((m.it.parts || []).length === 9 && m.it.parts[0].g === 100 && m.it.parts[0].k === 143, 'every line comes back for the breakdown, the 2 eggs as 100 g and 143 kcal');
ok(m.it.approx_g === 185 && !m.it.whole_g, 'the weight beside the row is the batch raw: ' + m.it.approx_g + ' g');

/* THE BUG ITSELF: one figure for the whole dish. 300 g x 204 kcal and 15.3 g protein per 100 g is exactly what was
   logged. With recipe_seen it is sent back once for the lines, and the lines decide. */
const GUESS = [{ id: 'r', name: 'פנקייקי חלבון', quantity: 'כל המנה', from_words: true, grams_whole: 300, per_100g: { kcal: 204, protein: 15.3, carbs: 22, fat: 8.8 } }];
m = await coach({}, [{ recipe_seen: true, items: GUESS }, { recipe_seen: true, items: dish(PANCAKE) }]);
ok(m.it.calories === 261 && m.told.length === 2 && /no item carries ingredients/.test(m.told[1]),
  'a whole-dish guess with the recipe in front of it is sent back for the lines: ' + m.it.calories + ' kcal, asked ' + m.told.length + 'x');
m = await coach({}, [{ recipe_seen: false, items: GUESS }]);
ok(m.it.calories === 612 && m.it.protein === 45.9 && m.told.length === 1, 'the same guess without a recipe in sight is the ordinary path, unchanged: ' + m.it.calories + ' kcal');

/* the other option of "25 g sweetener (or any sugar)": sugar adds 25 g x 387 = 96.75 kcal */
m = await coach({}, [{ recipe_seen: true, items: dish(PANCAKE.map((x) => x.ref === 'sweetener_zero_kcal' ? Object.assign({}, x, { name: 'סוכר', ref: 'sugar' }) : x)) }]);
ok(m.it.calories === 357 && m.it.protein === 24.5, 'with real sugar: ' + m.it.calories + ' kcal (want 357)');
/* and the syrup, when they say they used it: 15 ml x 1.32 = 19.8 g x 260 = 51.5 kcal */
m = await coach({}, [{ recipe_seen: true, items: dish(PANCAKE.map((x) => x.optional ? Object.assign({}, x, { optional: false }) : x)) }]);
ok(m.it.calories === 312, 'with the tablespoon of syrup they said they used: ' + m.it.calories + ' kcal (want 312)');
/* 3 of the 10 pancakes */
m = await coach({}, [{ recipe_seen: true, items: dish(PANCAKE, { portion_fraction: 0.3 }) }]);
ok(m.it.calories === 78 && Math.abs(m.it.protein - 7.35) < 0.06 && m.it.approx_g === 56 && m.it.whole_g === 185,
  '3 of the 10 pancakes: ' + m.it.calories + ' kcal, ' + m.it.protein + ' g, ' + m.it.approx_g + ' of ' + m.it.whole_g + ' g (want 78, 7.35, 56 of 185)');

/* OTHER RECIPES, known by hand */
m = await coach({}, [{ recipe_seen: true, items: [{ id: 'o', name: 'שיבולת שועל ללילה', quantity: 'מנה', from_words: true, ingredients: [
  line('שיבולת שועל', 40, 'g', 'oats'), line('חלב 3%', 150, 'ml', 'milk_3pct'), line('בננה', 1, 'piece', 'banana'), line('דבש', 1, 'tsp', 'honey')] }] }]);
ok(m.it.calories === 371 && m.it.protein === 11.7, 'overnight oats (40 g oats, 150 ml milk 3%, a banana, a teaspoon of honey): ' + m.it.calories + ' kcal, ' + m.it.protein + ' g (want 371, 11.7)');
m = await coach({}, [{ recipe_seen: true, items: [{ id: 'e', name: 'חביתה', quantity: 'אחת', from_words: true, ingredients: [
  line('ביצים', 3, 'piece', 'egg'), line('שמן זית', 1, 'tbsp', 'oil')] }] }]);
ok(m.it.calories === 336 && m.it.protein === 18.9, 'an omelette of 3 eggs in a tablespoon of olive oil: ' + m.it.calories + ' kcal, ' + m.it.protein + ' g (want 336, 18.9)');
/* a line the table does not know, with figures of its own: 10 g chia at 486 / 16.5 per 100 g adds 48.6 kcal, 1.65 g */
m = await coach({}, [{ recipe_seen: true, items: dish(PANCAKE.concat([line('צ\'יה', 10, 'g', null, { per_100g: { kcal: 486, protein: 16.5, carbs: 42, fat: 31 } })])) }]);
ok(m.it.calories === 309 && m.it.protein === 26.1, 'a line outside the table, with its own per 100 g: ' + m.it.calories + ' kcal, ' + m.it.protein + ' g (want 309, 26.1)');
/* a line with nothing to work it out from is asked for once more */
m = await coach({}, [{ recipe_seen: true, items: dish(PANCAKE.concat([line('תבלין סודי', 1, 'tsp', null)])) }, { recipe_seen: true, items: dish(PANCAKE) }]);
ok(m.told.length === 2 && /תבלין סודי/.test(m.told[1]) && m.it.calories === 261, 'a line with no ref and no figures is asked for once: asked ' + m.told.length + 'x');
/* figures a per-100 g line cannot have are not believed */
m = await coach({}, [{ recipe_seen: true, items: dish([line('ביצים', 2, 'piece', 'egg'), line('משהו', 50, 'g', null, { per_100g: { kcal: 400, protein: 90, carbs: 40, fat: 10 } })]) },
  { recipe_seen: true, items: dish([line('ביצים', 2, 'piece', 'egg')]) }]);
ok(m.it.calories === 143 && m.told.length === 2, 'more protein, carbs and fat than 100 g can hold is no figure: ' + m.it.calories + ' kcal, asked ' + m.told.length + 'x');
/* and a reply whose words state calories is written again from the code's figures */
m = await coach({}, [{ recipe_seen: true, items: dish(PANCAKE), message: 'רשמתי 612 קק"ל' }]);
ok(m.o.message === 'SAID AGAIN' && /261 kcal/.test(m.told.at(-1)), 'words that state their own figure are written again from the lines: ' + m.o.message);

/* THE APP: the lines are kept with the row and shown under it */
const mem = {};
const A = { Date, Math, JSON, String, Array, _coachKind: '', todayStr: () => '2027-01-02', fmtTime: () => '09:34',
  loadDay: (d) => mem[d] || { meals: [] }, saveDay: (d, v) => { mem[d] = v; }, coachMealOk: () => '', myProdLearn: () => {},
  esc: (s) => String(s).replace(/</g, '&lt;'), nfmt: (n) => String(n), _t: (k, o) => String(k).replace(/\{(\w+)\}/g, (x, y) => (o && y in o ? o[y] : x)),
  document: { documentElement: { dir: 'rtl' } } };
vm.createContext(A);
const cut = (a, b) => app.slice(app.indexOf(a), app.indexOf(b));
vm.runInContext(cut('function fmtGrams(n)', 'function fmtGramsOf(n,t)') + cut('function coachPartsOk(a)', 'function coachKindsHTML(ids)'), A);
m = await coach({}, [{ recipe_seen: true, items: dish(PANCAKE) }]);
const ids = A.coachApply(m.o, '2027-01-02');
const row = mem['2027-01-02'].meals[0];
ok(ids.length === 1 && row.kcal === 261 && row.parts && row.parts.length === 9 && row.parts[8].x === 1, 'the app keeps the lines with the row');
const html = A.coachItemsHTML([row.id], '2027-01-02');
ok(/לפי הרכיבים/.test(html) && /לא נספר: סירופ מייפל/.test(html) && /143 קק"ל/.test(html), 'and shows them under it, the syrup as not counted');
A.coachApply({ action: 'update', items: [{ id: row.id, calories: 130, protein: 12 }] }, '2027-01-02');
ok(!mem['2027-01-02'].meals[0].parts && !/לפי הרכיבים/.test(A.coachItemsHTML([row.id], '2027-01-02')), 'new figures without lines drop the old lines: a breakdown that no longer adds up is not shown');

console.log(bad ? '\n' + bad + ' FAILED' : '\nall ' + count + ' ok');
process.exit(bad ? 1 : 0);
