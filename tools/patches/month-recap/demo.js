  /* A MONTH THAT EXISTS, so the monthly recap has something to be: last
     month, every evening but four, through the same writers as the week
     above. Only the evenings that hold no summary of their own are written,
     so a demo never overwrites a real day. */
  window.__devDemoMonth=function(){
    var t=new Date(todayStr()+'T12:00:00'),y=t.getFullYear(),m=t.getMonth()-1;
    if(m<0){m=11;y--;}
    var n=new Date(y,m+1,0).getDate(),jobs=[],i;
    var PALS=[['#ffe9c2','#e0a85c','#7a4a1e'],['#1e2a22','#4a7d4a','#bcd9b4'],
              ['#e9dcf2','#9a8fc4','#3f3060'],['#fdf2e6','#d8b48c','#6b4a32'],
              ['#cfe4ef','#5d8fab','#20384a'],['#f6e0d6','#c0795e','#53291a']];
    var MOM=['הליכה בפארק אחרי העבודה','קפה על המרפסת בשקט','ים בבוקר לפני כולם',  // i18n-exempt: demo diary
             'ריצה ראשונה אחרי חודש','ארוחת ערב עם חברים','סיימתי את הספר',        // i18n-exempt: demo diary
             'שקיעה מהחלון','פרחים מהשוק','רצתי 5 ק״מ בלי לעצור','זר לאמא',          // i18n-exempt: demo diary
             'נועה התקשרה להגיד תודה','סנפלינג בים','פיקניק בפארק'];                 // i18n-exempt: demo diary
    var WROTE=['בקילומטר השלישי רציתי לעצור, ולא עצרתי. כשהגעתי הביתה ישבתי על המדרגות עוד עשר דקות, רק כדי להרגיש את זה.', // i18n-exempt: demo diary
               'צחקנו עד שכאבה הבטן. אני צריכה יותר ערבים כאלה.','פחדתי עד הרגע שקפצתי.']; // i18n-exempt: demo diary
    var DIFF=['יותר שקיעות','בוקר בלי טלפון','להתקשר לסבתא כל שבוע'];                // i18n-exempt: demo diary
    var SONGS=[['Here Comes the Sun','The Beatles','https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/df/db/61/dfdb615d-47f8-06e9-9533-b96daccc029f/18UMGIM31076.rgb.jpg/300x300bb.jpg'],
               ['Skinny Love','Bon Iver','https://is1-ssl.mzstatic.com/image/thumb/Music114/v4/21/2f/ea/212fea18-5fdc-ba4d-5dd7-1b07aaa88b67/656605211565.tif/300x300bb.jpg'],
               ['Yellow','Coldplay','https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/f5/93/8c/f5938c49-964c-31d1-4b33-78b634f71fb7/190295978075.jpg/300x300bb.jpg']];
    var FEEL=[1,1,0,2,3,1,0,1,5,1];
    for(i=1;i<=n;i++)(function(k){
      if(k===6||k===13||k===19||k===24)return;
      var d=y+'-'+(m<9?'0':'')+(m+1)+'-'+(k<10?'0':'')+k;
      if(loadSummary(d))return;
      var rec={done:true,dayRating:Math.max(4,Math.min(10,Math.round(5+k*.12+((k*7)%5)*.4+(new Date(d+'T12:00:00').getDay()===6?1.5:0)))),
               moodWords:[RF_FEEL[FEEL[k%FEEL.length]]],moment:MOM[k%MOM.length]};
      if(k%4===1)rec.proudOf=WROTE[(k>>2)%WROTE.length];
      if(k%5===2)rec.differently=DIFF[k%DIFF.length];
      if(k%3===0){var s=SONGS[(k/3)%SONGS.length|0];rec.song=s[0];rec.songArtist=s[1];rec.songArt=s[2];}
      var key='demo-mo-'+k;rec.photo=key;
      var p=PALS[k%PALS.length];
      jobs.push(photoPutKeyed(key,demoPic(p[0],p[1],p[2],k)));
      saveSummary(d,rec);
    })(i);
    try{raw.removeItem(P+'mo_seen');}catch(e){}
    return Promise.all(jobs);
  };
