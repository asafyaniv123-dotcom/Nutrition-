/* Which model logs food most accurately, and at what cost (2 Jan 2027). Meals whose figures are known, sent to the LIVE
 * /coach, once per model; each logged total is compared with the known one. Every model call is paid by the app's own key,
 * so the run keeps a running total from the tokens each answer reports and stops before the next meal could take it past
 * the budget (default $3).
 *
 * The known figures: the pancake and the oats from the recipe table in push-server/src/recipe.js (USDA FoodData Central),
 * the rest from USDA FoodData Central or the figures the coach prompt already fixes (egg L, cottage 5%, Müller PROTEIN 25).
 * A meal passes when calories AND protein are within 15% of the known figures.
 *
 * A model other than the one the app uses needs ADMIN_KEY in the environment (the worker refuses it otherwise).
 *
 *   node tools/test-coach-models-live.mjs [--models=claude-sonnet-5,claude-sonnet-5-6:low,claude-opus-5-6:medium]
 *        [--budget=3] [--pancake=<screenshot of the recipe>] [--host=https://...]
 */
import fs from 'node:fs';
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const HOST = arg('host', 'https://nutrition-push.nutrition-push.workers.dev');
const BUDGET = Number(arg('budget', '3'));
const MODELS = arg('models', 'claude-sonnet-5').split(',').map((x) => { const [m, e] = x.split(':'); return { m, e: e || '' }; });
const PANCAKE = arg('pancake', '');

/* $ per million: input, output, cache read. A write is 1.25 x input for five minutes, 2 x for an hour. */
const PRICE = { 'claude-sonnet-5': [2, 10, 0.2], 'claude-sonnet-5-6': [2, 10, 0.1], 'claude-opus-5-6': [4, 20, 0.2] };
/* a call whose answer does not say what the cache did (the worker before 2 Jan): its instructions are counted as written,
   the dearest case, so the running total can only be too high */
const SYS_TOKENS = 9500;
function callUsd(c, model) {
  const p = PRICE[c.model || model] || [8, 40, 0.8];
  if (!('cr' in c)) return (c.in * p[0] + SYS_TOKENS * p[0] * 1.25 + c.out * p[1]) / 1e6;
  const w1h = Math.min(c.cw, c.cw1h || 0);
  return (c.in * p[0] + c.cr * p[2] + (c.cw - w1h) * p[0] * 1.25 + w1h * p[0] * 2 + c.out * p[1]) / 1e6;
}
/* the dearest a meal could cost on a model: three calls that each write the instructions and think at length */
const worst = (m) => { const p = PRICE[m] || [8, 40]; return 3 * (SYS_TOKENS * p[0] * 2 + 6000 * p[0] + 4000 * p[1]) / 1e6; };

const MEALS = [
  ['פנקייקי חלבון מהמתכון (צילום)', 'עשיתי את המתכון הזה ואכלתי אותו', 261, 24.5, PANCAKE],
  ['חביתה מ-3 ביצים בכף שמן זית', 'הכנתי חביתה מ-3 ביצים וכף שמן זית ואכלתי את כולה', 336, 18.9],
  ['250 גרם קוטג\' 5%', 'אכלתי 250 גרם קוטג\' 5%', 238, 27.5],
  ['150 גרם חזה עוף צלוי', 'אכלתי 150 גרם חזה עוף צלוי בלי שמן', 248, 46.5],
  ['200 גרם אורז לבן מבושל', 'אכלתי 200 גרם אורז לבן מבושל', 260, 5.4],
  ['שיבולת שועל ללילה (מתכון בטקסט)', 'הכנתי שיבולת שועל: 40 גרם שיבולת שועל, 150 מ"ל חלב 3%, בננה אחת וכפית דבש. אכלתי את הכול', 371, 11.7],
  ['בננה וכף חמאת בוטנים', 'אכלתי בננה בינונית עם כף חמאת בוטנים', 199, 5.3],
  ['מולר פרוטאין 25', 'שתיתי מולר פרוטאין 25', 160, 25],
  ['2 ביצים קשות', 'אכלתי 2 ביצים קשות', 140, 12.6],
  ['100 גרם טונה במים, מסוננת', 'אכלתי 100 גרם טונה במים מסוננת', 116, 25.5],
];
const BASE = { day: '2027-01-02', lang: 'he', units: 'metric', gender: 'm', history: [], weights: [], logged: [],
  targets: { kcal: 2400, p: 160, c: 250, f: 80 }, left: { kcal: 2400, p: 160, c: 250, f: 80 }, now_time: '12:00', debugCalls: 0 };
const near = (got, want) => Math.abs(got - want) <= 0.15 * want;

let spent = 0;
const rows = [];
outer: for (const { m, e } of MODELS) {
  let pass = 0, n = 0, cost = 0;
  for (const [name, msg, kcal, prot, img] of MEALS) {
    if (img === '') continue;   // the screenshot was not given
    if (spent + worst(m) > BUDGET) { console.log('STOP: the next meal could take the run past $' + BUDGET + ' (spent $' + spent.toFixed(3) + ')'); break outer; }
    const body = Object.assign({}, BASE, { message: msg, uid: 'models-test-' + m.replace(/\W/g, '') },
      m === 'claude-sonnet-5' ? {} : { model_test: m, effort_test: e || 'medium' },
      img ? { images: [{ mime: 'image/jpeg', data: fs.readFileSync(img).toString('base64') }] } : {});
    let j = null;
    try {
      const r = await fetch(HOST + '/coach', { method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json' }, process.env.ADMIN_KEY ? { Authorization: 'Bearer ' + process.env.ADMIN_KEY } : {}),
        body: JSON.stringify(body) });
      j = await r.json();
    } catch (err) { j = { error: String(err) }; }
    const calls = (j && j.calls) || [];
    const c = calls.reduce((a, x) => a + callUsd(x, m), 0);
    spent += c; cost += c; n++;
    const its = (j && j.items) || [];
    const k = its.reduce((a, x) => a + (x.calories || 0), 0), p = Math.round(its.reduce((a, x) => a + (x.protein || 0), 0) * 10) / 10;
    const good = j && j.action === 'add' && near(k, kcal) && near(p, prot);
    if (good) pass++;
    console.log((good ? 'ok   ' : 'MISS ') + m + (e ? ':' + e : '') + ' | ' + name + ': ' + k + ' kcal, ' + p + ' g (want ' + kcal + ', ' + prot + ')' +
      (j && j.action !== 'add' ? ' action=' + (j && j.action) + (j && j.error ? ' ' + j.error : '') : '') + ' | $' + c.toFixed(4) + ', ' + calls.length + ' call(s)' +
      (j && j.question ? ' | asked: ' + j.question : ''));
  }
  rows.push({ model: m + (e ? ':' + e : ''), pass, n, perLog: n ? cost / n : 0 });
}
console.log('\nmodel | right | $ per log');
for (const r of rows) console.log(r.model + ' | ' + r.pass + '/' + r.n + ' | ' + r.perLog.toFixed(4));
console.log('spent in all: $' + spent.toFixed(3) + ' of $' + BUDGET + ' (a call the worker did not report the cache for is counted at the dearest case)');
