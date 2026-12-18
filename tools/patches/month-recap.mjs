// node tools/patches/month-recap.mjs [--reverse] - the monthly recap (18 Dec), screens 1-10 of the approved
//   review pages, without screen 11 (Asaf: "תכניס את מה שעשית בלי הדבר האחרון הזה כדי שזאת בכלל תהיה אפשרות").
//   The code lives in tools/patches/month-recap/ (recap.css, recap.js, demo.js); this places it in
//   dev/index.html and wires the three ways in: the card at the top of Me, the shelf of months in the
//   week tab, and the float after the binder lands on the month's last evening. Reverses byte for byte.
import fs from 'node:fs';
const F = 'dev/index.html', REV = process.argv.includes('--reverse'), D = 'tools/patches/month-recap/';
const css = fs.readFileSync(D + 'recap.css', 'utf8').replace(/\r\n/g, '\n');
const js = fs.readFileSync(D + 'recap.js', 'utf8').replace(/\r\n/g, '\n');
const demo = fs.readFileSync(D + 'demo.js', 'utf8').replace(/\r\n/g, '\n');
const P = [
 // the styles, before the weekly deck's
 [".wkd{position:fixed;inset:0;z-index:460;background:#171310;overflow:hidden}\n",
  css + ".wkd{position:fixed;inset:0;z-index:460;background:#171310;overflow:hidden}\n"],
 // the code, before renderMe
 ["function renderMe(){\n", js + "function renderMe(){\n"],
 // the card at the top of Me, above the week's
 ["  h+=wkCardHTML();\n", "  h+=mrcCardHTML();\n  h+=wkCardHTML();\n"],
 // the shelf of months, first in the week tab
 ["  var _wk=weekCardHTML(),_mo=monthCardHTML();\n  h+=_wk+_mo;\n",
  "  var _wk=weekCardHTML(),_mo=monthCardHTML();\n  h+=mrcShelfHTML()+_wk+_mo;\n"],
 // next month's sentence, every evening of it
 ["  h+=wkCarryLine();\n", "  h+=wkCarryLine()+mrcCarryLine();\n"],
 // the last evening: after the binder lands, in both of its endings
 ["if(!cell||!ov||!me||!me.offsetParent||!cell.animate){if(ov)ov.remove();if(cell){cell.classList.add('rff-landed');}return;}",
  "if(!cell||!ov||!me||!me.offsetParent||!cell.animate){if(ov)ov.remove();if(cell){cell.classList.add('rff-landed');}mrcAfterLand(ds);return;}"],
 ["    ov.remove();cell.classList.remove('rff-wait');cell.classList.add('rff-landed');\n",
  "    ov.remove();cell.classList.remove('rff-wait');cell.classList.add('rff-landed');\n    mrcAfterLand(ds);\n"],
 // a month to test with, in the dev-only block
 ["    return Promise.all(jobs);\n  };\n\n  document.addEventListener('DOMContentLoaded',function(){\n",
  "    return Promise.all(jobs);\n  };\n" + demo + "\n  document.addEventListener('DOMContentLoaded',function(){\n"]];
let t = fs.readFileSync(F, 'utf8');
if (/\r\n/.test(t)) throw new Error('dev/index.html is CRLF - convert to LF first');
if (!REV) for (const n of ['mrcOpen', 'mrcData', 'mrcPageDefs', '_mrc', 'mrcCardHTML', 'mrcShelfHTML', 'mrcCarryLine', 'mrcAfterLand', 'mrcFloat'])
  if (new RegExp('\\b' + n + '\\b').test(t)) throw new Error('name taken: ' + n);
for (const [a, b] of P) { const [x, y] = REV ? [b, a] : [a, b]; if (t.split(x).length !== 2) throw new Error('anchor count != 1: ' + x.slice(0, 70)); t = t.replace(x, () => y); }
fs.writeFileSync(F, t); console.log(REV ? 'reversed' : 'applied');
