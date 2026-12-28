/* HOW OFTEN IS THE COACH RIGHT? 30 real photos with known values, sent to the live /coach exactly as the phone sends
 * them (Asaf, 28 Dec: "לבנות את המבחן"). To be run by hand before a server update is trusted, never on a schedule:
 * every run spends real AI money from his monthly limit. Without --go it only prints what it would do, and costs nothing.
 *
 *   node tools/accuracy/run.mjs                    what would run, and the estimated cost
 *   node tools/accuracy/run.mjs --go               all 30, about a minute; saves tools/accuracy/runs/<time>.json
 *   node tools/accuracy/run.mjs --go --only il14,us8        a few of them
 *   node tools/accuracy/run.mjs --go --host http://...      another server
 *
 * All 30 need ADMIN_KEY in the environment: that is the tests' own daily budget. Without it an install is allowed 20 photos
 * a day, and the run stops there rather than go round the limit.
 *
 * packages (21): right = calories AND protein within 5% (at least 5 kcal / 1 g). The values were read by eye from the
 *   full-size photo; the photos are Open Food Facts', CC BY-SA 3.0. A case may carry its own tol (cooked rice), or null
 *   where the packet does not print the figure.
 * plates (9): right = calories within 25%. Weighed dishes from Google's Nutrition5k, CC BY 4.0. A plate is an estimate,
 *   so it is counted apart and never mixed into the packages' percentage.
 * src in cases.json is the full-size original, for trying a sharper photo than the 900 px the app sends today.
 */
import fs from 'node:fs';
const here = new URL('.', import.meta.url), arg = (k) => { const i = process.argv.indexOf(k); return i < 0 ? '' : process.argv[i + 1] || ''; };
const HOST = arg('--host') || 'https://nutrition-push.nutrition-push.workers.dev', only = arg('--only').split(',').filter(Boolean);
const CASES = JSON.parse(fs.readFileSync(new URL('cases.json', here), 'utf8')).filter((c) => !only.length || only.includes(c.id));
/* claude-sonnet-5, $ per token. `calls` reports only uncached input, so the cached instructions (about 16,000 tokens) are added by hand */
const IN = 2e-6, OUT = 1e-5, CACHE_READ = 16000 * 2e-7, CACHE_WRITE = 16000 * 2.5e-6, CAP_USD = 1;
const EACH = 2 * CACHE_READ + 2500 * IN + 700 * OUT;
if (!CASES.length) { console.log('no such case'); process.exit(2); }
console.log(CASES.length + ' photos, estimated $' + (CACHE_WRITE + CASES.length * EACH).toFixed(2) + ', stops by itself at $' + CAP_USD);
if (!process.argv.includes('--go')) { console.log('nothing was sent. Add --go to run it.'); process.exit(0); }

if (!process.env.ADMIN_KEY && CASES.length > 20) { console.log('ADMIN_KEY is not set, and without it a day allows 20 photos. Nothing was sent.'); process.exit(2); }

