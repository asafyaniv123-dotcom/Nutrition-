// node tools/patches/rfm-notes.mjs [--reverse] - 'דברים שאני רוצה לזכור' as notes (Asaf, 25 Dec, part B item 6).
//   - no times; the writing order stays; each moment its own soft note with a small glowing dot (a tiny memory orb);
//   - a long note folds after 4 lines, with 'עוד';
//   - the thread look (Asaf chose it on L-s1-app/part-b, 27 Dec): the orbs on one faint line of light, a single photo wide;
//   - deleting is quiet (a swipe shows 'מחק' behind the note), and it can be undone for 5 s;
//   - a long press lifts a note to move it up or down (his note on the page, 27 Dec);
//   - tapping a note opens it for editing in the same box, with the same microphone (which adds), 'שמור' and 'ביטול';
//   - photos, from the camera or the gallery, on a new moment and in an edit - up to 3, scaled to 1280 px JPEG q0.8 and kept
//     in IndexedDB ('bm-photos', like every other photo of the app); a small rounded thumbnail; tap for full screen, where
//     it can be replaced or removed;
//   - the day's card shows the photos with the words, and the month's recap takes a moment's photo for a day that has none.
//   The replaced blocks are saved beside this file on apply (rfm-notes.orig.txt) and written back on --reverse.
import fs from 'node:fs';
const F = 'dev/index.html', REV = process.argv.includes('--reverse');
const ORIG = new URL('./rfm-notes.orig.txt', import.meta.url);
let t = fs.readFileSync(F, 'utf8');
if (t.includes('\r\n')) throw new Error('dev/index.html is CRLF - convert to LF first');

