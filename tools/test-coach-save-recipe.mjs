/* A recipe kept from the coach (2 Jan 2027). Asaf: when someone sends a recipe and tells the coach to keep it in
 * their recipes, it should do that. The case is his protein pancakes (10 pancakes): 2 eggs, 12.5 g flour, 12.5 g
 * protein powder, a level teaspoon of baking powder, 25 ml milk 3%, half a teaspoon each of vanilla and lemon,
 * 25 g sweetener, maple syrup "to serve, optional". By hand the batch is 261 kcal and 24.5 g protein
 * (see test-coach-recipes.mjs). Runs through the real /coach handler and the app's own save; only the model's
 * reply is faked - this proves the shape, the count and the save, not what the model reads.
 *
 *   node tools/test-coach-save-recipe.mjs [worker.js] [index.html]
 */
import fs from 'fs';
import vm from 'vm';
import { pathToFileURL } from 'url';
const toolOf = (q) => (q.tool_choice && q.tool_choice.name) || ((JSON.stringify((q.messages.at(-1) || {}).content || '').match(/Answer by calling the (\w+) tool/) || [])[1]) || 'reply';
const here = (p) => new URL(p, import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const worker = (await import(pathToFileURL(process.argv[2] || here('../push-server/src/worker.js')).href)).default;
const app = fs.readFileSync(process.argv[3] || here('../dev/index.html'), 'utf8');

const kv = new Map();
const env = { AI_KEY: 'x', COACH_DAILY_CAP: 9999, COACH_IP_DAILY_CAP: 9999, SUBS: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); } } };
async function coach(body, replies) {
  let n = 0; const told = [], sent = [];
  globalThis.fetch = async (url, init) => {
    if (!String(url).includes('api.anthropic.com')) return new Response('', { status: 404 });
    const q = JSON.parse(init.body), tool = toolOf(q), last = q.messages.at(-1).content;
    sent.push(q);
    told.push(Array.isArray(last) ? last.map((x) => x.text || x.content || '').join(' ') : String(last));
    const input = tool === 'say' ? { message: 'SAID AGAIN' }
      : Object.assign({ photo_count: '1', dish_bread: '', named_foods: [], recipe_seen: false, action: 'none', date: '2027-01-02', items: [], message: 'שמרתי במתכונים שלך' },
        structuredClone(replies[Math.min(n++, replies.length - 1)]));
    return new Response(JSON.stringify({ content: [{ type: 'tool_use', id: 't' + n, name: tool, input }] }), { status: 200 });
  };
  const r = await worker.fetch(new Request('https://w/coach', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(Object.assign({ day: '2027-01-02', lang: 'he', message: 'תשמור לי את זה במתכונים', uid: 'test-' + Math.random(),
      images: [{ mime: 'image/jpeg', data: 'A'.repeat(800) }] }, body)) }), env, { waitUntil: () => {} });
  return { o: await r.json(), told, sent };
}
let bad = 0, count = 0;
const ok = (c, what) => { count++; if (!c) bad++; console.log((c ? '  ok   ' : '  FAIL ') + what); };
const line = (name, qty, unit, ref, more) => Object.assign({ name, qty, unit }, ref ? { ref } : {}, more);

/* THE SCREENSHOT, as the model should write it back */
const SAVE = {
  title: 'פנקייקי חלבון', emoji: '🥞', cat: 'breakfast', time: 20, serves: 0,
  ingredients: [{ group: '', items: ['2 ביצים (מופרדות לחלמונים וחלבונים)', '12.5 גרם קמח לבן', '12.5 גרם אבקת חלבון בטעם טבעי',
    'כפית שטוחה אבקת אפייה', '25 מ"ל חלב 3%', 'חצי כפית תמצית וניל', 'חצי כפית מיץ לימון', '25 גרם תחליף סוכר (או כל סוכר שאתם רוצים)',
    'להגשה, לא חובה: סירופ מייפל'] }],
  steps: [{ group: '', items: ['בקערה מערבבים את החלמונים, אבקת החלבון, הקמח, אבקת האפייה, החלב ותמצית הווניל עד שזה חלק.',
    'במיקסר מקציפים את החלבונים עם מיץ הלימון, ותוך כדי מוסיפים את תחליף הסוכר בהדרגה עד לקציפה יציבה.',
    'מוסיפים שליש מהמרנג לתערובת החלמונים ומערבבים בעדינות, וממשיכים שליש ועוד שליש עד שהכול מאוחד.',
    'מחממים מחבת על חום בינוני ומשמנים קצת. שמים כף של תערובת, ועוד כף מעליה.',
    'סוגרים עם מכסה, אחרי כ-5 דקות הופכים, ועוד כ-5 דקות וזה מוכן.'] }],
  tags: ['חלבון', 'בוקר'], notes: 'יוצא כ-10 פנקייקים.',
  lines: [
    line('ביצים', 2, 'piece', 'egg'),
    line('קמח לבן', 12.5, 'g', 'wheat_flour_white'),
    line('אבקת חלבון בטעם טבעי', 12.5, 'g', 'whey_protein_powder'),
    line('אבקת אפייה', 1, 'tsp', 'baking_powder'),
    line('חלב 3%', 25, 'ml', 'milk_3pct'),
    line('תמצית וניל', 0.5, 'tsp', 'vanilla_extract'),
    line('מיץ לימון', 0.5, 'tsp', 'lemon_juice'),
    line('תחליף סוכר', 25, 'g', 'sweetener_zero_kcal'),
    line('סירופ מייפל', 1, 'tbsp', 'maple_syrup', { optional: true }),
  ],
};

