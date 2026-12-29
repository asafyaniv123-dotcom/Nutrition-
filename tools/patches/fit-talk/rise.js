/* ── ONE THING LEADS TO THE NEXT (29 Dec) ──
   Asaf: "the cube itself goes up, and then the options unfold below. That is how I want buttons to work when they lead to
   something after". riseTo(el, draw): the rest of the screen fades, draw() puts up the next one, and its [data-rise]
   travels from where el stood to its own place; every [data-fall] then comes in under it, one after another. */
function riseTo(el,draw){
  var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,box=document.getElementById('content'),r=el&&el.getBoundingClientRect(),x;
  if(still||!r||!r.height){draw();window.scrollTo(0,0);return;}
  if(box._rise)return;box._rise=1;
  for(x=el;x&&x!==box;x=x.parentElement){x.classList.add('rise-keep');if(x.parentElement)x.parentElement.classList.add('rise-out');}
  setTimeout(function(){
    r=el.getBoundingClientRect();box.classList.remove('rise-out');draw();window.scrollTo(0,0);
    var t=box.querySelector('[data-rise]'),F=box.querySelectorAll('[data-fall]'),q,i;box._rise=0;
    [].forEach.call(F,function(f){f.classList.add('fall0');});
    if(t){
      q=t.getBoundingClientRect();t.classList.add('rise-go');
      t.style.transition='none';t.style.transform='translate('+(r.left+r.width/2-q.left-q.width/2)+'px,'+(r.top-q.top)+'px)';
      t.offsetWidth;t.style.transition='transform .42s cubic-bezier(.2,.8,.2,1)';t.style.transform='';
      setTimeout(function(){t.classList.remove('rise-go');t.style.transition='';},470);
    }
    for(i=0;i<F.length;i++)(function(f,i){setTimeout(function(){f.classList.remove('fall0');},(t?300:0)+i*90);})(F[i],i);
  },200);
}
