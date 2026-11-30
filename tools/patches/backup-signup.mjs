/* Sign-up at the way in (30 Nov; Asaf approved the screens on two review pages: "like Instagram, with the
 * entry, not later" and "mandatory for whoever already uses it too").
 *  - The door gets an 'acct' step after the language: Apple / Google, no skip. One screen is sign-up and
 *    sign-in; the server's answer says which. A new account goes on to the name, already filled in from
 *    the token; an account with something in the cloud gets "bringing back your days" and "everything is
 *    back", then the app - none of the questions.
 *  - Everyone already using the app without an account sees the same step once, as a gate, with how many
 *    days they have here.
 *  - Settings: the automatic section (signed out / backed up / backing up / stopped) above "manual backup
 *    to a file", as approved.
 *  - On the web both providers answer by redirect, with the token in the fragment: Google straight back,
 *    Apple through the worker's /backup/apple-return (it can only POST). Nothing changes on screen until
 *    it can work: no client ids, no server, or the native shell (it needs its own plugins) and every part
 *    of this stays out of the way, and the old backup section is drawn exactly as before.
 *  - bkaSignIn resolves {fresh, n} and no longer waits for the first upload; bkaRestore reports progress.
 * Run: node tools/patches/backup-signup.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const APPLE = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M16.37 12.6c-.02-2.2 1.8-3.26 1.88-3.31-1.03-1.5-2.62-1.7-3.18-1.73-1.35-.14-2.64.8-3.33.8-.69 0-1.74-.78-2.86-.76-1.47.02-2.83.86-3.59 2.17-1.53 2.66-.39 6.6 1.1 8.76.73 1.06 1.6 2.24 2.73 2.2 1.1-.04 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.07 2.65-2.13.84-1.22 1.18-2.41 1.2-2.47-.03-.01-2.3-.88-2.3-3.51ZM14.2 6.13c.6-.73 1.01-1.75.9-2.76-.87.04-1.92.58-2.55 1.31-.56.65-1.05 1.69-.92 2.68.97.08 1.96-.49 2.57-1.23Z"/></svg>';
const GOOGLE = '<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';

const PAIRS = [
  // the plural answers Hebrew needs for the new counts
  [String.raw`  '{n} ימים':{one:'יום',two:'יומיים',other:'{n} ימים'},`,
   String.raw`  '{n} ימים':{one:'יום',two:'יומיים',other:'{n} ימים'},
  '{n} תמונות':{one:'תמונה אחת',two:'שתי תמונות',other:'{n} תמונות'},
  '{n} סרטונים':{one:'סרטון אחד',two:'שני סרטונים',other:'{n} סרטונים'},
  '{n} ימים|גיבוי':{one:'יום אחד',two:'יומיים',other:'{n} ימים'},
  'ימים|ספירה':{one:'יום',two:'ימים',other:'ימים'},
  'תמונות|ספירה':{one:'תמונה',two:'תמונות',other:'תמונות'},
  'סרטונים|ספירה':{one:'סרטון',two:'סרטונים',other:'סרטונים'},
  'יש לך כאן כבר {n} ימים.':{one:'יש לך כאן כבר יום אחד.',two:'יש לך כאן כבר יומיים.',other:'יש לך כאן כבר {n} ימים.'},
  '{name}, יש לך כאן כבר {n} ימים.':{one:'{name}, יש לך כאן כבר יום אחד.',two:'{name}, יש לך כאן כבר יומיים.',other:'{name}, יש לך כאן כבר {n} ימים.'},`],

  [String.raw`.set-sec{padding:4px 10px 2px}`,
   String.raw`.set-sec{padding:4px 10px 2px}
/* the automatic backup and the sign-in (30 Nov, approved on its review pages) */
.bka-btns{display:flex;flex-direction:column;gap:9px;padding:12px 10px 4px}
.bka-btn{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;min-height:48px;border-radius:13px;font-family:inherit;font-size:14.5px;font-weight:700;cursor:pointer;box-sizing:border-box}
.bka-btn:disabled{opacity:.45;cursor:default}.bka-btn.bka-wait:disabled{opacity:.88}
.bka-apple{background:#000;color:#fff;border:none}
.bka-google{background:#fff;color:#1f1f1f;border:1px solid #747775}
.bka-spin{width:16px;height:16px;border-radius:50%;border:2px solid rgba(255,255,255,.35);border-top-color:#fff;animation:bkaspin .8s linear infinite}
@keyframes bkaspin{to{transform:rotate(360deg)}}
.bka-free{font-size:10.5px;color:var(--muted);text-align:center;padding:2px 10px 0}
.bka-warn{color:var(--terra-700);padding:8px 10px 0}
.bka-st{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:800;color:var(--ink);margin-top:6px}
.bka-dot{width:8px;height:8px;border-radius:50%;background:#f0a92e;box-shadow:0 0 8px rgba(240,169,46,.75);flex:0 0 auto}
.bka-st.err{color:var(--terra-700)}.bka-st.err .bka-dot{background:#d9795f;box-shadow:none}
.bka-ch{height:8px;border-radius:6px;margin:10px 10px 2px;background:var(--nu-ground,#ece3d4);box-shadow:inset 2px 2px 4px rgba(150,130,105,.35),inset -2px -2px 4px rgba(255,255,255,.8);overflow:hidden}
.bka-ch i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#f6cf7a,#f0a92e);box-shadow:0 0 10px rgba(240,169,46,.7);transition:width .4s}
.bka-quiet{display:block;margin:6px auto 0;border:none;background:none;font-family:inherit;font-size:11.5px;font-weight:700;color:var(--muted);padding:10px;cursor:pointer}
.bka-man{margin-top:18px}
.dr-ab{padding:0;width:100%;margin-top:auto}
.dr-acct{flex:0 0 auto}
.dr2.at-acct .dr-beem{left:calc(50% - 69px);top:140px;transform:scale(.62)}
.dr2.at-acct .dr-body{padding-top:296px}
.bka-legal{font-size:11.5px;color:var(--nu-muted);text-align:center;margin-top:10px;line-height:1.5}
.bka-legal a{color:inherit;text-decoration:underline;text-underline-offset:2px}
.bka-off{font-size:13.5px;font-weight:700;color:var(--terra-700);text-align:center;margin:0 0 12px}
.bka-rs{position:absolute;inset:0;z-index:1;display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch;padding:18vh 30px 0;text-align:center}
.bka-on .dr-step{visibility:hidden}
/* Mip under the words while the days come back - from whichever step he was standing on */
.bka-on .dr2 .dr-beem{top:62vh!important;left:calc(50% - 69px)!important;transform:scale(.62)!important}
.bka-rs .bka-ch{margin:22px 0 10px;height:10px}
.bka-rs .n{font-size:13px;font-weight:700;color:var(--nu-muted)}
.bka-sum{display:flex;justify-content:center;gap:22px;margin:18px 0 30px}
.bka-sum b{display:block;font-size:26px;font-weight:800;color:var(--nu-ink)}.bka-sum span{font-size:12px;font-weight:700;color:var(--nu-muted)}`],

  [String.raw`var BACKUP_SKIP={steps_token:1,last_export:1,health_v1:1,bk_session:1,bk_state:1};`,
   String.raw`var BACKUP_SKIP={steps_token:1,last_export:1,health_v1:1,bk_session:1,bk_state:1,bk_pend:1,bk_test:1};`],
  [String.raw`var BKA_AUTO_SKIP={steps_token:1,last_export:1,bk_session:1,bk_state:1};`,
   String.raw`var BKA_AUTO_SKIP={steps_token:1,last_export:1,bk_session:1,bk_state:1,bk_pend:1,bk_test:1};`],
  [String.raw`  return fetch(BKA_SERVER+'/backup/'+name,`, String.raw`  return fetch(bkaCfg().server+'/backup/'+name,`],

  // progress for the settings line, "backing up · 34 of 98"
  [String.raw`    var todo=keys.filter(function(k){return !st.sent[k]&&BKA_NAME.test(k);});`,
   String.raw`    var todo=keys.filter(function(k){return !st.sent[k]&&BKA_NAME.test(k);});
    _bkaProg={a:0,b:todo.length};if(todo.length)renderBackup();`],
  [String.raw`      }).then(function(){st.sent[k]=1;bkaStateSave(st);});`,
   String.raw`      }).then(function(){st.sent[k]=1;bkaStateSave(st);_bkaProg.a++;renderBackup();});`],
  [String.raw`_bkaBusy=false;return true;},`, String.raw`_bkaBusy=false;_bkaProg={a:0,b:0};renderBackup();return true;},`],
  [String.raw`_bkaBusy=false;return false;});`, String.raw`_bkaBusy=false;_bkaProg={a:0,b:0};renderBackup();return false;});`],

  [String.raw`function bkaRestore(){
  var pre=bkaPre(),st=bkaState(),n=0;
  return bkaFetch('GET','list').then(function(r){return r.json();}).then(function(j){
    var items=(j.items||[]).map(function(x){return x.n;}).filter(function(nm){return nm.indexOf(pre)===0&&(pre||nm.indexOf('dev/')!==0);});
    var rec=items.indexOf(pre+'records')>=0?bkaFetch('GET','o/'+pre+'records').then(function(r){return r.arrayBuffer();}).then(bkaOpen).then(function(b){
      var o=JSON.parse(new TextDecoder().decode(b));n+=bkApplyData(o,'merge',BKA_AUTO_SKIP);
      if(typeof prsRebuild==='function')prsRebuild();}):Promise.resolve();
    return rec.then(bkaIdbKeys).then(function(have){
      var hv={};have.forEach(function(k){hv[k]=1;});
      return items.filter(function(nm){var k=nm.slice(pre.length+2);return /^[pv]\//.test(nm.slice(pre.length))&&!hv[k];}).reduce(function(p,nm){return p.then(function(){
        var kind=nm.charAt(pre.length),k=nm.slice(pre.length+2);
        return bkaFetch('GET','o/'+nm).then(function(r){return r.arrayBuffer();}).then(bkaOpen).then(function(b){
          if(kind==='p')return photoPutKeyed(k,new TextDecoder().decode(b));
          var nl=b.indexOf(10),blob=new Blob([b.slice(nl+1)],{type:new TextDecoder().decode(b.slice(0,nl))});
          return idbStore('readwrite').then(function(s){if(s)try{s.put(blob,k);}catch(e){}});
        }).then(function(){st.sent[k]=1;bkaStateSave(st);n++;});
      });},Promise.resolve());
    });
  }).then(function(){return n;});
}`,
   String.raw`function bkaRestore(onProg){
  var pre=bkaPre(),st=bkaState(),n=0,done=0,tot=0,tick=function(){if(onProg)try{onProg(done,tot);}catch(e){}};
  return bkaFetch('GET','list').then(function(r){return r.json();}).then(function(j){
    var items=(j.items||[]).map(function(x){return x.n;}).filter(function(nm){return nm.indexOf(pre)===0&&(pre||nm.indexOf('dev/')!==0);});
    var hasRec=items.indexOf(pre+'records')>=0;
    return bkaIdbKeys().then(function(have){
      var hv={};have.forEach(function(k){hv[k]=1;});
      var blobs=items.filter(function(nm){var k=nm.slice(pre.length+2);return /^[pv]\//.test(nm.slice(pre.length))&&!hv[k];});
      tot=blobs.length+(hasRec?1:0);tick();
      var rec=hasRec?bkaFetch('GET','o/'+pre+'records').then(function(r){return r.arrayBuffer();}).then(bkaOpen).then(function(b){
        var o=JSON.parse(new TextDecoder().decode(b));n+=bkApplyData(o,'merge',BKA_AUTO_SKIP);
        if(typeof prsRebuild==='function')prsRebuild();done++;tick();}):Promise.resolve();
      return rec.then(function(){return blobs.reduce(function(p,nm){return p.then(function(){
        var kind=nm.charAt(pre.length),k=nm.slice(pre.length+2);
        return bkaFetch('GET','o/'+nm).then(function(r){return r.arrayBuffer();}).then(bkaOpen).then(function(b){
          if(kind==='p')return photoPutKeyed(k,new TextDecoder().decode(b));
          var nl=b.indexOf(10),blob=new Blob([b.slice(nl+1)],{type:new TextDecoder().decode(b.slice(0,nl))});
          return idbStore('readwrite').then(function(s){if(s)try{s.put(blob,k);}catch(e){}});
        }).then(function(){st.sent[k]=1;bkaStateSave(st);n++;done++;tick();});
      });},Promise.resolve());});
    });
  }).then(function(){return n;});
}`],

  [String.raw`function bkaSignIn(provider,idToken){
  return fetch(BKA_SERVER+'/backup/auth',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({provider:provider,token:idToken})}).then(function(r){return r.json().then(function(j){if(!r.ok||!j.ok)throw new Error(j.error||('auth '+r.status));return j;});})
    .then(function(j){
      try{localStorage.setItem(BKA_SESSION,JSON.stringify({s:j.session,key:j.key,provider:provider,at:Date.now()}));}catch(e){}
      bkaStateSave({sent:{}});
      return (j.fresh?Promise.resolve(0):bkaRestore()).then(function(n){return bkaRun().then(function(){return n;});});
    });
}`,
   String.raw`function bkaSignIn(provider,idToken,onProg){
  return fetch(bkaCfg().server+'/backup/auth',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({provider:provider,token:idToken})}).then(function(r){return r.json().then(function(j){if(!r.ok||!j.ok)throw new Error(j.error||('auth '+r.status));return j;});})
    .then(function(j){
      try{localStorage.setItem(BKA_SESSION,JSON.stringify({s:j.session,key:j.key,provider:provider,at:Date.now()}));}catch(e){}
      bkaStateSave({sent:{}});
      return (j.fresh?Promise.resolve(0):bkaRestore(onProg)).then(function(n){
        /* the first backup carries on in the background: a phone full of videos must not hold the door shut */
        setTimeout(function(){bkaRun();},50);
        return {fresh:!!j.fresh,n:n};});
    });
}`],

  [String.raw`(function(){
  if(typeof document==='undefined')return;
  setTimeout(function(){bkaRun();},8000);`,
   String.raw`/* ── SIGNING IN (30 Nov, Asaf: "like Instagram - with the entry, not later", and for everyone already here) ──
   The account is part of the way in: a door step after the language, and for whoever uses the app without
   one, the same step once, as a gate. Apple and Google only; one screen is sign-up and sign-in, and the
   server's answer says which. On the web both answer by redirect with the token in the fragment: Google
   straight back here, Apple through the worker's /backup/apple-return, because asking Apple for the name
   means it can only POST. Nothing is asked until it can work - no client ids, no server, or the native
   shell, which needs its own plugins - and until then every part of this stays out of the way. */
var BKA_GOOGLE_CLIENT='',BKA_APPLE_CLIENT='',BKA_PEND='bk_pend',_bkaUi={v:'',p:''},_bkaProg={a:0,b:0};
var BKA_ICON={apple:'${APPLE}',
  google:'${GOOGLE}'};
function bkaCfg(){
  var c={server:BKA_SERVER,google:BKA_GOOGLE_CLIENT,apple:BKA_APPLE_CLIENT};
  /* dev only: a test server and test client ids, for walking the sign-in before it is live */
  if(window.__DEV__)try{var t=JSON.parse(localStorage.getItem('bk_test')||'null');if(t&&typeof t==='object')Object.keys(t).forEach(function(k){c[k]=t[k];});}catch(e){}
  return c;
}
function bkaNative(){try{return !!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());}catch(e){return false;}}
function bkaLive(){var c=bkaCfg();return !!(c.server&&(c.google||c.apple))&&!bkaNative();}
function bkaRnd(){return bkB64(crypto.getRandomValues(new Uint8Array(18))).replace(/[^A-Za-z0-9]/g,'');}
function bkaQs(o){return Object.keys(o).map(function(k){return encodeURIComponent(k)+'='+encodeURIComponent(o[k]);}).join('&');}
/* off to Apple or Google; what to come back to is kept here, the state proves the answer is ours */
function bkaGo(p,ctx){
  var c=bkaCfg();if(!c[p]||_bkaUi.v==='busy')return;
  if(navigator.onLine===false){_bkaUi={v:'off',p:''};bkaRepaint();return;}
  var st=(window.__DEV__?'d':'s')+bkaRnd(),nonce=bkaRnd();
  try{localStorage.setItem(BKA_PEND,JSON.stringify({p:p,st:st,ctx:ctx||'door',at:Date.now()}));}catch(e){}
  _bkaUi={v:'busy',p:p};bkaRepaint();
  location.assign(p==='google'
    ?'https://accounts.google.com/o/oauth2/v2/auth?'+bkaQs({client_id:c.google,redirect_uri:location.origin+location.pathname,response_type:'id_token',scope:'openid profile',nonce:nonce,state:st,prompt:'select_account'})
    :'https://appleid.apple.com/auth/authorize?'+bkaQs({client_id:c.apple,redirect_uri:c.server+'/backup/apple-return',response_type:'code id_token',scope:'name',response_mode:'form_post',nonce:nonce,state:st}));
}
/* the answer, read once from the fragment and wiped from the address bar */
function bkaReturn(){
  var h=location.hash||'';if(h.indexOf('state=')<0)return null;
  var q={};h.slice(1).split('&').forEach(function(kv){var i=kv.indexOf('=');if(i>0)try{q[decodeURIComponent(kv.slice(0,i))]=decodeURIComponent(kv.slice(i+1).replace(/\+/g,' '));}catch(e){}});
  var pd=null;try{pd=JSON.parse(localStorage.getItem(BKA_PEND)||'null');localStorage.removeItem(BKA_PEND);}catch(e){}
  try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}
  if(!pd||!q.state||q.state!==pd.st)return null;
  return {p:pd.p,tok:q.id_token||'',name:q.name||bkaJwtName(q.id_token||''),ctx:pd.ctx,err:q.error||''};
}
/* Google puts the first name in the token itself; Apple sends it once, beside it */
function bkaJwtName(t){
  try{var s=t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';
    return String(JSON.parse(new TextDecoder().decode(bkUnB64(s))).given_name||'').trim().slice(0,24);}catch(e){return '';}
}
function bkaRepaint(){if(document.querySelector('#door .dr2.at-acct'))doorPaint();renderBackup();}
function bkaDays(){
  var d={},i,k,m;
  for(i=0;i<localStorage.length;i++){k=localStorage.key(i)||'';m=/^(?:day|sum|dplan)_(\d{4}-\d{2}-\d{2})$/.exec(k);if(m)d[m[1]]=1;}
  return Object.keys(d).length;
}
function bkaCounts(){return bkaIdbKeys().then(function(k){return {d:bkaDays(),
  p:k.filter(function(x){return x.charAt(0)==='p';}).length,v:k.filter(function(x){return x.charAt(0)==='v';}).length};});}
