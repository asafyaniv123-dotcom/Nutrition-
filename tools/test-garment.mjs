/* The closet's /garment through the real worker, with a stand-in model: one word back, and an unsure answer is no answer.
 *   node tools/test-garment.mjs        Not covered: what the real model sees, which only a deploy shows. */
import W from '../push-server/src/worker.js';
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
let sent = [], kind = 'top', status = 200;
globalThis.fetch = async (u, i) => { sent.push(JSON.parse(i.body)); return Response.json({ content: [{ type: 'text', text: JSON.stringify({ kind }) }], stop_reason: 'end_turn', usage: { input_tokens: 1, output_tokens: 1 } }, { status }); };
const kv = new Map(), env = { AI_KEY: 'x', SUBS: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); } } };
const call = async (path, body, e = env) => { const w = []; sent = []; const r = await W.fetch(new Request('https://w.test' + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}), e, { waitUntil: (p) => w.push(p) }); await Promise.all(w); return { s: r.status, j: await r.json() }; };
const image = 'A'.repeat(800);
ok((await call('/health')).j.garment === 1 && (await call('/health', null, { SUBS: env.SUBS })).j.garment === 0, '/health says whether it can');
let r = await call('/garment', { image });
ok(r.j.ok && r.j.kind === 'top' && sent.length === 1 && sent[0].model === 'claude-haiku-5-5', 'a shirt is a top, by the small model', r);
kind = 'unsure'; r = await call('/garment', { image }); ok(r.j.ok && r.j.kind === '', 'unsure leaves it to the person', r);
ok((await call('/garment', { image: 'x' })).s === 400 && !sent.length && (await call('/garment', { image: 'A'.repeat(200001) })).s === 400, 'no picture, or a huge one, is not sent on');
status = 500; ok((await call('/garment', { image })).s === 502, 'an error is said as one'); status = 200;
for (const k of kv.keys()) if (k.startsWith('gm:')) kv.set(k, '200');
ok((await call('/garment', { image })).s === 429 && !sent.length, 'a day has its limit');
process.exit(fails ? 1 : 0);
