/* fit-hero-do: the big card on the fitness hub always does a workout (30 Nov, Asaf, on the phone:
 * "the 'I did it' is far too big - it should be what is meant to happen today, and the main
 * button should be 'do a workout'").
 * The card used to BE today's status - a Pilates day filled it with "I did it", a finished day
 * with "the summary", a rest day with "train anyway" - so the one big thing on the screen was
 * a report, not a way in. Now today's status is a slim row above (what the schedule says, with
 * its own small action), and the big card underneath is always "do a workout": straight into
 * today's plan when the schedule names one of hers, otherwise the choice of how to start.
 * Run: node tools/patches/fit-hero-do.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`  if(last&&last.name)when+=' \\u00b7 '+esc(last.name);
  var tp=fitTodayPlan(),tg=fitTodayProg(),go='fitStartSheet()',title=a.t,btn=_t('להתחיל');`,
   `  if(last&&last.name)when+=' \\u00b7 '+esc(last.name);
  var _lastLine=when;
  var tp=fitTodayPlan(),tg=fitTodayProg(),go='fitStartSheet()',title=a.t,btn=_t('להתחיל');`],
  [`  return '<button class="fh" onclick="'+go+'" style="background:'+gr[0]+'">'+
    '<div class="fh-ic"><svg viewBox="0 0 24 24" style="stroke:'+gr[1]+'">'+ic+'</svg></div>'+
    '<div class="fh-t">'+title+'</div>'+
    '<div class="fh-s">'+when+'</div>'+
    '<div class="fh-go" style="background:'+gr[1]+'">'+(did?_t('עשיתי'):btn)+'</div>'+
    '</button>';
}`,
   `  /* today, said small: what the schedule meant for today, with its own small action (30 Nov) */
  /* a status, not a way in: an other-training day, a finished day, a rest day */
  var row='',hgo=go,hs=when;
  if(did||(!tg&&title!==a.t)){
    /* the row's own action only when it has one the big card does not: "I did it", the summary */
    var own=go!=='fitStartSheet()';
    row='<'+(own?'button':'div')+' class="fr fh-today"'+(own?' onclick="'+go+'"':'')+'>'+
      '<span class="fr-ic" style="background:'+gr[0]+'"><svg viewBox="0 0 24 24" style="stroke:'+gr[1]+'">'+ic+'</svg></span>'+
      '<span class="fr-x"><span class="fr-t">'+title+'</span><span class="fr-s">'+when+'</span></span>'+
      (own?'<span class="fh-today-go">'+(did?_t('עשיתי'):btn)+'</span></button>':'</div>');
    hgo='fitStartSheet()';hs=_lastLine;
  }
  /* the big card is always a way in: today's plan if there is one, else the choice of how to start */
  return row+'<button class="fh" onclick="'+hgo+'" style="background:'+gr[0]+'">'+
    '<div class="fh-ic"><svg viewBox="0 0 24 24" style="stroke:'+gr[1]+'">'+a.ic+'</svg></div>'+
    '<div class="fh-t">'+_t('לבצע אימון')+'</div>'+
    '<div class="fh-s">'+hs+'</div>'+
    '<div class="fh-go" style="background:'+gr[1]+'">'+_t('להתחיל')+'</div>'+
    '</button>';
}`],
  [`.fh-go{display:inline-block;margin-top:15px;border-radius:14px;padding:11px 30px;`,
   `.fh-today{margin-bottom:12px}
html body.mod-fitness .fr.fh-today{flex-direction:row;align-items:center;gap:12px;min-height:0;padding:10px 12px;width:100%}
html body.mod-fitness .fr.fh-today .fr-x{flex:1;text-align:start}
html body.mod-fitness .fr.fh-today .fr-t{font-size:14px;font-weight:800}
html body.mod-fitness .fr.fh-today .fr-s{font-size:11.5px}
.fh-today-go{flex-shrink:0;font-size:13px;font-weight:800;color:var(--ink);padding:8px 14px;border-radius:12px;background:var(--bg,transparent);box-shadow:inset 2px 2px 5px var(--nu-shade,rgba(0,0,0,.08)),inset -2px -2px 5px var(--nu-lit,rgba(255,255,255,.7))}
.fh-go{display:inline-block;margin-top:15px;border-radius:14px;padding:11px 30px;`],
];

let s = fs.readFileSync(file, 'utf8');
const list = rev ? PAIRS.map(([a, b]) => [b, a]).reverse() : PAIRS;
for (const [from, to] of list) {
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor found ' + n + ' times:\n' + from.slice(0, 200)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + list.length + ' pairs to ' + file);
