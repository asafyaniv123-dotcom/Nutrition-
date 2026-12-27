// node tools/patches/treadmill.mjs [--undo] - treadmill workouts (Asaf, 27 Dec 2026: "נראה מעולה תוסיף לדב וליציב")
//   A tester asked for treadmill segments by speed and incline. The approved sketch: 14 single workouts in three levels,
//   4 plans of a few weeks, a screen before the start, a player that says what to press ten seconds ahead, and a finish
//   that goes into the workout diary. Entry: 'הליכון' in the 'אימון חדש' sheet, beside 'אימון על זמן'.
//   The code: tools/patches/treadmill/trd.css and trd.js. The words: tools/lang-treadmill.mjs. The pictures: assets/fit/trd-*.webp
//   (the walker cost one Higgsfield credit he approved; the runner is assets/muscles/cardio.jpg). Check: app-walks/treadmill-walk.cjs.
//   Also here, found while saving a treadmill workout: a cardio row in the summary was read as "0 reps" and its distance was
//   nowhere, and the history card said "0 volume" - both now show the distance. And the minimized timer and the rest pill
//   stood off the left edge in every left-to-right language (right:50% with translateX(-50%)): they are centred now.
import fs from 'fs';
const F = 'dev/index.html', undo = process.argv.includes('--undo'), D = 'tools/patches/treadmill/';
let s = fs.readFileSync(F, 'utf8');
const css = fs.readFileSync(D + 'trd.css', 'utf8'), js = fs.readFileSync(D + 'trd.js', 'utf8');
const after = (a, b) => [a, a + b], before = (a, b) => [a, b + a];
const E = [
  after(`.tmzp-o .tmz-p{font-size:14px;padding:8px 14px;flex:none}\n`, css),
  before(`/* ── ON THE CLOCK, BUILT FOR YOU (1 Dec) ──\n   Asaf:`, js),
  before(`/* Minutes per kilometre, or per mile. One place owns the slash`, `/* Speed, as it is written on a treadmill. Kept in km/h always, like every distance here is kept in metres. */
function speedUnit(){return APP_UNITS==='imperial'?'mph':''+_t('קמ״ש')+'';}
function toDisplaySpeed(kmh){return toDisplayDist((+kmh||0)*1000);}
function fromDisplaySpeed(v){return fromDisplayDist(v)/1000;}
`),
  after(`  else if(_fitView==='tmzprev')renderFitTmzPrev();\n`, `  else if(_fitView==='tread')renderFitTread();\n`),
  [`v==='timed'?_t('אימון על זמן'):_t('כושר');\n}\nfunction hdrHomePaint`, `v==='timed'?_t('אימון על זמן'):v==='tread'?_t('הליכון'):v==='treadplan'?trdName(_trd.pl):_t('כושר');\n}\nfunction hdrHomePaint`],
  before(`  /* first the plan, then nothing planned, then one built for you.`, `  h+='<button onclick="fitSheetClose();trdOpen()"><b>'+esc(_t('הליכון'))+'</b><span>'+esc(_t('מקטעים של מהירות ושיפוע, עם קול שאומר מה לשנות'))+'</span></button>';\n`),
  [`function gtAud(){return (_wtPlan&&_wtPlan.kind==='follow')?gtAudMode():'all';}`, `function gtAud(){return (_trp||(_wtPlan&&_wtPlan.kind==='follow'))?gtAudMode():'all';}`],
  // the summary: a cardio row is minutes and metres, not zero reps
  [`    (ex.sets||[]).forEach(function(s){\n      if(s.rpe!=null)rated=true;`, `    (ex.sets||[]).forEach(function(s){\n      if(s.mins>0||s.dist>0){h+='<span>'+esc(cardioRowHTML(s))+'</span>';return;}\n      if(s.rpe!=null)rated=true;`],
  [`     stat('vol',totalVol>0?nfmt(volDisp(totalVol)):'&ndash;',_t('נפח ({u})',{u:weightUnit()}))+`, `     (_km>0&&!totalVol?stat('steps',nfmt(toDisplayDist(_km),{maximumFractionDigits:1}),_t('מרחק ({u})',{u:distUnit()})):stat('vol',totalVol>0?nfmt(volDisp(totalVol)):'&ndash;',_t('נפח ({u})',{u:weightUnit()})))+`],
  [`  entry.exercises.forEach(function(ex){var k=(ex.sets||[]).length||(ex.timed||[]).length;_ns+=k;if(k)_ne++;});`, `  var _km=fitMetres(entry);\n  entry.exercises.forEach(function(ex){var k=(ex.sets||[]).length||(ex.timed||[]).length;_ns+=k;if(k)_ne++;});`],
  before(`function renderFitSummary(){\n`, `/* metres walked, run or ridden in a workout */\nfunction fitMetres(entry){var m=0;(entry.exercises||[]).forEach(function(ex){(ex.sets||[]).forEach(function(s){m+=+s.dist||0;});});return m;}\n`),
  [`    else if(entry.exercises.length)h+='<span class="wh-v">'+nfmt(volDisp(vol))`, `    else if(!vol&&fitMetres(entry)>0)h+='<span class="wh-v">'+esc(fmtDist(fitMetres(entry)))+'</span>';\n    else if(entry.exercises.length)h+='<span class="wh-v">'+nfmt(volDisp(vol))`],
  after(`  '{n} פעמים':{one:'פעם אחת',two:'פעמיים',other:'{n} פעמים'},\n`, `  /* treadmill sentences (27 Dec) */
  'חוזרים {n} פעמים':{one:'פעם אחת',two:'חוזרים פעמיים',other:'חוזרים {n} פעמים'},
  '{a} מהר,\\n{b} לאט,\\nחוזרים {n} פעמים':{one:'{a} מהר,\\n{b} לאט,\\nפעם אחת',two:'{a} מהר,\\n{b} לאט,\\nחוזרים פעמיים',other:'{a} מהר,\\n{b} לאט,\\nחוזרים {n} פעמים'},
  '{a} בעלייה,\\n{b} במישור,\\nחוזרים {n} פעמים':{one:'{a} בעלייה,\\n{b} במישור,\\nפעם אחת',two:'{a} בעלייה,\\n{b} במישור,\\nחוזרים פעמיים',other:'{a} בעלייה,\\n{b} במישור,\\nחוזרים {n} פעמים'},
  '{a} ריצה,\\n{b} הליכה,\\nחוזרים {n} פעמים':{one:'{a} ריצה,\\n{b} הליכה,\\nפעם אחת',two:'{a} ריצה,\\n{b} הליכה,\\nחוזרים פעמיים',other:'{a} ריצה,\\n{b} הליכה,\\nחוזרים {n} פעמים'},
  '{n} ריצות של {t}':{one:'ריצה אחת של {t}',two:'שתי ריצות של {t}',other:'{n} ריצות של {t}'},
  '{n} פעמים {t} מהר':{one:'פעם אחת {t} מהר',two:'פעמיים {t} מהר',other:'{n} פעמים {t} מהר'},
`),
  // centred in both directions: from the inline end this stood off the left edge in every left-to-right language
  [`.wtp{position:fixed;inset-inline-end:50%;transform:translateX(-50%);`, `.wtp{position:fixed;left:50%;transform:translateX(-50%);`],
  [`.fw-rest{position:fixed;inset-inline-end:50%;transform:translateX(-50%);`, `.fw-rest{position:fixed;left:50%;transform:translateX(-50%);`],
];
for (const [a, b] of undo ? E.map(([a, b]) => [b, a]).reverse() : E) {
  const n = s.split(a).length - 1;
  if (n !== 1) { console.error('found ' + n + ' times, nothing written:\n' + a.slice(0, 200)); process.exit(1); }
  s = s.replace(a, () => b);
}
fs.writeFileSync(F, s);
console.log(undo ? 'undone' : 'applied');
