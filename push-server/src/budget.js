/* ── THE MONEY GUARD ── (Asaf, 27 Dec 2026: 15,000 people who try a week and do not pay must not be able to ruin him)
   Every model call by somebody who is not paying is taken out of two purses, in dollars, BEFORE it is made:
     their own    a trial has one for the whole trial, not per day
     the pot      one per month for all the trials together, and one for the web app, which has no way to pay
   A purse that cannot cover the call refuses it. What the call really cost replaces the estimate when it ends; if that
   never arrives the estimate stands, so a fault costs the person an answer and never costs Asaf money.

   Why a Durable Object and not KV: KV lets two calls read the same number, refuses more than one write a second to a key,
   and kvSoft drops a write the day's quota refused. A guard with any of the three lets money through under exactly the
   crowd it is for. One object answers one call at a time.

   WHO PAYS IS NEVER STOPPED (Asaf, 27 Dec: "whoever paid did all they had to do"). No purse, and the daily caps written for
   a free app are lifted for them to PAID_DAY, which no person reaches: it is there for a robot on a stolen account. What a
   subscriber costs is kept down by the model that answers, not by a wall.

   Works only while PAYWALL is on. Vars, in dollars, all optional: TRIAL_AI_USD, TRIAL_POT_USD, WEB_AI_USD, WEB_POT_USD. Check: node tools/test-ai-budget.mjs */

/* $ per million tokens, input / output. Gemini 3.6 Flash is written at its price from 1 Jan 2027, double today's.
   A model that is not here is counted at the dearest price, never as free. The same list, by hand, is in admin/cost.html. */
const PRICE = { 'claude-haiku-4-5-20251001': [1, 5], 'claude-haiku-5-5': [0.1, 0.5], 'claude-sonnet-5': [2, 10], 'claude-sonnet-5-5': [2, 10],
  'claude-sonnet-5-6': [2, 10], 'claude-opus-5-5': [4, 20], 'claude-opus-5-6': [4, 20], 'gemini-3.6-flash': [1.5, 7.5], 'gemini-2.5-flash': [0.3, 2.5] };
const DEAR = [8, 40];
/* taken before the call; a call whose tokens cannot be read (a stream) stays at STREAM */
export const HOLD = 0.03;
const STREAM = 0.02;

export function callUsd(c) {
  if (c.e) return 0;
  if (!c.i && !c.o) return STREAM;
  const p = PRICE[c.m] || DEAR, cr = c.cr || 0, cw = c.cw || 0, cw1h = Math.min(cw, c.cw1h || 0);
  /* a write for an hour is twice the input price, for five minutes 1.25 times */
  /* a cache read is a tenth of the input price, a twentieth on the 5.6 models */
  const rd = /-5-6$/.test(String(c.m || '')) ? 0.05 : 0.1;
  return ((c.i - cr - cw) * p[0] + cr * p[0] * rd + (cw - cw1h) * p[0] * 1.25 + cw1h * p[0] * 2 + c.o * p[1]) / 1e6;
}

const usd = (v, d) => { const n = Number(v); return v !== undefined && v !== '' && n >= 0 ? n : d; };
/* which purses this caller spends from. s is proStatus's answer; null when nobody is limited (who pays, a grant, PRO_ALL) */
export function purses(env, s, web, who, now) {
  const m = new Date(now).toISOString().slice(0, 7);
  if (s && s.pro && s.kind === 'trial' && s.why !== 'grant' && s.why !== 'all') return { why: 'trial',
    own: ['t:' + (s.sid || who), usd(env.TRIAL_AI_USD, 0.4)], pot: ['pot:trial:' + m, usd(env.TRIAL_POT_USD, 200)] };
  if (s && s.pro) return null;
  if (web) return { why: 'month', own: ['w:' + who + ':' + m, usd(env.WEB_AI_USD, 0.4)], pot: ['pot:web:' + m, usd(env.WEB_POT_USD, 20)] };
  return null;
}

const ask = async (env, body) => {
  const st = env.BUDGET.get(env.BUDGET.idFromName('all'));
  return (await st.fetch('https://budget/', { method: 'POST', body: JSON.stringify(body) })).json();
};
const PAID_DAY = 1000;
/* env here is this one request's own copy, so nobody else's caps move */
export function paidCaps(env) {
  for (const k of ['COACH', 'COACH_IP', 'PARSE', 'MATCH', 'CROSS', 'PLAN', 'TRANSCRIBE', 'SAY', 'FITCMD', 'ROUTE', 'SCHEDULE', 'BEEM', 'ACT', 'TALK', 'ASK', 'EST',
    'RECIPE', 'PARTS', 'SEE', 'VISION', 'ANALYZE', 'WEEK']) env[k + '_DAILY_CAP'] = PAID_DAY;
  env.FREE_COACH_DAILY = 0;
}
/* true when the call may be made. A guard that cannot be reached refuses. */
export async function budgetTake(env, p) {
  try { return (await ask(env, { op: 'take', usd: HOLD, purses: [p.own, p.pot] })).ok === true; }
  catch { return false; }
}
export async function budgetSettle(env, p, calls) {
  const real = calls.reduce((a, c) => a + callUsd(c), 0);
  try { await ask(env, { op: 'settle', usd: real - HOLD, purses: [p.own, p.pot] }); } catch {}
}

export class Budget {
  constructor(state) { this.s = state.storage; }
  async fetch(req) {
    const b = await req.json(), keys = b.purses.map((x) => x[0]);
    return this.s.transaction(async (tx) => {
      const has = await Promise.all(keys.map((k) => tx.get(k)));
      if (b.op === 'take' && b.purses.some((x, i) => (has[i] || 0) + b.usd > x[1] + 1e-9)) return Response.json({ ok: false });
      await Promise.all(keys.map((k, i) => tx.put(k, Math.max(0, (has[i] || 0) + b.usd))));
      return Response.json({ ok: true });
    });
  }
}