const JS = `function rfmAt(ts){var x=new Date(ts);return isFinite(x)?dpClock(x.getHours(),x.getMinutes()):'';}
/* ── THE MOMENTS, AS NOTES (25 Dec, Asaf) ──
   No times: the order they were written in is the order they stay in. Each is its own soft note with a tiny lit
   orb, a long one folds after four lines, and tapping one opens it in the same box with the same microphone.
   A moment may carry photos (m.ph, keys into the photo store, at most RFM_PH_MAX) - from the camera or the
   gallery, scaled before they are kept. Deleting is quiet and can be taken back for 5 s; only then do its photos
   leave the store. */
var RFM_PH_MAX=3;
var _rfmEd=-1,_rfmEdPh=[],_rfmEdWas=[],_rfmNewPh=[],_rfmGone=null;
function rfmPhs(m){return (m&&Array.isArray(m.ph))?m.ph.filter(Boolean):[];}
// the first photo among a day's moments: the month's recap uses it for a day with no picture of its own
function rfmPic(ds){var a=rfmLoad(ds),i,p;for(i=0;i<a.length;i++){p=rfmPhs(a[i]);if(p.length)return p[0];}return '';}
var RFM_CAM='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.2h3.4l1.7-2.4h6.8l1.7 2.4h3.4v11h-17z"/><circle cx="12" cy="13.5" r="3.5"/></svg>';
function rfmCamHTML(where){
  return '<label class="rfm-cam" role="button" aria-label="'+esc(_t('הוסף תמונה'))+'">'+RFM_CAM+
    '<input type="file" accept="image/*" multiple hidden onchange="rfmPhotoPick(this,\\''+where+'\\')"></label>';
}
// the photos of a note in the list: tap one for the full screen (i<0: a day that is not today - looking only)
function rfmThumbsHTML(ph,i){
  var h='<div class="rfm-phs'+(ph.length===1?' one':'')+'">',j;
  for(j=0;j<ph.length;j++)h+='<button type="button" class="rfm-phb" onclick="event.stopPropagation();rfmView('+i+','+j+',this)" aria-label="'+esc(_t('תמונה'))+'">'+photoImg(ph[j],'class="rfm-ph" alt=""')+'</button>';
  return h+'</div>';
}
// photos waiting in a box (a new moment, or the one being edited), each with a small x
function rfmPendHTML(ph,where){
  if(!ph.length)return '';
  var h='<div class="rfm-phs rfm-pend">',j;
  for(j=0;j<ph.length;j++)h+='<span class="rfm-phb">'+photoImg(ph[j],'class="rfm-ph" alt=""')+
    '<button type="button" class="rfm-phx" onclick="rfmPendDel(\\''+where+'\\','+j+')" aria-label="'+esc(_t('הסר'))+'">&times;</button></span>';
  return h+'</div>';
}
function rfmRowsHTML(a,canDelete){
  var h='<div class="rfm-list rfm-lk-b">',i,m,ph;
  for(i=0;i<a.length;i++){
    m=a[i];
    if(canDelete&&i===_rfmEd){h+=rfmEdHTML(m);continue;}
    ph=rfmPhs(m);
    h+='<div class="rfm-row" data-i="'+i+'">'+
       '<i class="rfm-orb" aria-hidden="true"></i>'+
       '<div class="rfm-body"'+(canDelete?' role="button" tabindex="0" onclick="rfmEdit('+i+')"':'')+'>'+
         (m.w?'<div class="rfm-w rfm-fold">'+esc(m.w)+'</div>'+
           '<button type="button" class="rfm-more" hidden onclick="event.stopPropagation();rfmUnfold(this)">'+_t('עוד|טקסט מקופל')+'</button>':'')+
         (ph.length?rfmThumbsHTML(ph,canDelete?i:-1):'')+
       '</div>'+
       (canDelete?'<button class="rfm-x" onclick="rfmDel('+i+')" aria-label="'+_t('מחק')+'"><span>&times;</span><b>'+_t('מחק')+'</b></button>':'')+
       '</div>';
  }
  setTimeout(rfmAfter,0);
  return h+'</div>';
}
function rfmEdHTML(m){
  return '<div class="rfm-row rfm-ed">'+
    '<i class="rfm-orb" aria-hidden="true"></i>'+
    '<div class="rfm-body">'+
      '<div class="rfm-add rfm-add-ed">'+
        '<textarea id="rfm-ed" class="rfm-in" rows="1" maxlength="1000" autocomplete="off" oninput="rfmGrow(this)"'+(dctCan()?' data-dct="rfm-ed-mic"':'')+'>'+esc(m.w||'')+'</textarea>'+
        rfmPendHTML(_rfmEdPh,'ed')+
        '<div class="rfm-tools">'+
          (dctCan()?'<button type="button" class="dct dct-in" id="rfm-ed-mic">'+DCT_MIC+'</button>':'')+
          (_rfmEdPh.length<RFM_PH_MAX?rfmCamHTML('ed'):'')+
          '<button type="button" class="rfm-b rfm-no" onclick="rfmEdCancel()">'+_t('ביטול')+'</button>'+
          '<button type="button" class="rfm-b rfm-ok" onclick="rfmEdSave()">'+_t('שמור')+'</button>'+
        '</div>'+
      '</div>'+
    '</div></div>';
}
function rfmCardHTML(){
  var a=rfmLoad(todayStr());
  return '<div class="rfm" id="rfm">'+
    '<div class="rfm-t">'+_t('דברים שאני רוצה לזכור')+'</div>'+
    '<div class="rfm-s">'+_t('רגעים קטנים מהיום. הם יחכו כאן כשמסכמים את היום.')+'</div>'+
    '<div class="rfm-add">'+
      /* a textarea, one line high, that grows with what is written: a single
         line scrolled sideways hid the start of the sentence being written */
      '<textarea id="rfm-in" class="rfm-in" rows="1" maxlength="1000" enterkeyhint="done" autocomplete="off"'+
      ' placeholder="'+_t('משהו קטן שקרה…')+'" oninput="rfmGrow(this)"'+(dctCan()?' data-dct="rfm-mic"':'')+
      ' onkeydown="if(event.key===\\'Enter\\'&&!event.shiftKey){event.preventDefault();rfmAdd();}"></textarea>'+
      rfmPendHTML(_rfmNewPh,'new')+
      /* the tools under the words, so the words have the whole width (25 Dec: beside them, a camera
         and a microphone left a sentence of six words two lines high) */
      '<div class="rfm-tools">'+
        (dctCan()?'<button type="button" class="dct dct-in" id="rfm-mic">'+DCT_MIC+'</button>':'')+
        (_rfmNewPh.length<RFM_PH_MAX?rfmCamHTML('new'):'')+
        '<button class="rfm-b" onclick="rfmAdd()">'+_t('הוסף')+'</button>'+
      '</div>'+
    '</div>'+
    (a.length?rfmRowsHTML(a,true):'')+
    '</div>';
}
function rfmGrow(el){el.style.height='auto';el.style.height=el.scrollHeight+'px';}
// redraw the card alone, so the box keeps its focus and both boxes keep what is typed in them
function rfmRepaint(focus){
  var el=document.getElementById('rfm');
  if(!el)return;
  if(_dct&&_dct.ta&&/^rfm-(in|ed)$/.test(_dct.ta.id))dctFlush(_dct.ta.id);
  var n=document.getElementById('rfm-in'),e=document.getElementById('rfm-ed');
  var nv=n?n.value:'',ev=e?e.value:null;
  el.outerHTML=rfmCardHTML();
  n=document.getElementById('rfm-in');e=document.getElementById('rfm-ed');
  if(n&&nv){n.value=nv;rfmGrow(n);}
  if(e){if(ev!=null)e.value=ev;rfmGrow(e);}
  if(focus===true&&n)n.focus();
  if(focus==='ed'&&e){e.focus();try{e.setSelectionRange(e.value.length,e.value.length);}catch(x){}}
}
// after a draw: photos arrive from the store, a note longer than four lines shows its 'עוד', each note learns the swipe and the long press
function rfmAfter(){
  var L=document.querySelectorAll('.rfm-list'),i,w,b;
  for(i=0;i<L.length;i++)hydratePhotos(L[i]);
  hydratePhotos(document.getElementById('rfm'));
  w=document.querySelectorAll('.rfm-fold');
  for(i=0;i<w.length;i++){b=w[i].nextElementSibling;if(b&&b.classList.contains('rfm-more'))b.hidden=!(w[i].scrollHeight>w[i].clientHeight+2);}
  rfmSwipe();
}
function rfmUnfold(b){var w=b.previousElementSibling;if(w)w.classList.remove('rfm-fold');b.hidden=true;}
function rfmAdd(){
  dctFlush('rfm-in');
  var i=document.getElementById('rfm-in');
  var w=i?String(i.value).trim():'';
  if(!w&&!_rfmNewPh.length)return;
  var d=todayStr(),a=rfmLoad(d),m={ts:Date.now(),w:w};
  if(_rfmNewPh.length)m.ph=_rfmNewPh.slice();
  a.push(m);
  _rfmNewPh=[];
  rfmSave(d,a);
  if(i)i.value='';
  rfmRepaint(true);
}
/* Leaving the card with words still in the box - starting the summary, going
   home - keeps them as a moment rather than dropping them. Only on leaving:
   a phone put down mid-sentence comes back to the sentence, still editable. */
function rfmKeep(){
  if(_rfmEd>=0)rfmEdSave();
  var i=document.getElementById('rfm-in');
  if((i&&String(i.value).trim())||_rfmNewPh.length)rfmAdd();
}
function rfmDel(n){
  var d=todayStr(),a=rfmLoad(d);
  if(n<0||n>=a.length)return;
  if(_rfmGone)rfmGoneEnd();
  var m=a.splice(n,1)[0];
  rfmSave(d,a);
  if(_rfmEd===n)_rfmEd=-1;else if(_rfmEd>n)_rfmEd--;
  _rfmGone={d:d,i:n,m:m,t:setTimeout(rfmGoneEnd,5000)};
  undoBarHide();
  var bar=document.createElement('div');
  bar.id='undo-bar';bar.className='undo-bar';bar.setAttribute('role','status');
  bar.innerHTML='<span class="undo-t">'+esc(_t('הרגע נמחק'))+'</span>'+
    '<button class="undo-b" onclick="rfmUndel()">'+esc(_t('ביטול|פעולה'))+'</button><i class="undo-run rfm-run"></i>';
  document.body.appendChild(bar);
  rfmRepaint(false);
}
function rfmUndel(){
  var g=_rfmGone;if(!g)return;
  clearTimeout(g.t);_rfmGone=null;undoBarHide();
  var a=rfmLoad(g.d);
  a.splice(Math.min(g.i,a.length),0,g.m);
  rfmSave(g.d,a);
  rfmRepaint(false);
}
// the 5 s are over: the moment's photos leave the store too
function rfmGoneEnd(){
  var g=_rfmGone;if(!g)return;
  clearTimeout(g.t);_rfmGone=null;undoBarHide();
  rfmPhs(g.m).forEach(function(k){photoDel(k);});
}
/* ── EDITING A NOTE ── the same box, the same microphone (it adds to what is there), 'שמור' and 'ביטול'.
   Photos added while editing are kept in the store at once (so a draw never loses them) and taken out again on
   'ביטול'; photos removed while editing leave the store only on 'שמור'. */
function rfmEdit(i){
  if(_rfmEd===i)return;
  if(_rfmEd>=0)rfmEdSave(true);
  var a=rfmLoad(todayStr());
  if(!a[i])return;
  _rfmEd=i;_rfmEdPh=rfmPhs(a[i]).slice();_rfmEdWas=_rfmEdPh.slice();
  rfmRepaint('ed');
}
function rfmEdSave(quiet){
  if(_rfmEd<0)return;
  dctFlush('rfm-ed');
  var e=document.getElementById('rfm-ed');
  var d=todayStr(),a=rfmLoad(d),m=a[_rfmEd],n=_rfmEd;
  var w=e?String(e.value).trim():(m?m.w:'');
  var gone=_rfmEdWas.filter(function(k){return _rfmEdPh.indexOf(k)<0;});
  _rfmEd=-1;
  if(m){
    if(!w&&!_rfmEdPh.length){_rfmEdPh=[];_rfmEdWas=[];if(!quiet)rfmDel(n);return;}
    m.w=w;
    if(_rfmEdPh.length)m.ph=_rfmEdPh.slice();else delete m.ph;
    rfmSave(d,a);
    gone.forEach(function(k){photoDel(k);});
  }
  _rfmEdPh=[];_rfmEdWas=[];
  if(!quiet)rfmRepaint(false);
}
function rfmEdCancel(){
  if(_rfmEd<0)return;
  if(_dct&&_dct.ta&&_dct.ta.id==='rfm-ed'){_dct.drop=true;dctStop();}
  _rfmEdPh.filter(function(k){return _rfmEdWas.indexOf(k)<0;}).forEach(function(k){photoDel(k);});
  _rfmEd=-1;_rfmEdPh=[];_rfmEdWas=[];
  var e=document.getElementById('rfm-ed');if(e)e.value='';
  rfmRepaint(false);
}
/* ── PHOTOS ── from the camera or the gallery (iOS offers both for accept="image/*"), scaled to 1280 px and
   JPEG 0.8 - about 150-350 KB - and kept in IndexedDB, whose room is the device's, not localStorage's 5 MB. */
function rfmPhotoScale(f){
  return new Promise(function(res){
    vbScale(f,function(d){
      if(!d)return res(null);
      photoPut(d).then(function(k){res(k||d);});
    },1280,0.8);
  });
}
function rfmPhotoPick(inp,where){
  var fs=[].slice.call(inp.files||[]);inp.value='';
  var list=where==='ed'?_rfmEdPh:_rfmNewPh;
  fs=fs.slice(0,Math.max(0,RFM_PH_MAX-list.length));
  if(!fs.length)return;
  Promise.all(fs.map(rfmPhotoScale)).then(function(ks){
    ks.forEach(function(k){if(k&&list.length<RFM_PH_MAX)list.push(k);});
    rfmRepaint(where==='ed'?'ed':false);
  });
}
function rfmPendDel(where,j){
  var list=where==='ed'?_rfmEdPh:_rfmNewPh,k=list[j];
  if(k==null)return;
  list.splice(j,1);
  // a photo of the new moment, or one added in this edit, was never part of a saved moment: it goes now
  if(where==='new'||_rfmEdWas.indexOf(k)<0)photoDel(k);
  rfmRepaint(where==='ed'?'ed':false);
}
/* the full screen: today's notes can replace or remove the photo from here; another day's only looks */
function rfmView(i,j,btn){
  var old=document.getElementById('rfm-vw');if(old)old.remove();
  var im=btn&&btn.querySelector('img'),src=im&&im.src?im.src:'';
  var a=i>=0?rfmLoad(todayStr()):[],k=i>=0?rfmPhs(a[i])[j]:'';
  var pic=src?'<img src="'+esc(src)+'" alt="">':photoImg(k,'alt=""');
  document.body.insertAdjacentHTML('beforeend',
    '<div class="rfm-vw" id="rfm-vw" role="dialog" aria-modal="true" onclick="if(event.target===this)rfmViewClose()">'+
    '<button class="rfm-vw-x" onclick="rfmViewClose()" aria-label="'+esc(_t('סגור'))+'">&times;</button>'+
    '<div class="rfm-vw-p">'+pic+'</div>'+
    (i>=0&&k?'<div class="rfm-vw-b">'+
      '<label class="rfm-vw-btn" role="button">'+_t('החלף תמונה')+'<input type="file" accept="image/*" hidden onchange="rfmViewPick(this,'+i+','+j+')"></label>'+
      '<button class="rfm-vw-btn" onclick="rfmViewDel('+i+','+j+')">'+_t('הסר')+'</button></div>':'')+
    '</div>');
  hydratePhotos(document.getElementById('rfm-vw'));
}
function rfmViewClose(){var v=document.getElementById('rfm-vw');if(v)v.remove();}
function rfmViewPick(inp,i,j){
  var f=inp.files&&inp.files[0];inp.value='';
  if(!f)return;
  rfmPhotoScale(f).then(function(k){
    if(!k)return;
    var d=todayStr(),a=rfmLoad(d),m=a[i],ph=rfmPhs(m),was=ph[j];
    if(!m||was==null)return;
    ph[j]=k;m.ph=ph;rfmSave(d,a);photoDel(was);
    rfmViewClose();rfmRepaint(false);
  });
}
function rfmViewDel(i,j){
  var d=todayStr(),a=rfmLoad(d),m=a[i],ph=rfmPhs(m),was=ph[j];
  if(!m||was==null)return;
  ph.splice(j,1);
  if(ph.length)m.ph=ph;else delete m.ph;
  if(!m.w&&!ph.length){rfmViewClose();photoDel(was);rfmDel(i);return;}
  rfmSave(d,a);photoDel(was);
  rfmViewClose();rfmRepaint(false);
}
/* a note slides toward its start to show 'מחק' behind it; a tap anywhere else slides it back.
   A long press lifts it (Asaf, 27 Dec: "לחיצה ארוכה ולהעביר את זה למעלה או למטה"): it follows the finger up or down
   among the others, and where it is let go is its place - the order of the list is the order that is kept. */
var RFM_HOLD=430;
function rfmSwipe(){
  var R=document.querySelectorAll('.rfm-lk-b .rfm-row:not(.rfm-ed)'),i;
  for(i=0;i<R.length;i++)(function(r){
    if(r._sw||!r.querySelector('.rfm-x'))return;
    r._sw=1;
    var body=r.querySelector('.rfm-body'),x0=0,y0=0,dx=0,on=0,lift=0,hold=0,yb=0,rtl=getComputedStyle(r).direction==='rtl',sg=rtl?1:-1;
    r.addEventListener('touchstart',function(e){
      x0=e.touches[0].clientX;y0=e.touches[0].clientY;dx=0;on=0;lift=0;body.style.transition='none';
      clearTimeout(hold);
      if(_rfmEd<0&&!r.classList.contains('sw'))hold=setTimeout(function(){
        lift=1;yb=y0-r.getBoundingClientRect().top;r.dataset.dy='0';r.classList.add('lift');try{appHaptic();}catch(x){}
      },RFM_HOLD);
    },{passive:true});
    r.addEventListener('touchmove',function(e){
      var mx=e.touches[0].clientX-x0,my=e.touches[0].clientY-y0,y=e.touches[0].clientY;
      if(lift){
        e.preventDefault();
        // where the note should stand: under the finger, held where it was picked up
        var top=y-yb,tr=parseFloat(r.dataset.dy)||0,nat=r.getBoundingClientRect().top-tr,cy=top+r.offsetHeight/2,p=r.previousElementSibling,n=r.nextElementSibling;
        // its top edge past the middle of the note above, or its bottom edge past the middle of the one below - a tall note
        // with a wide photo moves as easily as a one-line one - and past as many as the finger went by in one move (a quick drag can cross two in one event)
        for(var g=0;g<40;g++){
          p=r.previousElementSibling;n=r.nextElementSibling;
          if(p&&p.dataset.i!=null&&top<p.getBoundingClientRect().top+p.offsetHeight/2)r.parentNode.insertBefore(r,p);
          else if(n&&n.dataset.i!=null&&top+r.offsetHeight>n.getBoundingClientRect().top+n.offsetHeight/2)r.parentNode.insertBefore(n,r);
          else break;
        }
        r.style.transform='none';nat=r.getBoundingClientRect().top;
        r.dataset.dy=String(top-nat);r.style.transform='translateY('+(top-nat)+'px)';
        return;
      }
      if(Math.abs(mx)>8||Math.abs(my)>8)clearTimeout(hold);
      if(!on&&Math.abs(mx)>10&&Math.abs(mx)>Math.abs(my)*1.4)on=1;
      if(!on)return;
      var base=r.classList.contains('sw')?78*sg:0;
      dx=Math.max(0,Math.min(96,(base+mx)*sg));
      body.style.transform='translateX('+(dx*sg)+'px)';
    },{passive:false});
    r.addEventListener('touchend',function(){
      clearTimeout(hold);
      body.style.transition='';
      if(lift){
        lift=0;r.classList.remove('lift');r.style.transform='';delete r.dataset.dy;r._swAt=Date.now();
        var ord=[].map.call(r.parentNode.querySelectorAll('.rfm-row[data-i]'),function(x){return +x.dataset.i;}),d=todayStr(),a=rfmLoad(d);
        if(ord.length===a.length&&ord.some(function(v,k){return v!==k;})){rfmSave(d,ord.map(function(k){return a[k];}));}
        rfmRepaint(false);
        return;
      }
      if(!on)return;
      var open=dx>44;
      document.querySelectorAll('.rfm-row.sw').forEach(function(o){if(o!==r){o.classList.remove('sw');o.querySelector('.rfm-body').style.transform='';}});
      r.classList.toggle('sw',open);
      body.style.transform=open?'translateX('+(78*sg)+'px)':'';
      r._swAt=Date.now();
    });
    r.addEventListener('touchcancel',function(){clearTimeout(hold);if(lift){lift=0;r.classList.remove('lift');r.style.transform='';rfmRepaint(false);}});
    // a swipe or a lift is not a tap: the note does not open for editing at the end of one, and an open one closes on a tap
    body.addEventListener('click',function(e){
      if(r._swAt&&Date.now()-r._swAt<350){e.stopPropagation();e.preventDefault();return;}
      if(r.classList.contains('sw')){e.stopPropagation();e.preventDefault();r.classList.remove('sw');body.style.transform='';}
    },true);
    body.addEventListener('contextmenu',function(e){e.preventDefault();});
  })(R[i]);
}
`;

