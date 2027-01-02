/* hk-gate (2 Jan): the doors to Apple Health show only where there is something behind them: in the iPhone app once its HealthPlugin is in
 * the build, and in dev. Until then the stable app, in a browser or on the phone, has no "connect a watch" row at all; the day a build
 * carries the plugin they appear by themselves. Somebody whose steps already come from a source keeps the row that says so.
 * Run: node tools/patches/hk-gate.mjs [file] [--reverse]   Check: tools/test-hk-gate.cjs
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const LOAD = "function hkLoad(){try{return JSON.parse(localStorage.getItem(HK_KEY)||'{}')||{};}catch(e){return {};}}\n";
const CARD = "  h+='<div class=\"card\"><div class=\"cttl\">'+_t('מקור הנתונים')+'</div>';\n  h+='<button onclick=\"hkSetup(";
const END = "color:var(--muted);margin-top:8px;font-family:inherit\">'+_t('סנכרן עכשיו')+'</button>';\n  h+='</div>';\n";
const HIST = "  if(!hkLoad().on&&!/Android/i.test(navigator.userAgent))h+='<button class=\"hk-new hk-go\"";
const P = [
  [LOAD, "/* is there a way in from here? Only the iPhone app that carries the plugin; dev always, to look at it */\nfunction hkHere(){return !!(hkPlugin()||window.__DEV__);}\n" + LOAD],
  [CARD, '  if(hkHere()||linked){\n' + CARD],
  [END, END + '  }\n'],
  [HIST, HIST.replace('if(!hkLoad()', 'if(hkHere()&&!hkLoad()')],
];
let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of rev ? [...P].reverse().map(([a, b]) => [b, a]) : P) {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(n + ' x ' + a.slice(0, 90));
  s = s.replace(a, () => b);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + P.length + ' pairs to ' + file);
