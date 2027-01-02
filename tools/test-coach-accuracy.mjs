/* From a label or a sentence to the numbers in the day: every kind of mistake found so far, one row each (28 Dec).
 * The rule (Asaf, 28 Dec: the accuracy must keep improving, for every user): a wrong number somebody reports becomes a
 * row here BEFORE it is fixed, and stays. Runs through the real /coach handler; only the model's reply is faked, so
 * this proves the arithmetic and the send-backs, not what the model reads. That half is the *-live tests.
 *
 *   node tools/test-coach-accuracy.mjs [worker.js] [index.html]
 */
import fs from 'fs';
import vm from 'vm';
import { pathToFileURL } from 'url';
/* which tool the coach asked for: forced (Sonnet 5) or named in words at the end (the 5.6 models) */
const toolOf = (q) => (q.tool_choice && q.tool_choice.name) || ((JSON.stringify((q.messages.at(-1) || {}).content || '').match(/Answer by calling the (\w+) tool/) || [])[1]) || 'reply';
const here = (p) => new URL(p, import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const worker = (await import(pathToFileURL(process.argv[2] || here('../push-server/src/worker.js')).href)).default;
const app = fs.readFileSync(process.argv[3] || here('../dev/index.html'), 'utf8');

const kv = new Map();
const env = { AI_KEY: 'x', COACH_DAILY_CAP: 9999, COACH_IP_DAILY_CAP: 9999, SUBS: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); } } };
const PIC = [{ mime: 'image/jpeg', data: 'A'.repeat(800) }];
let calls = 0;
/* replies: what the model answers, first and then after each send-back (the last one repeats) */
async function coach(body, replies, recheck) {
  calls = 0;
  let n = 0;
  globalThis.fetch = async (url, init) => {
    if (!String(url).includes('api.anthropic.com')) return new Response('', { status: 404 });
    const tool = toolOf(JSON.parse(init.body));
    let input;
    if (tool === 'read_label') input = recheck;
    else if (tool === 'say') input = { message: 'נרשם' };
    else { calls++; input = { photo_count: '', action: 'add', date: '2026-12-28', items: structuredClone(replies[Math.min(n++, replies.length - 1)]), message: 'נרשם' }; }
    return new Response(JSON.stringify({ content: [{ type: 'tool_use', id: 't' + n, name: tool, input }] }), { status: 200 });
  };
  const r = await worker.fetch(new Request('https://w/coach', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(Object.assign({ day: '2026-12-28', lang: 'he', message: '', uid: 'test-' + Math.random() }, body)) }), env, { waitUntil: () => {} });
  return r.json();
}
const row = (label, more) => [Object.assign({ id: 'a', name: 'x', quantity: '1', label }, more)];
const col = (kcal, protein, carbs, fat) => ({ kcal, protein, carbs, fat });
const GO = { id: 'g', name: 'GO תות ובננה', brand: 'Yoplait', per_100g: col(51, 8, 4, 0.5), package_g: 125, unit_g: 0 };
const BAR = { id: 'p', name: 'חטיף', brand: 'X', per_100g: col(400, 20, 40, 16), package_g: 200, unit_g: 50 };

