// node tools/patches/medball-load.mjs - a medicine ball in the hands is the load (28 Dec): loadKind() did not know it, so a woodchop (x501) and a lateral
//   lunge with a ball (x502) fell through to the barbell and its plates. After the bodyweight test, so push-ups ON a ball (x248) stay bodyweight.
import fs from 'node:fs';
const F = 'dev/index.html', s = fs.readFileSync(F, 'utf8');
const esc = (t) => [...t].map((c) => (c === ' ' ? c : '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))).join('');
const at = `  if(q.indexOf('${esc('משקל גוף')}')>=0)return 'body';\n`;
const add = `  /* a medicine ball in the hands is the load; after the line above, so push-ups ON the ball stay the body's (28 Dec) */\n  if(q.indexOf('${esc('כדור כוח')}')>=0)return 'fixed';\n`;
if (s.includes('\r')) throw new Error('CRLF: convert dev/index.html to LF first');
if (s.split(at).length !== 2 || s.includes(add)) throw new Error('anchor');
const out = s.replace(at, () => at + add);
if (out.replace(add, () => '') !== s) throw new Error('does not reverse');
fs.writeFileSync(F, out); console.log('ok, +' + (out.length - s.length) + ' chars');
