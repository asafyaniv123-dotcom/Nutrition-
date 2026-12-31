# python3 tools/test-exercise-keyboard.py <url to /dev/?try=fitness> <out folder> - the exercise picker with an iPhone's keyboard, in WebKit.
#   Needs webkit2gtk-driver, running: xvfb-run WebKitWebDriver --port=4455. WebKitGTK has no keyboard on the screen, so visualViewport is
#   made to answer as an iPhone's does: it shrinks, it may be panned, and the page itself keeps its height. Not a real iPhone.
import json,urllib.request,time,base64,sys,subprocess,os
def rq(m,p,b=None):
    r=urllib.request.Request('http://127.0.0.1:4455'+p,method=m,data=json.dumps(b).encode() if b is not None else None,headers={'Content-Type':'application/json'})
    try:return json.load(urllib.request.build_opener(urllib.request.ProxyHandler({})).open(r,timeout=40))['value']
    except urllib.error.HTTPError as e:print('HTTP',e.read()[:300]);raise
caps={'capabilities':{'alwaysMatch':{'webkitgtk:browserOptions':{'binary':'/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser','args':['--automation']}}}}
s=rq('POST','/session',caps)['sessionId'];S='/session/'+s
ev=lambda js,*a:rq('POST',S+'/execute/sync',{'script':js,'args':list(a)})
def shot(f):open(f,'wb').write(base64.b64decode(rq('GET',S+'/screenshot')))
url=sys.argv[1];out=sys.argv[2];os.makedirs(out,exist_ok=True)
try:
    rq('POST',S+'/window/rect',{'width':390,'height':760})
    rq('POST',S+'/url',{'url':url});time.sleep(5)
    print('ua',ev('return navigator.userAgent')[:120],ev('return [innerWidth,innerHeight]'))
    # the iPhone keyboard: visualViewport shrinks and may be panned, the layout viewport does not change
    ev('''window.__vv={h:0,o:0};const v=visualViewport,P=Object.getPrototypeOf(v),H=Object.getOwnPropertyDescriptor(P,'height').get;
      Object.defineProperty(v,'height',{get(){return H.call(v)-__vv.h}});Object.defineProperty(v,'offsetTop',{get(){return __vv.o}});
      window.__kb=(h,o)=>{__vv={h:h,o:o};v.dispatchEvent(new Event('resize'));v.dispatchEvent(new Event('scroll'));}''')
    ev('''document.querySelectorAll('#door,#splash').forEach(d=>d.remove());enterModule('fitness');''');time.sleep(1.5)
    ev("""try{asetClose()}catch(e){};_fitWorkout={templateIdx:-1,name:_t('אימון חדש'),startTime:Date.now(),exercises:[],currentEx:0,setup:true};_fitView='workout';renderFitness();
      exPickInto(function(n){_fitWorkout.exercises.push({name:n,targetSets:3,targetReps:10,sets:[]});renderFitness();},true);""");time.sleep(2)
    B="""const f=q=>{const e=document.querySelector(q);if(!e)return null;const r=e.getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom)]};return JSON.stringify({q:f('#ex-q'),body:f('#ex-body'),tile:f('.ex-tile'),own:f('#ex-own'),bag:f('#ex-bag'),n:document.querySelectorAll('.ex-tile').length,vis:[visualViewport.offsetTop,visualViewport.offsetTop+visualViewport.height],y:scrollY,at:document.getElementById('ex-body').scrollTop,has:_fitWorkout.exercises.length})"""
    G=lambda n:(lambda o:(print(n.ljust(10),o),o)[1])(json.loads(ev(B)))
    bad=[]
    def ok(c,m):
        if not c:bad.append(m);print('  BAD',m)
    a=G('open');ev("document.getElementById('ex-q').focus();__kb(330,0)");time.sleep(.4);k=G('keyboard')
    ok(k['q']==a['q'],'the box moved when the keyboard came');ok(k['body'][1]<=k['vis'][1],'the list runs under the keyboard')
    el=list(rq('POST',S+'/element',{'using':'css selector','value':'#ex-q'}).values())[0]
    for w in ['דד ','ליטפו ','רומני']:
        rq('POST',S+'/element/'+el+'/value',{'text':w});time.sleep(.4);t=G('typed')
        ok(t['q']==a['q'],'the box moved while typing');ok(t['n']>0 and t['tile'][0]<t['vis'][1]-150,'no result in sight after '+w)
    shot(out+'/typed.png')
    ev("__kb(330,120)");time.sleep(.3);p=G('panned');ok(p['q'][0]>=120 and p['body'][1]<=p['vis'][1],'panned out of sight')
    ev("__kb(330,0);document.getElementById('ex-body').scrollTop=300");time.sleep(.2)
    ev("document.querySelectorAll('.ex-tile')[3].click()");time.sleep(.2);ev("__kb(0,0)");time.sleep(.6);shot(out+'/detail.png')
    ok(ev("return document.activeElement.tagName!=='INPUT'"),'the keyboard stayed over the exercise')
    ev("exDetailChoose()");time.sleep(.6);d=G('chosen');ok(d['has']==1,'not added');ok(d['q']==a['q'] and d['at']==300 and d['y']==a['y'],'something jumped after choosing');shot(out+'/chosen.png')
    ev("document.getElementById('ex-own').focus();__kb(330,0)");time.sleep(.4);o=G('own name');ok(o['own'][1]<=o['vis'][1],'own name under the keyboard')
    print('BAD' if bad else 'all good',len(bad))
finally:rq('DELETE',S)