/* what went wrong | the request | the model's replies | kcal, protein | how many times it was asked */
const CASES = [
  ['another flavour of a saved brand: the packet wins', { images: PIC, products: [GO] },
    [row({ per_package: col(125, 20, 6.5, 2), portion_fraction: 1 }, { product_id: 'g', approx_g: 125 })], 125, 20, 1],
  ['kilojoules read as calories: read again', { images: PIC },
    [row({ per_100g: col(1660, 8, 60, 14), portion_g: 50 }), row({ per_100g: col(397, 8, 60, 14), portion_g: 50 })], 199, 4, 2],
  ['more nutrients than food per 100 g: read again', { images: PIC },
    [row({ per_100g: col(449, 80, 44, 18), portion_g: 50 }), row({ per_100g: col(449, 28, 44, 18), portion_g: 50 })], 225, 14, 2],
  ['protein from the next column, calories too low for it: read again', { images: PIC },
    [row({ per_package: col(64, 20, 7, 2), portion_fraction: 1 }), row({ per_package: col(125, 20, 7, 2), portion_fraction: 1 })], 125, 20, 2],
  ['a label that is right is not asked about twice', { images: PIC }, [row({ per_100g: col(95, 12, 2, 5), portion_g: 40 })], 38, 4.8, 1],
  ['alcohol: asked once more, then it stands', { images: PIC }, [row({ per_100g: col(85, 0.1, 2.6, 0), portion_g: 150 })], 128, 0.2, 2],
  ['American label, two servings of 30 g', { images: PIC }, [row({ per_serving: col(120, 3, 15, 5), serving_g: 30, servings_eaten: 2 })], 240, 6, 1],
  ['American label, the whole 240 g bag is not one serving', { images: PIC },
    [row({ per_serving: col(120, 3, 15, 5), serving_g: 30, package_weight_g: 240, portion_fraction: 1 })], 960, 24, 1],
  ['American label, no serving weight, two servings', { images: PIC }, [row({ per_serving: col(120, 3, 15, 5), servings_eaten: 2 })], 240, 6, 1],
  ['a diet drink prints 0: logged, not sent back', { images: PIC }, [row({ per_100g: col(0, 0, 0, 0), portion_g: 330 })], 0, 0, 1],
  ['five calories of rounding between the columns is no disagreement', { images: PIC },
    [row({ per_100g: col(2, 0, 0.4, 0), per_package: col(6, 0, 1.4, 0), package_weight_g: 500, portion_fraction: 1 })], 6, 0, 1],
  ['half of a saved cup is a half, not a quarter', { message: 'גביע', products: [GO] }, [row(undefined, { product_id: 'g', approx_g: 62, portion_fraction: 0.5 })], 32, 5, 1],
  ['a saved product with no grams is one unit of it', { message: 'חטיף', products: [BAR] }, [row(undefined, { product_id: 'p' })], 200, 10, 1],
  ['two units of a saved product', { message: 'חטיף', products: [BAR] }, [row(undefined, { product_id: 'p', portion_fraction: 2 })], 400, 20, 1],
  /* 2 Jan: protein pancakes from a recipe with every amount written, logged as 612 kcal and 46 g protein - one figure for
     the dish. Its lines now decide; the rest of the recipe cases are in test-coach-recipes.mjs */
  ['a recipe with its amounts is counted line by line', { message: 'עשיתי את המתכון הזה ואכלתי אותו' }, [row(undefined, { ingredients: [
    { name: 'ביצים', qty: 2, unit: 'piece', ref: 'egg' }, { name: 'קמח', qty: 12.5, unit: 'g', ref: 'wheat_flour_white' },
    { name: 'אבקת חלבון', qty: 12.5, unit: 'g', ref: 'whey_protein_powder' }, { name: 'אבקת אפייה', qty: 1, unit: 'tsp', ref: 'baking_powder' },
    { name: 'חלב 3%', qty: 25, unit: 'ml', ref: 'milk_3pct' }, { name: 'וניל', qty: 0.5, unit: 'tsp', ref: 'vanilla_extract' },
    { name: 'לימון', qty: 0.5, unit: 'tsp', ref: 'lemon_juice' }, { name: 'תחליף סוכר', qty: 25, unit: 'g', ref: 'sweetener_zero_kcal' },
    { name: 'סירופ מייפל', qty: 1, unit: 'tbsp', ref: 'maple_syrup', optional: true }] })], 261, 24.5, 1],
];
let bad = 0, count = 0;
const ok = (c, what) => { count++; if (!c) bad++; console.log((c ? '  ok   ' : '  FAIL ') + what); };
for (const [what, body, replies, kcal, protein, asked] of CASES) {
  const j = await coach(body, replies), it = (j.items || [])[0] || {};
  ok(it.calories === kcal && it.protein === protein && calls === asked, what + ': ' + it.calories + ' kcal, ' + it.protein + ' g, asked ' + calls + 'x (want ' + kcal + ', ' + protein + ', ' + asked + ')');
}
/* two columns that really disagree are asked about, never logged */
let j = await coach({ images: PIC }, [row({ per_100g: col(449, 28, 44, 18), per_package: col(449, 20, 32, 13), package_weight_g: 72, portion_fraction: 0.5 })]);
ok(j.action === 'none' && !j.items.length, 'columns that disagree: nothing is logged');

/* a mistake somebody pointed out is fixed in the row AND in the saved product, so tomorrow is right too */
const WAS = { id: 'r1', name: 'חטיף', quantity: 'אחד', calories: 225, protein: 10, label: { per_100g: col(449, 20, 44, 18), portion_g: 50 } };
j = await coach({ message: 'טעית', logged: [WAS], dispute: { id: 'r1', said: 'אכלתי אחד', label: WAS.label, image: PIC[0] } }, [[]], { per_100g: col(380, 28, 40, 12), portion_g: 50 });
const store = { my_products: JSON.stringify([{ id: 'p9', name: 'חטיף', brand: 'X', per_100g: col(449, 20, 44, 18), package_g: 0, unit_g: 0 }]) };
const ctx = { localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } }, Date, Math, JSON, String };
vm.createContext(ctx);
vm.runInContext(app.slice(app.indexOf('var MYPROD_KEY'), app.indexOf('function coachApply(j,onDate)')), ctx);
ctx.myProdLearn(j.items);
const P = ctx.myProdForCoach();
ok(j.items[0] && j.items[0].calories === 190, 'a disputed row takes the second reading: ' + (j.items[0] && j.items[0].calories));
ok(P.length === 1 && P[0].id === 'p9' && P[0].per_100g.kcal === 380 && P[0].per_100g.protein === 28, 'and the saved product is corrected, not doubled');

