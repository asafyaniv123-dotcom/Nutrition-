// node tools/sheets/plan.mjs - builds exercise-sheets/plan.html from the repo root: every library row with no demo of its own (no EX_DEMO
//   entry in dev/index.html or index.html), in the order Asaf set on 11 Dec. First the 51 variants of library-triage.json's
//   retriage_11dec, by tier: home (band, kettlebell, a pair of dumbbells, TRX, or nothing), then gym, then rare. Then what is in
//   progress elsewhere, what shares a base demo, and what is closed. Each row carries its status from progress.json. Fails on any row
//   it cannot place, so nothing without a demo goes missing from the page. Rebuild after every approval.
import fs from 'node:fs';
const L = ((j) => j.exercises || j)(JSON.parse(fs.readFileSync('data/exercises.json', 'utf8')));
const by = Object.fromEntries(L.map((e) => [e.id, e]));
const demoIn = (f) => {
  const h = fs.readFileSync(f, 'utf8');
  // EX_DEMO carries /* comments */ between ids; strip them, or the id after each comment reads as missing (x13 did)
  const d = new Set(h.match(/EX_DEMO\s*=\s*\{([^}]*)\}/)[1].replace(/\/\*[\s\S]*?\*\//g, '').split(',').map((x) => x.split(':')[0].trim()));
  const of = Object.fromEntries([...(h.match(/EX_DEMO_OF\s*=\s*\{([^}]*)\}/) || [, ''])[1].matchAll(/(x\d+)\s*:\s*'(x\d+)'/g)].map((m) => [m[1], m[2]]));
  return { d, of };
};
const dev = demoIn('dev/index.html'), st = demoIn('index.html');
const T = JSON.parse(fs.readFileSync('exercise-sheets/library-triage.json', 'utf8'));
const P = JSON.parse(fs.readFileSync('exercise-sheets/progress.json', 'utf8'));
const R = T.retriage_11dec;
const left = L.filter((e) => !dev.d.has(e.id) && !st.d.has(e.id));
const NEXT = ['x232', 'x233', 'x235', 'x334', 'x56']; // the first reference batch, 11 Dec (variants-11dec/review-refs.html)

const placed = new Set();
const take = (id) => { placed.add(id); return by[id]; };
const tiers = { home: R.variants.home, gym: R.variants.gym, rare: R.variants.rare };
const shared = Object.entries(R.shared).map(([id, s]) => ({ id, ...s }));
for (const [id, base] of Object.entries(T.alias_18nov || {})) if (/^x\d+$/.test(id)) shared.push({ id, base, why: 'Asaf, 18 Nov: the same movement' });
const closed = [];
for (const [k, ids] of Object.entries(T.closed)) if (Array.isArray(ids)) for (const id of ids) closed.push({ id, why: { cardio: 'אירובי - בלי לולאה', banned: 'עוד וריאציית לחיצת חזה (אסף, 9.11)', walks: 'הליכה - לא נראית טבעית בשני פריימים', no_motion: 'התנועה לא נראית' }[k] || k });
const leftIds = new Set(left.map((e) => e.id)), inVar = new Set(Object.values(tiers).flat().map((v) => v.id));
for (const list of [closed, shared]) for (let i = list.length - 1; i >= 0; i--) if (!leftIds.has(list[i].id) || inVar.has(list[i].id)) list.splice(i, 1);
const inTiers = new Set(Object.values(tiers).flat().map((v) => v.id));
const closedIds = new Set(closed.map((c) => c.id));
const sharedIds = new Set(shared.map((s) => s.id));
const progress = left.filter((e) => !inTiers.has(e.id) && !closedIds.has(e.id) && !sharedIds.has(e.id));
const unknown = progress.filter((e) => !P[e.id]).map((e) => e.id);
if (unknown.length) throw new Error('no place for: ' + unknown.join(' '));

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const ST = { done: 'אושר', frames: 'מחכה לך', rejected: 'נדחה', 'stage-a': 'פריים 1 מחכה', refs: 'רפרנסים מחכים', hold: 'בהמתנה', closed: 'נסגר', skipped: 'דולג', duplicate: 'כפילות', alias: 'קישור' };
const status = (id) => P[id] ? `<span class="st">${esc(ST[P[id].status] || P[id].status)}</span>` : '';
const eq = (e) => (e.q || []).join(', ');
const row = (e, why, note) => `<li${NEXT.includes(e.id) ? ' class="next"' : ''}><b>${esc(e.n)}</b> <i dir="ltr">${esc(e.en)}</i> <code>${e.id}</code> ${status(e.id)}`
  + `<div class="d">${esc(eq(e))}${why ? ' · ' + esc(why) : ''}${note ? `<br><em>${esc(note)}</em>` : ''}${NEXT.includes(e.id) ? '<br><strong>באצוות הרפרנסים הראשונה</strong>' : ''}</div></li>`;
