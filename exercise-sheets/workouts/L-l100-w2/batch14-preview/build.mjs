// node exercise-sheets/workouts/L-l100-w2/batch14-preview/build.mjs <source video> [--preview]
// Cuts the clip and builds batch14-send and batch14-preview. --preview: the source is only the small 360p copy,
// so the card and its clip are made and nothing is written to batch14-send (a sent clip is cut from full quality).
import fs from 'fs';import {execFileSync as X} from 'child_process';import crypto from 'crypto';
const D='exercise-sheets/workouts/L-l100-w2/',S=D+'batch14-send/',V=D+'batch14-preview/',src=process.argv[2],PV=process.argv.includes('--preview');
if(!PV)fs.mkdirSync(S,{recursive:true});fs.mkdirSync(V,{recursive:true});
const id='L-asaf-31dec-1',f=PV?V+id+'.mp4':S+id+'.mp4';
const ff=a=>X('ffmpeg',['-nostdin','-v','error','-y',...a]);
// the figure spans x .17-.65 and y .16-.90 of the frame over the repetition; the 16:9 crop leaves a margin and drops the board's right edge
const crop='crop=trunc(iw*0.8/2)*2:trunc(ih*0.8/2)*2:iw*0.02:ih*0.15';
ff(['-ss','0.567','-t','4','-i',src,'-an','-vf',crop+(PV?'':',scale=1280:720:flags=lanczos')+',fps=30,setsar=1','-c:v','libx264','-pix_fmt','yuv420p','-crf',PV?'20':'16','-movflags','+faststart',f]);
if(!PV)ff(['-i',f,'-an','-vf','scale=640:-2','-c:v','libx264','-pix_fmt','yuv420p','-crf','27','-movflags','+faststart',V+id+'.mp4']);
fs.copyFileSync('assets/exdemo/x152.mp4',V+'demo-x152.mp4');
const b=fs.readFileSync(f),old=JSON.parse(fs.readFileSync(D+'batch12-send/jobs.json','utf8'));
const p=old.jobs[1].prompt,head=p.slice(0,p.indexOf('Standing tall')),tail=p.slice(p.indexOf('Only the body glows amber; the equipment'));
const prompt=head+'Standing tall on the leg nearest the camera, seen from the side and facing right, hinging at the hip with a flat back while the other leg, the one farther from the camera, stretches straight back and rises until the torso and the lifted leg form one level line, then returning to standing tall. The supporting knee stays softly bent and that foot never leaves its place. The movement is one complete repetition that ends in exactly the same pose and position it starts in, so the video plays as a seamless loop. One single dumbbell with a short straight handle and two round metal-grey heads, held only in the hand farther from the camera, on the side of the lifted leg; that arm hangs straight down from the shoulder and the dumbbell travels down in front of the supporting shin and back up. The hand nearest the camera is empty and stays beside the hip. There is no second dumbbell. '+tail;
const vid=S+id+'.mp4',ref='exercise-sheets/ve-ref/figure-standing-side.png';
if(!PV)fs.writeFileSync(S+'jobs.json',JSON.stringify({expected_total:8,rule:old.rule,jobs:[{id,label:'Single-Leg Romanian Deadlift, One Dumbbell in the Opposite Hand',video:vid,video_sha256:crypto.createHash('sha256').update(b).digest('hex'),video_bytes:b.length,duration_s:4,repetitions:1,reference_image:ref,prompt,params:{model:'kling_4_0_flash',mode:'video-edit',resolution:'720p',aspect_ratio:'auto',duration:4},audio:old.jobs[1].audio,medias:[{role:'video_references',file:vid},{role:'image_references',file:ref}],expected_credits:8}]},null,1)+'\n');
fs.writeFileSync(V+'cards.json',JSON.stringify({page:'L-l100-w2/batch14',status:PV?'preview only: the clip to send is missing, YouTube refused the full-quality download on 31 Dec':'waiting for his decision',send:PV?null:S+'jobs.json',expected_credits:8,items:[{id,key:id,run:'L-asaf-31dec',n:1,lib_id:null,he:'דדליפט על רגל אחת עם משקולת ביד הנגדית',en:'Single-Leg Romanian Deadlift, Opposite-Hand Dumbbell',kit:'משקולת אחת',link:'https://youtu.be/1iGHlhYZAUM',kinds:['dumbbell-single'],reps:1,video:id+'.mp4',
checked:'חזרה אחת שלמה מהצד, 4 שניות. הוא עומד על רגל ימין והמשקולת ביד שמאל, כלומר ביד הנגדית. היד השנייה ריקה, הרגל החופשית נמתחת עד הסוף, המצלמה עומדת וכל הגוף בפריים.',
fault:'רואים את המשקולת מהקצה, אז היא נראית כמו עיגול. בתוצאה אבדוק שיצאה משקולת יד אחת שלמה, ושהיא נשארה ביד הנכונה.',
closest:{id:'x152',he:'דדליפט על רגל אחת',en:'Single Leg Romanian Deadlift',kit:'משקולות יד',video:'demo-x152.mp4',why:'אצלנו יש את התרגיל עם שתי משקולות. כאן יש משקולת אחת, ביד הנגדית לרגל העומדת. ביקשת אותו בשמו.'}}],
left_out:[{id:'x163',he:'דדליפט סומו',why:'כבר יש אצלנו אותה תנועה עם מוט: דדליפט סומו בעמידה על הגבהה'},{id:'x143',he:'לאנג׳ לאחור',why:'כבר יש אצלנו אותה תנועה עם משקולות: לאנג׳'}]},null,1)+'\n');
