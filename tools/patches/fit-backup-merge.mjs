/* The backup's "merge" restores the fitness records (29 Nov, item 9 of the Gymshark proposal).
 * Merge - the first button, "adds only what is missing" - skipped every key the device already had. The
 * whole workout history is ONE key, fit_log, so on a new phone where she had logged a single workout the
 * merge brought back none of the old ones and said it had worked. Walked: 3 workouts in the backup, 1 on
 * the phone, merge -> 1. Now three fitness keys are merged by their records, the device winning a tie:
 *   fit_log       workouts, by their timestamp, kept in date order (a second merge adds nothing)
 *   fit_weights   per exercise, the later entry wins
 *   fit_programs  plans, by id
 * and the PRs are read again from the merged log. Every other key behaves as before.
 * Run: node tools/patches/fit-backup-merge.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [String.raw`    if(mode==='merge'&&localStorage.getItem(k)!==null)continue;
    if(typeof data[k]!=='string')continue;
    try{localStorage.setItem(k,data[k]);n++;}catch(e){}
  }
  closeImport();`,
   String.raw`    if(typeof data[k]!=='string')continue;
    if(mode==='merge'&&localStorage.getItem(k)!==null){
      var _mg=BACKUP_MERGE[k],_mine,_theirs;
      if(!_mg)continue;
      try{_mine=JSON.parse(localStorage.getItem(k));_theirs=JSON.parse(data[k]);}catch(e){continue;}
      try{localStorage.setItem(k,JSON.stringify(_mg(_mine,_theirs)));n++;}catch(e){}
      continue;
    }
    try{localStorage.setItem(k,data[k]);n++;}catch(e){}
  }
  if(typeof prsRebuild==='function')prsRebuild();
  closeImport();`],
  [String.raw`function applyImport(mode){`,
   String.raw`/* THE RECORDS A MERGE MUST MERGE (29 Nov): a key that holds a whole history cannot be "added if missing" -
   on a phone that already logged one workout that brought back none of the others. Each is merged by its
   records, and what is on the device wins a tie. */
var BACKUP_MERGE={
  fit_log:function(a,b){if(!Array.isArray(a)||!Array.isArray(b))return a;
    var seen={},out=a.slice();a.forEach(function(e){if(e&&e.date)seen[e.date]=1;});
    b.forEach(function(e){if(e&&e.date&&!seen[e.date]){seen[e.date]=1;out.push(e);}});
    return out.sort(function(x,y){return (x.date||0)-(y.date||0);});},
  fit_weights:function(a,b){if(!a||!b||typeof a!=='object'||typeof b!=='object')return a;
    var out=Object.assign({},a);
    Object.keys(b).forEach(function(n){var x=out[n],y=b[n];if(!x||(y&&y.at&&x.at&&y.at>x.at))out[n]=y;});
    return out;},
  fit_programs:function(a,b){if(!Array.isArray(a)||!Array.isArray(b))return a;
    var ids={};a.forEach(function(p){if(p&&p.id)ids[p.id]=1;});
    return a.concat(b.filter(function(p){return p&&p.id&&!ids[p.id];}));}
};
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
