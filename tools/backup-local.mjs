// node tools/backup-local.mjs [--to=<folder>] [--dry] - one tidy folder on this computer holding everything that
//   matters, under names a person can read (Asaf, 20 Dec: "a place with all our demos, so if something is deleted or crashes,
//   everything is in order"). Copies, never moves: the repo and the worktrees stay exactly as they are, so no session and no
//   tool loses a path. Incremental - a file already there with the same size and date is skipped - so running it again is cheap.
//
//   What it gathers, and why each part needs it:
//     1. the finished demos (stable + dev), renamed "x160 - Machine Hip Thrust.mp4" - on GitHub already, but by id only;
//     2. what exists ONLY on this computer, from the main checkout and every worktree under .claude/worktrees: the demo raw
//        material (exercise-sheets), the design mocks (.impeccable), and the rest - none of it is on GitHub;
//     3. Claude's memory for this project (~/.claude/projects/C--Projects-Nutrition-/memory) - only on this computer.
//   Left out on purpose: secrets (.env, settings.local.json), and what a build regenerates (native/www, ios public, .wrangler,
//   node_modules). The list of what was found and copied is written to the backup's README.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process';

const arg = (k, d) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '').slice(k.length + 3) || d;
const DRY = process.argv.includes('--dry');
const TO = arg('to', path.join(os.homedir(), 'OneDrive/Olimei-Backup'));   // in OneDrive, so it reaches the cloud by itself (Asaf, 20 Dec)
const here = execFileSync('git', ['rev-parse', '--show-toplevel']).toString().trim();
const MAIN = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir']).toString().trim().replace(/\/\.git$/, '');
const MEM = path.join(os.homedir(), '.claude/projects/C--Projects-Nutrition-/memory');

const SECRET = /(^|\/)(\.env|settings\.local\.json|scheduled_tasks\.lock)$/;
const REGEN = /(^|\/)(node_modules|\.git|\.wrangler|native\/www|native\/ios\/App\/App\/public|native\/android\/app\/src\/main\/assets\/public|\.claude\/worktrees)(\/|$)/;
const stats = { copied: 0, same: 0, bytes: 0 }; const found = {};

function copy(src, dst) {
  let s; try { s = fs.statSync(src); } catch { return; }
  try { const d = fs.statSync(dst); if (d.size === s.size && Math.abs(d.mtimeMs - s.mtimeMs) < 2000) { stats.same++; return; } } catch {}
  stats.copied++; stats.bytes += s.size;
  if (DRY) return;
  fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(src, dst); fs.utimesSync(dst, s.atime, s.mtime);
}
const clean = (s) => s.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim();

