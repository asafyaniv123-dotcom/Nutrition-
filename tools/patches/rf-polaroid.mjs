// node tools/patches/rf-polaroid.mjs [--reverse] - the day in סיום יום once it is summed up (Asaf, 17 Dec, IMG_6430: "משהו בעמוד
//   הזה לא עובד לי"): the vlog and the moments to remember come up, straight under Mip's dish; the date comes up too; and the
//   date card with its small round photo becomes a polaroid with the day's photo in it, the date written under the photo.
//   Only the summed-up day changes - before the summary the screen is as it was. RFP_LAY picks where the polaroid sits:
//   'side' leans it on the dish, 'top' stands it above. Reverses byte for byte.
import fs from 'node:fs';
const F = 'dev/index.html', REV = process.argv.includes('--reverse');
const LAY = (process.argv.find((a) => a.startsWith('--lay=')) || '--lay=side').slice(6);
const CSS = `/* ── THE SUMMED-UP DAY AS A POLAROID (18 Dec, IMG_6430) ── the date rides on the photo, the photo on the dish */
html body.mod-endofday .rf-hero.done.rfp-on{padding-top:22px}
html body.mod-endofday .rfp-row{display:flex;align-items:center;justify-content:center}
html body.mod-endofday .rfp-on.rfp-side .rf-dish{width:178px;height:170px;margin:0;flex:none}
html body.mod-endofday .rfp-on.rfp-top .rfp-row{flex-direction:column}
html body.mod-endofday .rfp{position:relative;z-index:1;display:block;border:0;cursor:pointer;font:inherit;color:#4a453f;background:#fbf8f3;
  padding:7px 7px 0;border-radius:3px;box-shadow:0 12px 24px rgba(70,50,30,.18),0 2px 5px rgba(70,50,30,.12);animation:rfpIn .8s cubic-bezier(.2,.8,.2,1) both}
html body.mod-endofday .rfp-side .rfp{width:116px;margin-inline-start:-20px;--rot:5deg;transform:rotate(var(--rot))}
html body.mod-endofday .rfp-top .rfp{width:148px;margin:0 auto 4px;--rot:-3deg;transform:rotate(var(--rot))}
html body.mod-endofday .rfp-top .rf-dish{margin-top:-6px}
html body.mod-endofday .rfp-ph{display:block;aspect-ratio:1/1;overflow:hidden;border-radius:2px;background:#ece6dc}
html body.mod-endofday .rfp-ph img{width:100%;height:100%;object-fit:cover;display:block}
html body.mod-endofday .rfp-fill{display:block;width:100%;height:100%;background:radial-gradient(circle at 50% 42%,var(--dc,#f3d9a6),#ece6dc 78%)}
html body.mod-endofday .rfp-cap{display:block;padding:6px 2px 9px;text-align:center;font-family:"Frank Ruhl Libre",Georgia,serif;line-height:1.15}
html body.mod-endofday .rfp-cap small{display:block;font-size:11px;color:#7d756b}
html body.mod-endofday .rfp-cap b{display:block;font-size:15.5px;font-weight:500;color:#4a453f}
html body.mod-endofday .rfp-on .rf-tiles{margin:12px 0 14px}
@keyframes rfpIn{from{opacity:0;transform:translateY(14px) rotate(0deg) scale(.92)}to{opacity:1;transform:rotate(var(--rot))}}
@media (prefers-reduced-motion:reduce){html body.mod-endofday .rfp{animation:none}}
`;
const JS = `/* the summed-up day's photo as a polaroid, its date written under it (18 Dec, IMG_6430) */
var RFP_LAY='${LAY}';
function rfPolHTML(ds,r){
  var day=new Date(ds+'T12:00:00'),col=r&&r.dayColor?dayColorOf(r.dayColor):'';
  var pic=r&&r.photo?photoImg(r.photo,'alt=""'):'<span class="rfp-fill"'+(col?' style="--dc:'+col+'"':'')+'></span>';
  return '<button class="rfp" onclick="openDayCard(\\''+ds+'\\')" aria-label="'+esc(fmtDate(ds))+'">'+
    '<span class="rfp-ph">'+pic+'</span>'+
    '<span class="rfp-cap"><small>'+esc(dfmt(day,{weekday:'long'}))+'</small><b>'+esc(dfmt(day,{day:'numeric',month:'long'}))+'</b></span></button>';
}
`;
const OLD_HERO = `  h+='<div class="rf-hero'+(rfDone(r)?' done':' open')+'">';`;
const NEW_HERO = `  h+='<div class="rf-hero'+(rfDone(r)?' done rfp-on rfp-'+RFP_LAY:' open')+'">';`;
const OLD_DISH = `  h+='<div class="rf-dish" style="--dish:url('+liveBase()+'assets/rf-dish.webp)"><div class="rf-beem sm" id="rf-beem"></div></div>';
  if(_bDone&&_bN)h+='<div class="rf-streak">'+esc(_t('יום {n} ברצף',{n:_bN}))+'</div>';`;
