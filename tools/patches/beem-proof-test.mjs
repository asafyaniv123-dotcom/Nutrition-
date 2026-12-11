/* beem-proof-test: a way to measure the proofreader on another model without changing what anyone gets
 * (11 Dec; Asaf: "1. כן" - measure a stronger proofreader, show cost and result before it goes live).
 * Only a request carrying the X-Beem-Test header equal to the BEEM_TEST_KEY secret is different: it may
 * name the proofreading model in `proof` (h45 = today's, h55 = Haiku 5.5, s55 = Sonnet 5.5, none = no
 * proofreading), skips the daily cap, and gets back the answer before proofreading and both calls' token
 * usage. Without the header nothing changes: the same model, the same body, the same reply.
 * Haiku 5.5 and Sonnet 5.5 refuse a temperature, so they are sent without one; thinking is off for the
 * proofreader (Haiku 5.5: disabled; Sonnet 5.5: between_tools, its only off-switch) at low effort.
 * Run: node tools/patches/beem-proof-test.mjs [file] [--reverse]   (file defaults to push-server/src/worker.js)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'push-server/src/worker.js';

const PAIRS = [
  [`async function beemProof(env, text, form) {
  if (!env.AI_KEY || !text) return null;`,
   `const BEEM_PROOF_MODELS = {
  h45: { model: 'claude-haiku-4-5-20251001', temperature: 0 },
  h55: { model: 'claude-haiku-5-5', thinking: { type: 'disabled' }, output_config: { effort: 'low' } },
  s55: { model: 'claude-sonnet-5-5', thinking: { type: 'between_tools' }, output_config: { effort: 'low' } },
};
async function beemProof(env, text, form, test) {
  if (!env.AI_KEY || !text) return null;
  const pm = BEEM_PROOF_MODELS[(test && test.proof) || 'h45'] || BEEM_PROOF_MODELS.h45;`],
  [`      body: JSON.stringify({ model: 'claude-haiku-4-5-20251001', max_tokens: 800, temperature: 0, system: sys,
        messages: [{ role: 'user', content: text }] }),
    });
    if (!r.ok) return null;
    const j = await r.json();`,
   `      body: JSON.stringify(Object.assign({ max_tokens: 800 }, pm, { system: sys,
        messages: [{ role: 'user', content: text }] })),
    });
    if (!r.ok) { if (test) test.proof_error = r.status + ' ' + (await r.text()).slice(0, 300); return null; }
    const j = await r.json();
    if (test) { test.proof_usage = j.usage || null; test.proof_stop = j.stop_reason || ''; }`],
  [`      const cap = Number(env.BEEM_DAILY_CAP || 80);
      const ip = req.headers.get('CF-Connecting-IP') || 'unknown';
      const day = new Date().toISOString().slice(0, 10);
      const ipKey = 'bq:' + day + ':' + ip;
      const used = Number((await env.SUBS.get(ipKey)) || 0);
      if (used >= cap) return json({ error: 'too many for today' }, 429);
      await env.SUBS.put(ipKey, String(used + 1), { expirationTtl: 172800 });
`,
   `      const test = env.BEEM_TEST_KEY && req.headers.get('X-Beem-Test') === env.BEEM_TEST_KEY
        ? { proof: String((b && b.proof) || 'h45') } : null;
      const cap = Number(env.BEEM_DAILY_CAP || 80);
      const ip = req.headers.get('CF-Connecting-IP') || 'unknown';
      const day = new Date().toISOString().slice(0, 10);
      const ipKey = 'bq:' + day + ':' + ip;
      const used = Number((await env.SUBS.get(ipKey)) || 0);
      if (!test && used >= cap) return json({ error: 'too many for today' }, 429);
      if (!test) await env.SUBS.put(ipKey, String(used + 1), { expirationTtl: 172800 });
`],
  [`        const said = out.content.map((c) => c.text || '').join('\\n').trim();
        const fixed = said ? await beemProof(env, said, form) : null;
        if (fixed) out = Object.assign({}, out, { content: [{ type: 'text', text: fixed }] });
      }
      return json({ ok: true, stop_reason: out.stop_reason || '', content: Array.isArray(out.content) ? out.content : [] });`,
   `        const said = out.content.map((c) => c.text || '').join('\\n').trim();
        if (test) { test.raw = said; test.usage = out.usage || null; }
        const fixed = said && !(test && test.proof === 'none') ? await beemProof(env, said, form, test) : null;
        if (fixed) out = Object.assign({}, out, { content: [{ type: 'text', text: fixed }] });
      }
      return json(Object.assign({ ok: true, stop_reason: out.stop_reason || '', content: Array.isArray(out.content) ? out.content : [] }, test ? { test } : {}));`],
  /* a test may hand in a draft, so every proofreading model is measured on the SAME text */
  [`      let r, detail = '';
      try {
        r = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-api-key': env.AI_KEY, 'anthropic-version': '2023-06-01' },
          body: JSON.stringify({
            model: 'claude-haiku-4-5-20251001', max_tokens: 700, temperature: 0.3,`,
   `      if (test && typeof b.draft === 'string' && b.draft) {
        const fixed = test.proof === 'none' ? null : await beemProof(env, b.draft, form, test);
        return json({ ok: true, content: [{ type: 'text', text: fixed || b.draft }], test });
      }
      let r, detail = '';
      try {
        r = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-api-key': env.AI_KEY, 'anthropic-version': '2023-06-01' },
          body: JSON.stringify({
            model: 'claude-haiku-4-5-20251001', max_tokens: 700, temperature: 0.3,`],
];
let s = fs.readFileSync(file, 'utf8');
const list = rev ? PAIRS.map(([a, b]) => [b, a]).reverse() : PAIRS;
for (const [from, to] of list) {
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor found ' + n + ' times:\n' + from.slice(0, 300)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + list.length + ' pairs to ' + file);
