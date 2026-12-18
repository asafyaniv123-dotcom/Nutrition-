/* ── THE MONTH (18 Dec) ──
   A month of evenings, told back in ten screens, each approved on its own
   review page: the ready screen, the tray of beads, the ring of moments,
   how the month felt, the word, the day that stood out, the pattern, the
   record player, the walk of prints, and Mip's letter with one sentence to
   carry into the next month. Screen 11 (a card to share) was turned down
   twice and is not part of it.

   It is a month once it holds MRC_MIN evenings: a day counts the way the
   weekly deck counts it (closed, rated, a photograph or a moment). It opens
   three ways - by itself on the month's last evening, after the binder
   lands (the photographs of the calendar rise, fill the screen and turn
   into the ready screen's ground); from a card at the top of Me; and from
   the shelf of months in the week tab of סיום יום.

   Everything is read from the summaries; nothing is invented. A screen with
   nothing to stand on - no songs, no ratings, no photographs - is left out,
   and the deck is shorter. */
var MRC_MIN=10,_mrc=null;
var MRC_ART=['s2-tray.jpg','s3-stage.jpg','s8-ground.jpg','s8-record.jpg','s8-arm.png'];
function mrcAsset(f){return liveBase()+'assets/recap/'+f;}
function mrcYm(ds){return String(ds).slice(0,7);}
function mrcDays(ym){
  var y=+ym.slice(0,4),m=+ym.slice(5,7),n=new Date(y,m,0).getDate(),out=[],i;
  for(i=1;i<=n;i++)out.push(ym+'-'+(i<10?'0':'')+i);
  return out;
}
function mrcShift(ym,k){
  var d=new Date(+ym.slice(0,4),+ym.slice(5,7)-1+k,1);
  return d.getFullYear()+'-'+(d.getMonth()<9?'0':'')+(d.getMonth()+1);
}
function mrcMonthDate(ym){return new Date(+ym.slice(0,4),+ym.slice(5,7)-1,15,12);}
function mrcMonthName(ym){return dfmt(mrcMonthDate(ym),{month:'long'});}
function mrcWritten(s){return !!(s&&(s.done||s.dayRating||s.photo||s.moment));}
/* the longest thing written that evening - the moment, what she was proud
   of, what she would do differently - read through the same list and the
   same section switches as the weekly deck */
function mrcWrote(s){
  var best='',i,id,v,sec;
  for(i=0;i<WK_SAID_IDS.length;i++){
    id=WK_SAID_IDS[i];v=s[id];
    if(typeof v!=='string'||!v.trim())continue;
    sec=wkSecOf(id);
    if(sec&&!sumSecOn(sec))continue;
    if(v.trim().length>best.length)best=v.trim();
  }
  return best;
}
function mrcCount(ym){
  var ds=mrcDays(ym),i,n=0;
  for(i=0;i<ds.length;i++)if(mrcWritten(loadSummary(ds[i])))n++;
  return n;
}
function mrcData(ym){
  var days=mrcDays(ym),o={ym:ym,n:days.length,rows:[],ev:0,shots:[],songs:[],rated:[],words:{},wordList:[],carry:[]},
      sg={},i,r,s,k,g,pic;
  for(i=0;i<days.length;i++){
    s=loadSummary(days[i]);
    r={ds:days[i],i:i,d:new Date(days[i]+'T12:00:00'),s:s||{},on:mrcWritten(s)};
    o.rows.push(r);
    if(!r.on)continue;
    o.ev++;s=r.s;
    r.wrote=mrcWrote(s);
    r.cap=String((sumSecOn('moment')&&s.moment)||s.photoCaption||'').trim()||r.wrote;
    pic=sumSecOn('photo')?dayPic(r.ds,s):'';
    if(pic){r.pic=pic;o.shots.push(r);}
    if(s.dayRating){r.rate=+s.dayRating;o.rated.push(r);}
    if(Array.isArray(s.moodWords)&&s.moodWords.length){
      r.word=s.moodWords[0];
      s.moodWords.forEach(function(w){(o.words[w]=o.words[w]||[]).push(r);});
    }
    if(s.song&&sumSecOn('song')){
      k=String(s.song).trim().toLowerCase();
      g=sg[k]||(sg[k]={t:String(s.song).trim(),a:String(s.songArtist||'').trim(),art:'',url:'',ev:[]});
      if(!g.art&&typeof s.songArt==='string'&&s.songArt.indexOf('https://')===0)g.art=s.songArt;
      if(!g.url&&typeof s.songUrl==='string'&&s.songUrl.indexOf('https://')===0)g.url=s.songUrl;
      g.ev.push(r);r.song=g;
    }
    [s.differently,s.takeawayForTomorrow].forEach(function(v){
      if(typeof v!=='string')return;v=v.trim();
      if(v&&v.length<=70&&o.carry.indexOf(v)<0)o.carry.push(v);
    });
  }
  for(k in sg)o.songs.push(sg[k]);
  o.songs.sort(function(a,b){return b.ev.length-a.ev.length;});
  o.wordList=Object.keys(o.words).sort(function(a,b){return o.words[b].length-o.words[a].length;});
  o.carry=o.carry.slice(-3).reverse();
  return o;
}
/* which month there is to show: this one on its last evening once it is
   closed, otherwise the month before, while it is the newest */
function mrcBest(){
  var t=todayStr(),ym=mrcYm(t),days=mrcDays(ym),last=days[days.length-1],s;
  if(t===last){s=loadSummary(t);if(s&&s.done&&mrcCount(ym)>=MRC_MIN)return ym;}
  var pv=mrcShift(ym,-1);
  return mrcCount(pv)>=MRC_MIN?pv:'';
}
function mrcSeen(ym){try{return (localStorage.getItem('mo_seen')||'')>=ym;}catch(e){return true;}}
function mrcFan(list,w){
  var X=[-w,0,w],R=[-9,1,8],Z=[1,3,2],h='',k;
  for(k=0;k<list.length&&k<3;k++)
    h+=photoImg(list[k].pic,'alt="" style="transform:translate(calc(-50% + '+X[k]+'px),0) rotate('+R[k]+'deg);z-index:'+Z[k]+'"');
  return h;
}
function mrcThree(o){
  var a=o.shots,n=a.length;
  if(n<4)return a.slice(0,3);
  return [a[Math.floor(n*.15)],a[Math.floor(n*.85)],a[Math.floor(n*.5)]];
}
function mrcCardHTML(){
  if(_mrc)return '';
  var ym=mrcBest();if(!ym)return '';
  var o=mrcData(ym),nu=!mrcSeen(ym),m=mrcMonthName(ym);
  return '<button class="wk-card mr-card'+(nu?' nu':'')+'" onclick="mrcOpen(\''+ym+'\')">'+
    '<span class="mr-tx"><span class="wk-card-t">'+esc(nu?_t('הסיכום של {m} מוכן',{m:m}):_t('הסיכום של {m}',{m:m}))+'</span>'+
    '<span class="wk-card-s">'+esc(_t('{n} ערבים',{n:o.ev}))+(o.shots.length?' · '+esc(_t('{n} תמונות',{n:o.shots.length})):'')+'</span></span>'+
    (o.shots.length?'<span class="mr-thumb">'+mrcFan(mrcThree(o),14)+'</span>':'')+'</button>';
}
/* THE SHELF OF MONTHS, in the week tab: the month being built first, as a
   ring that fills evening by evening, then every finished month that held
   enough evenings, newest first */
function mrcShelfHTML(){
  var ym=mrcYm(todayStr()),cur=mrcCount(ym),n=mrcDays(ym).length,list=[],i,p,o,h,c,a,best=mrcBest();
  for(i=1;i<=12;i++){p=mrcShift(ym,-i);if(mrcCount(p)>=MRC_MIN)list.push(p);}
  if(best===ym)list.unshift(ym);
  if(!list.length&&cur<3)return '';
  h='<div class="cttl mr-shelf-h">'+_t('החודשים שלך')+'</div><div class="mr-shelf">';
  if(best!==ym){
    c=2*Math.PI*26;a=Math.min(1,cur/n);
    h+='<div class="mr-cov now"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="rgba(176,168,156,.35)" stroke-width="5"/>'+
      '<circle cx="32" cy="32" r="26" fill="none" stroke="#f0a92e" stroke-width="5" stroke-linecap="round" stroke-dasharray="'+(c*a).toFixed(1)+' 200" transform="rotate(-90 32 32)"/>'+
      '<text x="32" y="38" text-anchor="middle" font-size="17" font-weight="800" fill="#4a453f">'+nfmt(cur)+'</text></svg>'+
      '<b>'+esc(mrcMonthName(ym))+'</b><span>'+_t('נבנה ערב אחרי ערב')+'</span></div>';
  }
  for(i=0;i<list.length;i++){
    o=mrcData(list[i]);
    h+='<button class="mr-cov'+(mrcSeen(list[i])?'':' nu')+'" onclick="mrcOpen(\''+list[i]+'\')">'+
      (o.shots.length?photoImg(o.shots[Math.floor(o.shots.length/2)].pic,'class="bg" alt=""')+'<span class="fan">'+mrcFan(mrcThree(o),22)+'</span>':'')+
      '<b>'+esc(mrcMonthName(list[i]))+'</b><span>'+esc(_t('{n} ערבים',{n:o.ev}))+'</span><i></i></button>';
  }
  return h+'</div>';
}

