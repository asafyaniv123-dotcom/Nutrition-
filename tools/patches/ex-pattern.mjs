// node tools/patches/ex-pattern.mjs [--undo] - the movement pattern of an exercise, in the app (Asaf, 16 Dec: "add to every exercise
//   a movement-pattern field the generator can use, translated into every language, dev only"). The library rows carry pt
//   (tools/add-patterns.mjs, from exercise-sheets/patterns.json); this gives the app:
//   EX_PATTERNS - the eleven stored values, in order (data: compared and stored, never shown - the label is exPatternLabel);
//   exPattern(e) - the value of a row or an id, '' when unknown, for the generator and anything that groups by pattern;
//   exPatternLabel(v) - the word a person reads, one key per value with the context '|דפוס' (משיכה and ליבה already mean other things);
//   and the exercise's detail shows it on its family line: family · pattern · level.
//   Names asserted free in dev before (EX_PATTERNS, exPattern, exPatternLabel: 0 each). EOL-aware (CRLF here).
import fs from 'fs';
const F = 'dev/index.html', undo = process.argv.includes('--undo');
let s = fs.readFileSync(F, 'utf8');
const NL = s.includes('\r\n') ? '\r\n' : '\n', n = (x) => x.replace(/\n/g, NL);
const ADD =
  `/* the movement pattern (pt in the library, 16 Dec): stored values, compared - the label is exPatternLabel */\n` +
  `var EX_PATTERNS=['push-h','push-v','pull','squat','hinge','single-leg','core','rotation','cardio','isolation','mobility'];   // i18n-exempt: stored keys\n` +
  `function exPattern(e){if(typeof e==='string')e=exAll().find(function(x){return x.id===e;});return e&&EX_PATTERNS.indexOf(e.pt)>=0?e.pt:'';}\n` +
  `function exPatternLabel(v){\n` +
  `  switch(v){\n` +
  `    case 'push-h':return _t('דחיפה אופקית|דפוס');\n` +
  `    case 'push-v':return _t('דחיפה אנכית|דפוס');\n` +
  `    case 'pull':return _t('משיכה|דפוס');\n` +
  `    case 'squat':return _t('סקוואט|דפוס');\n` +
  `    case 'hinge':return _t('הינג׳|דפוס');\n` +
  `    case 'single-leg':return _t('רגל אחת|דפוס');\n` +
  `    case 'core':return _t('ליבה|דפוס');\n` +
  `    case 'rotation':return _t('סיבוב|דפוס');\n` +
  `    case 'cardio':return _t('קרדיו|דפוס');\n` +
  `    case 'isolation':return _t('בידוד|דפוס');\n` +
  `    case 'mobility':return _t('מוביליות|דפוס');\n` +
  `  }\n` +
  `  return '';\n` +
  `}\n`;
const EDITS = [
  [`function exOpen(){\n  _exQ='';`, ADD + `function exOpen(){\n  _exQ='';`],
  [`  if(e.f||e.lv)h+='<div class="xd-meta xd-fam">'+esc([e.f?exFamTitle(e.f):'',e.lv?exLevelLabel(e.lv):''].filter(Boolean).join(' · '))+'</div>';`,
   `  if(e.f||e.lv||exPattern(e))h+='<div class="xd-meta xd-fam">'+esc([e.f?exFamTitle(e.f):'',exPatternLabel(exPattern(e)),e.lv?exLevelLabel(e.lv):''].filter(Boolean).join(' · '))+'</div>';`],
];
for (const [a0, b0] of EDITS) {
  const [a, b] = undo ? [n(b0), n(a0)] : [n(a0), n(b0)];
  const c = s.split(a).length - 1;
  if (c !== 1) { console.error('anchor count ' + c + ': ' + a.slice(0, 90)); process.exit(1); }
  s = s.replace(a, () => b);
}
fs.writeFileSync(F, s);
console.log(undo ? 'undone' : 'applied', EDITS.length, 'edits');
