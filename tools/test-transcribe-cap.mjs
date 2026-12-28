// node tools/test-transcribe-cap.mjs - the day's transcription limit counts how much was said: many short sentences pass, a flood does not.
//   Runs the worker itself with a pretend store and a pretend model.
import worker from '../push-server/src/worker.js';
globalThis.fetch = async () => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: 'x' }] } }] }), { headers: { 'content-type': 'application/json' } });
const call = (env, n, ip) => worker.fetch(new Request('https://x/transcribe', { method: 'POST', headers: { 'content-type': 'application/json', 'CF-Connecting-IP': ip },
  body: JSON.stringify({ mime: 'audio/webm', data: 'A'.repeat(n), mode: 'prose' }) }), env, { waitUntil() {} });
let bad = 0;
for (const [name, size, want] of [['short sentences (3 s)', 16000, 400], ['twenty seconds each', 107000, 225], ['the longest clips', 3999999, 7]]) {
  const m = new Map(), env = { GEMINI_KEY: 'k', SUBS: { get: async (k) => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); }, list: async () => ({ keys: [] }), delete: async () => {} } };
  let n = 0, r; while (n < 1000 && (r = await call(env, size, name)).status === 200) n++;
  const good = n === want && r.status === 429; if (!good) bad++;
  console.log((good ? 'ok   ' : 'FAIL ') + name + ': ' + n + ' before ' + r.status + (good ? '' : ' want ' + want + ' ' + await r.text()));
}
process.exit(bad ? 1 : 0);