/* THE SENTENCE FOR NEXT MONTH, kept like the week's (wk_carry) and shown
   at the top of סיום יום every evening of the month it was written for */
function mrcCarry(){try{return JSON.parse(localStorage.getItem('mo_carry')||'null');}catch(e){return null;}}
function mrcCarryLine(){
  var c=mrcCarry();
  if(!c||c['for']!==mrcYm(todayStr())||!c.text)return '';
  return '<div class="carry"><div class="carry-k">'+_t('לקחת לחודש הזה')+'</div>'+
    '<div class="carry-t">'+esc(c.text)+'</div></div>';
}

/* ── the deck ── */
function mrcPages(o){
  var p=['ready','tray'];
  if(o.shots.length>=3)p.push('ring');
  if(o.rated.length>=5)p.push('felt');
  if(o.wordList.length)p.push('word');
  if(mrcStandout(o))p.push('day');
  if(o.rated.length>=7)p.push('pattern');
  if(o.songs.length)p.push('record');
  if(o.shots.length>=3)p.push('walk');
  p.push('letter');
  return p;
}
function mrcOpen(ym){
  if(!ym)return;
  usageMark({lb:1});
  try{if((localStorage.getItem('mo_seen')||'')<ym)localStorage.setItem('mo_seen',ym);}catch(e){}
  var o=mrcData(ym);
  _mrc={ym:ym,o:o,pages:mrcPages(o),at:0,T:[],src:{},gen:0};
  var el=document.getElementById('mrc');
  if(!el){el=document.createElement('div');el.id='mrc';el.className='mrc';document.body.appendChild(el);}
  el.innerHTML='<div class="mr-fit"><div class="mr-st" id="mrc-st"></div></div>';
  document.body.style.overflow='hidden';
  addEventListener('resize',mrcFitNow);
  mrcFitNow();
  /* every photograph resolved once, so the screens that paint with them as
     a background (the walk, the tint of the ring) have a URL and not a key */
  var jobs=o.shots.map(function(r){
    return (isPhotoKey(r.pic)?photoGet(r.pic):Promise.resolve(r.pic)).then(function(u){if(u)_mrc&&(_mrc.src[r.ds]=u);},function(){});
  });
  var gen=_mrc;
  Promise.all(jobs).then(function(){if(_mrc===gen)mrcPaint();});
  renderMe();
}
function mrcFitNow(){
  var el=document.getElementById('mrc');if(!el)return;
  var f=el.firstChild,w=f.clientWidth,h=f.clientHeight;
  el.style.setProperty('--k',String(Math.min(w/360,h/760)));
  f.firstChild.style.setProperty('--k',String(Math.min(w/360,h/760)));
}
function mrcClose(){
  if(_mrc)mrcStop();
  _mrc=null;
  var el=document.getElementById('mrc');if(el)el.remove();
  removeEventListener('resize',mrcFitNow);
  document.body.style.overflow='';
  renderMe();
  try{if(currentModule==='endofday')renderReflectHome();}catch(e){}
}
function mrcStop(){
  _mrc.T.forEach(function(t){clearTimeout(t);clearInterval(t);});
  _mrc.T=[];_mrc.gen++;
}
function mrcLater(f,ms){var g=_mrc.gen,t=setTimeout(function(){if(_mrc&&_mrc.gen===g)f();},ms);_mrc.T.push(t);return t;}
function mrcEvery(f,ms){var t=setInterval(f,ms);_mrc.T.push(t);return t;}
/* a frame loop that ends by itself when its page is gone */
function mrcLoop(f){
  var g=_mrc.gen,last=performance.now();
  (function step(now){
    if(!_mrc||_mrc.gen!==g)return;
    var dt=Math.min(50,now-last);last=now;
    f(now,dt);requestAnimationFrame(step);
  })(last);
}
function mrcGo(n){
  if(!_mrc)return;
  var to=_mrc.at+n;
  if(to<0||to>=_mrc.pages.length)return;
  _mrc.at=to;mrcPaint();
}
function mrcPaint(){
  if(!_mrc)return;
  mrcStop();
  var st=document.getElementById('mrc-st'),el=document.getElementById('mrc');
  if(!st)return;
  var id=_mrc.pages[_mrc.at],P=mrcPageDefs()[id],i,h='',o=_mrc.o;
  el.className='mrc'+(P.ground?' mr-'+P.ground:'');
  h+='<div class="mr-pg mr-'+id+'">'+P.html(o)+'</div>';
  h+='<div class="mr-bars">';
  for(i=0;i<_mrc.pages.length;i++)h+='<i class="'+(i<=_mrc.at?'d':'')+'"></i>';
  h+='</div><button class="mr-x" onclick="mrcClose()">'+_t('סגור')+'</button>';
  if(id!=='ready')
    h+='<div class="mr-nav"><button onclick="mrcGo(-1)">&#8249; '+_t('הקודם')+'</button>'+
       '<button onclick="mrcGo(1)"'+(_mrc.at===_mrc.pages.length-1?' disabled':'')+'>'+_t('הבא')+' &#8250;</button></div>';
  st.innerHTML=h;
  hydratePhotos(st);
  if(P.start)P.start(st.firstChild,o);
}
function mrcPicUrl(r){return (r&&_mrc&&_mrc.src[r.ds])||'';}
function mrcImg(r,attrs){var u=mrcPicUrl(r);return u?'<img src="'+esc(u)+'" '+(attrs||'')+'>':'';}
function mrcDay(r){return dfmt(r.d,{day:'numeric',month:'long'});}
function mrcDayLong(r){return wkDayName(r.d)+' · '+mrcDay(r);}
function mrcMip(el,play){
  beemKit().then(function(K){
    if(el&&el.isConnected){el.innerHTML='';el._beem=K.mount(el,{play:play,glow:30});}
  }).catch(function(){});
}
function mrcSparks(n){
  var h='',s;
  for(s=0;s<n;s++)h+='<i class="mr-spark" style="left:'+(10+s*9)+'%;top:'+(18+((s*37)%40))+'%;animation-delay:'+(s*.4)+'s"></i>';
  return h;
}
/* words that arrive one by one */
function mrcWords(el,step){
  var n=0,f=document.createDocumentFragment();
  el.textContent.split(/(\s+)/).forEach(function(w){
    if(!w)return;
    if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(w));return;}
    var s=document.createElement('span');s.textContent=w;s.style.animationDelay=(120+n++*(step||110))+'ms';f.appendChild(s);
  });
  el.textContent='';el.appendChild(f);
  /* a settled end state by timer, whatever the animations did (iOS) */
  mrcLater(function(){el.classList.add('done');},120+n*(step||110)+700);
}
/* a dictionary sentence with ONE of its holes lit: the hole is filled with
   a marker, the sentence is translated whole, and the marker is swapped for
   the lit span - so no language has to be assembled from fragments */
function mrcLit(say,vars,hole,lit,data){
  var v={},k;for(k in vars)v[k]=vars[k];
  v[hole]='\u0001';
  var parts=say(v).split('\u0001');
  return esc(parts[0])+'<span class="hl" data-h="'+data+'">'+esc(lit)+'</span>'+esc(parts.slice(1).join(''));
}
function mrcBig(text,n){
  var s=esc(text),t=nfmt(n),i=s.indexOf(t);
  return i<0?s:s.slice(0,i)+'<span>'+t+'</span>'+s.slice(i+t.length);
}

/* the day that stood out: the best score, then the most written, then a
   photograph - read in that order, so a quiet month still has one */
function mrcStandout(o){
  var best=null,sc,i,r,top=0,most=0;
  for(i=0;i<o.rows.length;i++){r=o.rows[i];if(!r.on)continue;if(r.rate>top)top=r.rate;if((r.wrote||'').length>most)most=r.wrote.length;}
  for(i=0;i<o.rows.length;i++){
    r=o.rows[i];if(!r.on||!r.cap)continue;
    sc=(r.rate||0)*3+Math.min(6,(r.wrote||'').length/30)+(r.pic?3:0)+(r.song?1:0);
    if(!best||sc>best.sc)best={r:r,sc:sc};
  }
  if(!best)return null;
  best.top=!!(best.r.rate&&best.r.rate===top);
  best.most=!!(best.r.wrote&&best.r.wrote.length===most&&most>40);
  return best;
}

