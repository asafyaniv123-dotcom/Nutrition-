/* The money guard (push-server/src/budget.js), through the worker's real request path, with a fake KV, a fake store
 * (RevenueCat) and a fake model that costs a known amount. The purse object is the real one over an in-memory storage.
 *   node tools/test-ai-budget.mjs
 * Not covered: Cloudflare's own Durable Object, which only a deploy or `wrangler dev` runs. */
import W, { Budget } from '../push-server/src/worker.js';
import { callUsd } from '../push-server/src/budget.js';
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
let subs = {}, models = 0, broken = false;
globalThis.fetch = async (u) => { const s = String(u.url || u);
  if (s.includes('api.revenuecat.com')) { const id = decodeURIComponent(s.split('/').pop()), t = subs[id];
    return Response.json({ subscriber: !t ? { entitlements: {}, subscriptions: {} } : { entitlements: { pro: { expires_date: '2099-01-01T00:00:00Z', product_identifier: t.p } },
      subscriptions: { [t.p]: { period_type: t.k, store_transaction_id: t.id } } } }); }
  if (s.includes('api.anthropic.com')) { models++; await new Promise((r) => setTimeout(r, 1));
    return Response.json({ content: [{ type: 'text', text: '{"items":[]}' }], stop_reason: 'end_turn', usage: { input_tokens: 10000, output_tokens: 2000 } }); }
  return Response.json({}); };
function world(vars) {
  const kv = new Map(), st = new Map(); let chain = Promise.resolve();
  const store = { get: async (k) => st.get(k), put: async (k, v) => { st.set(k, v); }, transaction: (f) => { const r = chain.then(() => f(store)); chain = r.catch(() => {}); return r; } };
  const obj = new Budget({ storage: store });
  const env = { PAYWALL: 'on', RC_SECRET: 'x', AI_KEY: 'x', PARSE_DAILY_CAP: 1e9, SUBS: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); }, delete: async (k) => kv.delete(k), list: async () => ({ keys: [] }) },
    BUDGET: { idFromName: (n) => n, get: () => ({ fetch: (u, i) => { if (broken) throw new Error('down'); return obj.fetch(new Request(u, i)); } }) }, ...vars };
  const call = async (uid, p = 'ios') => { const w = []; const r = await W.fetch(new Request('https://w.test/parse?p=' + p + '&u=' + uid, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"text":"two eggs","lang":"en"}' }), env, { waitUntil: (x) => w.push(x) });
    let j = {}; try { j = await r.json(); } catch {} for (let i = 0; i < w.length; i++) await w[i]; return { s: r.status, cap: j.cap }; };
  return { env, kv, st, call };
}
const id = (n) => n.toString(16).padStart(24, '0');
const sum = (st, p) => [...st].filter(([k]) => k.startsWith(p)).reduce((a, [, v]) => a + v, 0);

/* what one /parse costs here, from the first settled call */
subs = { [id(1)]: { p: 'olimei.pro.yearly', k: 'trial', id: 'T1' } };
let w = world({}); models = 0;
let r = await w.call(id(1)); const one = sum(w.st, 't:');
ok(r.s === 200 && models > 0, 'a trial may use the AI', r);
ok(Math.abs(one - models * callUsd({ m: 'claude-haiku-4-5-20251001', i: 10000, o: 2000 })) < 1e-9, 'the estimate is replaced by the real cost: $' + one.toFixed(3));
let n = 1; while ((r = await w.call(id(1))).s === 200 && n < 999) n++;
ok(r.s === 429 && r.cap === 'trial' && sum(w.st, 't:') <= 0.4 + 1e-9, 'its own purse ends the trial’s AI, after ' + n + ' calls', r);
const m0 = models; await w.call(id(1)); ok(models === m0, 'a refused call never reaches the model');
subs[id(2)] = { p: 'olimei.pro.yearly', k: 'trial', id: 'T1' };
ok((await w.call(id(2))).s === 429, 'the same trial on a new install does not get a second purse');
subs[id(1)] = { p: 'olimei.pro.yearly', k: 'normal', id: 'T9' };
ok((await w.call(id(1))).s === 200, 'paying opens it at once');
delete w.env.PARSE_DAILY_CAP; n = 0; while (n < 500 && (r = await w.call(id(1))).s === 200) n++;
ok(n === 500 && sum(w.st, 's:') === 0, 'who pays is not stopped: 500 calls in a day, past the old daily 60', [n, r]);
ok(w.env.PARSE_DAILY_CAP === undefined, 'and nobody else’s daily cap moved');
subs[id(4)] = { p: 'olimei.pro.monthly', k: 'normal', id: 'M4' }; ok((await w.call(id(4))).s === 200, 'a monthly subscriber is the same');
ok((await w.call(id(3))).s === 402, 'no subscription: the subscription screen, as before');

/* the crowd: 1,500 trials at once against a small pot */
w = world({ TRIAL_POT_USD: 5 }); subs = {}; for (let i = 1; i <= 1500; i++) subs[id(i)] = { p: 'olimei.pro.monthly', k: 'trial', id: 'C' + i };
const all = await Promise.all(Object.keys(subs).map((u) => w.call(u)));
ok(sum(w.st, 'pot:trial') <= 5 + 1e-9 && all.some((x) => x.s === 200) && all.some((x) => x.s === 429), '1,500 trials at once cannot spend more than the pot: $' + sum(w.st, 'pot:trial').toFixed(2), all.length);
subs = { [id(9001)]: { p: 'olimei.pro.monthly', k: 'normal', id: 'M1' } };
ok((await w.call(id(9001))).s === 200, 'an empty pot does not stop somebody who pays');

w = world({ WEB_POT_USD: 1 }); n = 0; for (let i = 0; i < 200; i++) if ((await w.call(id(i + 1e6), 'web')).s === 200) n++;
ok(n > 0 && sum(w.st, 'pot:web') <= 1 + 1e-9, 'the web app has its own small pot, new ids do not get round it');
w.kv.set('prog:' + id(5), '1'); ok((await w.call(id(5), 'web')).s === 200, 'an install Asaf granted is not limited');

w = world({}); subs = { [id(1)]: { p: 'olimei.pro.yearly', k: 'trial', id: 'Q' } }; { const x = []; await W.fetch(new Request('https://w.test/parse?p=ios&u=' + id(1), { method: 'POST', body: '{}' }), w.env, { waitUntil: (q) => x.push(q) }); await Promise.all(x); }
ok(sum(w.st, 't:') === 0, 'a request that called no model costs nothing', sum(w.st, 't:'));

broken = true; subs = { [id(1)]: { p: 'olimei.pro.yearly', k: 'trial', id: 'Z1' }, [id(2)]: { p: 'olimei.pro.yearly', k: 'normal', id: 'Z2' } }; w = world({});
ok((await w.call(id(1))).s === 429 && (await w.call(id(2))).s === 200, 'a guard that is down refuses a trial and lets a subscriber through'); broken = false;
w = world({ PAYWALL: '' }); await w.call(id(7), 'web'); ok(w.st.size === 0 && (await w.call(id(7))).s === 200, 'with the paywall off nothing changes');
console.log(fails ? fails + ' FAILED' : 'all good'); process.exit(fails ? 1 : 0);