function bkaBtnsHTML(ctx,only){
  var c=bkaCfg(),h='',busy=_bkaUi.v==='busy';
  ['apple','google'].forEach(function(p){
    if(!c[p]||(only&&only!==p))return;
    if(busy&&_bkaUi.p===p){h+='<button class="bka-btn bka-'+p+' bka-wait" disabled><span class="bka-spin"></span>'+_t('מתחבר…')+'</button>';return;}
    h+='<button class="bka-btn bka-'+p+'"'+(busy?' disabled':'')+' onclick="bkaGo(&#39;'+p+'&#39;,&#39;'+ctx+'&#39;)">'+BKA_ICON[p]+
      (p==='apple'?_t('המשך עם Apple'):_t('המשך עם Google'))+'</button>';
  });
  return h;
}
/* the door's step, and the gate: the same screen */
function bkaAcctHTML(){
  var old=!!_dr.gate,n=old?bkaDays():0,nm=old?greetName():'',h;
  if(old&&n>0)h='<div class="dr-q2">'+(nm?_t('{name}, יש לך כאן כבר {n} ימים.',{name:esc(nm),n:n}):_t('יש לך כאן כבר {n} ימים.',{n:n}))+'</div>'+
    '<div class="dr-w2">'+_t('כרגע הם רק בטלפון הזה. מתחברים פעם אחת, והם נשמרים מוצפנים, גם אם הטלפון ילך לאיבוד.')+'</div>';
  else h='<div class="dr-q2">'+_t('מתחברים פעם אחת.')+'</div><div class="dr-w2">'+_t('וכל מה שנרשם כאן נשמר מוצפן. בטלפון חדש מתחברים שוב, והכול חוזר.')+'</div>';
  var er=_bkaUi.v==='off'?_t('אין חיבור לאינטרנט. צריך אותו רק לכניסה הראשונה.'):_bkaUi.v==='fail'?_t('ההתחברות לא הצליחה. אפשר לנסות שוב.'):'';
  return '<div class="dr-body dr-acct">'+h+'</div>'+(er?'<div class="bka-off">'+er+'</div>':'')+
    '<div class="bka-btns dr-ab">'+bkaBtnsHTML(old?'gate':'door')+'</div>'+
    '<div class="bka-free">'+_t('בחינם. בלי סיסמה ובלי טפסים.')+'</div>'+
    '<div class="bka-legal">'+_t('בהמשך יש הסכמה ל{link}.',{link:'<a href="'+OLP_PRIVACY+'" target="_blank" rel="noopener">'+_t('מדיניות הפרטיות')+'</a>'})+'</div>';
}
function bkaGate(){
  if(document.getElementById('door'))return;
  doorOpen();_dr.gate=1;_doorSteps=['acct'];_doorStep=0;doorPaint();
}
function bkaGateClose(){
  _dr.gate=0;var w=document.getElementById('door');if(w)w.parentNode.removeChild(w);
  document.body.classList.remove('mod-door');
  try{renderHomeToday();}catch(e){}
  try{goHome();}catch(e){}
}
/* back from Apple or Google: the door where it was, then the server's answer decides what comes next */
function bkaResume(R){
  if(R.ctx==='gate')bkaGate();else{doorOpen();doorGo('acct');}
  if(!R.tok){_bkaUi={v:/cancel|denied/i.test(R.err)?'':'fail',p:''};doorPaint();return;}
  if(R.name&&!_dr.name)_dr.name=R.name;
  _bkaUi={v:'busy',p:R.p};doorPaint();
  bkaSignIn(R.p,R.tok,function(a,b){if(b)bkaRestoring(0,a,b);}).then(function(r){
    _bkaUi={v:'',p:''};
    if(r.n>0)return bkaCounts().then(function(c){bkaRestoring(1,c);});
    bkaRestoring(-1);
    if(_dr.gate)return bkaGateClose();
    doorNext();
  },function(){
    bkaRestoring(-1);
    _bkaUi={v:navigator.onLine===false?'off':'fail',p:''};doorPaint();
  });
}
/* "bringing back your days", with the count, then "everything is back" - Mip stays on screen */
function bkaRestoring(done,a,b){
  var d=document.getElementById('door');if(!d)return;var o=d.querySelector('.bka-rs');
  if(done===-1){if(o)o.remove();d.classList.remove('bka-on');return;}
  d.classList.add('bka-on');
  var pc=Math.round(100*(a||0)/Math.max(1,b||0));
  if(!done&&o&&o.getAttribute('data-k')==='p'){
    var bar=o.querySelector('.bka-ch i'),nn=o.querySelector('.n');
    if(bar)bar.style.width=pc+'%';if(nn)nn.textContent=_t('{a} מתוך {b}',{a:a,b:b});return;
  }
  if(o)o.remove();
  var c=done?(a||{}):null;
  d.insertAdjacentHTML('beforeend',done?
    '<div class="bka-rs" data-k="d"><div class="dr-q2">'+_t('הכול חזר.')+'</div><div class="bka-sum">'+
      '<div><b>'+nfmt(c.d||0)+'</b><span>'+_t('ימים|ספירה',{n:c.d||0})+'</span></div>'+
      (c.p?'<div><b>'+nfmt(c.p)+'</b><span>'+_t('תמונות|ספירה',{n:c.p})+'</span></div>':'')+
      (c.v?'<div><b>'+nfmt(c.v)+'</b><span>'+_t('סרטונים|ספירה',{n:c.v})+'</span></div>':'')+
      '</div><button class="dr-btn" onclick="bkaRestoredGo()">'+_t('להמשיך')+'</button></div>'
    :'<div class="bka-rs" data-k="p"><div class="dr-q2">'+_t('מחזיר את הימים שלך…')+'</div>'+
      '<div class="dr-w2" style="margin:0 auto">'+_t('אפשר להשאיר את הטלפון פתוח. זה לוקח כמה דקות.')+'</div>'+
      '<div class="bka-ch"><i style="width:'+pc+'%"></i></div><div class="n">'+_t('{a} מתוך {b}',{a:a,b:b})+'</div></div>');
}
/* half the app caches its data in module variables: a reload is the honest way to show what came back */
function bkaRestoredGo(){try{localStorage.setItem(DOOR_KEY,'1');}catch(e){}location.reload();}
/* the settings section: signed out, backed up, backing up, or stopped - then the file, as before */
function bkaSetHTML(){
  var s=bkaSess(),st=bkaState(),h='<div class="set-sec"><div class="set-t">'+_t('גיבוי אוטומטי')+'</div>';
  if(!s){
    h+='<div class="set-s">'+_t('כל מה שרשמת, עם התמונות וסרטוני היום, נשמר מוצפן. בטלפון חדש מתחברים, והכול חוזר.')+'</div></div>'+
      '<div class="bka-btns">'+bkaBtnsHTML('set')+'</div><div class="bka-free">'+_t('בחינם. בלי סיסמה ובלי טפסים.')+'</div>'+
      '<div class="set-s bka-warn">'+_t('כרגע הכול נשמר רק בטלפון הזה.')+'</div>';
  }else if(st.err==='signed out'){
    h+='<div class="bka-st err"><span class="bka-dot"></span>'+_t('הגיבוי נעצר')+'</div><div class="set-s">'+
      (st.last?_t('מאז {date} שום דבר לא נשמר. צריך להתחבר שוב, וכל מה שחסר יעלה.',{date:esc(dfmt(new Date(st.last),{day:'numeric',month:'long'}))})
        :_t('צריך להתחבר שוב, וכל מה שחסר יעלה.'))+'</div></div>'+
      '<div class="bka-btns">'+bkaBtnsHTML('set',s.provider)+'</div>';
  }else{
    var busy=_bkaBusy&&_bkaProg.b>0,sent=Object.keys(st.sent||{}),
        np=sent.filter(function(k){return k.charAt(0)==='p';}).length,nv=sent.filter(function(k){return k.charAt(0)==='v';}).length;
    h+='<div class="bka-st"><span class="bka-dot"></span>'+(busy?_t('מגבה עכשיו · {a} מתוך {b}',{a:_bkaProg.a,b:_bkaProg.b})
        :st.last?_t('מגובה · {when}',{when:stepsAgo(new Date(st.last).toISOString())}):_t('מגבה עכשיו…'))+'</div>'+
      '<div class="set-s">'+[_t('{n} ימים|גיבוי',{n:bkaDays()}),_t('{n} תמונות',{n:np}),_t('{n} סרטונים',{n:nv})].join(' · ')+'</div>'+
      '<div class="set-s">'+_t('מחובר עם {p}',{p:'<bdi>'+(s.provider==='google'?'Google':'Apple')+'</bdi>'})+'</div></div>'+
      (busy?'<div class="bka-ch"><i style="width:'+Math.round(100*_bkaProg.a/_bkaProg.b)+'%"></i></div>':'')+
      '<div class="set-langs"><button class="set-lang" onclick="bkaNow()"'+(_bkaBusy?' disabled':'')+'>'+_t('לגבות עכשיו')+'</button>'+
      '<button class="set-lang" onclick="bkaAskOut()">'+_t('להתנתק')+'</button></div>'+
      '<button class="bka-quiet" onclick="bkaAskDelete()">'+_t('למחוק את הגיבוי מהשרת')+'</button>';
  }
  var last='';try{last=localStorage.getItem('last_export')||'';}catch(e){}
  return h+'<div class="set-sec bka-man"><div class="set-t">'+_t('גיבוי ידני לקובץ')+'</div><div class="set-s">'+
    (last?_t('ייצוא אחרון: {when}',{when:stepsAgo(last)}):_t('קובץ אחד עם הכול, לשמור איפה שנוח.'))+'</div></div>'+
    '<div class="set-langs"><button class="set-lang" onclick="exportData()">'+_t('ייצוא')+'</button>'+
    '<button class="set-lang" onclick="importPick()">'+_t('ייבוא')+'</button></div>'+
    '<input type="file" id="backup-file" accept="application/json,.json" style="display:none" onchange="importChosen(this)">';
}
function bkaNow(){var p=bkaRun();renderBackup();p.then(renderBackup);}
function bkaAskOut(){
  askConfirm(_t('להתנתק? הגיבוי נשאר בענן, וכדי להמשיך להשתמש באפליקציה צריך להתחבר שוב.'),_t('להתנתק'),
    function(){bkaSignOut().then(function(){location.reload();});});
}
function bkaAskDelete(){
  askConfirm(_t('למחוק את כל הגיבוי מהשרת? הימים, התמונות והסרטונים יישארו רק בטלפון הזה, ואי אפשר לבטל את זה.'),_t('למחוק'),
    function(){bkaDeleteAll().then(function(){location.reload();},function(){showToast(_t('המחיקה לא הצליחה. אפשר לנסות שוב.'));});});
}
(function(){
  if(typeof document==='undefined')return;
  setTimeout(function(){bkaRun();},8000);`],

  [String.raw`  var el=document.getElementById('set-backup')||document.getElementById('home-backup');if(!el)return;
  var last='';try{last=localStorage.getItem('last_export')||'';}catch(e){}`,
   String.raw`  var el=document.getElementById('set-backup')||document.getElementById('home-backup');if(!el)return;
  if(el.id==='set-backup'&&bkaLive()){el.innerHTML=bkaSetHTML();return;}
  var last='';try{last=localStorage.getItem('last_export')||'';}catch(e){}`],

  // the door
  [String.raw`  var a=['hi','lang','name'];`, String.raw`  var a=['hi','lang'].concat(bkaLive()&&!bkaSess()?['acct']:[],['name']);`],
  [String.raw`  if(step==='gender'||step==='why'||step==='hi')doorBeem('smile');`,
   String.raw`  if(step==='gender'||step==='why'||step==='hi'||step==='acct')doorBeem('smile');`],
  [String.raw`  if(step==='name'){
    return '<div class="dr-body"><div class="dr-q2">'+_t('היי, אני מיפ.')`,
   String.raw`  if(step==='acct')return bkaAcctHTML();
  if(step==='name'){
    return '<div class="dr-body"><div class="dr-q2">'+_t('היי, אני מיפ.')`],
  [String.raw`      if(window.__DEV__&&/[?&]door=1(&|$)/.test(location.search)){
        doorOpen();
      }else if(!doorDone()){ doorOpen(); }`,
   String.raw`      var _bkR=bkaReturn();
      if(_bkR)bkaResume(_bkR);
      else if(window.__DEV__&&/[?&]door=1(&|$)/.test(location.search)){
        doorOpen();
      }else if(!doorDone()){ doorOpen(); }
      /* everyone already here without an account: the same step, once, and it is the way in (30 Nov) */
      else if(bkaLive()&&!bkaSess())bkaGate();`],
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