/* a function, not a table: every _t below runs when a page is drawn, never at load */
function mrcPageDefs(){return {
/* 1 - ready */
ready:{ground:'glow',html:function(o){
  var three=mrcThree(o),X=[-74,74,0],R=[-11,10,-2],h='',i;
  h+='<div class="mr1-k">'+_t('הסיכום החודשי')+'</div><div class="mr1-st"><span class="mr1-glow"></span>';
  for(i=0;i<three.length;i++)
    h+=mrcImg(three[i],'class="mr1-ph" alt="" style="--x:'+X[i]+'px;--r:'+R[i]+'deg;animation-delay:'+(250+i*160)+'ms;z-index:'+(i===2?2:1)+'"');
  h+='<div class="mr-dish mr1-dish" style="--dish:url('+liveBase()+'assets/rf-dish.webp)"><div class="mr-mip"></div></div></div>';
  h+='<div class="mr1-dots">';
  for(i=0;i<o.rows.length;i++)h+='<i class="'+(o.rows[i].on?'':'off')+'" style="animation-delay:'+(900+i*45)+'ms"></i>';
  h+='</div>';
  h+='<div class="mr1-t">'+esc(_t('סיכום חודש {m} שלך',{m:mrcMonthName(o.ym)}))+'<span>'+_t('מוכן לצפייה')+'</span></div>';
  h+='<div class="mr1-s">'+esc(_t('{n} ערבים ישבת איתי החודש.',{n:o.ev}))+'<br>'+_t('אספתי לך את כל החודש במקום אחד.')+'</div>';
  h+='<div class="mr1-chips"><b>'+esc(_t('{n} ערבים',{n:o.ev}))+'</b>'+
    (o.shots.length?'<b>'+esc(_t('{n} תמונות',{n:o.shots.length}))+'</b>':'')+
    (o.songs.length?'<b>'+esc(_t('{n} שירים',{n:o.songs.reduce(function(a,g){return a+g.ev.length;},0)}))+'</b>':'')+'</div>';
  h+='<button class="mr1-b" onclick="mrcGo(1)">'+_t('לצפייה בסיכום')+'</button>'+
     '<button class="mr1-later" onclick="mrcClose()">'+_t('אחר כך')+'</button>';
  return h+mrcSparks(10);
},start:function(pg){
  var m=pg.querySelector('.mr-mip');
  mrcLater(function(){mrcMip(m,'golden');},600);
}},

/* 2 - the tray of beads: the render's thirty beads, a well left empty for
   an evening that was not closed, and a thirty-first drawn in for a long month */
tray:{ground:'sand',html:function(o){
  var X=[78.8,69.2,59.6,50,40.4,30.8,21.2],Y=[65.1,70.7,76.3,81.9,87.5],h='',i,r,x,y,c;
  h+='<div class="mr2-bg" style="background-image:url('+mrcAsset('s2-tray.jpg')+')"></div><div class="mr2-ov">';
  h+='<div class="mr2-mip"></div>';
  h+='<div class="mr2-t">'+mrcBig(_t('{n} ערבים החודש',{n:o.ev}),o.ev)+'</div>';
  h+='<div class="mr2-s">'+(o.ev===o.n?esc(_t('לא פספסת אף ערב ב{m}.',{m:mrcMonthName(o.ym)})):_t('כל חרוז הוא ערב שסיכמת.'))+
     '<br>'+_t('מיפ התחמם איתך לאורך כל החודש.')+'</div>';
  for(i=0;i<31;i++){
    r=o.rows[i];x=X[i%7];y=Y[Math.floor(i/7)];
    if(!r){if(i<30)h+='<i class="mr2-b gone" style="left:'+x+'%;top:'+y+'%"></i>';continue;}
    c=r.on?(i===30?'add':''):'no';
    if(!r.on&&i===30)continue;
    h+='<i class="mr2-b '+c+'" style="left:'+x+'%;top:'+y+'%;animation-delay:'+(500+i*55)+'ms">'+nfmt(i+1)+'</i>';
  }
  h+='</div>';
  return h;
},start:function(pg){
  var m=pg.querySelector('.mr2-mip');
  mrcLater(function(){mrcMip(m,'counted');},500);
}},

/* 3 - the ring of moments: turn it, tap the front one to read the evening */
ring:{html:function(o){
  return '<div class="mr3-bg" style="background-image:url('+mrcAsset('s3-stage.jpg')+')"></div><img class="mr3-tint" alt="">'+
    '<div class="mr-top"><div class="mr-kick mr-rv">'+_t('התמונות שלך')+'</div>'+
    '<div class="mr-ttl mr-rv" style="--d:120ms">'+esc(_t('{n} תמונות',{n:o.shots.length}))+'</div></div>'+
    '<div class="mr3-stage"></div><div class="mr3-cap"></div><div class="mr3-beads"></div>'+
    '<div class="mr-hint mr3-hint">'+_t('סיבוב באצבע · הקשה הופכת את התמונה')+'</div>'+mrcSparks(9);
},start:function(pg,o){
  var A=o.shots,N=A.length,st=pg.querySelector('.mr3-stage'),cap=pg.querySelector('.mr3-cap'),tint=pg.querySelector('.mr3-tint'),h='',i,r,x;
  for(i=0;i<N;i++){
    r=A[i];x='';
    if(r.word)x+='<i class="a">'+esc(labelOf(r.word))+'</i>';
    if(r.rate)x+='<i>'+nfmt(r.rate)+' / '+nfmt(10)+'</i>';
    if(r.song)x+='<i class="sg" dir="auto">'+(r.song.art?'<img src="'+esc(r.song.art)+'" alt="">':'')+esc(r.song.t)+'</i>';
    h+='<div class="mr3-c" data-i="'+i+'"><div class="mr3-in"><div class="mr3-fa">'+mrcImg(r,'alt=""')+'</div>'+
       '<div class="mr3-ba"><div class="d">'+esc(mrcDayLong(r))+'</div><div class="m" dir="auto">'+esc(r.cap||'')+'</div><div class="x">'+x+'</div></div></div></div>';
  }
  st.innerHTML=h;
  var cards=[].slice.call(st.children),bh='';
  for(i=0;i<N;i++)bh+='<i data-b="'+i+'"></i>';
  pg.querySelector('.mr3-beads').innerHTML=bh;
  var beads=[].slice.call(pg.querySelectorAll('.mr3-beads i'));
  var pos=0,target=0,t0=performance.now(),front=-1,flipped=-1,drag=null,idle=0;
  function wrap(v){while(v>N/2)v-=N;while(v<-N/2)v+=N;return v;}
  var dir=(document.documentElement.dir==='rtl')?-1:1,cw=166,ch=216,sp=119,dz=108;
  function unflip(){if(flipped>=0){cards[flipped].classList.remove('flip');flipped=-1;}}
  mrcLoop(function(now,dt){
    if(!drag){pos+=(target-pos)*Math.min(1,dt/140);if(Math.abs(target-pos)<.001)pos=target;
      idle+=dt;if(idle>3200&&flipped<0&&now-t0>2600){idle=0;target=Math.round(target)+1;}}
    for(var i=0;i<N;i++){
      var v=wrap(i-pos),a=Math.abs(v),c=cards[i];
      var e=Math.max(0,Math.min(1,(now-t0-120-Math.min(a,6)*110)/900));e=1-Math.pow(1-e,3);
      c.style.width=cw+'px';c.style.height=ch+'px';c.style.marginLeft=(-cw/2)+'px';
      c.style.transform='translateX('+(v*sp*dir)+'px) translateY('+((1-e)*40)+'px) translateZ('+(-a*dz-(1-e)*900)+'px) rotateY('+(-v*30*dir)+'deg)';
      c.style.opacity=a>3.4?0:e*(1-Math.min(a,3.4)*.2);
      c.style.filter=a>.5?'brightness(.7)':'none';c.style.zIndex=100-Math.round(a*10);
      c.style.visibility=a>3.6?'hidden':'visible';
    }
    var f=((Math.round(pos)%N)+N)%N;
    if(f!==front){
      front=f;var r=A[f];
      cap.innerHTML='<span dir="auto">'+esc(r.cap||'')+'</span><b>'+esc(mrcDayLong(r))+'</b>';
      var u=mrcPicUrl(r);if(u)tint.src=u;
      beads.forEach(function(b,k){b.classList.toggle('on',k===f);});
    }
  });
  st.addEventListener('pointerdown',function(ev){drag={x:ev.clientX,p:pos,moved:false,v:0,lx:ev.clientX,lt:performance.now()};try{st.setPointerCapture(ev.pointerId);}catch(e){}idle=0;});
  st.addEventListener('pointermove',function(ev){
    if(!drag)return;var dx=(ev.clientX-drag.x)/_mrcK();
    if(Math.abs(dx)>6&&!drag.moved){drag.moved=true;unflip();}
    if(drag.moved){pos=drag.p-dx/sp*dir;var now=performance.now();drag.v=-(ev.clientX-drag.lx)/_mrcK()/Math.max(1,now-drag.lt)/sp*dir;drag.lx=ev.clientX;drag.lt=now;}
  });
  st.addEventListener('pointerup',function(ev){
    if(!drag)return;var d=drag;drag=null;idle=0;
    if(d.moved){target=Math.round(pos+d.v*220);return;}
    var el=document.elementsFromPoint(ev.clientX,ev.clientY).map(function(x){return x.closest&&x.closest('.mr3-c');}).filter(Boolean)[0];
    if(!el)return;
    var i=+el.getAttribute('data-i'),v=wrap(i-pos);
    if(Math.abs(v)<.5){if(flipped===i)unflip();else{unflip();el.classList.add('flip');flipped=i;}}
    else{unflip();target=Math.round(pos)+Math.round(v);}
  });
  st.addEventListener('pointercancel',function(){if(drag){target=Math.round(pos);drag=null;}});
  pg.querySelector('.mr3-beads').addEventListener('click',function(ev){
    var b=ev.target.closest('i');if(!b)return;unflip();idle=0;target=Math.round(pos)+Math.round(wrap(+b.getAttribute('data-b')-pos));
  });
}},

/* 4 - how the month felt: the day's score as one line, a finger walks it */
felt:{html:function(o){
  var R=o.rated,n=R.length,q=Math.max(1,Math.round(n/4)),i,a=0,f=0,l=0,hi=0,ttl;
  for(i=0;i<n;i++){a+=R[i].rate;if(R[i].rate>7)hi++;}
  for(i=0;i<q;i++){f+=R[i].rate;l+=R[n-1-i].rate;}
  a=a/n;f=f/q;l=l/q;
  var dl=Math.round((l-f)*10)/10;
  ttl=dl>=.3?_t('החודש עלה לאט למעלה'):dl<=-.3?_t('החודש ירד קצת לקראת הסוף'):_t('החודש נשאר יציב');
  var bg=o.shots.length?mrcImg(o.shots[Math.floor(o.shots.length/3)],'class="mr-bgi" alt=""'):'';
  return bg+'<div class="mr-veil"></div><div class="mr-body">'+
    '<div class="mr-kick mr-rv">'+_t('איך הרגשת')+'</div><div class="mr-ttl mr-wd">'+esc(ttl)+'</div>'+
    '<div class="mr4-ch mr-rv" style="--d:250ms"><div class="mr4-bub"><span class="mr4-im"></span><b></b></div><svg viewBox="0 0 330 150"></svg>'+
    '<div class="mr4-leg"><span>'+esc(fmtDayShort(R[0].d))+'</span><span>'+esc(fmtDayShort(R[n-1].d))+'</span></div></div>'+
    '<div class="mr4-sel"></div><div class="mr-hint">'+_t('גרירה על הקו מראה כל ערב')+'</div>'+
    '<div class="mr-figs"><div class="mr-fig mr-rv" style="--d:900ms"><b>'+nfmt(Math.round(a*10)/10)+'</b>'+
      (Math.abs(dl)>=.1?'<em class="'+(dl<0?'dn':'')+'">'+nfmt(dl,{signDisplay:'exceptZero',maximumFractionDigits:1})+'</em>':'')+
      '<span>'+_t('ציון ממוצע ליום')+'</span></div>'+
    '<div class="mr-fig mr-rv" style="--d:1050ms"><b>'+nfmt(hi)+'</b><span>'+esc(_t('ערבים מעל {t}',{n:hi,t:7}))+'</span></div></div></div>';
},start:function(pg,o){
  mrcWords(pg.querySelector('.mr-wd'));
  var R=o.rated,n=R.length,ch=pg.querySelector('.mr4-ch'),svg=ch.querySelector('svg'),W=330,H=150,sel=pg.querySelector('.mr4-sel'),bub=ch.querySelector('.mr4-bub');
  var rtl=document.documentElement.dir==='rtl';
  function X(i){var x=6+(n<2?0:i*(W-12)/(n-1));return rtl?W-x:x;}
  var P=R.map(function(r,i){return [X(i),H-12-(r.rate-1)/9*(H-30)];});
  var d='M'+P[0][0].toFixed(1)+' '+P[0][1].toFixed(1),i;
  for(i=0;i<n-1;i++){var p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||p2;
    d+=' C'+(p1[0]+(p2[0]-p0[0])/6).toFixed(1)+' '+(p1[1]+(p2[1]-p0[1])/6).toFixed(1)+' '+(p2[0]-(p3[0]-p1[0])/6).toFixed(1)+' '+(p2[1]-(p3[1]-p1[1])/6).toFixed(1)+' '+p2[0].toFixed(1)+' '+p2[1].toFixed(1);}
  svg.innerHTML='<defs><linearGradient id="mr4fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'+
    [0,1,2].map(function(k){return '<line x1="0" x2="'+W+'" y1="'+(20+k*50)+'" y2="'+(20+k*50)+'" stroke="#fff" stroke-opacity=".08"/>';}).join('')+
    '<path class="mr4-ar" d="'+d+' L'+P[n-1][0].toFixed(1)+' '+H+' L'+P[0][0].toFixed(1)+' '+H+'Z" fill="url(#mr4fl)"/>'+
    '<path class="mr4-ln" pathLength="1" d="'+d+'" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>'+
    '<g class="mr4-cur"><line y1="0" y2="'+H+'" stroke="#f0a92e" stroke-opacity=".5" stroke-dasharray="3 3"/><circle r="10" fill="#f0a92e" opacity=".25"/><circle r="5.5" fill="#f0a92e" stroke="#fff" stroke-width="2"/></g>';
  var cur=svg.querySelector('.mr4-cur'),at=-1,auto=null,hand=false;
  function show(i){
    if(i===at)return;at=i;var x=P[i][0],y=P[i][1],r=R[i];
    cur.querySelector('line').setAttribute('x1',x);cur.querySelector('line').setAttribute('x2',x);
    cur.querySelectorAll('circle').forEach(function(c){c.setAttribute('cx',x);c.setAttribute('cy',y);});
    /* the bubble is placed in the stage's own pixels, inside the chart's 12px of padding */
    var k=svg.clientWidth/W;bub.style.left=(12+x*k)+'px';bub.style.bottom=(ch.clientHeight-(13+y*k))+'px';
    bub.querySelector('.mr4-im').innerHTML=mrcImg(r,'class="mr-thumb" alt=""');
    bub.querySelector('b').textContent=fmtDayShort(r.d)+' · '+nfmt(r.rate);
    sel.innerHTML='<span dir="auto">'+esc(r.cap||'')+'</span><small>'+esc(mrcDayLong(r))+'</small>';
  }
  function idx(cx){var b=svg.getBoundingClientRect(),x=(cx-b.left)/b.width*W;if(rtl)x=W-x;
    return Math.max(0,Math.min(n-1,Math.round((x-6)/((W-12)/Math.max(1,n-1)))));}
  ch.addEventListener('pointerdown',function(e){hand=true;clearInterval(auto);try{ch.setPointerCapture(e.pointerId);}catch(er){}ch.classList.add('live');show(idx(e.clientX));});
  ch.addEventListener('pointermove',function(e){if(hand)show(idx(e.clientX));});
  ch.addEventListener('pointerup',function(){hand=false;mrcLater(walk,4000);});
  function walk(){if(hand)return;clearInterval(auto);var i=at<0||at>=n-1?0:at;ch.classList.add('live');show(i);
    auto=mrcEvery(function(){if(hand)return;i=(i+1)%n;show(i);},650);}
  mrcLater(walk,3300);
}},

/* 5 - the word of the month */
word:{html:function(o){
  var bg=o.shots.length?mrcImg(o.shots[Math.floor(o.shots.length*2/3)],'class="mr-bgi" alt=""'):'';
  return bg+'<div class="mr-veil"></div><div class="mr-body">'+
    '<div class="mr-kick mr-rv">'+_t('המילה של החודש')+'</div><div class="mr-ttl mr-wd">'+_t('כשסיימת את היום, זו המילה שבחרת הכי הרבה')+'</div>'+
    '<div class="mr5-word"><span class="mr5-halo"></span><b></b><em></em></div><div class="mr5-evs"></div>'+
    '<div class="mr5-note mr-rv" style="--d:2600ms"></div><div class="mr5-cloud"></div>'+
    (o.wordList.length>1?'<div class="mr-hint">'+_t('הקשה על מילה מראה את הערבים שלה')+'</div>':'')+'</div>';
},start:function(pg,o){
  mrcWords(pg.querySelector('.mr-wd'));
  var wb=pg.querySelector('.mr5-word b'),em=pg.querySelector('.mr5-word em'),evs=pg.querySelector('.mr5-evs'),cl=pg.querySelector('.mr5-cloud'),note=pg.querySelector('.mr5-note');
  var C=o.words,ORDER=o.wordList,cur=ORDER[0];
  var WEEK=[_t('רובם בשבוע הראשון.'),_t('רובם בשבוע השני.'),_t('רובם בשבוע השלישי.'),_t('רובם בשבוע האחרון.')];
  function evenings(w){
    var d=C[w].filter(function(r){return mrcPicUrl(r);}),n=d.length,h='';
    d.forEach(function(r,k){var x=(k-(n-1)/2)*Math.min(30,250/Math.max(1,n));
      h+=mrcImg(r,'class="mr-thumb" alt="" style="z-index:'+(k+1)+'" data-x="'+x+'" data-r="'+((k-(n-1)/2)*3)+'"');});
    evs.innerHTML=h;
    [].forEach.call(evs.querySelectorAll('img'),function(im,k){mrcLater(function(){im.classList.add('in');
      im.style.transform='translate(calc(-50% + '+im.getAttribute('data-x')+'px),0) rotate('+im.getAttribute('data-r')+'deg)';},60+k*55);});
  }
  function say(w){
    var a=C[w],n=a.length,c=[0,0,0,0],m;
    em.textContent=_t('{n} ערבים מתוך {t}',{n:n,t:o.ev});
    if(n===1){note.textContent=_t('פעם אחת בכל החודש, ב-{d}.',{d:mrcDay(a[0])});return;}
    a.forEach(function(r){c[Math.min(3,Math.floor(r.i/7.75))]++;});
    m=c.indexOf(Math.max.apply(null,c));
    note.textContent=c[m]>n/2?WEEK[m]:'';
  }
  function cloud(){
    cl.innerHTML=ORDER.filter(function(w){return w!==cur;}).slice(0,7).map(function(w,k){
      return '<button style="--d:'+(1900+k*140)+'ms" data-w="'+esc(w)+'">'+esc(labelOf(w))+'<i>'+nfmt(C[w].length)+'</i></button>';}).join('');
  }
  function put(w){wb.textContent=labelOf(w);wb.classList.toggle('long',labelOf(w).length>8);}
  cl.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;var w=b.getAttribute('data-w');cur=w;
    wb.classList.remove('si');wb.classList.add('sw');
    mrcLater(function(){put(w);wb.classList.remove('sw');wb.classList.add('si');},330);
    [].forEach.call(evs.querySelectorAll('img'),function(im){im.style.opacity=0;});
    mrcLater(function(){evenings(w);},300);say(w);cloud();
    [].forEach.call(cl.querySelectorAll('button'),function(x){x.style.animationDelay=(Math.random()*.2)+'s,'+(.7+Math.random())+'s';});
  });
  put(cur);say(cur);cloud();
  mrcLater(function(){evenings(cur);},2300);
}},

