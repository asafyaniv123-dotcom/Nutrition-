/* The backup's "merge" keeps its promise everywhere (29 Nov, Asaf: extend the fitness fix to the whole app).
 * "Adds only what is missing; nothing here is overwritten" - but a key the device already had was skipped
 * whole, and most of the app keeps a history in one key: habits_log, people_v2, my_meals, book_quotes,
 * insights_data, plan_history, the closet, recipes... A new phone that had been used for a day got none of
 * them back. Now a key on both sides is merged by its shape, the device winning every tie:
 *   an object   field by field, recursively; a field the device has stays
 *   a list      records the device lacks are added, by id, date, at, ts or name (else by content);
 *               a list of plain values inside an object is a CHOICE (her goals, her sports) and stays
 *   anything else, and the settings in BACKUP_WHOLE, stay as the device has them
 * BACKUP_WHOLE holds the keys whose meaning is a set of choices, where a union would say something she
 * never chose: goals "mass" and "lose" at once, a week plan from two plans, an area she removed back home.
 * The fitness overrides (fit_log in date order, fit_weights the later entry) stay as they were.
 * Run: node tools/patches/backup-merge-all.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [String.raw`      var _mg=BACKUP_MERGE[k],_mine,_theirs;
      if(!_mg)continue;`,
   String.raw`      var _mg=BACKUP_MERGE[k]||(BACKUP_WHOLE[k]||/^fit_day_/.test(k)?null:bkMerge),_mine,_theirs;
      if(!_mg)continue;`],
  [String.raw`function applyImport(mode){`,
   String.raw`/* everything else merges by its shape (29 Nov): an object field by field, a list by its records, the
   device winning every tie - "adds only what is missing" taken literally. These stay whole: each is a set
   of choices, and half of one plus half of another is something she never chose. */
var BACKUP_WHOLE={fit_me:1,fit_week_plan:1,fit_wtplan:1,fit_active:1,fit_goal:1,home_areas:1,home_layout:1,
  plan_profile:1,plan_secs:1,sum_sections:1,app_lang:1,app_units:1,app_gender:1};
function bkMerge(a,b,inner){
  var isO=function(x){return x&&typeof x==='object'&&!Array.isArray(x);};
  if(isO(a)&&isO(b)){var o=Object.assign({},a);
    Object.keys(b).forEach(function(k){o[k]=(k in a)?bkMerge(a[k],b[k],1):b[k];});return o;}
  if(Array.isArray(a)&&Array.isArray(b)){
    var rec=function(x){return x&&typeof x==='object';};
    /* a list of plain values inside an object is a choice, not a history */
    if(inner&&!a.concat(b).some(rec))return a;
    var id=function(x){if(!rec(x))return 'v:'+JSON.stringify(x);
      var f=['id','date','at','ts','name'],i;for(i=0;i<f.length;i++)if(x[f[i]]!=null&&x[f[i]]!=='')return f[i]+':'+x[f[i]];
      return 'j:'+JSON.stringify(x);};
    var seen={},out=a.slice();a.forEach(function(x){seen[id(x)]=1;});
    b.forEach(function(x){var k=id(x);if(!seen[k]){seen[k]=1;out.push(x);}});
    return out;
  }
  return a;
}
function applyImport(mode){`],
];

let s = fs.readFileSync(file, 'utf8');
const list = rev ? PAIRS.map(([a, b]) => [b, a]).reverse() : PAIRS;
for (const [from, to] of list) {
  if (!from) { console.error('empty anchor'); process.exit(1); }
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor found ' + n + ' times:\n' + from.slice(0, 200)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + list.length + ' pairs to ' + file);
