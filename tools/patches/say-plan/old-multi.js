function hcmdMultiHTML(){
  var rs=_hcmd.multi,h='<div class="hcmd-card"><div class="hcmd-q">'+_t('להוסיף את כל אלה?')+'</div><div class="hcmd-list">',i;
  for(i=0;i<rs.length;i++){
    h+='<div class="hcmd-it"><div class="hcmd-it-x">'+
       '<div class="hcmd-it-w">'+hcmdWhere(rs[i])+'</div>'+
       (rs[i].intent==='water'||rs[i].intent==='steps'?'':'<div class="hcmd-it-t">'+esc(rs[i].text)+'</div>')+
       '</div><button class="hcmd-it-del" onclick="hcmdMultiDrop('+i+')" aria-label="'+_t('הסר')+'">&times;</button></div>';
  }
  h+='</div><div class="hcmd-btns"><button class="hcmd-b" onclick="hcmdMultiApply()">'+_t('הוסף')+'</button>'+
     '<button class="hcmd-b ghost" onclick="hcmdReset()">'+_t('ביטול')+'</button></div></div>';
  return h;
}
function hcmdMultiDrop(i){
  var rs=_hcmd.multi;if(!rs)return;
  rs.splice(i,1);
  if(rs.length===1){var only=rs[0];_hcmd.multi=null;hcmdLand(only);return;}
  if(!rs.length){hcmdReset();return;}
  hcmdPaint();
}
/* Everything but food is written here and now. Food goes last, to
   nutrition's own coach in the person's own words, which asks before it
   logs - the same road a single "I ate" takes. A quote with no book open
   is kept as a moment, as the single card offers. */
function hcmdMultiApply(){
  var rs=_hcmd.multi;if(!rs)return;
  var food=[],first=null,n=0,i,w,bk=loadBook();
  for(i=0;i<rs.length;i++){
    if(rs[i].intent==='food'){food.push(rs[i].text);continue;}
    var intent=(rs[i].intent==='quote'&&!(bk&&bk.title))?'moment':rs[i].intent;
    w=hcmdWrite(intent,rs[i],String(rs[i].text||'').trim());
    if(w){n++;if(!first)first=w;}
  }
  try{renderHomeToday();}catch(err){}
  hcmdClear();
  if(food.length){
    hcmdReset();
    if(n)showToast(_t('נשמר')+' \u2713');
    enterModule('nutrition');
    var s=document.getElementById('co-in');
    if(s){s.value=food.join('. ');coachSend();}
    return;
  }
  _hcmd={busy:false,q:'',route:null,msg:'',done:first||{area:'planning',person:null}};
  hcmdHeardSet({});hcmdPaint();
}