/* 6 - the day that stood out */
day:{html:function(o){
  var b=mrcStandout(o),r=b.r,h='',why=[];
  if(b.top)why.push(esc(_t('זה היה הציון הגבוה ביותר שלך החודש: {n}.',{n:r.rate})));
  if(b.most)why.push(esc(_t('כתבת עליו יותר מבכל ערב אחר.')));
  var bg=mrcImg(r,'class="mr-bgi" alt=""');
  h+=bg+'<div class="mr-veil"></div><div class="mr-body"><div class="mr-kick mr-rv">'+_t('יום שבלט החודש')+'</div>'+
    '<div class="mr-ttl mr-wd">'+esc(dfmt(r.d,{weekday:'long',day:'numeric',month:'long'}))+'</div></div>';
  h+='<div class="mr6-sheet"><div class="mr6-grab"></div>'+
    (mrcPicUrl(r)?'<div class="mr6-tilt"><div class="mr6-ph">'+mrcImg(r,'alt=""')+'<div class="mr6-sheen"></div></div></div>':'')+
    '<div class="mr6-t" dir="auto">'+esc(r.cap)+'<span class="mr6-u"></span></div>'+
    (why.length?'<div class="mr6-why mr-raised mr-rv" style="--d:2300ms"><svg viewBox="0 0 24 24"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/></svg><span>'+why.join(' ')+'</span></div>':'')+
    (r.wrote&&r.wrote!==r.cap?'<div class="mr6-wr mr-raised mr-rv" style="--d:2700ms"><small>'+_t('מה כתבת באותו ערב')+'</small><div class="tx" dir="auto"></div>'+
      (r.wrote.length>110?'<span class="more">'+_t('להמשך')+'</span>':'')+'</div>':'');
  if(r.song){
    var u=r.song.url||('https://music.apple.com/search?term='+encodeURIComponent(r.song.t+' '+r.song.a));
    h+='<a class="mr6-sg mr-raised mr-rv" style="--d:3000ms" href="'+esc(u)+'" target="_blank" rel="noopener">'+
      (r.song.art?'<img src="'+esc(r.song.art)+'" alt="">':'<span class="mr6-play"></span>')+
      '<div class="t"><b dir="auto">'+esc(r.song.t)+'</b><span>'+_t('השיר של הערב')+(r.song.a?' · <bdi>'+esc(r.song.a)+'</bdi>':'')+'</span></div>'+
      '<div class="mr-eq"><i></i><i></i><i></i><i></i></div></a>';
  }
  return h+'</div>';
},start:function(pg,o){
  mrcWords(pg.querySelector('.mr-wd'));
  var r=mrcStandout(o).r,sm=pg.querySelector('.mr6-ph'),sh=pg.querySelector('.mr6-sheen'),wr=pg.querySelector('.mr6-wr');
  if(wr){
    var tx=wr.querySelector('.tx'),more=wr.querySelector('.more'),full=r.wrote,short=full.length>110?full.slice(0,full.lastIndexOf(' ',105)>40?full.lastIndexOf(' ',105):105)+'…':full,open=false;
    var type=function(text,from){var w=text.split(' ');tx.innerHTML=w.map(function(x){return '<span>'+esc(x)+' </span>';}).join('');
      [].forEach.call(tx.querySelectorAll('span'),function(e,k){if(k<from)e.classList.add('v');else mrcLater(function(){e.classList.add('v');},(k-from)*85);});};
    if(more)wr.addEventListener('click',function(){open=!open;pg.querySelector('.mr6-sheet').classList.toggle('open',open);
      if(open){type(full,short.split(' ').length-1);more.textContent=_t('פחות');}else{type(short,999);more.textContent=_t('להמשך');}});
    mrcLater(function(){type(short,0);},2900);
  }
  if(sm){
    var tilt=function(e){var b=sm.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
      sm.style.transform='rotateY('+((x-.5)*16)+'deg) rotateX('+((.5-y)*12)+'deg) scale(1.03)';sh.style.setProperty('--sx',(x*100)+'%');sh.style.setProperty('--sy',(y*100)+'%');};
    sm.addEventListener('pointerdown',function(e){try{sm.setPointerCapture(e.pointerId);}catch(er){}sm.classList.add('held');tilt(e);});
    sm.addEventListener('pointermove',function(e){if(sm.classList.contains('held'))tilt(e);});
    ['pointerup','pointercancel'].forEach(function(t){sm.addEventListener(t,function(){sm.classList.remove('held');sm.style.transform='';});});
  }
}},

