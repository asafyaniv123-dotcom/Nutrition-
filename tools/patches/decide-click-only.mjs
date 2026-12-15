// node tools/patches/decide-click-only.mjs [--reverse] - Asaf, 16 Dec, a standing rule of the tool: a decision is taken ONLY from
//   the server, ONLY if it is newer than the page's publish time, and ONLY if he clicked. --line is gone; the review kit marks every
//   save with _by = {click: true, at} only from a trusted (real) user event, and decisions() refuses anything without it.
import fs from 'node:fs';
const rev = process.argv.includes('--reverse');
const P = [
  ['tools/sheets/review-kit.mjs', [
    [`var tm=null;function send(btn){if(!POST)return;var b=btn||document.getElementById('rk-send');
  fetch(POST,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({line:line(),decisions:S})})`,
     `var tm=null,BY=null;function send(btn){if(!POST||!BY)return;var b=btn||document.getElementById('rk-send');   /* nothing leaves the page before his first real click */
  fetch(POST,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({line:line(),decisions:Object.assign({},S,{_by:BY})})})`],
    [`function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}if(POST){clearTimeout(tm);tm=setTimeout(function(){send();},900);}}`,
     `function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}if(POST){clearTimeout(tm);tm=setTimeout(function(){send();},900);}}
function him(e){if(e&&e.isTrusted)BY={click:true,at:new Date().toISOString()};}   /* a script's click is not his */`],
    [`b.querySelector('.rk-b').addEventListener('click',function(){var s=`, `b.querySelector('.rk-b').addEventListener('click',function(e){him(e);var s=`],
    [`t.addEventListener('click',function(){var s=S[id]||{};s.tags=`, `t.addEventListener('click',function(e){him(e);var s=S[id]||{};s.tags=`],
    [`b.querySelector('.rk-n').addEventListener('input',function(e){var s=`, `b.querySelector('.rk-n').addEventListener('input',function(e){him(e);var s=`],
    [`if(POST)document.getElementById('rk-send').addEventListener('click',function(){this.textContent='שולח...';send(this);});`,
     `if(POST)document.getElementById('rk-send').addEventListener('click',function(e){him(e);this.textContent='שולח...';send(this);});`],
  ]],
  ['tools/sheets/workout-after.mjs', [
    [`// since: when the page was published. A decision saved before it belongs to an older page (the pilot's "all but 15"
//   was read as approving eight results he never saw, 15 Dec) - so it is no decision at all.
async function decisions(c, page, all, since) {
  let rejected, src;
  if (c.opt.line) { rejected = parseLine(c.opt.line, all); src = 'line'; }
  else {
    const B = process.env.REVIEW_BASE, K = process.env.REVIEW_KEY;
    if (!B || !K) throw new Error('no --line and no REVIEW_BASE/REVIEW_KEY: nothing to read his decisions from');
    const r = await fetch(\`\${B}/review/d/\${c.ID}/\${page}\`, { headers: { Authorization: 'Bearer ' + K } });
    if (r.status === 404) return null;
    const j = await r.json();
    if (since && !(j.at > since)) { c.log('  the saved ' + page + ' decision (' + j.at + ') is older than the page (' + since + ') - waiting for his answer on this one'); return null; } rejected = new Set(Object.entries(j.decisions || {}).filter(([k, v]) => v && v.no).map(([k]) => k)); src = 'server ' + j.at;
  }
  return { src, rejected: [...rejected], approved: all.filter((x) => !rejected.has(x)) };
}`,
     `// A STANDING RULE (Asaf, 16 Dec): a decision is taken ONLY from the server, ONLY if it is newer than the page's publish time
//   (since), and ONLY if he clicked (_by.click, which the review kit sets from a trusted user event alone). Nothing else is a
//   decision: not a line pasted into the command (--line is gone - on 15 Dec a line written from his message became 14-ship),
//   not an older page's answer (the pilot's "all but 15" read as approving eight results he never saw), not a page that saved
//   its own initial marks. A page with no publish time takes no decision at all.
async function decisions(c, page, all, since) {
  if (c.opt.line) throw new Error('--line is not a decision: only his clicks on the page, read from the server (rule of 16 Dec)');
  if (!since) throw new Error('the ' + page + ' page has no publish time - republish it; no decision is taken without one');
  const B = process.env.REVIEW_BASE, K = process.env.REVIEW_KEY;
  if (!B || !K) throw new Error('no REVIEW_BASE/REVIEW_KEY: his decisions are read from the server only');
  const r = await fetch(\`\${B}/review/d/\${c.ID}/\${page}\`, { headers: { Authorization: 'Bearer ' + K } });
  if (r.status === 404) return null;
  const j = await r.json(), D = j.decisions || {};
  if (!(j.at > since)) { c.log('  the saved ' + page + ' decision (' + j.at + ') is older than the page (' + since + ') - waiting for his answer on this one'); return null; }
  if (!(D._by && D._by.click === true)) { c.log('  the saved ' + page + ' decision (' + j.at + ') carries no click of his - not a decision, waiting'); return null; }
  const rejected = new Set(Object.entries(D).filter(([k, v]) => k[0] !== '_' && v && v.no).map(([k]) => k));
  return { src: 'server ' + j.at + ', clicked ' + D._by.at, rejected: [...rejected], approved: all.filter((x) => !rejected.has(x)) };
}`],
    [`const d = await decisions(c, 'gate', match.items.map((i) => String(i.n)));`, `const d = await decisions(c, 'gate', match.items.map((i) => String(i.n)), gate.at);`],
    [`const d2 = await decisions(c, 'products', prod.items.map((i) => String(i.n)), opt.line ? null : products.at || '9');`,
     `const d2 = await decisions(c, 'products', prod.items.map((i) => String(i.n)), products.at);`],
  ]],
  ['tools/sheets/workout.mjs', [
    [`  const kit = reviewKit('gate-' + ID, ID, { post: \`/review/d/\${ID}/gate\`, init });`,
     `  const at = new Date().toISOString();   // the publish time: a decision saved before it is not an answer to this page
  const kit = reviewKit('gate-' + ID, ID, { post: \`/review/d/\${ID}/gate\`, init, version: at });`],
    [`  return { page, url, verdict, cost, pilot, pilot_cost: pilotCost, exceptions: ex.map((i) => i.n) };`,
     `  return { page, url, verdict, cost, pilot, pilot_cost: pilotCost, exceptions: ex.map((i) => i.n), at };`],
    [`//   --- stops. Asaf decides on the page (buttons -> /review on the server, or the copied line: --line="...") ---
//   9 decide     node workout.mjs <id> --decide=gate [--line="<id> אושרו: הכול חוץ מ-3 (כיוון)"]`,
     `//   --- stops. Asaf decides on the page: his clicks -> /review on the server, the only source (rule of 16 Dec) ---
//   9 decide     node workout.mjs <id> --decide=gate`],
  ]],
  ['tools/sheets/workout-after.mjs', [
    [`//   node tools/sheets/workout.mjs <id> --decide=gate [--line="..."]       his gate decisions (the server, or the copied line)`,
     `//   node tools/sheets/workout.mjs <id> --decide=gate                      his gate decisions (his clicks, from the server only)`],
    [`//   node tools/sheets/workout.mjs <id> --decide=products [--line="..."]   his products decisions -> ship`,
     `//   node tools/sheets/workout.mjs <id> --decide=products                  his products decisions -> ship (the same rule)`],
  ]],
];
for (const [f, reps] of P) {
  let s = fs.readFileSync(f, 'utf8'); const crlf = s.includes('\r\n'); if (crlf) s = s.replace(/\r\n/g, '\n');
  for (const [a, b] of reps) { const [x, y] = rev ? [b, a] : [a, b]; const n = s.split(x).length - 1;
    if (n !== 1) throw new Error(f + ': anchor found ' + n + ' times: ' + x.slice(0, 80)); s = s.replace(x, () => y); }
  fs.writeFileSync(f, crlf ? s.replace(/\n/g, '\r\n') : s); console.log((rev ? 'reversed ' : 'patched ') + f);
}
