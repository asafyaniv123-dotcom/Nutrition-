/* kv-quota-soft: when the day's KV writes run out, the app keeps working (11 Dec). My Mip measurements -
 * 542 /beem calls in a morning, each writing the meter - spent the free plan's 1,000 writes a day by 11:00,
 * and every awaited counter put then threw: sign-in failed ("ההתחברות לא הצליחה", Asaf, IMG_6202), and so
 * would the coach and Mip for her. Three changes:
 *   1. outside /backup/, a put refused for the daily limit is skipped, not thrown - a counter that misses a
 *      tick is a lesser loss than a feature that answers 500 (a session put stays strict: it must exist);
 *   2. a test call (X-Beem-Test) writes no meter, so a measurement does not spend her day;
 *   3. the reminder loop marks a person "sent" BEFORE it sends, and sends nothing if the mark is refused -
 *      otherwise a refused mark repeats the push every minute of the late window ("better a missed day
 *      than a retry storm", which was already the rule; this keeps it when KV refuses).
 * Run: node tools/patches/kv-quota-soft.mjs [file] [--reverse]   (file defaults to push-server/src/worker.js)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'push-server/src/worker.js';
const PAIRS = [
  [`export default {
  /* ctx is here for one reason:`,
   `/* A put the day's quota refused is dropped, any other failure still throws. */
function kvSoft(kv) {
  return new Proxy(kv, { get(t, k) {
    if (k === 'put') return (...a) => t.put(...a).catch((e) => { if (/limit|10048|429|quota/i.test(String(e && e.message))) return; throw e; });
    const v = t[k]; return typeof v === 'function' ? v.bind(t) : v;
  } });
}
export default {
  /* ctx is here for one reason:`],
  [`    const M = meterStart(req);
    try { return await routeRequest(req, env, ctx, M); }
    finally { if (M.calls.length) ctx.waitUntil(meterSave(env, M)); }`,
   `    const M = meterStart(req);
    const soft = new URL(req.url).pathname.startsWith('/backup/') ? env : Object.assign(Object.create(env), { SUBS: kvSoft(env.SUBS) });
    try { return await routeRequest(req, soft, ctx, M); }
    finally { if (M.calls.length && !req.headers.get('X-Beem-Test')) ctx.waitUntil(meterSave(soft, M)); }`],
  [`          if (late >= 0) {
            if (late <= LATE_WINDOW_MIN) {
              const res = await sendPush(rec.endpoint, env);
              if (res.status === 404 || res.status === 410) { await env.SUBS.delete(k.name); continue; }
            }
            rec.bdayLast = now.date;
            await env.SUBS.put(k.name, JSON.stringify(rec));
          }`,
   `          if (late >= 0) {
            /* marked first: a mark KV refuses must not become a push every minute */
            rec.bdayLast = now.date;
            try { await env.SUBS.put(k.name, JSON.stringify(rec)); } catch { continue; }
            if (late <= LATE_WINDOW_MIN) {
              const res = await sendPush(rec.endpoint, env);
              if (res.status === 404 || res.status === 410) { await env.SUBS.delete(k.name); continue; }
            }
          }`],
  [`        const res = await sendPush(rec.endpoint, env);
        if (res.status === 404 || res.status === 410) {
          await env.SUBS.delete(k.name);                   // subscription is gone for good
          continue;
        }
        // Mark sent even on a transient failure - better a missed day than a retry storm.
        rec.last = now.date;
        rec.lastStatus = res.status;
        await env.SUBS.put(k.name, JSON.stringify(rec));`,
   `        // Mark sent BEFORE sending, and send nothing if the mark is refused - better a missed day than a retry storm.
        rec.last = now.date;
        try { await env.SUBS.put(k.name, JSON.stringify(rec)); } catch { continue; }
        const res = await sendPush(rec.endpoint, env);
        if (res.status === 404 || res.status === 410) {
          await env.SUBS.delete(k.name);                   // subscription is gone for good
          continue;
        }
        if (res.status !== rec.lastStatus) { rec.lastStatus = res.status; try { await env.SUBS.put(k.name, JSON.stringify(rec)); } catch {} }`],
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