/* 1. the finished demos, by name */
const ex = JSON.parse(fs.readFileSync(path.join(here, 'data/exercises.json'), 'utf8'));
const all = Array.isArray(ex) ? ex : (ex.exercises || Object.values(ex));
const byId = new Map(all.filter((e) => e && e.id).map((e) => [e.id, e]));
const demoIds = (file) => { const m = /var EX_DEMO=\{([^}]*)\}/.exec(fs.readFileSync(path.join(here, file), 'utf8')); return m ? new Set(m[1].replace(/\/\*[\s\S]*?\*\//g, '').split(',').map((p) => p.split(':')[0].trim()).filter(Boolean)) : new Set(); };
const rows = []; const problems = [];
for (const [label, html, dir] of [['יציב', 'index.html', 'stable/assets/exdemo'], ['dev', 'dev/index.html', 'assets/exdemo']]) {
  const ids = demoIds(html); const files = new Set(fs.readdirSync(path.join(here, dir)).filter((f) => f.endsWith('.mp4')).map((f) => f.slice(0, -4)));
  for (const id of ids) if (!files.has(id)) problems.push(`${label}: ${id} מופיע באפליקציה בלי קובץ ${dir}/${id}.mp4`);
  for (const id of files) {
    const e = byId.get(id); const name = e ? clean(e.en || (e.t && e.t.en) || '') : '';
    if (!e) problems.push(`${label}: ${dir}/${id}.mp4 - אין תרגיל כזה במאגר`);
    else if (!ids.has(id)) problems.push(`${label}: ${dir}/${id}.mp4 קיים אבל האפליקציה לא מציגה אותו`);
    copy(path.join(here, dir, id + '.mp4'), path.join(TO, '1-הדגמות-סופיות', label, `${id}${name ? ' - ' + name : ''}.mp4`));
    rows.push([label, id, e ? (e.n || '') : '', name, ids.has(id) ? 'כן' : 'לא']);
  }
}
const csv = '\ufeff' + [['גרסה', 'מספר', 'שם בעברית', 'English name', 'מוצג באפליקציה'], ...rows].map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
if (!DRY) { fs.mkdirSync(path.join(TO, '1-הדגמות-סופיות'), { recursive: true }); fs.writeFileSync(path.join(TO, '1-הדגמות-סופיות', 'רשימת-הדגמות.csv'), csv); }

/* 2. what exists only on this computer */
const wts = [MAIN, ...((() => { const d = path.join(MAIN, '.claude/worktrees'); try { return fs.readdirSync(d).map((x) => path.join(d, x)); } catch { return []; } })())].filter((w) => fs.existsSync(path.join(w, '.git')));
const remote = new Set(execFileSync('git', ['-C', MAIN, 'ls-tree', '-r', '--name-only', '-z', 'origin/main'], { maxBuffer: 1 << 28 }).toString().split('\0'));
for (const w of wts) {
  const tag = w === MAIN ? 'התיקייה-הראשית' : 'סשן-' + path.basename(w).slice(-6);
  const ls = (a) => execFileSync('git', ['-C', w, 'ls-files', '--others', '--exclude-standard', ...a, '-z'], { maxBuffer: 1 << 28 }).toString().split('\0').filter(Boolean);
  for (const rel of [...ls([]), ...ls(['--ignored'])]) {
    if (SECRET.test(rel) || REGEN.test(rel) || remote.has(rel)) continue;
    const part = rel.startsWith('exercise-sheets/') ? '2-חומרי-גלם-להדגמות' : rel.startsWith('.impeccable/') ? '3-עיצובים-והדמיות' : '4-שונות-רק-במחשב';
    const sub = part === '2-חומרי-גלם-להדגמות' ? rel.slice('exercise-sheets/'.length) : part === '3-עיצובים-והדמיות' ? rel.slice('.impeccable/'.length) : rel;
    copy(path.join(w, rel), path.join(TO, part, tag, sub));
    const k = part + ' / ' + tag; found[k] = (found[k] || 0) + 1;
  }
}

/* 3. Claude's memory */
if (fs.existsSync(MEM)) for (const f of fs.readdirSync(MEM)) { copy(path.join(MEM, f), path.join(TO, '5-הזיכרון-של-קלוד', f)); found['5-הזיכרון-של-קלוד'] = (found['5-הזיכרון-של-קלוד'] || 0) + 1; }

/* 4. git branches (and the stash) whose commits are not on GitHub - old experiments, kept as one bundle file.
   Restore with: git fetch <bundle> 'refs/heads/*:refs/heads/restored/*' */
const localOnly = [];
for (const b of execFileSync('git', ['-C', MAIN, 'for-each-ref', '--format=%(refname)', 'refs/heads', 'refs/stash']).toString().split('\n').filter(Boolean)) {
  const n = +execFileSync('git', ['-C', MAIN, 'rev-list', '--count', b, '--not', '--remotes']).toString().trim();
  if (n > 0) localOnly.push(b.replace(/^refs\/(heads\/)?/, '') + ` (${n})`);
}
if (localOnly.length && !DRY) {
  const dir = path.join(TO, '6-ענפים-ישנים-בגיט'); fs.mkdirSync(dir, { recursive: true });
  execFileSync('git', ['-C', MAIN, 'bundle', 'create', path.join(dir, 'branches-only-local.bundle'),
    ...localOnly.map((s) => s.replace(/ \(\d+\)$/, '')), '--not', '--remotes'], { stdio: 'ignore' });
}

/* the README */
const now = new Date(); const when = now.toISOString().slice(0, 16).replace('T', ' ');
const readme = `# גיבוי Olimei - ${when}

התיקייה הזו נוצרת ומתעדכנת על ידי \`node tools/backup-local.mjs\` מתוך הפרויקט.
היא רק **מעתיקה** - שום דבר בפרויקט לא זז או נמחק. הרצה חוזרת מעתיקה רק מה שהשתנה.

## מה יש כאן
- **1-הדגמות-סופיות** - כל סרטוני ההדגמה שבאפליקציה, בשם קריא ("x160 - Machine Hip Thrust.mp4").
  \`יציב\` = מה שהמשתמשים רואים, \`dev\` = גרסת הפיתוח. \`רשימת-הדגמות.csv\` נפתח באקסל, עם השם בעברית.
  (הם שמורים גם בגיטהאב, תחת assets/exdemo ו-stable/assets/exdemo.)
- **2-חומרי-גלם-להדגמות** - פריימים, סרטוני מקור והפניות שקיימים **רק במחשב** (לא בגיטהאב), לפי התיקייה שממנה הגיעו.
- **3-עיצובים-והדמיות** - ההדמיות של העיצובים (Higgsfield / impeccable) - **רק במחשב**.
- **4-שונות-רק-במחשב** - כל קובץ אחר שקיים רק במחשב.
- **5-הזיכרון-של-קלוד** - מה שקלוד זוכר על הפרויקט (ההחלטות, הכללים שלך) - **רק במחשב**.
- **6-ענפים-ישנים-בגיט** - ניסויים ישנים בגיט שלא הגיעו לגיטהאב, כקובץ אחד: ${localOnly.join(', ') || 'אין'}.
  שחזור: \`git fetch <הקובץ> 'refs/heads/*:refs/heads/restored/*'\`

## מה לא כאן, ואיפה הוא
- **הקוד, האפליקציה, המאגר והתרגומים** - בגיטהאב: github.com/asafyaniv123-dotcom/Nutrition- (כל קומיט נדחף).
- **מפתחות וסודות** (.env, הגדרות הרשאות) - בכוונה לא מועתקים.
- **מה שבנייה יוצרת מחדש** (native/www, node_modules, מטמונים) - אין צורך.
- **כל מה שנוצר ב-Higgsfield** - שמור בחשבון Higgsfield עצמו.

## בהרצה הזו
${Object.entries(found).sort().map(([k, n]) => `- ${k}: ${n} קבצים`).join('\n')}
- הדגמות: ${rows.length} קבצים (יציב + dev)
- הועתקו עכשיו: ${stats.copied} קבצים (${(stats.bytes / 1048576).toFixed(1)} MB), כבר היו מעודכנים: ${stats.same}

## בדיקת ההדגמות
${problems.length ? problems.map((p) => '- ' + p).join('\n') : '- כל תרגיל שמוצג עם הדגמה, ב-dev וביציב, מצביע על קובץ שקיים. אין קבצים יתומים.'}
`;
if (!DRY) fs.writeFileSync(path.join(TO, 'README.md'), readme);
console.log(readme);
