/* Health conditions a person chose to share reach the model in EVERY coach request (2 Jan 2027). Since PR 100 they are a
 * second system block after the shared, cached one, instead of being glued onto its end. This proves, with no network and
 * no paid call: the block is there, in the system prompt (where it binds as instructions do, not in the chat), with the
 * same words as before, on the first call, on a send-back, on a rewrite of the words and on a turn with a photo; and a
 * person with no conditions sends the shared block byte for byte as everyone else does.
 *
 *   node tools/test-coach-health.mjs [worker.js]
 */
import { pathToFileURL } from 'url';
/* which tool the coach asked for: forced (Sonnet 5) or named in words at the end (the 5.6 models) */
const toolOf = (q) => (q.tool_choice && q.tool_choice.name) || ((JSON.stringify((q.messages.at(-1) || {}).content || '').match(/Answer by calling the (\w+) tool/) || [])[1]) || 'reply';
const here = (p) => new URL(p, import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const worker = (await import(pathToFileURL(process.argv[2] || here('../push-server/src/worker.js')).href)).default;
const kv = new Map();
const env = { AI_KEY: 'x', COACH_DAILY_CAP: 9999, COACH_IP_DAILY_CAP: 9999, SUBS: { get: async (k, t) => { const v = kv.get(k) ?? null; return v !== null && t === 'json' ? JSON.parse(v) : v; }, put: async (k, v) => { kv.set(k, v); } } };
const PIC = [{ mime: 'image/jpeg', data: 'A'.repeat(800) }];
/* the doctor line, word for word as it was before the split */
const DOCTOR = '.\nTake them into account, following mainstream guidance from recognised medical bodies. You are NOT a doctor: never diagnose, never advise on medication or doses, and if they describe warning signs (for myasthenia: weakness in breathing, swallowing or vision; for diabetes: symptoms of a low) tell them to stop and contact their doctor. Whenever your reply touches their health or one of these conditions, end it with one short line, in their language, saying that you are not a doctor, that this is general information and not medical advice, and that they should check with their own doctor.';
const MLP_XML = '<document url="https://medlineplus.gov/diabetes.html"><content name="title">Diabetes</content><content name="FullSummary">&lt;p&gt;Diabetes is a disease in which your blood glucose is too high.&lt;/p&gt;</content></document>';

let sent;
/* replies: what the model answers to each reply-tool call in turn (the last repeats) */
async function coach(body, replies) {
  sent = []; let n = 0;
  globalThis.fetch = async (url, init) => {
    if (String(url).includes('wsearch.nlm.nih.gov')) return new Response(MLP_XML, { status: 200 });
    if (!String(url).includes('api.anthropic.com')) return new Response('', { status: 404 });
    const q = JSON.parse(init.body); sent.push(q);
    const tool = toolOf(q);
    const input = tool === 'say' ? { message: 'x' } : Object.assign({ photo_count: '', dish_bread: '', named_foods: [], recipe_seen: false,
      action: 'none', date: '2027-01-02', items: [], message: 'x' }, structuredClone(replies[Math.min(n++, replies.length - 1)]));
    return new Response(JSON.stringify({ content: [{ type: 'tool_use', id: 't' + n, name: tool, input }] }), { status: 200 });
  };
  const r = await worker.fetch(new Request('https://w/coach', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(Object.assign({ day: '2027-01-02', lang: 'he', message: 'אכלתי', uid: 'test-' + Math.random() }, body)) }), env, { waitUntil: () => {} });
  return r.json();
}
let bad = 0, count = 0;
const ok = (c, what) => { count++; if (!c) bad++; console.log((c ? '  ok   ' : '  FAIL ') + what); };
const food = { id: 'a', name: 'ביצה', quantity: '1', grams_whole: 50, per_100g: { kcal: 143, protein: 12.6, carbs: 0.7, fat: 9.5 }, from_words: true };
/* calories the macros cannot explain: sent back once, then the right figures */
const short = { id: 'a', name: 'ביצה', quantity: '1', calories: 300, protein: 1, carbs: 1, fat: 1 };
const label = { id: 'l', name: 'חטיף', quantity: '1', label: { per_100g: { kcal: 449, protein: 28, carbs: 44, fat: 18 }, portion_g: 50 } };

/* the shared block, from a person with no conditions */
await coach({ message: 'מה שלומך' }, [{}]);
const SHARED = sent[0].system[0].text;
ok(sent[0].system.length === 1, 'no conditions: one system block only');

const PATHS = [
  ['a question (no food)', { message: 'כמה חלבון צריך ביום?' }, [{}]],
  ['a food log', {}, [{ action: 'add', items: [food] }]],
  ['a send-back (figures that do not add up)', {}, [{ action: 'add', items: [short] }, { action: 'add', items: [food] }]],
  ['the words written again (a label)', {}, [{ action: 'add', items: [label] }]],
  ['a photo of a meal', { images: PIC, message: 'אכלתי את זה' }, [{ action: 'add', items: [food] }]],
];
for (const [what, body, replies] of PATHS) {
  for (const [who, health, words] of [['diabetes', ['dm'], 'diabetes'], ['myasthenia and high blood pressure', ['mg', 'bp'], 'myasthenia gravis, high blood pressure']]) {
    await coach(Object.assign({ health }, body), replies);
    const all = sent.every((q) => q.system.length === 2 && q.system[0].text === SHARED && q.system[0].cache_control && q.system[0].cache_control.ttl === '1h');
    const block = sent.every((q) => q.system[1] && q.system[1].text.endsWith('\n\n## Health conditions the user chose to share\n' + words + DOCTOR) && !q.system[1].cache_control);
    const notInChat = sent.every((q) => !JSON.stringify(q.messages).includes('Health conditions the user chose to share'));
    ok(sent.length >= 1 && all && block && notInChat, what + ', ' + who + ': ' + sent.length + ' call(s), each with the shared block unchanged and the conditions after it, word for word, in the system prompt');
  }
}
/* the same request twice: the shared block is the same bytes, so it is one cache entry for everyone */
await coach({ health: ['dm'] }, [{}]);
const withMl = (sent[0].system[1] || {}).text || '';
ok(/## Reference: MedlinePlus/.test(withMl) && /Diabetes is a disease/.test(withMl) && withMl.indexOf('MedlinePlus') < withMl.indexOf('## Health conditions'),
  'the MedlinePlus summary stays with the conditions, before them, as it was');
await coach({ message: 'שאלה אחרת לגמרי', images: PIC }, [{}]);
ok(sent[0].system.length === 1 && sent[0].system[0].text === SHARED, 'another person, another message, a photo: the same shared block, byte for byte');

console.log(bad ? '\n' + bad + ' FAILED' : '\nall ' + count + ' ok');
process.exit(bad ? 1 : 0);