const CSS = `.rfm-list{margin-top:16px;display:flex;flex-direction:column;gap:12px}
.rfm-row{position:relative;display:flex;align-items:flex-start;gap:11px}
/* a tiny memory orb: light inside, no colour of its own beyond the warm light the summary already uses */
.rfm-orb{flex:0 0 auto;width:9px;height:9px;border-radius:50%;margin-top:7px;
  background:radial-gradient(circle at 34% 32%,#fffaf0 0,#ffe2a6 38%,#f3b450 78%,#e9a23c 100%);
  box-shadow:0 0 5px 1px rgba(243,180,80,.55),0 0 13px 2px rgba(255,214,150,.35)}
.rfm-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:9px;cursor:pointer;-webkit-tap-highlight-color:transparent;outline:none}
.rfm-w{font-size:14.5px;line-height:1.55;color:var(--nu-ink,var(--ink));unicode-bidi:plaintext;overflow-wrap:anywhere;white-space:pre-wrap}
.rfm-fold{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.rfm-more{align-self:flex-start;background:none;border:none;padding:0;margin-top:-5px;font-family:inherit;font-size:12.5px;font-weight:800;color:var(--nu-muted,var(--muted));cursor:pointer}
.rfm-more[hidden]{display:none}
.rfm-phs{display:flex;gap:8px;flex-wrap:wrap}
.rfm-phb{position:relative;display:block;padding:0;border:none;background:none;border-radius:14px;cursor:pointer}
.rfm-ph{display:block;width:64px;height:64px;border-radius:14px;object-fit:cover;background:rgba(176,168,156,.18);
  box-shadow:0 2px 6px rgba(120,110,98,.18)}
.rfm-phx{position:absolute;top:-6px;inset-inline-end:-6px;width:22px;height:22px;border-radius:50%;border:none;padding:0;
  font-size:14px;line-height:22px;color:var(--nu-muted,#6d675e);background:var(--nu-ground,#e9e7e3);box-shadow:1px 2px 5px rgba(120,110,98,.3);cursor:pointer;font-family:inherit}
.rfm-cam{flex:0 0 auto;align-self:flex-end;display:grid;place-items:center;width:45px;height:45px;border-radius:14px;cursor:pointer;
  color:var(--nu-muted,#6d675e);background:var(--nu-ground,#e9e7e3);box-shadow:-3px -3px 7px var(--nu-lit,#fff),3px 4px 9px var(--nu-shade-soft,rgba(176,168,156,.28))}
.rfm-cam:active{box-shadow:inset 3px 4px 8px var(--nu-shade,rgba(176,168,156,.44)),inset -3px -3px 7px var(--nu-lit,#fff)}
.rfm-x{flex:0 0 auto;background:none;border:none;color:var(--nu-muted,var(--muted));font-size:16px;line-height:1;padding:0;cursor:pointer;font-family:inherit}
.rfm-x b{display:none}
.rfm .rfm-add{flex-direction:column;align-items:stretch;gap:10px}
.rfm .rfm-add .rfm-in{flex:0 0 auto}
.rfm-tools{display:flex;align-items:center;gap:8px}
.rfm-tools .dct.dct-in{align-self:center}
.rfm-tools .rfm-b:not(.rfm-ok){margin-inline-start:auto}
.rfm-pend{margin:2px 0 0}
.rfm-ed .rfm-body{cursor:default}
.rfm-add-ed{margin-top:0}
.rfm-ed .rfm-tools .rfm-b{min-height:40px;padding:0 15px}
.rfm-ed .rfm-tools .rfm-no{background:none!important;box-shadow:none!important;color:var(--nu-muted,var(--muted))!important}
.rfm-run{animation-duration:5s}
/* the thread (Asaf picked it, 27 Dec): the orbs strung on one faint line of light, each note a pale card beside it, a single photo
   wide above the words, and deleting by a swipe (the x waits behind the note) */
.rfm-lk-b{position:relative;gap:16px;padding-inline-start:2px}
.rfm-lk-b:before{content:"";position:absolute;top:14px;bottom:14px;inset-inline-start:6px;width:2px;border-radius:1px;
  background:linear-gradient(rgba(243,180,80,0),rgba(243,180,80,.38) 10%,rgba(243,180,80,.38) 90%,rgba(243,180,80,0))}
.rfm-lk-b .rfm-row{gap:12px}
.rfm-lk-b .rfm-orb{position:relative;z-index:1;width:11px;height:11px;margin-top:17px}
.rfm-lk-b .rfm-body{position:relative;z-index:1;background:#f1efeb;border-radius:18px;padding:12px 15px;
  box-shadow:0 6px 16px rgba(150,140,128,.2),0 1px 2px rgba(150,140,128,.12);transition:transform .22s ease}
.rfm-lk-b .rfm-phs{order:-1}
.rfm-lk-b .rfm-phs.one .rfm-phb{width:100%}
.rfm-lk-b .rfm-phs.one .rfm-ph{width:100%;height:150px;border-radius:12px}
.rfm-lk-b .rfm-ph{width:84px;height:84px;border-radius:12px}
.rfm-lk-b .rfm-ed .rfm-phs{order:0}
.rfm-lk-b .rfm-x{position:absolute;top:0;bottom:0;inset-inline-end:0;width:84px;border-radius:18px;display:flex;align-items:center;justify-content:center;
  background:rgba(176,168,156,.2);color:#8a5a4a;font-size:13px;font-weight:800}
.rfm-lk-b .rfm-x span{display:none}
.rfm-lk-b .rfm-x b{display:inline}
.rfm-lk-b .rfm-body{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
.rfm-row.lift{z-index:5;transition:none}
.rfm-row.lift .rfm-body{transform:scale(1.03)!important;box-shadow:0 16px 30px rgba(120,100,80,.3),0 2px 4px rgba(120,100,80,.14)}
/* the full screen */
.rfm-vw{position:fixed;inset:0;z-index:1200;background:rgba(28,25,22,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;
  padding:calc(56px + env(safe-area-inset-top)) 16px calc(28px + env(safe-area-inset-bottom))}
.rfm-vw-p{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center}
.rfm-vw-p img{max-width:100%;max-height:100%;border-radius:14px;object-fit:contain;display:block}
.rfm-vw-x{position:absolute;top:calc(10px + env(safe-area-inset-top));inset-inline-end:12px;width:42px;height:42px;border:none;border-radius:50%;
  background:rgba(255,255,255,.12);color:#fff;font-size:24px;line-height:1;cursor:pointer;font-family:inherit}
.rfm-vw-b{display:flex;gap:12px}
.rfm-vw-btn{border:none;border-radius:14px;padding:12px 20px;background:rgba(255,255,255,.14);color:#fff;font-family:inherit;font-size:14px;font-weight:700;cursor:pointer}
/* the day's card: a moment's photos under its words */
.sm2-mph{display:inline-block;width:72px;height:72px;border-radius:12px;object-fit:cover;margin:2px 0 6px;margin-inline-end:6px}
`;