const TIER = { home: ['1. ציוד לבית', 'גומייה, קטלבל, זוג משקולות, TRX - ובסוף הקבוצה אלה שלא צריכים ציוד בכלל'], gym: ['2. חדר כושר', 'מתח, מוט, סמית׳, כבלים, פלטה'], rare: ['3. וריאציות נדירות', 'מכונות מיוחדות, גומייה על ספסל, סיבובים, סומו מגבהים'] };
const tierHtml = Object.entries(tiers).map(([t, list]) => `<h2>${TIER[t][0]} <span>${list.length}</span></h2><p class="s">${TIER[t][1]}</p><ol>`
  + list.map((v) => row(take(v.id), v.why, v.note)).join('') + '</ol>').join('');
const total = Object.values(tiers).flat().length;
const page = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>תרגילים בלי הדגמה - סדר העבודה</title><style>
body{margin:0;padding:16px;background:#15100b;color:#f3e6d3;font:15px/1.55 system-ui,sans-serif;max-width:900px;margin-inline:auto}
h1{font-size:22px;margin:0 0 4px}p{color:#c9b79f;margin:0 0 12px}h2{font-size:19px;margin:28px 0 2px;color:#ffc46b}
h2 span{color:#9c8a73;font-weight:400}p.s{font-size:13px;margin:0 0 8px}ol,ul{margin:0;padding:0 22px 0 0}li{margin:6px 0}
i{color:#b9a68c;font-style:normal;font-size:13px}code{color:#8f7d66;font-size:12px}.d{color:#a8957d;font-size:13px}
em{color:#d98a6a;font-style:normal}.st{background:#2c2118;border:1px solid #4a3828;border-radius:6px;padding:0 6px;font-size:12px;color:#e8a54a}
li.next{background:#261b10;border-right:3px solid #ffc46b;padding:4px 8px;border-radius:4px}strong{color:#ffc46b;font-weight:600}</style></head><body>
<h1>תרגילים בלי הדגמה - סדר העבודה</h1>
<p>${left.length} תרגילים בספרייה בלי הדגמה משלהם (מתוך ${L.length}), נכון ל-${new Date().toISOString().slice(0, 10)}.
מתוכם ${total} וריאציות שסווגו ב-16.11 ככפילויות ומקבלות עכשיו הדגמה משלהן (אסף, 11.12: "לכל ציוד סרטון שייחודי עבור התנועה איתו"), לפי הסדר למטה.</p>
${tierHtml}
<h2>4. כבר בעבודה, מחוץ לרשימה <span>${progress.length}</span></h2><ul>${progress.map((e) => row(take(e.id), '', (P[e.id].note || '').split('|')[0].slice(0, 160))).join('')}</ul>
<h2>5. חולקים הדגמה של תרגיל אחר <span>${shared.length}</span></h2><p class="s">מה ששני פריימים לא מראים (עצירה, שרשראות, בלוקים), או אותו ציוד, אחיזה ותנועה בשם אחר</p>
<ul>${shared.map((s) => row(take(s.id), 'מקבל את ' + s.base + ' · ' + s.why)).join('')}</ul>
<h2>6. סגורים <span>${closed.length}</span></h2><ul>${closed.map((c) => row(take(c.id), c.why)).join('')}</ul>
<p class="s">ועוד ${R.own_demo.length} מהכפילויות של 16.11 כבר עם הדגמה משלהן ב-dev וביציב: ${R.own_demo.join(', ')}.</p>
</body></html>`;
const lost = left.filter((e) => !placed.has(e.id)).map((e) => e.id);
if (lost.length) throw new Error('not on the page: ' + lost.join(' '));
fs.writeFileSync('exercise-sheets/plan.html', page);
console.log('no own demo', left.length, '| home', tiers.home.length, 'gym', tiers.gym.length, 'rare', tiers.rare.length, '| in progress', progress.length, 'shared', shared.length, 'closed', closed.length);
