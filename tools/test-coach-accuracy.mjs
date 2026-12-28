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
const here = (p) => new URL(p, import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const worker = (await import(pathToFileURL(process.argv[2] || here('../push-server/src/worker.js')).href)).default;
const app = fs.readFileSync(process.argv[3] || here('../dev/index.html'), 'utf8');

const kv = new Map();
const env = { AI_KEY: 'x', SUBS: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); } } };
const PIC = [{ mime: 'image/jpeg', data: 'A'.repeat(800) }];
let calls = 0;
/* replies: what the model answers, first and then after each send-back (the last one repeats) */
async function coach(body, replies, recheck) {
  calls = 0;
  let n = 0;
  globalThis.fetch = async (url, init) => {
    if (!String(url).includes('api.anthropic.com')) return new Response('', { status: 404 });
    const tool = JSON.parse(init.body).tool_choice.name;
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
];
let bad = 0;
const ok = (c, what) => { if (!c) bad++; console.log((c ? '  ok   ' : '  FAIL ') + what); };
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

console.log(bad ? '\n' + bad + ' FAILED' : '\nall ' + (CASES.length + 3) + ' ok');
process.exit(bad ? 1 : 0);
