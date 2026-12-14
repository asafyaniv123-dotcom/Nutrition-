// x401-x433: the 33 new exercises of the Pilates mat class youtu.be/3guGRzS1oLA (Move With Nicole, "1 HOUR FULL BODY WORKOUT"),
//   approved by Asaf on 14 Dec with their video-edit demos (29 moves) and FLUX hold frames (x430-x433). Each text follows the
//   trainer's movement as cut in exercise-sheets/workouts/3guGRzS1oLA (analysis.json, posture.json, x401-x433-brief.json maps
//   id -> move number). Written in three parts (-a, -b, -c); same row shape as x390-x400-src.mjs.
import { ROWS as A } from './x401-x433-src-a.mjs';
import { ROWS as B } from './x401-x433-src-b.mjs';
import { ROWS as C } from './x401-x433-src-c.mjs';
export const ROWS = [...A, ...B, ...C];