const NEW_DISH = `  var _dish='<div class="rf-dish" style="--dish:url('+liveBase()+'assets/rf-dish.webp)"><div class="rf-beem sm" id="rf-beem"></div></div>';
  /* summed up: the polaroid beside the dish (or above it), and the two tiles straight under it */
  var _rm=rfmLoad(today).length;
  var _tiles='<div class="rf-tiles" style="--tl:url('+liveBase()+'assets/rf-tiles.webp)">'+rfVlogHTML()+
     '<button class="rf-vlog rf-mem" onclick="rfmSheetOpen()"><span class="vlog-dot" aria-hidden="true">'+
     '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg></span>'+
     '<span class="rf-vlog-t"><b>'+_t('לזכור')+'</b>'+
     '<i>'+(_rm?_t('{n} רגעים מהיום',{n:_rm}):_t('משהו קטן שקרה…'))+'</i></span></button></div>';
  if(_bDone){
    h+='<div class="rfp-row">'+(RFP_LAY==='top'?rfPolHTML(today,r)+_dish:_dish+rfPolHTML(today,r))+'</div>'+_tiles;
    if(_bN)h+='<div class="rf-streak">'+esc(_t('יום {n} ברצף',{n:_bN}))+'</div>';
  }else h+=_dish;`;
const OLD_BIND = `    h+=rfBinderHTML(today,r);
    h+='<div class="rf-hero-t">'+_t('סיכמת את היום שלך.')+'</div>';`;
const NEW_BIND = `    h+='<div class="rf-hero-t">'+_t('סיכמת את היום שלך.')+'</div>';`;
const OLD_TILES = `  var _rm=rfmLoad(today).length;
  h+='<div class="rf-tiles" style="--tl:url('+liveBase()+'assets/rf-tiles.webp)">'+rfVlogHTML()+
     '<button class="rf-vlog rf-mem" onclick="rfmSheetOpen()"><span class="vlog-dot" aria-hidden="true">'+
     '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg></span>'+
     '<span class="rf-vlog-t"><b>'+_t('לזכור')+'</b>'+
     '<i>'+(_rm?_t('{n} רגעים מהיום',{n:_rm}):_t('משהו קטן שקרה…'))+'</i></span></button></div>';`;
const NEW_TILES = `  if(!_bDone)h+=_tiles;`;
const P = [
  ['html body.mod-endofday .rf-tiles{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:14px 0 16px}\n',
   'html body.mod-endofday .rf-tiles{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:14px 0 16px}\n' + CSS],
  ['function renderReflectHome(){\n', JS + 'function renderReflectHome(){\n'],
  [OLD_HERO, NEW_HERO], [OLD_DISH, NEW_DISH], [OLD_BIND, NEW_BIND], [OLD_TILES, NEW_TILES]];
let t = fs.readFileSync(F, 'utf8');
if (/\r\n/.test(t)) throw new Error('dev/index.html is CRLF - convert to LF first');
if (!REV) for (const n of ['rfPolHTML', 'RFP_LAY', 'rfp-row', 'rfp-on', 'rfpIn', 'rfp-cap'])
  if (new RegExp('\\b' + n + '\\b').test(t)) throw new Error('name taken: ' + n);
let PP = P;
if (REV) { const m = /var RFP_LAY='(\w+)';/.exec(t); if (m) PP = P.map(([a, b]) => [a, b.replace("var RFP_LAY='" + LAY + "';", "var RFP_LAY='" + m[1] + "';")]); }
for (const [a, b] of PP) { const [x, y] = REV ? [b, a] : [a, b]; if (t.split(x).length !== 2) throw new Error('anchor count != 1: ' + x.slice(0, 80)); t = t.replace(x, () => y); }
fs.writeFileSync(F, t); console.log(REV ? 'reversed' : 'applied (' + LAY + ')');
