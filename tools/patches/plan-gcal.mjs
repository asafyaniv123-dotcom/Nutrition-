// node tools/patches/plan-gcal.mjs [--reverse] - her calendar inside the planner (18 Dec; review/plan-gcal, Asaf:
//   "להפיק: A, B, C"). The code lives in tools/patches/plan-gcal/ (gcal.css, gcal.js); this places it in
//   dev/index.html and wires it in: her events and the planner's ideas into the day's layer (A), the folded
//   strip above the hours (B), the calendar button beside the switch and its sheet (C), every save of a day
//   written back to her calendar, and the calendar's token and cache kept out of both backups.
//   Reverses byte for byte.
import fs from 'node:fs';
const F = 'dev/index.html', REV = process.argv.includes('--reverse'), D = 'tools/patches/plan-gcal/';
const css = fs.readFileSync(D + 'gcal.css', 'utf8').replace(/\r\n/g, '\n');
const js = fs.readFileSync(D + 'gcal.js', 'utf8').replace(/\r\n/g, '\n');
const SKIP = 'bk_pend:1,bk_test:1,gcal_tok:1,gcal_cache:1,gcal_pend:1};';
const P = [
 // the styles, after the layer's
 ["html body.mod-planning .dp-chip .dp-min{color:inherit;opacity:.62}\n",
  "html body.mod-planning .dp-chip .dp-min{color:inherit;opacity:.62}\n" + css],
 // the code, before the day is drawn
 ["function planDayHTML(){\n", js + "function planDayHTML(){\n"],
 // A: her events and the ideas are drawn by their own hand, placed by the same lanes
 ["    x=timed[i];c=wkColor(x.t.c);nt=dpNoteOf(x.t.id);\n",
  "    if(timed[i].t.src==='gcal'||timed[i].t.src==='idea'){out+=gcalChipHTML(timed[i]);continue;}\n    x=timed[i];c=wkColor(x.t.c);nt=dpNoteOf(x.t.id);\n"],
 ["  out+=dpLayerHTML(all);\n", "  out+=dpLayerHTML(all.concat(gcalDayItems(_dpDate,all)));\n"],
 // B: the strip, above the hours
 ["  // the hours\n  out+='<div class=\"dp-grid\">';\n", "  out+=gcalStripHTML(_dpDate);\n  // the hours\n  out+='<div class=\"dp-grid\">';\n"],
 // C: the button beside the switch
 ["     /* the schedule as a picture (13 Nov) */\n", "     gcalBtnHTML()+\n     /* the schedule as a picture (13 Nov) */\n"],
 ["  if(o.day){planWeekStripInit();dpRail();dpNowLine();dpNowStart();dpLayout();}\n",
  "  if(o.day){planWeekStripInit();dpRail();dpNowLine();dpNowStart();dpLayout();gcalOnDay();}\n"],
 // every save of a day goes to her calendar
 ["if(typeof dpRemResync==='function')dpRemResync();}", "if(typeof dpRemResync==='function')dpRemResync();gcalDirty(date);}"],
 // the token and the cache never travel in a backup
 ["var BKA_AUTO_SKIP={steps_token:1,last_export:1,bk_session:1,bk_state:1,bk_pend:1,bk_test:1};",
  "var BKA_AUTO_SKIP={steps_token:1,last_export:1,bk_session:1,bk_state:1," + SKIP],
 ["var BACKUP_SKIP={steps_token:1,last_export:1,health_v1:1,bk_session:1,bk_state:1,bk_pend:1,bk_test:1};",
  "var BACKUP_SKIP={steps_token:1,last_export:1,health_v1:1,bk_session:1,bk_state:1," + SKIP]];
let t = fs.readFileSync(F, 'utf8');
if (/\r\n/.test(t)) throw new Error('dev/index.html is CRLF - convert to LF first');
if (!REV) for (const n of ['_gcal', 'gcalS', 'gcalGet', 'gcalPut', 'gcalConn', 'gcalTok', 'gcalLive', 'gcalGo', 'gcalSync', 'gcalSyncDay', 'gcalDirty',
  'gcalFlush', 'gcalFetch', 'gcalParse', 'gcalEvents', 'gcalIdeas', 'gcalDayItems', 'gcalChipHTML', 'gcalTake', 'gcalStripHTML', 'gcalStrip',
  'gcalBtnHTML', 'gcalSheet', 'gcalSheetClose', 'gcalDemo', 'gcalDemoDay', 'gcalOff', 'gcalOnDay', 'gcalCanGoogle', 'GCAL_SCOPE', 'GCAL_API',
  'GCAL_IDEA_MIN', 'GCAL_IDEA_SHOW', 'GCAL_ICON', 'gc-sheet', 'gc-strip', 'gc-idea', 'gc-ev'])
  if (new RegExp('\\b' + n + '\\b').test(t)) throw new Error('name taken: ' + n);
for (const [a, b] of P) { const [x, y] = REV ? [b, a] : [a, b]; if (t.split(x).length !== 2) throw new Error('anchor count != 1: ' + x.slice(0, 70)); t = t.replace(x, () => y); }
fs.writeFileSync(F, t); console.log(REV ? 'reversed' : 'applied');
