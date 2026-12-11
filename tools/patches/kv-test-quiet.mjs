/* kv-test-quiet: a test call writes nothing to KV (11 Dec; Asaf: "my tests must never again stop people
 * signing in"). A request carrying X-Beem-Test or the admin key is a measurement of mine, so every KV put it
 * would make - meters, daily caps, caches - is dropped. Reads still happen, so it answers exactly as a real
 * call would. Builds on kv-quota-soft's kvSoft.
 * Run: node tools/patches/kv-test-quiet.mjs [file] [--reverse]   (file defaults to push-server/src/worker.js)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'push-server/src/worker.js';
const PAIRS = [
  [`function kvSoft(kv) {
  return new Proxy(kv, { get(t, k) {
    if (k === 'put') return (...a) =>`,
   `/* quiet: a test call of mine, which must not spend the day's writes at all */
function kvSoft(kv, quiet) {
  return new Proxy(kv, { get(t, k) {
    if (k === 'put' && quiet) return async () => {};
    if (k === 'put') return (...a) =>`],
  [`Object.assign(Object.create(env), { SUBS: kvSoft(env.SUBS) });`,
   `Object.assign(Object.create(env), { SUBS: kvSoft(env.SUBS, !!req.headers.get('X-Beem-Test') || adminOk(req, env)) });`],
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