const today = new Date().toISOString().slice(0, 10);
const uid = [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, '0')).join('');
let spent = 0;
async function one(c) {
  const he = !/^[ -~]+$/.test(c.say || 'א'), t0 = Date.now(), T = { kcal: 2300, p: 150, c: 230, f: 75 };
  const body = { day: today, lang: he ? 'he' : 'en', units: 'metric', gender: '', uid, message: c.say, images: [{ mime: 'image/jpeg',
    data: fs.readFileSync(new URL('photos/' + c.id + '.jpg', here)).toString('base64') }], history: [], weights: [], logged: [],
    products: c.products || [], targets: T, left: T };
  const headers = { 'Content-Type': 'application/json' };
  if (process.env.ADMIN_KEY) headers.Authorization = 'Bearer ' + process.env.ADMIN_KEY;
  let j;
  try { j = await (await fetch(HOST + '/coach', { method: 'POST', headers, body: JSON.stringify(body), signal: AbortSignal.timeout(90000) })).json(); }
  catch (e) { j = { error: String(e.message || e) }; }
  for (const k of j.calls || []) spent += CACHE_READ + k.in * IN + k.out * OUT;
  const items = j.action === 'add' ? j.items || [] : [], sum = (k) => Math.round(items.reduce((a, x) => a + (Number(x[k]) || 0), 0) * 10) / 10;
  const got = { kcal: sum('calories'), protein: sum('protein') };
  const far = (a, b, slack, tol) => b !== null && b !== undefined && Math.abs(a - b) > Math.max(slack, tol * b);
  const tol = c.tol || (c.kind === 'plate' ? 0.25 : 0.05);
  const wrong = j.error ? 'error: ' + j.error : !items.length ? 'nothing logged'
    : [far(got.kcal, c.kcal, 5, tol) && 'kcal', c.kind !== 'plate' && far(got.protein, c.protein, 1, tol) && 'protein'].filter(Boolean).join(' + ');
  return { id: c.id, kind: c.kind, what: c.what, ok: !wrong, wrong, want: { kcal: c.kcal, protein: c.protein }, got, ms: Date.now() - t0,
    asked: (j.calls || []).length, items: items.map((x) => ({ name: x.name, quantity: x.quantity, g: x.approx_g, kcal: x.calories, p: x.protein, label: x.label })),
    message: j.message };
}
/* the first alone, so the rest read the cached instructions; then six at a time */
const res = [await one(CASES[0])];
spent += CACHE_WRITE;
let i = 1, stopped = false;
await Promise.all(Array.from({ length: 6 }, async () => { while (i < CASES.length) { if (spent > CAP_USD) { stopped = true; return; } const c = CASES[i++]; res.push(await one(c)); } }));
res.sort((a, b) => CASES.findIndex((c) => c.id === a.id) - CASES.findIndex((c) => c.id === b.id));

const runs = new URL('runs/', here);
fs.mkdirSync(runs, { recursive: true });
const full = !only.length && !stopped && !res.some((r) => /^error/.test(r.wrong));
const last = fs.readdirSync(runs).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(fs.readFileSync(new URL(f, runs), 'utf8'))).filter((r) => r.full).pop();
for (const r of res) console.log((r.ok ? 'ok     ' : 'WRONG  ') + r.id.padEnd(8) + r.got.kcal + ' kcal ' + r.got.protein + ' g  (is ' + (r.want.kcal ?? '?') + ', ' + (r.want.protein ?? '?') + ')' + (r.ok ? '' : '  ' + r.wrong + '  | ' + r.what));
const score = (k) => { const a = res.filter((r) => r.kind === k); return a.length ? k + 's: ' + a.filter((r) => r.ok).length + ' of ' + a.length + ' right, ' + Math.round(100 * a.filter((r) => r.ok).length / a.length) + '%' : ''; };
console.log('\n' + [score('package'), score('plate')].filter(Boolean).join('\n'));
const off = res.filter((r) => r.kind === 'plate' && r.got.kcal).map((r) => Math.abs(r.got.kcal / r.want.kcal - 1)).sort((a, b) => a - b);
if (off.length) console.log('plates: half of them are within ' + Math.round(100 * off[off.length >> 1]) + '% of the real calories');
if (last) for (const r of res) { const w = last.res.find((x) => x.id === r.id); if (w && w.ok !== r.ok) console.log((r.ok ? 'now right: ' : 'NOW WRONG: ') + r.id + ' ' + r.what); }
if (stopped) console.log('STOPPED at the cost limit: not all the photos were sent');
if (!full && !only.length) console.log('not a full run, so the percentages above are not comparable');
console.log('cost about $' + spent.toFixed(2));
fs.writeFileSync(new URL(new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + (full ? '' : '-part') + '.json', runs), JSON.stringify({ at: new Date().toISOString(), host: HOST, full, usd: +spent.toFixed(3), res }, null, 1) + '\n');