const MON = ["    pic=sumSecOn('photo')?dayPic(r.ds,s):'';\n", "    pic=sumSecOn('photo')?(dayPic(r.ds,s)||rfmPic(r.ds)):'';\n"];
const CARD = ["    for(i=0;i<_rfm.length;i++)mh+='<p>'+esc(_rfm[i].w)+'</p>';\n",
  "    for(i=0;i<_rfm.length;i++)mh+=(_rfm[i].w?'<p>'+esc(_rfm[i].w)+'</p>':'')+rfmPhs(_rfm[i]).map(function(k){return photoImg(k,'class=\"sm2-mph\" alt=\"\"');}).join('');\n"];
const MVORD = ["  var mo=rfmLoad(m.to).concat(rfmLoad(m.from)).sort(function(x,y){return (x.ts||0)-(y.ts||0);});\n",
  "  /* the day's own notes first, then the ones that came with the move, each in the order she put them in: since\n     27 Dec a long press can reorder them, so the time they were caught is no longer their order */\n  var mo=rfmLoad(m.to).concat(rfmLoad(m.from));\n"];
const CLOSE = ["function rfmSheetClose(){rfSecsClose();", "function rfmSheetClose(){if(_rfmEd>=0)rfmEdSave(true);rfmViewClose();rfSecsClose();"];

