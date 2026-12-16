// node tools/sheets/patterns-record.mjs [--check] - the movement pattern of EVERY exercise, kept in exercise-sheets/patterns.json until the
//   app has a field for it (Asaf, 16 Dec: "כן - זה שינוי של הסשן הראשון; בינתיים לשמור את דפוס התנועה של כל תרגיל ברשומות").
//   Two sources, in order: (1) an explicit tag given when the exercise was shipped (library*.json tags.<id>.pt, the gate page shows them);
//   (2) a default per family. The vocabulary is workout-dups.mjs PATTERNS (9 patterns); it has no word for isolation work or a stretch,
//   so those carry pt null with their kind - a question for whoever builds the field, not a guess. Writes nothing in data/ or dev/.
import fs from 'node:fs'; import path from 'node:path';
const { PATTERNS } = await import('./workout-dups.mjs');
const FAM = {
  'לחיצת חזה': 'push-h', 'פרפר': 'push-h', 'שכיבות סמיכה': 'push-h', 'מקבילים': 'push-v', 'לחיצה צמודה': 'push-h', 'מקבילים לטרייספס': 'push-v',
  'לחיצת כתפיים': 'push-v', 'פולאובר': 'pull', 'מתח': 'pull', 'פולי עליון': 'pull', 'חתירה': 'pull', 'חתירה הפוכה': 'pull', 'משיכת כתפיים': 'pull',
  'הרמת Y': 'pull', 'פרפר הפוך': 'pull', 'פייס פול': 'pull', 'חתירה אנכית': 'pull',
  'דדליפט': 'hinge', 'ראק פול': 'hinge', 'הרמת גב': 'hinge', 'גוד מורנינג': 'hinge', 'דדליפט רומני': 'hinge', 'ציר ירך דינמי': 'hinge',
  'היפ ת׳ראסט וגשר ישבן': 'hinge', 'הרמת גב הפוכה': 'hinge', 'פאוור קלין': 'hinge',
  'סקוואט': 'squat', 'לחיצת רגליים': 'squat', 'סקוואט סיסי': 'squat', 'ישיבת קיר': 'squat', 'סומו': 'squat',
  'לאנג׳': 'single-leg', 'עליות מדרגה': 'single-leg', 'סקוואט קוזאק': 'single-leg',
  'ייצוב גב תחתון': 'core', 'פלאנק קופנהגן': 'core', 'כפיפות בטן': 'core', 'הרמת רגליים וברכיים': 'core', 'פלאנק וייצוב ליבה': 'core',
  'טורקיש גט אפ': 'core', 'פלאנק צידי': 'core', 'כפיפה צידית': 'core',
  'סיבוב גו': 'rotation', 'ייצוב נגד סיבוב': 'rotation',
  'ריצה והליכה': 'cardio', 'אופניים': 'cardio', 'מכשירי סיבולת': 'cardio', 'אימון מטבולי': 'cardio', 'שחייה': 'cardio' };
const KIND = { 'הרמה אולימפית ומשולבת': 'combined (squat or hinge + press) - per exercise' };
const isStretch = (f) => f.startsWith('מתיחת');
const E = JSON.parse(fs.readFileSync('data/exercises.json', 'utf8')), tags = {};
for (const dir of fs.readdirSync('exercise-sheets/workouts')) { const w = path.join('exercise-sheets/workouts', dir, 'w'); if (!fs.existsSync(w)) continue;
  for (const f of fs.readdirSync(w).filter((x) => /^library.*\.json$/.test(x))) { const t = JSON.parse(fs.readFileSync(path.join(w, f), 'utf8')).tags || {};
    for (const [id, v] of Object.entries(t)) if (v && v.pt) tags[id] = { pt: v.pt, src: path.join(w, f).replace(/\\/g, '/') }; } }
const out = { _note: fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(0, 5).join(' ').replace(/\/\/\s*/g, ''), vocabulary: PATTERNS, exercises: {} };
const n = { tag: 0, family: 0, none: 0 };
for (const e of E.exercises) {
  let r;
  if (tags[e.id]) { r = { pt: tags[e.id].pt, src: 'tag' }; n.tag++; }
  else if (FAM[e.f]) { r = { pt: FAM[e.f], src: 'family' }; n.family++; }
  else { r = { pt: null, kind: KIND[e.f] || (isStretch(e.f) ? 'mobility (stretch)' : 'isolation'), src: 'family' }; n.none++; }
  if (r.pt && !PATTERNS[r.pt]) throw new Error(e.id + ': ' + r.pt + ' not in the vocabulary');
  out.exercises[e.id] = { n: e.n, en: e.en, f: e.f, ...r };
}
const F = 'exercise-sheets/patterns.json', txt = JSON.stringify(out, null, 1) + '\n';
if (process.argv.includes('--check')) { const cur = fs.existsSync(F) ? fs.readFileSync(F, 'utf8') : ''; if (cur !== txt) { console.error('patterns.json is stale - run without --check'); process.exit(1); } console.log('patterns.json current'); }
else { fs.writeFileSync(F, txt); console.log(`${E.exercises.length} exercises: ${n.tag} from a tag, ${n.family} from the family, ${n.none} without a pattern (isolation / stretch / combined)`); }
