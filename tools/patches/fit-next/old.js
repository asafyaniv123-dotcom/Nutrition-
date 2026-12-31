function nextAdvice(exName,sets,target){
  var g=fitGoal();
  /* THE PLAN'S NUMBER IS THE BAR (wave 2): a plan of 3x9 waited for 12 here, so following it never went up */
  var hi=+target>0?+target:g.hi;   /* the plan's own number, above the goal's range too (a calf raise at 15) */
  if(!sets||!sets.length)return null;
  var done=sets.filter(function(s){return (s.reps||0)>0;});
  if(!done.length)return null;
  var top=done[0],i,allOver=true,allUnder=true;
  for(i=0;i<done.length;i++){
    var r=done[i].reps||0;
    if(r<hi)allOver=false;
    if(r>=g.lo)allUnder=false;
    if((done[i].weight||0)>(top.weight||0))top=done[i];
  }
  var w=top.weight||0;
  // an isolation movement moves in smaller steps than a compound one
  var small=/הרחק|הרמה קדמית|פרפר|כפיפת מרפק|פשיטת מרפק|בעיטת|כפיפת שורש|כפיפת ריכוז|משיכת כתפיים/.test(exName);
  var step=small?Math.max(1.25,g.step/2):g.step;
  if(allOver&&w>0)
    return {dir:'up',w:w+step,
      t:_t('העלה ל־{w}',{w:fmtWeight(w+step)}),
      why:''+_t('השלמת {hi}+ חזרות בכל הסטים במשקל {w}.',{hi:hi,w:fmtWeight(w)})};
  if(allOver)
    return {dir:'up',w:0,t:''+_t('הוסף חזרות או משקל')+'',
      why:''+_t('עברת את הטווח בכל הסטים במשקל הגוף.')+''};
  if(allUnder&&w>0)
    return {dir:'down',w:Math.max(0,w-step),
      t:_t('רד ל־{w}',{w:fmtWeight(Math.max(0,w-step))}),
      why:''+_t('לא הגעת ל־{lo} חזרות באף סט. המשקל גבוה מדי כרגע.',{lo:g.lo})};
  return {dir:'hold',w:w,
    t:''+_t('אותו משקל שוב')+'',
    why:''+_t('אתה בתוך הטווח. חזור על {w} ונסה להוסיף חזרה.',{w:fmtWeight(w)})};
}