const J0 = 'function rfmAt(ts){', J1 = '/* ── MOVING A SUMMARY TO ANOTHER DAY';
const C0 = '.rfm-list{margin-top:10px}\n', C1 = '.rfm-recall{';
function cut(s, a, b) {
  const i = s.indexOf(a), j = s.indexOf(b, i);
  if (i < 0 || j < 0 || s.indexOf(a, i + 1) >= 0) throw new Error('block markers not found once: ' + a.slice(0, 40));
  return [i, j];
}
function one(s, from, to) {
  const n = s.split(from).length - 1;
  if (n !== 1) throw new Error((REV ? 'reverse' : 'apply') + ': anchor found ' + n + 'x: ' + from.slice(0, 80));
  return s.replace(from, () => to);
}
if (!REV) {
  const [a, b] = cut(t, J0, J1), oj = t.slice(a, b);
  t = t.slice(0, a) + JS + t.slice(b);
  const [c, d] = cut(t, C0, C1), oc = t.slice(c, d);
  t = t.slice(0, c) + CSS + t.slice(d);
  for (const [x, y] of [MON, CARD, CLOSE, MVORD]) t = one(t, x, y);
  fs.writeFileSync(ORIG, JSON.stringify({ js: oj, css: oc }));
} else {
  const o = JSON.parse(fs.readFileSync(ORIG, 'utf8').replace(/\r\n/g, '\n'));
  for (const [x, y] of [MON, CARD, CLOSE, MVORD]) t = one(t, y, x);
  t = one(t, CSS, o.css);
  t = one(t, JS, o.js);
}
fs.writeFileSync(F, t); console.log(REV ? 'reversed' : 'applied');
