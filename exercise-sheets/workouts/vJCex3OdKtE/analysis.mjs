// node analysis.mjs -> analysis.json + match.json for vJCex3OdKtE (BOSU, 14 Dec): read from the frame sheets every 3 s and the
// auto subtitles; reps measured with rep-find.py and closed with clip-ends.py ("best" range, r <= 1.2). Free, no model.
import fs from 'fs';
const P='plank', S='lying back over the dome', SD='side-lying on the dome', B='lying on the back, feet on the dome';
const M = [
 [1,'bosu-plank-rock','BOSU plank, rock side to side','0:24','1:09','high plank, hands on the edges of the flat side (dome down)','alternating','45 s','rep',[47.16,52.28],0.86],
 [2,'bosu-plank-knee-to-nose-hold','BOSU plank, knee to nose hold','1:10','1:30','high plank on the flat side','one-then-other','5 s each','hold',null,null,77],
 [3,'bosu-plank-knee-to-elbow-hold','BOSU plank, knee to opposite elbow hold','1:30','1:52','high plank on the flat side','one-then-other','5 s each','hold',null,null,96],
 [4,'bosu-kneeling-tricep-pushup','BOSU kneeling tricep push-up (elbows in)','1:55','2:30','kneeling push-up, hands on the edges of the flat side','both','35 s','rep',[127.32,129.88],0.65],
 [5,'bosu-pushup-half-pulse','BOSU push-up, half-way pulses','2:30','2:48','kneeling push-up, held half-way','both','15 s','pulse',null,null,null,4],
 [6,'bosu-extension-crunch','BOSU back extension to crunch','3:15','3:37','seated on the dome, hands behind the head','both','2 reps','rep',[205.32,209.16],0.71],
 [7,'bosu-crunch-march','BOSU crunch hold, marching knees','3:38','4:00',S,'alternating','20 s','rep',[228.14,232.94],0.81],
 [8,'bosu-crunch-march-twist','BOSU crunch, march with a twist to the knee','4:00','4:30',S,'alternating','30 s','rep',[253.38,258.94],0.61],
 [9,'bosu-single-knee-twist-crunch','BOSU crunch, one knee held, twist crunch to it','4:30','5:15',S,'one-then-other','20 s each','rep',[285.0,286.6],0.64],
 [10,'bosu-around-the-world','BOSU around-the-world ab circles','5:28','6:03',S,'both','35 s (both directions)','rep',[342.76,348.56],0.57],
 [11,'bosu-crunch-pulses','BOSU crunch pulses','6:05','6:30',S,'both','10 counts','pulse',null,null,null,6],
 [12,'bosu-side-scissor','BOSU side-lying scissor (legs lifted, hand behind head)','6:45','7:50',SD,'alternating','30 s per side','rep',[442.1,446.46],1.04],
 [13,'bosu-side-double-leg-lift','BOSU side-lying double-leg lift and lower','7:50','8:25',SD,'both','30 s per side','rep',[480.52,482.04],0.76],
 [14,'bosu-side-top-leg-lift-arm-up','BOSU side-lying top-leg lift, arm to the ceiling','8:30','9:10',SD+', bottom knee bent','one side','30 s per side','rep',[540.48,542.4],0.62],
 [15,'bosu-side-top-leg-circles','BOSU side-lying top-leg circles','9:10','9:42',SD+', bottom knee bent','one side','30 s per side','rep',[571.66,574.26],0.57],
 [16,'bosu-side-diagonal-leg-lift','BOSU side, chest over the dome, leg extended back, lift and lower','9:48','10:20',SD+', chest rounded toward the floor','one side','30 s per side','rep',[608.68,610.36],0.53],
 [17,'bosu-side-diagonal-leg-pulses','BOSU diagonal leg pulses','10:20','11:05',SD,'one side','15 s per side','pulse',null,null,null,16],
 [19,'bosu-bridge-pull-in','BOSU bridge, feet on the dome, pull in: lower half-way and lift','15:48','16:32',B,'both','40 s','rep',[978.62,979.86],0.65],
 [20,'bosu-bridge-pull-pulses','BOSU bridge pulses (pulling in)','16:33','16:57',B,'both','20 s','pulse',null,null,null,19],
 [21,'bosu-bridge-push-away','BOSU bridge, feet flexed, push away: lower half-way and lift','17:00','17:28',B+', feet flexed','both','30 s','rep',[1043.74,1045.66],0.66],
 [22,'bosu-bridge-push-pulses','BOSU bridge pulses (pushing away)','17:30','17:48',B+', feet flexed','both','15 s','pulse',null,null,null,21],
 [23,'bosu-single-leg-bridge','BOSU single-leg bridge, leg to the ceiling','18:00','18:24',B+', one leg up','one-then-other','25 s each','rep',[1097.62,1099.22],0.66],
 [24,'bosu-single-leg-bridge-kick','BOSU single-leg bridge hold, leg lowers and kicks up','18:24','18:42',B+', one leg up','one-then-other','20 s each','rep',[1105.72,1107.44],0.67],
 [26,'bosu-straddle-forward-fold','Seated straddle forward fold, feet around the dome','19:36','20:00','seated, legs around the dome','both','25 s','hold',null,null,1188],
];
const sec = s => s.split(':').reduce((a,b)=>a*60+ +b,0);
const moves = M.map(([n,key,en,a,b,position,sides,reps_or_time,kind,rep,rep_r,frame,pulse_of]) => ({n,key,en,start:sec(a),end:sec(b),position,sides,reps_or_time,kind:kind==='pulse'?'pulse':kind,rep,rep_r,frame:frame??null,pulse_of:pulse_of??null}));
// the second side (11:13-15:28 and 18:45-19:20) repeats 12-17 and 23-24 mirrored: the same demo
moves.push({n:18,key:'second-side',en:'Second side of 12-17 (mirrored)',start:673,end:928,repeat_of:[12,13,14,15,16,17]});
moves.push({n:25,key:'second-side-bridge',en:'Second side of 23-24',start:1125,end:1160,repeat_of:[23,24]});
moves.sort((a,b)=>a.n-b.n);
fs.writeFileSync('analysis.json', JSON.stringify({id:'vJCex3OdKtE',title:'20-Minute Beginner BOSU Full Body Workout',channel:'BOSU',total_s:1233,
 equipment:['BOSU balance trainer','mat'],structure:'One follow-along class, timed by the trainer (about 30 s per move, 5-10 s holds and pulses), no rest timer: plank warm-up on the flat side, core lying back over the dome, side-lying glutes and obliques on the dome (both sides), bridges with the feet on the dome, a seated stretch.',moves},null,1));
// the library has no BOSU at all (0 entries): every move on it is new by the equipment rule; pulses take their base move's demo;
// the closing straddle fold is a stretch the figure can do without the dome
fs.writeFileSync('match.json', JSON.stringify({exists:{},similar:{26:['x297','forward fold over straight legs; hers is a straddle with the feet around the dome']},skip:{},newHold:[2,3],pulse:{5:4,11:6,17:16,20:19,22:21}},null,1));
console.log(moves.length);
