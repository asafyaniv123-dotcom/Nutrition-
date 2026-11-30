/* fit-porcelain: the fitness hub in the language of the day summary and the home dial (30 Nov,
 * Asaf approved the Higgsfield comp, version 6, and the three objects one by one).
 * The big card holds two things only: the porcelain dumbbell in its dish and one button,
 * "do a workout" - no kicker, no title over a subtitle, no "start" (his words: three rows with
 * nothing in them). The three tools sit in round wells: the porcelain stopwatch, the play mark
 * in amber, and the meditating figure in a well of blue light. Today's row loses its icon.
 * The week strip is unchanged - he chose the rectangles over the arc.
 * Objects: assets/fit/{dumbbell,stopwatch,stretch}.webp, cut from 2k renders.
 * Run: node tools/patches/fit-porcelain.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  /* the big card: the dish and one button */
  [`  return row+'<button class="fh" onclick="'+hgo+'" style="background:'+gr[0]+'">'+
    '<div class="fh-ic"><svg viewBox="0 0 24 24" style="stroke:'+gr[1]+'">'+a.ic+'</svg></div>'+
    '<div class="fh-t">'+_t('לבצע אימון')+'</div>'+
    '<div class="fh-s">'+hs+'</div>'+
    '<div class="fh-go" style="background:'+gr[1]+'">'+_t('להתחיל')+'</div>'+
    '</button>';`,
   `  return row+'<button class="fh fh-p" onclick="'+hgo+'" style="background:'+gr[0]+'">'+
    '<img class="fh-dish" src="'+liveBase()+'assets/fit/dumbbell.webp" alt="">'+
    '<span class="fh-do">'+_t('לבצע אימון')+'</span>'+
    '</button>';`],
  /* today's row: words and its one action, no icon in front */
  [`    row='<'+(own?'button':'div')+' class="fr fh-today"'+(own?' onclick="'+go+'"':'')+'>'+
      '<span class="fr-ic" style="background:'+gr[0]+'"><svg viewBox="0 0 24 24" style="stroke:'+gr[1]+'">'+ic+'</svg></span>'+
      '<span class="fr-x">`,
   `    row='<'+(own?'button':'div')+' class="fr fh-today"'+(own?' onclick="'+go+'"':'')+'>'+
      '<span class="fr-x">`],
  /* the tools: a porcelain object in a round well where there is one */
  [`function fitRowHTML(a){
  var gr=RF_GRAD[a.g]||RF_GRAD.gry;
  return '<button class="fr" onclick="_fitView=\\''+a.id+'\\';renderFitness()">'+
    '<span class="fr-ic" style="background:'+gr[0]+'">'+
    '<svg viewBox="0 0 24 24" style="stroke:'+gr[1]+'">'+a.ic+'</svg></span>'+`,
   `function fitRowHTML(a){
  var gr=RF_GRAD[a.g]||RF_GRAD.gry;
  var im=a.id==='timer'?'stopwatch':a.id==='stretch'?'stretch':'';
  return '<button class="fr" onclick="_fitView=\\''+a.id+'\\';renderFitness()">'+
    '<span class="fr-ic'+(im?' fr-im':'')+'" style="background:'+gr[0]+'">'+
    (im?'<img src="'+liveBase()+'assets/fit/'+im+'.webp" alt="">':'<svg viewBox="0 0 24 24" style="stroke:'+gr[1]+'">'+a.ic+'</svg>')+'</span>'+`],
  [`html body.mod-fitness .ftl .fr-s{display:none}
`,
   `html body.mod-fitness .ftl .fr-s{display:none}
/* THE PORCELAIN (30 Nov): the hero is a dish and one button; the tools are round wells */
html body.mod-fitness .fh.fh-p{align-items:center;text-align:center;gap:16px;min-height:0;padding:22px 18px 26px}
html body.mod-fitness .fh-dish{display:block;width:152px;height:152px;border-radius:50%;margin:0 auto;
  box-shadow:-5px -5px 12px var(--nu-lit),6px 8px 16px var(--nu-shade-soft)}
html body.mod-fitness .fh-do{display:block;width:100%;padding:14px 12px;border-radius:16px;
  font-size:20px;font-weight:800;color:var(--nu-ink);background:var(--nu-ground);
  box-shadow:-4px -4px 9px var(--nu-lit),5px 6px 13px var(--nu-shade-soft)}
html body.mod-fitness .ftl .fr-ic{width:58px;height:58px;border-radius:50%;
  box-shadow:inset 3px 3px 7px var(--nu-shade-soft),inset -3px -3px 7px var(--nu-lit)}
html body.mod-fitness .ftl .fr-ic svg{width:24px;height:24px;stroke:var(--nu-amber)!important}
html body.mod-fitness .ftl .fr-ic.fr-im{overflow:hidden;padding:0;
  box-shadow:-3px -3px 7px var(--nu-lit),3px 4px 9px var(--nu-shade-soft)}
html body.mod-fitness .fr-im img{display:block;width:100%;height:100%;border-radius:50%}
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