/* 7 - the pattern: the day's score by day of the week, a row opens into its evenings */
pattern:{html:function(o){
  var A=mrcByWeekday(o),T=[_t('ימי ראשון שלך הם הטובים ביותר'),_t('ימי שני שלך הם הטובים ביותר'),_t('ימי שלישי שלך הם הטובים ביותר'),
    _t('ימי רביעי שלך הם הטובים ביותר'),_t('ימי חמישי שלך הם הטובים ביותר'),_t('ימי שישי שלך הם הטובים ביותר'),_t('ימי שבת שלך הם הטובים ביותר')];
  var bg=o.shots.length?mrcImg(o.shots[o.shots.length-1],'class="mr-bgi" alt=""'):'';
  return bg+'<div class="mr-veil"></div><div class="mr-body"><div class="mr-kick mr-rv">'+_t('הדפוס שלך')+'</div>'+
    '<div class="mr-ttl mr-wd">'+esc(T[A[0].d])+'</div><div class="mr7-note mr-rv" style="--d:300ms">'+_t('הציון הממוצע של היום, לפי יום בשבוע')+'</div>'+
    '<div class="mr7-rows">'+A.map(function(a,k){
      var best=Math.max.apply(null,a.ix.map(function(r){return r.rate;}));
      return '<div class="mr7-row'+(k?'':' top')+' mr-rv" style="--d:'+(450+k*110)+'ms"><div class="mr7-rl"><span>'+wkDayName(a.ix[0].d)+'</span>'+
        '<span class="mr7-trk"><span class="mr7-fill'+(k?'':' top')+'" data-w="'+Math.round(a.m*10)+'"></span></span><span class="mr7-v">'+nfmt(Math.round(a.m*10)/10)+'</span></div>'+
        '<div class="mr7-days">'+a.ix.map(function(r,j){return '<div style="transition-delay:'+(j*60)+'ms">'+(mrcImg(r,'class="mr-thumb" alt=""')||'<u></u>')+
          '<b class="'+(r.rate===best?'hi':'')+'">'+nfmt(r.rate)+'</b><span>'+esc(fmtDayShort(r.d))+'</span></div>';}).join('')+'</div></div>';}).join('')+'</div>'+
    '<div class="mr-hint">'+_t('הקשה על יום פותחת את הערבים שלו')+'</div></div>';
},start:function(pg){
  mrcWords(pg.querySelector('.mr-wd'));
  var rows=pg.querySelector('.mr7-rows');
  rows.addEventListener('click',function(e){var r=e.target.closest('.mr7-row');if(!r)return;var was=r.classList.contains('open');
    [].forEach.call(rows.querySelectorAll('.mr7-row'),function(x){x.classList.remove('open');});if(!was)r.classList.add('open');});
  mrcLater(function(){[].forEach.call(rows.querySelectorAll('.mr7-fill'),function(f){f.style.width=f.getAttribute('data-w')+'%';});},700);
  mrcLater(function(){var t=rows.querySelector('.mr7-row.top');if(t&&!rows.querySelector('.mr7-row.open'))t.classList.add('open');},2800);
}},