/* THE SERVER */
let m = await coach({}, [{ recipe_save: SAVE }]);
const rs = m.o.recipe_save || {};
ok(m.o.ok && m.o.action === 'none' && !(m.o.items || []).length, 'saving is not eating: nothing logged - action ' + m.o.action);
ok(rs.title === 'פנקייקי חלבון' && rs.cat === 'breakfast' && rs.ingredients[0].items.length === 9 && rs.steps[0].items.length === 5,
  'the whole recipe comes back in the book\'s shape: 9 lines, 5 steps');
ok(rs.ingredients[0].items[8] === 'להגשה, לא חובה: סירופ מייפל', 'the optional line is kept in the recipe as written');
ok(rs.nutri && rs.nutri.kcal === 261 && rs.nutri.p === 24.5 && rs.nutri.c === 14 && rs.nutri.f === 11,
  'the batch is counted line by line: ' + (rs.nutri && rs.nutri.kcal) + ' kcal, ' + (rs.nutri && rs.nutri.p) + ' g protein (want 261, 24.5)');
ok(rs.parts && rs.parts.length === 9 && rs.parts[8].x === 1, 'the syrup is listed and not counted');
ok(m.told.length === 1, 'one model call');
const tool = m.sent[0].tools.find((t) => t.name === 'reply');
ok(tool.input_schema.properties.recipe_save && /Saving a recipe to their recipes/.test(m.sent[0].system[0].text), 'the model is told how, and has the field');
ok(JSON.stringify(tool.input_schema.properties.items.items.properties.ingredients.items) === JSON.stringify(tool.input_schema.properties.recipe_save.properties.lines.items),
  'a saved recipe\'s lines are the same shape as a dish\'s ingredients');

/* a line with nothing to count from is asked for once, and the recipe comes back whole */
m = await coach({}, [{ recipe_save: Object.assign({}, SAVE, { lines: SAVE.lines.concat([line('תבלין סודי', 1, 'tsp', null)]) }) }, { recipe_save: SAVE }]);
ok(m.told.length === 2 && /תבלין סודי/.test(m.told[1]) && /recipe_save again/.test(m.told[1]) && m.o.recipe_save && m.o.recipe_save.nutri.kcal === 261,
  'a line with no ref and no figures is asked for once: asked ' + m.told.length + 'x');
/* a send-back about something else that leaves it out does not lose it */
m = await coach({}, [{ recipe_save: Object.assign({}, SAVE, { lines: SAVE.lines.concat([line('תבלין סודי', 1, 'tsp', null)]) }) }, { message: 'שמרתי' }]);
ok(m.told.length === 2 && m.o.recipe_save && m.o.recipe_save.title === 'פנקייקי חלבון' && m.o.recipe_save.nutri.kcal === 261,
  'a send-back answered without it keeps the first one');
/* saved and eaten: both */
m = await coach({ message: 'הכנתי ואכלתי, ותשמור במתכונים' }, [{ recipe_save: SAVE, recipe_seen: true, action: 'add',
  items: [{ id: 'r', name: 'פנקייקי חלבון', quantity: 'כל המנה', from_words: true, ingredients: SAVE.lines }] }]);
ok(m.o.action === 'add' && m.o.items[0].calories === 261 && m.o.recipe_save && m.o.recipe_save.nutri.kcal === 261, 'made, eaten and kept: logged at 261 and saved');
/* nothing to keep */
m = await coach({}, [{ message: 'לא רואה מתכון' }]);
ok(m.o.recipe_save === null, 'no recipe in the reply, nothing to save');
m = await coach({}, [{ recipe_save: { title: 'ריק', ingredients: [], steps: [], lines: [] } }]);
ok(m.o.recipe_save === null, 'a recipe with no ingredients is not saved');

/* THE APP: into the recipe book, counted once */
const store = {};
const A = { Date, Math, JSON, String, Array, Number, isFinite,
  localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } } };
vm.createContext(A);
const cut = (a, b) => app.slice(app.indexOf(a), app.indexOf(b));
vm.runInContext('var RBX_KEY,RBX_OLD,RBX_CATS;' + cut("RBX_KEY='recipes'", 'function rbxCatName(k)') + cut('function rbxGroups(text)', '/* TWO EXAMPLES, while the box is empty') +
  cut('function rbxSig(r)', 'function rbxNutAny(r)'), A);
m = await coach({}, [{ recipe_save: SAVE }]);
const rec = A.coachRecipeSave(m.o.recipe_save);
const book = JSON.parse(store.recipes || '[]');
ok(rec && book.length === 1 && book[0].title === 'פנקייקי חלבון' && book[0].ingredients[0].items.length === 9 && book[0].steps[0].items.length === 5,
  'the recipe is in the book, every line and step');
ok(book[0].nutri && book[0].nutri.kcal === 261 && book[0].nutri.p === 24.5 && book[0].nutri.sig === A.rbxSig(book[0]),
  'with its count kept against its lines, so the book does not count it again');
A.coachRecipeSave(m.o.recipe_save);
ok(JSON.parse(store.recipes).length === 1, 'the same recipe sent twice is kept once');
ok(A.coachRecipeSave(null) === null && A.coachRecipeSave({ title: 'x', ingredients: [] }) === null, 'nothing to keep, nothing saved');

console.log(bad ? '\n' + bad + ' FAILED' : '\nall ' + count + ' ok');
process.exit(bad ? 1 : 0);
