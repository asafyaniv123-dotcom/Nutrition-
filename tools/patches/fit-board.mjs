/* fit-board: the rest of the fitness hub in the language of the evening's questions board (30 Nov,
 * Asaf approved the Higgsfield comp made with that board as its reference: "yes, the direction is
 * approved - only, up top in the squares, you must of course see the workouts you do").
 *  - the tools are a 2x2 grid of raised cards, as on the board: object in a well, a bold title,
 *    a muted line under it. Timer, stretching, tracking, the workouts I liked - in that order, so
 *    the two approved porcelain objects head the grid;
 *  - tracking's three numbers become "your week", a list card with rows, like "what you already
 *    wrote today";
 *  - the week strip keeps each day's workout name inside its square; a day that happened is marked
 *    by a short amber line instead of a terracotta dot - the amber is what was, the dot is today.
 * No new strings: מעקב, ההתקדמות שלי and השבוע שלך are answered in every language already.
 * Run: node tools/patches/fit-board.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  /* the week: a day you trained on names what you did, even where the plan named nothing */
  [`  for(i=0;i<log.length;i++)if(log[i].date)on[appDayOf(log[i].date)]=1;
  var h='<div class="fwk">', done=0, planned=0;`,
   `  for(i=0;i<log.length;i++)if(log[i].date)on[appDayOf(log[i].date)]=log[i];
  var h='<div class="fwk">', done=0, planned=0;`],
  [`       '<span class="fwk-t">'+(isPlan?esc(fitPlanName(e)):'&middot;')+'</span>'+`,
   `       '<span class="fwk-t">'+(isPlan?esc(fitPlanName(e)):isDone?esc(on[d].type?wtLabel(on[d].type):(on[d].name||'')):'&middot;')+'</span>'+`],
  /* the grid: four doors, the tracking one drawn here */
  [`  h+='<div class="fr-list ftl">';
  for(i=1;i<FIT_AREAS.length;i++)if(FIT_AREAS[i].id==='timer'||FIT_AREAS[i].id==='videos'||FIT_AREAS[i].id==='stretch')h+=fitRowHTML(FIT_AREAS[i]);
  return h+'</div>'+fitTrackCardHTML();`,
   `  /* THE BOARD (30 Nov): four raised cards, two to a row, as on the evening's questions board */
  var by={};for(i=1;i<FIT_AREAS.length;i++)by[FIT_AREAS[i].id]=FIT_AREAS[i];
  h+='<div class="fr-list ftl ftb">'+(by.timer?fitRowHTML(by.timer):'')+(by.stretch?fitRowHTML(by.stretch):'')+
    '<button class="fr" onclick="_fitView=\\'weights\\';renderFitness()"><span class="fr-ic">'+
    '<svg viewBox="0 0 24 24"><path d="M6 19v-5"/><path d="M12 19V9"/><path d="M18 19V5"/></svg></span>'+
    '<span class="fr-x"><span class="fr-t">'+_t('מעקב')+'</span><span class="fr-s">'+_t('ההתקדמות שלי')+'</span></span></button>'+
    (by.videos?fitRowHTML(by.videos):'');
  return h+'</div>'+fitTrackCardHTML();`],
  /* tracking's numbers: a list card with rows */
  [`  return '<button class="ftk" onclick="_fitView=\\'weights\\';renderFitness()">'+
    '<span class="ftk-h"><b>'+_t('מעקב')+'</b><em>'+_t('הכול')+' &#8249;</em></span>'+
    '<span class="ftk-g">'+`,
   `  return '<button class="ftk ftk-l" onclick="_fitView=\\'weights\\';renderFitness()">'+
    '<span class="ftk-h"><b>'+_t('השבוע שלך')+'</b><em>'+_t('הכול')+' &#8249;</em></span>'+
    '<span class="ftk-g">'+`],
  [`html body.mod-fitness .fr-im img{display:block;width:100%;height:100%;border-radius:50%}
`,
   `html body.mod-fitness .fr-im img{display:block;width:100%;height:100%;border-radius:50%}
/* THE BOARD (30 Nov): the tools as the evening's questions board draws its cards */
html body.mod-fitness .fr-list.ftl.ftb{grid-template-columns:1fr 1fr;gap:14px;padding:0;margin:16px 0;background:none;box-shadow:none}
html body.mod-fitness .ftb .fr,html body.mod-fitness .ftb .fr:last-child:nth-child(odd){gap:10px;padding:18px 8px 16px;border-radius:20px;
  box-shadow:-4px -4px 10px var(--nu-lit),5px 6px 14px var(--nu-shade-soft)}
html body.mod-fitness .ftb .fr-x{display:flex;flex-direction:column;align-items:center;min-width:0;max-width:100%}
html body.mod-fitness .ftb .fr-ic{width:70px;height:70px}
html body.mod-fitness .ftb .fr-ic svg{width:28px;height:28px}
html body.mod-fitness .ftb .fr-t{font-size:15px;font-weight:800;line-height:1.25}
html body.mod-fitness .ftb .fr-s{display:block;font-size:11.5px;line-height:1.35;margin-top:3px}
/* your week: a list card, a row a number */
html body.mod-fitness .ftk-l{padding:16px 18px 8px}
html body.mod-fitness .ftk-l .ftk-h b{font-size:17px}
html body.mod-fitness .ftk-l .ftk-g{display:flex;flex-direction:column;gap:0;margin-top:8px}
html body.mod-fitness .ftk-l .ftk-g>span{flex-direction:row-reverse;justify-content:space-between;align-items:center;
  padding:11px 0;border-radius:0;box-shadow:none;border-top:1px solid var(--nu-shade-soft)}
html body.mod-fitness .ftk-l .ftk-g b{font-size:15px}
html body.mod-fitness .ftk-l .ftk-g i{font-size:14px;font-weight:600;color:var(--nu-ink);text-align:start}
/* the week: what happened is a short amber line; today keeps its amber dot */
html body.mod-fitness .fwk-d.done .fwk-o{width:16px;height:3px;border-radius:2px;background:var(--nu-amber);box-shadow:0 0 6px 1px rgba(240,169,46,.45)}
html body.mod-fitness .fwk-d.now.done .fwk-o{width:7px;height:7px;border-radius:50%}
`],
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