/* 8 - the record player */
record:{html:function(o){
  var S=o.songs.slice(0,5),anyArt=S.some(function(g){return g.art;});
  return '<div class="mr8-bg" style="background-image:url('+mrcAsset('s8-ground.jpg')+')"></div>'+
    '<div class="mr-top"><div class="mr-kick mr-rv">'+_t('פסקול החודש')+'</div><div class="mr-ttl mr-rv" style="--d:120ms">'+esc(_t('המוסיקה שליוותה אותך ב{m}',{m:mrcMonthName(o.ym)}))+'</div></div>'+
    '<div class="mr8-halo"></div><div class="mr8-rec"><div class="mr8-disc" style="background-image:url('+mrcAsset('s8-record.jpg')+')"><div class="mr8-lab"><b></b></div></div><div class="mr8-sheen"></div><div class="mr8-spin"></div></div>'+
    '<div class="mr8-arm" style="background-image:url('+mrcAsset('s8-arm.png')+')"></div>'+
    '<div class="mr8-np mr-rv" style="--d:900ms"><div class="t"><b dir="auto"></b><span dir="auto"></span></div><div class="mr-eq"><i></i><i></i><i></i><i></i></div><em></em></div>'+
    '<div class="mr8-pb"><i></i></div><div class="mr8-evs"></div><div class="mr8-cap"></div>'+
    '<div class="mr8-shelf mr-rv" style="--d:1300ms">'+(S.length>1?S.map(function(g,i){var hu=wkHue(g.t);
      return '<button data-s="'+i+'" style="--c1:hsl('+hu+',55%,70%);--c2:hsl('+hu+',45%,38%)"><span class="mr8-cov"'+(g.art?' style="background-image:url('+esc(g.art)+')"':'')+'></span>'+
        '<small dir="auto">'+esc(g.t)+'</small><u>'+esc(_t('{n} ערבים',{n:g.ev.length}))+'</u></button>';}).join(''):'')+'</div>'+
    (anyArt?'<div class="mr8-am mr-rv'+(S.length>1?'':' lo')+'" style="--d:1500ms">'+esc(_t('עטיפות: {src}',{src:'Apple Music'}))+'</div>':'');
},start:function(pg,o){
  var S=o.songs.slice(0,5),ph=pg,disc=pg.querySelector('.mr8-disc'),lab=pg.querySelector('.mr8-lab'),rec=pg.querySelector('.mr8-rec'),arm=pg.querySelector('.mr8-arm'),
      evs=pg.querySelector('.mr8-evs'),cap=pg.querySelector('.mr8-cap'),pbar=pg.querySelector('.mr8-pb i');
  ph.classList.add('mr8');
  var cur=-1,ang=0,vel=0,playing=false,scr=null,songT=0,SONG_MS=9000;
  function setPlay(on){playing=on;ph.classList.toggle('playing',on);}
  function show(k){
    cur=k;var g=S[k],hu=wkHue(g.t);
    lab.style.setProperty('--c1','hsl('+hu+',55%,70%)');lab.style.setProperty('--c2','hsl('+hu+',45%,38%)');
    lab.querySelector('b').textContent=g.t;lab.classList.toggle('art',!!g.art);
    lab.style.backgroundImage=g.art?'url('+g.art+')':'';
    pg.querySelector('.mr8-np b').textContent=g.t;pg.querySelector('.mr8-np span').textContent=g.a;
    pg.querySelector('.mr8-np em').textContent=_t('{n} ערבים',{n:g.ev.length});
    [].forEach.call(pg.querySelectorAll('.mr8-shelf button'),function(b,i){b.classList.toggle('on',i===k);});
    evs.innerHTML='<small>'+_t('הערבים שלו')+'</small>'+g.ev.map(function(r){
      return '<button data-ds="'+r.ds+'">'+(mrcImg(r,'alt=""')||'<s></s>')+'<u>'+esc(fmtDayShort(r.d))+'</u></button>';}).join('');
    [].forEach.call(evs.querySelectorAll('button'),function(b,j){mrcLater(function(){b.classList.add('in');},120+j*90);});
    cap.textContent='';songT=performance.now();
  }
  function change(k){if(k===cur)return;setPlay(false);lab.classList.add('sw');
    mrcLater(function(){show(k);lab.classList.remove('sw');},620);mrcLater(function(){setPlay(true);},1150);}
  var shelf=pg.querySelector('.mr8-shelf');
  shelf.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;songT=performance.now();change(+b.getAttribute('data-s'));});
  evs.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
    var ds=b.getAttribute('data-ds'),r=o.rows.filter(function(x){return x.ds===ds;})[0];
    [].forEach.call(evs.querySelectorAll('button'),function(x){x.classList.toggle('sel',x===b);});
    cap.textContent=mrcDay(r)+(r.cap?' · '+r.cap:'');songT=performance.now();});
  arm.addEventListener('click',function(){setPlay(!playing);songT=performance.now();});
  function a2(e){var b=rec.getBoundingClientRect();return Math.atan2(e.clientY-(b.top+b.height/2),e.clientX-(b.left+b.width/2))*180/Math.PI;}
  rec.addEventListener('pointerdown',function(e){try{rec.setPointerCapture(e.pointerId);}catch(er){}scr={a:a2(e),t:performance.now(),v:0};});
  rec.addEventListener('pointermove',function(e){if(!scr)return;var a=a2(e),d=a-scr.a;if(d>180)d-=360;if(d<-180)d+=360;
    var now=performance.now();scr.v=d/Math.max(1,now-scr.t);scr.t=now;scr.a=a;ang+=d;});
  ['pointerup','pointercancel'].forEach(function(t){rec.addEventListener(t,function(){if(scr){vel=scr.v*1000;scr=null;songT=performance.now();}});});
  mrcEvery(function(){if(playing&&!scr&&S.length>1&&performance.now()-songT>SONG_MS)change((cur+1)%S.length);},500);
  mrcLoop(function(now,dt){dt/=1000;
    if(!scr){var tv=playing?200:0;vel+=(tv-vel)*Math.min(1,dt*(playing?1.6:2.4));ang+=vel*dt;}
    disc.style.transform='rotate('+ang+'deg)';
    if(playing)pbar.style.width=Math.min(100,(now-songT)/SONG_MS*100)+'%';
  });
  show(0);pbar.style.width='0';
  mrcLater(function(){setPlay(true);songT=performance.now();},1100);
}},

