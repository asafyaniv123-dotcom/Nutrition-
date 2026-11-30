/* fit-comp: the fitness hub as the approved Higgsfield comp (30 Nov, Asaf, on the comp itself: "why did
 * you undo what you did here and go back to a shallow design? I loved this. Put it in dev - only note that
 * the schedule's squares up top have room for the kind of workout").
 *  - the four cards carry the comp's words and objects: timer / stopwatch, stretching / the namaste figure,
 *    tracking / three porcelain bars, the workouts I liked / a porcelain screen with an amber play mark.
 *    The two new objects are cut from the comp (assets/fit/{screen,bars}.webp) and stand free, as there;
 *  - the week: seven raised squares, the letter, the day's workout inside, an amber line for a day that
 *    happened and the amber dot for today;
 *  - today's row is one line, "Pilates · today by the schedule", with its pill;
 *  - "your week" is the list card, and the goal - while it is unchosen - is its last row, "+ add",
 *    which opens the schedule, where the goal lives (28 Nov), instead of a card of chips on the hub.
 * Four new keys, answered in all eleven languages.
 * Run: node tools/patches/fit-comp.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  /* the four cards, with the comp's words and objects */
  [`  var by={};for(i=1;i<FIT_AREAS.length;i++)by[FIT_AREAS[i].id]=FIT_AREAS[i];
  h+='<div class="fr-list ftl ftb">'+(by.timer?fitRowHTML(by.timer):'')+(by.stretch?fitRowHTML(by.stretch):'')+
    '<button class="fr" onclick="_fitView=\\'weights\\';renderFitness()"><span class="fr-ic">'+
    '<svg viewBox="0 0 24 24"><path d="M6 19v-5"/><path d="M12 19V9"/><path d="M18 19V5"/></svg></span>'+
    '<span class="fr-x"><span class="fr-t">'+_t('מעקב')+'</span><span class="fr-s">'+_t('ההתקדמות שלי')+'</span></span></button>'+
    (by.videos?fitRowHTML(by.videos):'');
  return h+'</div>'+fitTrackCardHTML();`,
   `  var card=function(v,im,free,t,s){return '<button class="fr" onclick="_fitView=\\''+v+'\\';renderFitness()">'+
    '<span class="fr-ic fr-im'+(free?' fr-free':'')+'"><img src="'+liveBase()+'assets/fit/'+im+'.webp" alt=""></span>'+
    '<span class="fr-x"><span class="fr-t">'+t+'</span><span class="fr-s">'+s+'</span></span></button>';};
  h+='<div class="fr-list ftl ftb">'+
    card('timer','stopwatch',0,_t('טיימר'),_t('תזמון אימונים'))+
    card('stretch','stretch',0,_t('מתיחות'),_t('שחרור וגמישות'))+
    card('weights','bars',1,_t('מעקב'),_t('ההתקדמות שלי'))+
    card('videos','screen',1,_t('אימונים שאהבתי'),_t('האימונים המועדפים שלי'));
  return h+'</div>'+fitTrackCardHTML();`],
  /* the goal, while unchosen, is the last row of "your week" */
  [`      '<span><b>'+(pr?esc(fmtWeight(pr.weight)):'&ndash;')+'</b><i>'+(pr?esc(exLabel(pr.name)):_t('שיא אחרון'))+'</i></span>')+
    '</span></button>';`,
   `      '<span><b>'+(pr?esc(fmtWeight(pr.weight)):'&ndash;')+'</b><i>'+(pr?esc(exLabel(pr.name)):_t('שיא אחרון'))+'</i></span>')+
    '</span>'+((fitMe().out||[]).length||fitNoStrength()?'':
      '<span class="ftk-goal" onclick="event.stopPropagation();_fitView=\\'weekly-plan\\';renderFitness()">'+
      '<i>'+_t('המטרה שלי')+'</i><em><b>+</b>'+_t('להוסיף')+'</em></span>')+'</button>';`],
  [`        taking the top of the screen from the workouts. */
  h+=fitGoalCardHTML(true);`,
   `        taking the top of the screen from the workouts. Since 30 Nov an unchosen goal is the last row
        of "your week" instead, and the choosing happens on the schedule. */`],
  [`/* the week: what happened is a short amber line; today keeps its amber dot */
`,
   `/* THE COMP (30 Nov) */
/* the cards: the stopwatch and the figure in their dishes, the bars and the screen standing free */
html body.mod-fitness .ftb .fr-ic.fr-free{width:104px;height:84px;border-radius:0;background:none!important;box-shadow:none;margin:-6px 0 -2px}
html body.mod-fitness .ftb .fr-ic.fr-free img{border-radius:0;object-fit:contain}
html body.mod-fitness .ftb .fr-ic{width:76px;height:76px}
/* the week: seven raised squares, the letter on top and the day's workout inside */
html body.mod-fitness .fwk{gap:6px}
html body.mod-fitness .fwk-d{min-height:74px;border-radius:14px;gap:6px;padding:9px 2px 8px;
  box-shadow:-3px -3px 7px var(--nu-lit),3px 4px 9px var(--nu-shade-soft)}
html body.mod-fitness .fwk-l{font-size:13px;color:var(--nu-ink)}
html body.mod-fitness .fwk-t{font-size:10.5px}
/* today's row: one line and its pill */
html body.mod-fitness .fr.fh-today{padding:12px 16px;border-radius:16px}
html body.mod-fitness .fr.fh-today .fr-x{display:flex;flex-direction:row;flex-wrap:nowrap;align-items:baseline;gap:6px;min-width:0}
html body.mod-fitness .fr.fh-today .fr-t,html body.mod-fitness .fr.fh-today .fr-s{display:block;font-size:14px;font-weight:700;color:var(--nu-ink);margin:0;white-space:nowrap}
html body.mod-fitness .fr.fh-today .fr-t{flex:none}
html body.mod-fitness .fr.fh-today .fr-s{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;font-weight:600}
html body.mod-fitness .fr.fh-today .fr-s::before{content:"\\00b7";margin-inline-end:6px}
html body.mod-fitness .fh-today-go{border-radius:99px;padding:7px 16px;background:var(--nu-ground);
  box-shadow:-3px -3px 7px var(--nu-lit),3px 4px 8px var(--nu-shade-soft)}
/* your week: the labels start with a capital where the script has one; the goal is the last row */
html body.mod-fitness .ftk-l .ftk-g i{display:block}
html body.mod-fitness .ftk-l .ftk-g i::first-letter{text-transform:uppercase}
html body.mod-fitness .ftk-goal{display:flex;justify-content:space-between;align-items:center;padding:12px 0 10px;border-top:1px solid var(--nu-shade-soft)}
html body.mod-fitness .ftk-goal i{font-style:normal;font-size:14px;font-weight:800;color:var(--nu-ink)}
html body.mod-fitness .ftk-goal em{display:flex;align-items:center;gap:8px;font-style:normal;font-size:14px;font-weight:700;color:var(--nu-ink)}
html body.mod-fitness .ftk-goal em b{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;font-size:17px;
  background:var(--nu-ground);box-shadow:-2px -2px 5px var(--nu-lit),2px 3px 6px var(--nu-shade-soft)}
/* the week: what happened is a short amber line; today keeps its amber dot */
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