/* WHOLE MEALS (2 Jan). Replies written by hand; `says` is what the model is told when only its words are asked for again.
   ask: [request, the model's replies, each {items, ...}] -> what is logged, and everything the model was told */
async function meal(body, replies) {
  let n = 0; const told = [];
  globalThis.fetch = async (url, init) => {
    if (!String(url).includes('api.anthropic.com')) return new Response('', { status: 404 });
    const q = JSON.parse(init.body), tool = toolOf(q), last = q.messages.at(-1).content;
    told.push(Array.isArray(last) ? last.map((x) => x.text || x.content || '').join(' ') : String(last));
    const input = tool === 'say' ? { message: 'SAID AGAIN' }
      : Object.assign({ photo_count: '', action: 'add', date: '2026-12-31', message: 'FIRST WORDS' }, structuredClone(replies[Math.min(n++, replies.length - 1)]));
    return new Response(JSON.stringify({ content: [{ type: 'tool_use', id: 't' + n, name: tool, input }] }), { status: 200 });
  };
  const r = await worker.fetch(new Request('https://w/coach', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(Object.assign({ day: '2026-12-31', lang: 'he', message: '', uid: 'test-' + Math.random() }, body)) }), env, { waitUntil: () => {} });
  const o = await r.json(); if (!o.items) { console.log('  the handler answered', r.status, JSON.stringify(o).slice(0, 200)); o.items = []; }
  return { o, told, got: (o.items || []).map((x) => x.name + ' ' + x.calories).join(', ') };
}
const food = (name, g, kcal, more) => Object.assign({ id: name, name, quantity: '1', grams_whole: g, per_100g: col(kcal, 10, kcal / 8, kcal / 20 ), from_words: true }, more);
const TUNA = food('טונה בבגט', 120, 150), LETT = food('חסה', 30, 17), BAG = food('בגט', 200, 260, { from_words: false }), PEP = food('פלפל קלוי', 30, 30, { from_words: false });
const ONLY = { images: PIC, message: 'אכלתי במסעדה, לא בדיוק יודעת ערכים, אבל היה בזה רק טונה וחסה' };
const eq = (m, want, what) => ok(m.got === want, what + ': ' + (m.got || 'nothing') + (m.got === want ? '' : '   (want ' + want + ')'));
let m = await meal(ONLY, [{ not_in_words: ['בגט', 'פלפל קלוי'], dish_bread: 'בגט', named_foods: ['טונה', 'חסה'], items: [BAG, TUNA, LETT] }]);
eq(m, 'בגט 520, טונה בבגט 180, חסה 5', 'two baguettes, "only tuna and lettuce": the bread counts and the tuna is not lost');
m = await meal(ONLY, [{ not_in_words: ['בגט', 'פלפל קלוי'], dish_bread: 'בגט', named_foods: ['טונה', 'חסה'], items: [BAG, TUNA, LETT, PEP] }]);
eq(m, 'בגט 520, טונה בבגט 180, חסה 5', 'the pepper nobody named is still only asked about');
m = await meal(ONLY, [{ not_in_words: ['בגט'], dish_bread: '', named_foods: ['טונה', 'חסה'], items: [TUNA, LETT] }]);
eq(m, 'טונה בבגט 180, חסה 5', 'bread the model only asks about does not take the tuna with it');
m = await meal(ONLY, [{ dish_bread: 'בגט', named_foods: ['טונה', 'חסה'], items: [LETT] }, { dish_bread: 'בגט', named_foods: ['טונה', 'חסה'], items: [BAG, food('טונה', 120, 150), LETT] }]);
ok(m.got === 'בגט 520, טונה 180, חסה 5' && m.told.length === 2 && /טונה, בגט/.test(m.told[1]), 'a reply that left them out is asked for them: ' + m.got);
m = await meal(ONLY, [{ dish_bread: '', named_foods: ['טונה', 'חסה'], items: [LETT] }]);
ok(m.got === 'חסה 5' && m.o.message === 'SAID AGAIN' && /ONLY חסה\. Not logged: טונה/.test(m.told.at(-1)), 'and if it is still missing, the words claim only what was logged');
m = await meal({ images: PIC, message: 'שתיתי קפה ואכלתי טוסט' }, [{ dish_bread: '', named_foods: ['קפה', 'טוסט'], items: [food('אספרסו', 30, 9), food('טוסט', 100, 280)] }]);
ok(m.told.length === 1 && m.o.items.length === 2, 'another name for the same drink is not a loss: asked ' + m.told.length + 'x');