/* 9 - the walk: classic prints out of the depth, one step per swipe */
walk:{html:function(o){
  return '<div class="mr9-lts"></div><div class="mr9-veil"></div><div class="mr9-glow"></div><div class="mr9-stage"></div>'+
    '<div class="mr-top"><div class="mr-kick mr-rv">'+_t('מה כתבת לעצמך')+'</div><div class="mr-ttl mr-rv" style="--d:120ms">'+esc(_t('הרגעים של {m}',{m:mrcMonthName(o.ym)}))+'</div></div>'+
    '<div class="mr9-txs"></div><div class="mr-hint mr9-hint">'+_t('החלקה מקדמת · הקשה פותחת')+'</div><div class="mr9-dots"></div>';
},start:function(pg,o){
  var A=o.shots.slice(-14),N=A.length,ph=pg,st=pg.querySelector('.mr9-stage'),lts=pg.querySelector('.mr9-lts'),txs0=pg.querySelector('.mr9-txs');
  ph.classList.add('mr9');
  var lt=A.map(function(r){var e=document.createElement('div');e.className='mr9-lt';var u=mrcPicUrl(r);if(u)e.style.backgroundImage='url("'+u+'")';lts.appendChild(e);return e;});
  var pcs=A.map(function(r){var e=document.createElement('div');e.className='mr9-pc';var u=mrcPicUrl(r);
    e.innerHTML='<div class="f">'+(u?'<i style="background-image:url(&quot;'+esc(u)+'&quot;)"></i>':'')+'</div><div class="cap"><q dir="auto">'+esc(r.cap||'')+'</q><div>'+
      esc(mrcDayLong(r))+(r.word?' · '+esc(labelOf(r.word)):'')+'</div></div><div class="ln"><s></s><s></s></div>';st.appendChild(e);return e;});
  var txs=A.map(function(r){var e=document.createElement('div');e.className='mr9-tx';
    e.innerHTML='<div class="wr" dir="auto">'+esc(r.wrote&&r.wrote!==r.cap?r.wrote:'')+'</div>';txs0.appendChild(e);return e;});
  var dots=pg.querySelector('.mr9-dots');dots.innerHTML=A.map(function(){return '<i></i>';}).join('');dots=[].slice.call(dots.children);
  var pos=0,to=0,drag=null,idle=0,t0=performance.now(),reading=false,vel=0,W=360;
  function wrap(d){d=((d%N)+N)%N;return d>N/2?d-N:d;}
  function setRead(v){reading=v;ph.classList.toggle('reading',v);idle=0;}
  mrcLoop(function(now,dt){
    if(!drag){pos+=(to-pos)*(1-Math.exp(-dt/330));if(!reading){idle+=dt;if(idle>4800&&now-t0>3000){idle=0;to=Math.round(to)+1;}}}
    var arr=Math.min(1,Math.max(0,(now-t0-250)/1900));arr=1-Math.pow(1-arr,3);
    pcs.forEach(function(c,k){
      var d0=wrap(k-pos),a=Math.abs(d0),d=d0+(1-arr)*(5.4-Math.min(Math.max(d0,0),5)*.3),side=k%2?1:-1,lift=reading&&a<.5?-22:0;
      c.style.pointerEvents=d<-.25?'none':'auto';
      if(d<0){var q=Math.min(1,-d);c.style.transform='translate('+(W/2-95+side*q*W*.62)+'px,'+(492-262+q*110)+'px) scale('+(1+q*.45)+')';
        c.style.opacity=Math.max(0,1-q*1.15);c.style.zIndex=90;}
      else{var t=Math.min(1,d/5),e=Math.pow(t,.6),x=W/2+side*W*.42*Math.min(1,d)*(1-.6*e),y=492-270*Math.pow(t,.72),sc=1-.86*e,bob=Math.sin(now/1500+k)*3*Math.max(0,1-d);
        c.style.transform='translate('+(x-95)+'px,'+(y-262+bob+lift)+'px) scale('+sc+')';
        c.style.opacity=(d>4.5?Math.max(0,(5.2-d)/.7):1)*(1-.07*Math.min(d,5));c.style.zIndex=80-Math.round(d*8);c.style.setProperty('--ca',Math.max(0,1-d*.9));}
      lt[k].style.opacity=Math.max(0,1-a)*.85*arr;lt[k].style.display=a<1?'block':'none';
      var ta=Math.min(1,a*2.2);txs[k].style.opacity=(1-ta)*Math.max(0,arr*1.8-.8);txs[k].style.transform='translateY('+(ta*16+lift)+'px)';txs[k].classList.toggle('cur',a<.5);
    });
    var cur=((Math.round(pos)%N)+N)%N;dots.forEach(function(d,k){d.classList.toggle('c',k===cur);});
  });
  st.addEventListener('pointerdown',function(e){drag={x:e.clientX,y:e.clientY,p:pos,t:performance.now(),lx:0,moved:false};vel=0;try{st.setPointerCapture(e.pointerId);}catch(er){}idle=0;});
  st.addEventListener('pointermove',function(e){if(!drag)return;var k=_mrcK(),dx=(e.clientX-drag.x)/k,dy=(e.clientY-drag.y)/k,mm=Math.abs(dx)>Math.abs(dy)?dx:-dy;
    if(Math.abs(mm)>6)drag.moved=true;var now=performance.now();vel=.8*vel+.2*((mm-drag.lx)/Math.max(1,now-drag.t));drag.lx=mm;drag.t=now;
    if(drag.moved){if(reading)setRead(false);pos=drag.p+Math.max(-1,Math.min(1,mm/260));to=pos;}});
  st.addEventListener('pointerup',function(e){if(!drag)return;var d=drag;drag=null;idle=0;
    if(d.moved){var dp=pos-d.p;to=Math.round(d.p)+(Math.abs(dp)>.18||Math.abs(vel)>.35?(dp>0?1:-1):0);return;}
    var el=document.elementsFromPoint(e.clientX,e.clientY).map(function(x){return x.closest&&x.closest('.mr9-pc');}).filter(Boolean)[0];
    if(!el){if(reading)setRead(false);return;}var k=pcs.indexOf(el),dd=wrap(k-pos);
    if(Math.abs(dd)<.45)setRead(!reading);else{setRead(false);to=Math.round(to)+Math.round(dd);}});
  st.addEventListener('pointercancel',function(){if(drag){to=Math.round(pos);drag=null;}});
}},

/* 10 - a small letter from Mip, and one sentence for next month */
letter:{ground:'sand',html:function(o){
  var b=[],w=o.wordList[0],sd=mrcStandout(o),sg=o.songs[0],nx=mrcMonthName(mrcShift(o.ym,1)),h,i,c=mrcCarry(),keep=c&&c['for']===mrcShift(o.ym,1)?c.text:'';
  b.push(esc(_t('{n} ערבים ישבת איתי החודש.',{n:o.ev})));
  if(w&&o.words[w].length>=2)b.push(mrcLit(function(v){return _t('רוב הערבים בחרת במילה {w}.',v);},{},'w',labelOf(w),'w'));
  if(sd&&sd.r.cap&&sd.r.cap.length<=60)b.push(mrcLit(function(v){return _t('אני עדיין חושב על {m}.',v);},{},'m',sd.r.cap,'m'));
  if(sg&&sg.ev.length>=2)b.push(mrcLit(function(v){return _t('ושמתי לב ש{s} חזר {n} פעמים.',v);},{n:sg.ev.length},'s',sg.t,'s'));
  b.push(esc(_t('אני כאן גם בחודש הבא.')));
  h='<div class="mr-dish mr10-dish mr-rv" style="--dish:url('+liveBase()+'assets/rf-dish.webp)"><div class="mr-mip"></div></div>'+
    '<div class="mr10-k mr-rv" style="--d:300ms">'+_t('מכתב קטן ממיפ')+'</div>'+
    '<div class="mr10-lt"><div class="body">'+b.join(' ')+'</div><span class="mr10-sig">'+_t('מיפ')+'</span></div><div class="mr10-pop"></div>'+
    '<div class="mr10-nx"><div class="h">'+esc(_t('משפט אחד ל{m}',{m:nx}))+'</div><div class="mr10-chips">';
  for(i=0;i<o.carry.length;i++)h+='<button class="mr10-chip" dir="auto">'+esc(o.carry[i])+'</button>';
  h+='<button class="mr10-chip" data-own="1">'+_t('משהו משלי')+'</button></div>'+
    '<input class="mr10-own" maxlength="80" enterkeyhint="done" placeholder="'+esc(_t('המשפט שלך ל{m}',{m:nx}))+'"></div>'+
    '<div class="mr10-kept"><q dir="auto">'+esc(keep)+'</q><small>'+esc(_t('יחזור אליך בערבים של {m}',{m:nx}))+'</small><button>'+_t('להחליף')+'</button></div>';
  return h;
},start:function(pg,o){
  pg.classList.add('mr10');
  var lt=pg.querySelector('.mr10-lt'),body=lt.querySelector('.body'),pop=pg.querySelector('.mr10-pop'),chips=pg.querySelector('.mr10-chips'),
      own=pg.querySelector('.mr10-own'),kept=pg.querySelector('.mr10-kept'),mipEl=pg.querySelector('.mr-mip'),nym=mrcShift(o.ym,1);
  mrcMip(mipEl,'counted');
  var out=[];
  [].slice.call(body.childNodes).forEach(function(n){
    if(n.nodeType===3){n.textContent.split(/(\s+)/).forEach(function(w){if(!w)return;if(/^\s+$/.test(w)){out.push(document.createTextNode(w));return;}
      var s=document.createElement('span');s.className='wd';s.textContent=w;out.push(s);});}
    else{n.classList.add('wd');out.push(n);}
  });
  body.innerHTML='';out.forEach(function(x){body.appendChild(x);});
  var words=[].slice.call(body.querySelectorAll('.wd')),t=1500;
  words.forEach(function(w){mrcLater(function(){w.classList.add('in');if(w.classList.contains('hl'))mrcLater(function(){w.classList.add('lit');},350);},t);t+=w.classList.contains('hl')?150:62;});
  mrcLater(function(){lt.querySelector('.mr10-sig').classList.add('in');},t+300);
  mrcLater(function(){chips.classList.add('in');},t+900);
  [].forEach.call(chips.children,function(c,k){c.style.transitionDelay=(k*90)+'ms';});
  mrcLater(function(){words.forEach(function(w){w.classList.add('in');if(w.classList.contains('hl'))w.classList.add('lit');});},t+2000);
  /* the letter's height decides where the sentence for next month sits */
  mrcLater(function(){var y=262+lt.offsetHeight+18;pg.style.setProperty('--nt',Math.max(500,Math.min(600,y))+'px');},60);
  var sd=mrcStandout(o),sg=o.songs[0],w=o.wordList[0];
  lt.addEventListener('click',function(e){
    var hl=e.target.closest('.hl');if(!hl){pop.classList.remove('on');return;}
    var k=hl.getAttribute('data-h'),r=null,ti='',de='';
    if(k==='w'){r=o.words[w].filter(mrcPicUrl)[0]||o.words[w][0];ti=labelOf(w);de=_t('{n} ערבים',{n:o.words[w].length});}
    else if(k==='m'){r=sd.r;ti=sd.r.cap;de=mrcDayLong(sd.r);}
    else if(k==='s'){r=sg.ev.filter(mrcPicUrl)[0]||sg.ev[0];ti=sg.t;de=_t('{n} ערבים',{n:sg.ev.length});}
    var k2=_mrcK(),b=hl.getBoundingClientRect(),pb=pg.getBoundingClientRect();
    pop.innerHTML=(k==='s'&&sg.art?'<img src="'+esc(sg.art)+'" alt="">':mrcImg(r,'alt=""'))+'<b dir="auto">'+esc(ti)+'</b><i>'+esc(de)+'</i>';
    var x=Math.max(10,Math.min(200,(b.left-pb.left+b.width/2)/k2-75)),y=(b.top-pb.top)/k2-(pop.querySelector('img')?150:60);
    if(y<40)y=(b.bottom-pb.top)/k2+8;
    pop.style.left=x+'px';pop.style.top=y+'px';pop.classList.remove('on');void pop.offsetWidth;pop.classList.add('on');
    clearTimeout(pop._t);pop._t=mrcLater(function(){pop.classList.remove('on');},3200);
  });
  function keep(text){
    if(!text)return;
    try{localStorage.setItem('mo_carry',JSON.stringify({text:text,'for':nym,at:Date.now()}));}catch(e){}
    kept.querySelector('q').textContent=text;pg.classList.add('kept-on');mrcMip(mipEl,'celebrate');
  }
  chips.addEventListener('click',function(e){
    var c=e.target.closest('.mr10-chip');if(!c)return;
    [].forEach.call(chips.children,function(x){x.classList.toggle('on',x===c);});chips.classList.add('picked');
    if(c.getAttribute('data-own')){own.classList.add('on');own.focus();return;}
    own.classList.remove('on');mrcLater(function(){keep(c.textContent);},450);
  });
  own.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();keep(own.value.trim());own.blur();}});
  own.addEventListener('blur',function(){if(own.value.trim()&&!pg.classList.contains('kept-on'))keep(own.value.trim());});
  kept.querySelector('button').addEventListener('click',function(){
    pg.classList.remove('kept-on');chips.classList.remove('picked');
    [].forEach.call(chips.children,function(x){x.classList.remove('on');});own.classList.remove('on');mrcMip(mipEl,'counted');
  });
  if(kept.querySelector('q').textContent){pg.classList.add('kept-on');}
}}
};}
/* the score by day of the week, best first; a day with no scored evening is left out */
function mrcByWeekday(o){
  var A=[],d,ix,m;
  for(d=0;d<7;d++){
    ix=o.rated.filter(function(r){return r.d.getDay()===d;});
    if(!ix.length)continue;
    m=ix.reduce(function(a,r){return a+r.rate;},0)/ix.length;
    A.push({d:d,ix:ix,m:m});
  }
  return A.sort(function(a,b){return b.m-a.m;});
}
function _mrcK(){var st=document.getElementById('mrc-st');return st?(+getComputedStyle(st).getPropertyValue('--k')||1):1;}

