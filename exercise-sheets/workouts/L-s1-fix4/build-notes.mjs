// node exercise-sheets/workouts/L-s1-fix4/build-notes.mjs - writes w/notes.json for s1-fix4.txt (item n = line order): his 'no' cards of
//   18 Dec: the replacement he asked for by name (gym1 8: "סרטון חלופי מערוץ אחר, לא OPEX"), with his note and what was fixed.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), WS = path.join(D, '..');
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const I = [ // [run, item, what was fixed, his note]
  ['L-s1-gym1', 8, 'סרטון אחר, מערוץ אחר (Functional Bodybuilding, ברקע כהה): מוט, עמידה רחבה, ירידה עם גב ישר עד מתחת לברכיים וחזרה לעמידה מלאה. אין בו שום לוגו בזמן התנועה, כך שאין מה לכסות ליד הראש. הקטע הקודם (OPEX) לא יופק.', 'כן, סרטון חלופי מערוץ אחר, לא OPEX. לא להפיק את הקטע הנוכחי.'],
];
const F = path.join(D, 'w', 'notes.json'); fs.mkdirSync(path.dirname(F), { recursive: true }); const N = fs.existsSync(F) ? J(F) : {};
N._ = 'L-s1-fix4 (18 Dec): session 1 gym prep - the replacement clip he asked for (gym1 8, not OPEX). Item n = the line of s1-fix4.txt. No credits: the approved clips go to exercise-sheets/lists/pool-s1.json.';
N.lib_id = {}; N.kinds = {}; N.tags = {}; N.show = {}; N.fixed = {}; N.replaces = {}; N.his_note = {};
I.forEach(([run, w, what, his], i) => { const n = String(i + 1), G = J(path.join(WS, run, 'w', 'notes.json'));
  let d = {}; try { d = (J(path.join(WS, run, 'w', 'decisions-gate.json')).items || []).find((x) => x.move === w) || {}; } catch {}
  const note = [(d.reasons || []).join(', '), d.note_by === 'Asaf' ? d.note : ''].filter(Boolean).join(' - ');
  N.kinds[n] = G.kinds[w]; N.tags[n] = G.tags[w]; N.show[n] = String(G.show[w] || '').split(' · ')[0]; if (G.lib_id && G.lib_id[w]) N.lib_id[n] = G.lib_id[w];
  N.replaces[n] = run + ' #' + w; if (his) N.his_note[n] = his; else if (note) N.his_note[n] = note; N.fixed[n] = what; });
N.shoes = 'sneakers'; N.swipe = true; N.pool = true; N.produce_all = true;
N.rejected = { srdl: 'cTp3w2ZUUxw (Top Performance - a fixed logo by the feet, the same risk as OPEX), bEv_ekwlTwg (dumbbells, not sumo), VSGSNUvxBEQ (vertical phone video, a rack in front), U39V1TczDMg (a 2-minute talk)', banned: 'OPEX Fitness / OPEX Abbotsford - no clip from them (Asaf, 18 Dec)' };
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('notes for', I.length); for (const n in N.fixed) console.log(n, N.replaces[n], '|', N.his_note[n] || '-');
