/* Planning by voice through the worker's real /route, with a stand-in model: what is asked, what may come back, and that an app
 * which does not know about it (stable) is answered exactly as before.
 *   node tools/test-route-plan.mjs        Not covered: what the real model says, which only a deploy shows. */
import W, { routeClean } from '../push-server/src/worker.js';
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
let sent = [], answer = {}, stop = 'end_turn', status = 200;
globalThis.fetch = async (u, i) => { sent.push(JSON.parse(i.body)); return Response.json({ content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: JSON.stringify(answer) }], stop_reason: stop, usage: { input_tokens: 1, output_tokens: 1 } }, { status }); };
const kv = new Map(), env = { AI_KEY: 'x', SUBS: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); } } };
const call = async (over) => { const w = []; sent = []; const r = await W.fetch(new Request('https://w.test/route', { method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ q: 'קפה עם נועה', lang: 'he', today: '2026-12-31', now: '08:00', people: ['נועה'], ...over }) }), env, { waitUntil: (p) => w.push(p) }); await Promise.all(w); return { s: r.status, j: await r.json() }; };
const T = (o) => ({ intent: 'task', text: 'קפה', person: '', date: '', time: '', amount: 0, page: 0, area: '', end: '', place: '', remind: -1, repeat: 'none', days: [], until: '', workout: '', ...o });

answer = { items: [T({ date: '2027-01-05', time: '08:00', end: '09:00', place: ' תל  אביב ', remind: 30 }), T({ text: 'תור לרופא' })] };
let r = await call({ v: 2 });
ok(r.j.routes.length === 2 && r.j.routes[0].end === '09:00' && r.j.routes[0].place === 'תל אביב' && r.j.routes[0].remind === 30, 'end, place and reminder come back', r.j);
ok(r.j.routes[1].date === '' && r.j.routes[1].remind === -1, 'a day nobody said comes back empty, not as today', r.j.routes[1]);
ok(/date is EMPTY/.test(sent[0].system) && sent[0].output_config.format.schema.properties.items.items.required.includes('workout'), 'the model is told so, and the shape asks for it');
r = await call({});
ok(/else today/.test(sent[0].system) && !/date is EMPTY/.test(sent[0].system) && !sent[0].output_config.format.schema.properties.items.items.properties.end, 'without v:2 the question is the old one');
ok(!('end' in r.j.routes[0]) && !('repeat' in r.j.routes[0]), 'and so is the answer', r.j.routes[0]);
const C = (o) => routeClean(T(o), [], true, '2026-12-31');
ok(C({ time: '10:00', end: '09:00' }).end === '' && C({ end: '09:00' }).end === '', 'an end before the start, or with none, is no end');
ok(C({ repeat: 'weekly', days: [3, 3, 9] }).days.join() === '3', 'weekdays are real and said once');
let c = C({ repeat: 'weekly' }); ok(c.repeat === 'none' && !c.date, 'a weekly thing with no weekday asks for the day', c);
c = C({ repeat: 'weekly', date: '2027-01-05' }); ok(c.repeat === 'weekly' && c.days.join() === '2', "a weekly thing with a date takes its weekday", c);
c = C({ repeat: 'daily', date: '2027-01-05', until: '2027-01-02' }); ok(c.until === '', 'a last day before the first is dropped', c);
ok(C({ remind: 9999 }).remind === -1 && C({ remind: null }).remind === -1 && C({ remind: 0 }).remind === 0, 'a reminder is a sane number of minutes, and 0 is one');
ok(C({ workout: 'rest' }).workout === '' && C({ workout: 'strength' }).workout === 'strength', 'only a workout the app has');
answer = { areas: ['planning', 'planning', 'kitchen'] };
r = await call({ hint: 1 });
ok(r.j.areas.join() === 'planning' && sent.length === 1 && sent[0].model === 'claude-haiku-5-5' && !sent[0].fallbacks, 'while speaking, the small model says which areas to light', r.j);
ok(![...kv.keys()].some((k) => k.startsWith('rt:') && +kv.get(k) > 2), 'and it does not spend the sentences of the day');
stop = 'refusal'; ok((await call({ hint: 1 })).j.areas.length === 0, 'a refusal lights nothing'); stop = 'end_turn';
status = 500; r = await call({ hint: 1 }); ok(r.s === 200 && r.j.areas.length === 0, 'nor does an error'); status = 200;
for (const k of kv.keys()) if (k.startsWith('rh:')) kv.set(k, '600');
r = await call({ hint: 1 }); ok(r.j.areas.length === 0 && !sent.length, 'a day of lights has its limit');
process.exit(fails ? 1 : 0);