/* ── THE LAST EVENING ──
   After the binder lands in Me, on the month's last evening: the
   calendar's photographs rise in their order, float, grow until the month
   fills the screen, and turn over - their backs are the ground of the ready
   screen, which begins on it. Once per month; the card in Me stays. */
function mrcAfterLand(ds){
  var ym=mrcYm(ds),days=mrcDays(ym);
  if(ds!==days[days.length-1]||ds!==todayStr()||_mrc||mrcSeen(ym))return;
  if(mrcCount(ym)<MRC_MIN)return;
  setTimeout(function(){mrcFloat(ym);},900);
}
function mrcFloat(ym){
  var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cal=document.getElementById('home-cal');
  var cells=cal?[].slice.call(cal.querySelectorAll('.cal-d.has-photo')).filter(function(c){return c.querySelector('img')&&c.offsetParent;}):[];
  if(still||!cells.length||!document.body.animate){mrcOpen(ym);return;}
  var GROUND='radial-gradient(circle at 50% 34%,#fdecc6 0,#f1e4cf 38%,#e9e3d9 78%)';
  var W=innerWidth,H=innerHeight,n=cells.length,ov=document.createElement('div');ov.className='mr-flt';
  ov.innerHTML='<div class="mr-flt-dim"></div>';document.body.appendChild(ov);
  var at=function(x,y,s){return 'translate('+x+'px,'+y+'px) scale('+(s||1)+')';};
  var rtl=document.documentElement.dir==='rtl',C=5,R=Math.ceil(n/C),tw=W/C,th=H/R;
  var cr=cal.getBoundingClientRect(),ccx=cr.left+cr.width/2,ccy=cr.top+cr.height/2;
  var all=cells.map(function(c,i){
    var r=c.getBoundingClientRect(),img=c.querySelector('img');
    var p=document.createElement('div');p.className='mr-flt-p';
    p.style.cssText='width:'+r.width+'px;height:'+r.height+'px;border-radius:50%;transform:'+at(r.left,r.top);
    var col=rtl?C-1-(i%C):i%C,row=Math.floor(i/C),tx=col*tw,ty=row*th;
    p.innerHTML='<div class="mr-flt-in"><div class="mr-flt-f"></div><div class="mr-flt-b" style="background:'+GROUND+';background-size:'+[W+'px',H+'px'].join(' ')+';background-position:'+[(-tx)+'px',(-ty)+'px'].join(' ')+'"></div></div>';
    p.querySelector('.mr-flt-f').appendChild(img.cloneNode(true));ov.appendChild(p);img.style.visibility='hidden';
    var k=1.32,lx=ccx+(r.left-ccx)*k-r.width*.06,ly=ccy+(r.top-ccy)*k-24-r.height*.06;
    return {p:p,inn:p.firstChild,r:r,i:i,lx:lx,ly:ly,tx:tx,ty:ty,img:img};
  });
  function done(){ov.remove();all.forEach(function(o){o.img.style.visibility='';});}
  ov.firstChild.animate([{opacity:0},{opacity:.85}],{duration:1600,easing:'ease',fill:'forwards'});
  var EASE='cubic-bezier(.33,0,.2,1)';
  Promise.all(all.map(function(o){
    var r=o.r,bob=6+(o.i%3)*3;
    return o.p.animate([
      {transform:at(r.left,r.top),boxShadow:'0 0 0 rgba(0,0,0,0)'},
      {transform:at(o.lx,o.ly,1.12),boxShadow:'0 14px 26px rgba(110,80,40,.26)',offset:.45},
      {transform:at(o.lx,o.ly-bob,1.16),boxShadow:'0 18px 30px rgba(110,80,40,.22)',offset:.75},
      {transform:at(o.lx,o.ly,1.14),boxShadow:'0 14px 26px rgba(110,80,40,.26)'}],
      {duration:2300,delay:o.i*22,easing:'ease-in-out',fill:'forwards'}).finished;
  })).then(function(){
    return Promise.all(all.map(function(o){
      return o.p.animate([
        {transform:at(o.lx,o.ly,1.14),width:o.r.width+'px',height:o.r.height+'px',borderRadius:'50%'},
        {transform:at(o.tx+2,o.ty+2,1),width:(tw-4)+'px',height:(th-4)+'px',borderRadius:'14px',offset:.8},
        {transform:at(o.tx,o.ty,1),width:tw+'px',height:th+'px',borderRadius:'0px',boxShadow:'0 0 0 rgba(0,0,0,0)'}],
        {duration:1500,delay:(o.i%C)*30+Math.floor(o.i/C)*40,easing:EASE,fill:'forwards'}).finished;
    }));
  }).then(function(){
    return new Promise(function(r){setTimeout(r,500);});
  }).then(function(){
    return Promise.all(all.map(function(o){
      return o.inn.animate([{transform:'rotateY(0)'},{transform:'rotateY(180deg)'}],
        {duration:760,delay:(Math.floor(o.i/C)+o.i%C)*70,easing:'cubic-bezier(.45,0,.25,1)',fill:'forwards'}).finished;
    }));
  }).then(function(){
    mrcOpen(ym);
    setTimeout(done,160);
  }).catch(function(){done();mrcOpen(ym);});
}