/* "like yesterday": yesterday's rows reach the model, and come back as they were */
const DAY = (date, items) => ({ date, items });
const BUN = { name: 'לחמנייה מחיטה מלאה עם גבינה', quantity: 'אחת', meal: 'breakfast', time: '08:20', g: 110, calories: 305, protein: 14.2, carbs: 38, fat: 9.5 };
const EARLIER = [DAY('2026-12-30', [BUN, { name: 'פסטה', quantity: 'צלחת', meal: 'lunch', time: '13:10', g: 300, calories: 480, protein: 15, carbs: 80, fat: 9 }])];
const SAME = { images: PIC, message: 'כמו אתמול', now_time: '08:16', earlier: EARLIER };
m = await meal(SAME, [{ dish_bread: '', named_foods: [], not_in_words: ['לחמנייה'], items: [{ id: 'e1.1', name: 'לחמנייה', quantity: '1', same_as: 'e1.1', calories: 999 }] }]);
ok(/EARLIER DAYS/.test(m.told[0]) && /e1\.1/.test(m.told[0]) && /305/.test(m.told[0]), "yesterday's rows are in what the model reads");
let w = m.o.items[0] || {};
ok(m.told.length === 1 && w.calories === 305 && w.protein === 14.2 && w.approx_g === 110 && w.name === BUN.name && w.id !== 'e1.1', '"like yesterday" with a photo of the bun: ' + m.got + ', ' + w.protein + ' g, asked ' + m.told.length + 'x');
m = await meal(SAME, [{ dish_bread: '', named_foods: [], items: [{ id: 'a', name: 'x', quantity: 'חצי', same_as: 'e1.1', portion_fraction: 0.5 }] }]);
ok(m.o.items[0] && m.o.items[0].calories === 153, 'half of it: ' + m.got);
m = await meal(SAME, [{ dish_bread: '', named_foods: [], items: [Object.assign(food('לחמנייה', 100, 270, { from_words: false }), { same_as: 'e9.9' })] }]);
eq(m, 'לחמנייה 270', 'a ref that does not exist: the photo is logged, and words that name no food do not hold it back');

/* and the app itself: what it sends, and the copy it makes alone when there is no photo */
const mem = {}, dayOf = (k) => 'nut_' + k;
const A = { Date, Math, JSON, String, RegExp, localStorage: { getItem: () => null, setItem() {} }, _coachKind: '',
  todayStr: () => '2026-12-31', dayShift: (n) => new Date(Date.UTC(2026, 11, 31 + n)).toISOString().slice(0, 10), appNow: () => new Date(2026, 11, 31, 8, 16), fmtTime: () => '08:16',
  loadDay: (k) => mem[dayOf(k)] || { meals: [] }, loadCoach: () => ({ turns: A.turns }), turns: [] };
vm.createContext(A);
const cut = (a, b) => app.slice(app.indexOf(a), app.indexOf(b));
vm.runInContext(cut('var MEAL_KINDS=[', 'function mealKindLabel(k)') + cut('function kindFromTime(time)', 'function mealIcon(m)') + cut('var MR_SLOTS={', '/* the copy itself, and the two turns'), A);
mem[dayOf('2026-12-30')] = { meals: [{ name: BUN.name, amount: 'אחת', kcal: 305, p: 14.2, c: 38, f: 9.5, g: 110, time: '08:20' }] };
mem[dayOf('2026-12-28')] = { meals: [{ name: 'דג', kcal: 200, time: '19:00' }] };
const copy = (t) => { const r = A.mrSure && A.mrSure(A.mrParse(t)); return r ? r.slot + ' -' + r.back : 'the coach'; };
for (const [t, want] of [['כמו אתמול', 'breakfast -1'], ['same as yesterday', 'breakfast -1'], ['ארוחת צהריים כמו אתמול', 'lunch -1'], ['כמו אתמול בלי הגבינה', 'the coach'], ['כמו שלשום', 'the coach']])
  ok(copy(t) === want, '"' + t + '" at 08:16: ' + copy(t));
A.turns = [{ role: 'assistant', text: 'כמה שמן היה?' }];
ok(copy('כמו אתמול') === 'the coach', 'an answer to a question the coach asked is not a meal');
const sent = (t) => A.coachEarlier ? A.coachEarlier('2026-12-31', t).map((d) => d.date.slice(5) + ':' + d.items.length).join(' ') : '';
ok(sent('אכלתי ביצה') === '12-30:1' && sent('כמו ביום שני') === '12-30:1 12-28:1', 'yesterday always goes along, and the week when the words look back: ' + sent('כמו ביום שני'));

console.log(bad ? '\n' + bad + ' FAILED' : '\nall ' + count + ' ok');
process.exit(bad ? 1 : 0);
