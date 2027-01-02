/* What one /coach request sends the model (2 Jan 2027): the instructions every user shares as one cache entry kept for an
 * hour, a person's health conditions after it and not inside it, the tail of the turn cached for send-backs, and a dearer
 * model only for a run that carries ADMIN_KEY. No network: the model's answer is faked.
 *
 *   node tools/test-coach-cache.mjs [worker.js]
 */
import { pathToFileURL } from 'url';
/* which tool the coach asked for: forced (Sonnet 5) or named in words at the end (the 5.6 models) */
const toolOf = (q) => (q.tool_choice && q.tool_choice.name) || ((JSON.stringify((q.messages.at(-1) || {}).content || '').match(/Answer by calling the (\w+) tool/) || [])[1]) || 'reply';
const here = (p) => new URL(p, import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const worker = (await import(pathToFileURL(process.argv[2] || here('../push-server/src/worker.js')).href)).default;
const kv = new Map();
const env = { AI_KEY: 'x', ADMIN_KEY: 'test-admin-key-0123456789', COACH_DAILY_CAP: 9999, COACH_IP_DAILY_CAP: 9999,
  SUBS: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); } } };
let sent = [], sentH = [], sendBack = false;
globalThis.fetch = async (url, init) => {
  if (!String(url).includes('api.anthropic.com')) return new Response('', { status: 404 });
  const q = JSON.parse(init.body); sent.push(q); sentH.push(init.headers || {});
  const name = toolOf(q);
  const input = name === 'say' ? { message: 'x' } : { photo_count: '', dish_bread: '', named_foods: [], recipe_seen: false, action: 'none', date: '2027-01-02', items: [], message: 'שלום' };
  /* first answer a whole-dish guess with a recipe in sight, so the coach sends it back */
  if (sendBack && sent.length === 1) Object.assign(input, { action: 'add', recipe_seen: true, message: 'נרשם',
    items: [{ id: 'a', name: 'פנקייק', quantity: '1', calories: 612, protein: 46, carbs: 40, fat: 20, approx_g: 300 }] });
  return new Response(JSON.stringify({ content: [{ type: 'thinking', thinking: '' }, { type: 'tool_use', id: 't1', name, input }],
    usage: { input_tokens: 100, output_tokens: 50, cache_read_input_tokens: 9000, cache_creation_input_tokens: 0 } }), { status: 200 });
};
const coach = async (body, admin) => {
  sent = []; sentH = [];
  const r = await worker.fetch(new Request('https://w/coach', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' },
    admin ? { Authorization: 'Bearer ' + env.ADMIN_KEY } : {}),
    body: JSON.stringify(Object.assign({ day: '2027-01-02', lang: 'he', message: 'מה שלומך', uid: 'test-' + Math.random() }, body)) }), env, { waitUntil: () => {} });
  return { j: await r.json(), q: sent[0], all: sent };
};
let bad = 0, count = 0;
const ok = (c, what) => { count++; if (!c) bad++; console.log((c ? '  ok   ' : '  FAIL ') + what); };

let { j, q } = await coach({});
ok(j.ok && q.model === 'claude-sonnet-5-6' && q.tool_choice.type === 'auto' && q.max_tokens === 16000 && q.output_config.effort === 'low',
  'an ordinary turn: Sonnet 5.6 at low effort, the tool chosen by the model');
ok(/Answer by calling the reply tool\./.test(q.messages.at(-1).content.at(-1).text), 'and it is told which tool in words');
ok(q.fallbacks === 'default' && sentH[0] && sentH[0]['anthropic-beta'] === 'server-side-fallback-2026-07-01', 'a refusal is tried again on another model');
ok(q.system.length === 1 && q.system[0].cache_control.ttl === '1h', 'the shared instructions are one block, cached for an hour');
const lastBlock = q.messages.at(-1).content.at(-1);
ok(lastBlock.cache_control && lastBlock.cache_control.type === 'ephemeral' && !lastBlock.cache_control.ttl, 'the last block of the turn is cached for five minutes, after the hour');
ok(JSON.stringify(q.messages).split('cache_control').length - 1 === 1, 'one marker in the messages');
const shared = q.system[0].text;
({ q } = await coach({ health: ['dm'] }));
ok(q.system[0].text === shared && q.system.length === 2 && /diabetes/.test(q.system[1].text) && !q.system[1].cache_control,
  'health conditions go in a second block: the shared one stays byte for byte the same');
ok(!/Weight: judge by the weekly average[\s\S]*Weight: judge by the weekly average/.test(shared), 'the weight line is there once');
ok(j.calls && j.calls[0].cr === 9000 && 'cw1h' in j.calls[0], 'each call reports what the cache did');

({ q } = await coach({ model_test: 'claude-opus-5-6' }));
ok(q.model === 'claude-sonnet-5-6' && q.output_config.effort === 'low', 'another model without ADMIN_KEY: refused, the ordinary one answers');
({ j, q } = await coach({ model_test: 'claude-opus-5-6', effort_test: 'low' }, true));
ok(j.ok && q.model === 'claude-opus-5-6' && q.tool_choice.type === 'auto' && q.output_config.effort === 'low' && q.max_tokens === 16000,
  'with ADMIN_KEY: the test model, the tool chosen by the model, the effort asked for');
ok(/Answer by calling the reply tool\./.test(q.messages.at(-1).content.at(-1).text), 'and it is told which tool in words');
({ q } = await coach({ model_test: 'claude-fable-5-2' }, true));
ok(q.model === 'claude-sonnet-5-6', 'a model not on the list is not used even with the key');
({ j, q } = await coach({ model_test: 'claude-sonnet-5' }, true));
ok(j.ok && q.model === 'claude-sonnet-5' && q.tool_choice.type === 'tool' && q.max_tokens === 4000 && !q.output_config && !q.fallbacks,
  'Sonnet 5 can still be tested, with the key: forced tool, as before');

sendBack = true;
let all; ({ all } = await coach({ message: 'מתכון: 2 ביצים, 30 גרם קמח. אכלתי הכול' }));
sendBack = false;
const back = all[1] && all[1].messages.at(-2);
ok(all.length >= 2 && back && back.role === 'assistant' && !back.content.some((x) => x.type === 'thinking') && back.content.some((x) => x.type === 'tool_use'),
  'a send-back shows the model its reply without the thinking, which the code may have changed under it');
ok(all[0].messages.length + 2 === all[1].messages.length, 'and the rest of the conversation is the same');

const { callUsd } = await import(pathToFileURL(here('../push-server/src/budget.js')).href);
const u1 = callUsd({ m: 'claude-sonnet-5', i: 10000, o: 0, cr: 0, cw: 9500, cw1h: 9500 }), u5 = callUsd({ m: 'claude-sonnet-5', i: 10000, o: 0, cr: 0, cw: 9500 });
ok(Math.abs(u1 - 0.039) < 1e-9 && Math.abs(u5 - 0.02475) < 1e-9, 'the money guard prices an hour\'s write at twice the input, five minutes at 1.25: $' + u1 + ' / $' + u5);

const r6 = callUsd({ m: 'claude-sonnet-5-6', i: 10000, o: 0, cr: 10000, cw: 0 });
ok(Math.abs(r6 - 0.001) < 1e-9, 'a cache read on Sonnet 5.6 is a twentieth of the input price: $' + r6);

console.log(bad ? '\n' + bad + ' FAILED' : '\nall ' + count + ' ok');
process.exit(bad ? 1 : 0);
