// node exercise-sheets/workouts/L-l100-w2/batch14-preview/build.mjs <source.mp4>
// source: PLAE movement library, "Single Leg Contralateral Dumbbell RDL Row" (the page and the file are in cards.json).
// Only the lowering of his second repetition (source frames 120-162, before the row) is used, and the way up is the
// same frames backwards: the row is out, no frame is invented, and the last frame is the first one. 96 frames, 4.0 s.
import fs from 'fs';import os from 'os';import path from 'path';import {execFileSync as X} from 'child_process';import crypto from 'crypto';
const D='exercise-sheets/workouts/L-l100-w2/',S=D+'batch14-send/',V=D+'batch14-preview/',src=process.argv[2];
const PAGE='https://www.plae.us/exercises/single-leg-contralateral-dumbbell-romanian-deadlift-rdl-row';
fs.mkdirSync(S,{recursive:true});fs.mkdirSync(V,{recursive:true});
const id='L-asaf-31dec-2',f=S+id+'.mp4',T=fs.mkdtempSync(path.join(os.tmpdir(),'b14-'));
const ff=a=>X('ffmpeg',['-nostdin','-v','error','-y',...a]);
ff(['-i',src,'-an','-vf',"select='between(n,120,162)',crop=1280:720:640:334",'-fps_mode','vfr','-start_number','120',path.join(T,'%d.png')]);
const seq=[120,120,120,120];for(let i=121;i<=161;i++)seq.push(i);for(let i=0;i<6;i++)seq.push(162);for(let i=161;i>=121;i--)seq.push(i);seq.push(120,120,120,120);
if(seq.length!==96)throw new Error('expected 96 frames, got '+seq.length);
seq.forEach((n,i)=>fs.copyFileSync(path.join(T,n+'.png'),path.join(T,'s'+String(i).padStart(3,'0')+'.png')));
ff(['-framerate','24','-i',path.join(T,'s%03d.png'),'-an','-c:v','libx264','-pix_fmt','yuv420p','-crf','14','-movflags','+faststart',f]);
ff(['-i',f,'-an','-vf','scale=640:-2','-c:v','libx264','-pix_fmt','yuv420p','-crf','26','-movflags','+faststart',V+id+'.mp4']);
ff(['-i',f,'-vf',"select='lt(n,52)*not(mod(n,6))',scale=480:-2,tile=3x3",'-fps_mode','vfr','-frames:v','1','-q:v','4',V+id+'-strip.jpg']);
fs.copyFileSync('assets/exdemo/x152.mp4',V+'demo-x152.mp4');
const b=fs.readFileSync(f),old=JSON.parse(fs.readFileSync(D+'batch12-send/jobs.json','utf8'));
const p=old.jobs[1].prompt,head=p.slice(0,p.indexOf('Standing tall')),tail=p.slice(p.indexOf('Only the body glows amber; the equipment'));
const prompt=head+'Standing tall, seen from the side and facing left, on the leg farther from the camera, then hinging at the hip with a flat back while the leg nearest the camera stretches straight back and rises until the torso and the lifted leg form one long line, then returning the same way to standing tall. The supporting knee stays softly bent and that foot never leaves its place. The movement is one complete repetition that ends in exactly the same pose and position it starts in, so the video plays as a seamless loop. One single dumbbell with a short straight handle and two round dark-grey heads, held only in the hand nearest the camera, on the side of the lifted leg; that arm hangs straight down from the shoulder and the dumbbell travels down in front of the supporting shin and back up. The other hand, farther from the camera, is empty. There is no second dumbbell, and there is no rack and no other equipment. '+tail;
const ref='exercise-sheets/ve-ref/figure-standing-side.png';
fs.writeFileSync(S+'jobs.json',JSON.stringify({expected_total:8,rule:old.rule,jobs:[{id,label:'Single-Leg Romanian Deadlift, One Dumbbell in the Opposite Hand',video:f,video_sha256:crypto.createHash('sha256').update(b).digest('hex'),video_bytes:b.length,duration_s:4,repetitions:1,reference_image:ref,prompt,params:{model:'kling_4_0_flash',mode:'video-edit',resolution:'720p',aspect_ratio:'auto',duration:4},audio:old.jobs[1].audio,medias:[{role:'video_references',file:f},{role:'image_references',file:ref}],expected_credits:8}]},null,1)+'\n');
const technique=[
['גב וצוואר','הגב שטוח מההתחלה ועד הסוף. הצוואר כמעט בקו הגב, המבט קצת קדימה.'],
['תנועה מהירך','הישבן הולך אחורה והחזה יורד יחד איתו, לא לפניו.'],
['אגן','מהצד לא רואים שהאגן נפתח. זווית מלפנים אין, אז זה מה שאפשר לבדוק.'],
['ברך עומדת','כפופה קלות ויציבה, כף הרגל לא זזה.'],
['רגל חופשית','ישרה, בקו אחד עם הגו, ומגיעה כמעט לגובה שלו.'],
['משקולת וזרוע','הזרוע תלויה ישר מהכתף. המשקולת יורדת לפני השוק, מעט רחוקה ממנה.'],
['שליטה','ירידה רצופה בלי התנדנדות, מעמידה זקופה וחזרה אליה.'],
['יד נגדית','הוא עומד על רגל ימין והמשקולת ביד שמאל. יד ימין ריקה.'],
['ציוד','משקולת יד אחת עם ידית ושני ראשים עגולים, רואים אותה היטב.']];
fs.writeFileSync(V+'cards.json',JSON.stringify({page:'L-l100-w2/batch14',status:'waiting for his decision',send:S+'jobs.json',expected_credits:8,items:[{id,key:id,run:'L-asaf-31dec',n:2,lib_id:null,he:'דדליפט על רגל אחת עם משקולת ביד הנגדית',en:'Single-Leg Romanian Deadlift, Opposite-Hand Dumbbell',kit:'משקולת אחת',link:PAGE,source:'PLAE movement library',source_file:'https://plae-website.b-cdn.net/Movement%20Library/02%20-%20Lower%20Body/06%20%E2%80%93%20Lower%20Body%20Unilateral%20Push%20%26%20Pull/single-leg-contralateral-dumbbell-romanian-deadlift-rdl-row.mp4',kinds:['dumbbell-single'],reps:1,video:id+'.mp4',strip:id+'-strip.jpg',technique,
checked:'חזרה אחת שלמה מהצד, 4 שניות. עומד על רגל ימין, המשקולת ביד שמאל. בדקתי את הטכניקה פריים אחר פריים.',
fault:'בסרטון המקורי הוא מוסיף חתירה בתחתית. לקחתי רק את הירידה, והעלייה היא אותם פריימים אחורה, בלי פריים מומצא. בתחתית הגו קצת מעל המקביל לרצפה, ועל החולצה יש לוגו קטן שלא אמור להופיע בדמות. מאחוריו מדף ציוד, אז אבדוק שהוא נעלם בתוצאה.',
closest:{id:'x152',he:'דדליפט על רגל אחת',en:'Single Leg Romanian Deadlift',kit:'משקולות יד',video:'demo-x152.mp4',why:'אצלנו יש את התרגיל עם שתי משקולות. כאן יש משקולת אחת, ביד הנגדית לרגל העומדת. ביקשת אותו בשמו.'}}]},null,1)+'\n');
fs.rmSync(T,{recursive:true});
