// node tools/patches/x370-forearm-steps.mjs [--reverse] - x370 Side Plank Transition: the steps follow the new demo (cmp5, version 2), which
// starts on the FOREARMS and presses up to a straight arm before turning (Asaf, 16 Dec 22:34: "לעדכן את הצעדים לפלאנק על האמות, בכל 11 השפות").
// The mistakes (k) stay. Writes the two build sources (he, en) and data/exercises.json (every language); run split-exercises after it.
import fs from 'node:fs';
const REV = process.argv.includes('--reverse');
const OLD = {
 he: ['התחל בפלאנק גבוה, הידיים מתחת לכתפיים והגוף בקו ישר.', 'הסתובב לצד על יד אחת ועל צדי כפות הרגליים, ופתח את היד העליונה אל התקרה.', 'חזור בשליטה לפלאנק.', 'הסתובב לצד השני, והמשך לסירוגין.'],
 en: ['Start in a high plank, hands under your shoulders and your body in a straight line.', 'Turn onto one hand and the sides of your feet, opening the top arm toward the ceiling.', 'Come back to the plank under control.', 'Turn to the other side and keep alternating.'] };
const NEW = {
 he: ['התחל בפלאנק על האמות: המרפקים מתחת לכתפיים והגוף בקו ישר.', 'דחוף את הרצפה עד יד ישרה, הסתובב לצד על היד הזו ועל צדי כפות הרגליים, ופתח את היד העליונה אל התקרה.', 'חזור בשליטה לפלאנק על האמות.', 'עשה את אותו הדבר לצד השני, והמשך לסירוגין.'],
 en: ['Start in a forearm plank, elbows under your shoulders and your body in a straight line.', 'Press the floor away onto one straight arm, turn onto your side on that hand and the sides of your feet, and open your top arm to the ceiling.', 'Lower back under control into the forearm plank.', 'Do the same to the other side, and keep alternating.'],
 de: ['Geh in den Unterarmstütz: die Ellbogen unter den Schultern, der Körper in einer geraden Linie.', 'Drück dich vom Boden weg auf einen gestreckten Arm, dreh dich auf dieser Hand und den Fußaußenkanten zur Seite und öffne den oberen Arm zur Decke.', 'Komm kontrolliert zurück in den Unterarmstütz.', 'Mach dasselbe zur anderen Seite und wechsle weiter ab.'],
 es: ['Empieza en plancha sobre los antebrazos, con los codos bajo los hombros y el cuerpo en línea recta.', 'Empuja el suelo hasta apoyarte en un brazo estirado, gira de lado sobre esa mano y el borde de los pies, y abre el brazo de arriba hacia el techo.', 'Vuelve con control a la plancha sobre los antebrazos.', 'Haz lo mismo hacia el otro lado y sigue alternando.'],
 fr: ['Commence en planche sur les avant-bras, coudes sous les épaules et corps bien aligné.', 'Repousse le sol jusqu’à un bras tendu, pivote sur le côté sur cette main et la tranche des pieds, et ouvre le bras du dessus vers le plafond.', 'Redescends avec contrôle en planche sur les avant-bras.', 'Fais la même chose de l’autre côté et continue en alternant.'],
 it: ['Parti in plank sugli avambracci, gomiti sotto le spalle e corpo in linea retta.', 'Spingi via il pavimento fino al braccio teso, ruota di lato su quella mano e sul bordo dei piedi, e apri il braccio in alto verso il soffitto.', 'Torna con controllo nel plank sugli avambracci.', 'Fai lo stesso dall’altro lato e continua ad alternare.'],
 pt: ['Comece em prancha sobre os antebraços, cotovelos sob os ombros e o corpo em linha reta.', 'Empurre o chão até apoiar num braço esticado, gire de lado sobre essa mão e a lateral dos pés, e abra o braço de cima em direção ao teto.', 'Volte com controle à prancha sobre os antebraços.', 'Faça o mesmo para o outro lado e continue alternando.'],
 ja: ['肘を肩の真下につき、体を一直線にしてフォアアームプランクの姿勢をとります。', '床を押して片腕を伸ばし、その手と両足の側面で体を支えるように横を向いて、上の腕を天井に向かって開きます。', 'コントロールしながらフォアアームプランクに戻ります。', '反対側も同じように行い、左右交互に続けます。'],
 'zh-Hans': ['以前臂平板支撑开始：手肘在肩膀正下方，身体成一条直线。', '推地把一侧手臂伸直，以这只手和双脚外侧支撑转向侧面，上方手臂向天花板打开。', '有控制地回到前臂平板支撑。', '换另一侧做同样的动作，持续交替。'],
 'zh-Hant': ['以前臂平板支撐開始：手肘在肩膀正下方，身體成一條直線。', '推地把一側手臂伸直，以這隻手和雙腳外側支撐轉向側面，上方手臂向天花板打開。', '有控制地回到前臂平板支撐。', '換另一側做同樣的動作，持續交替。'],
 ar: ['ابدأ في وضعية البلانك على الساعدين: المرفقان تحت الكتفين والجسم في خط مستقيم.', 'ادفع الأرض حتى تستند إلى ذراع مستقيمة، واستدر إلى الجانب على هذه اليد وعلى جانبي القدمين، وافتح الذراع العليا نحو السقف.', 'عد بتحكم إلى وضعية البلانك على الساعدين.', 'كرّر الحركة نفسها إلى الجانب الآخر، وواصل التبديل.'] };
const q1 = (s) => "'" + s.replace(/'/g, "\\'") + "'";
const sub = (F, start, a, b) => { const s = fs.readFileSync(F, 'utf8'), i = s.indexOf(start); if (i < 0 || s.indexOf(start, i + 1) >= 0) throw new Error(F + ': block'); const j = s.indexOf(a, i); if (j < 0 || j - i > 600) throw new Error(F + ': steps'); fs.writeFileSync(F, s.slice(0, j) + b + s.slice(j + a.length)); };
const he = (L) => "s:[" + L.map(q1).join(',') + "]", en = (L) => L.map(q1).join(',\n      ');
const [A, B] = REV ? [NEW, OLD] : [OLD, NEW];
sub('tools/exercise-howto.mjs', "'מעבר מפלאנק לפלאנק צידי':{", he(A.he), he(B.he));
sub('tools/exercise-howto-en.mjs', "'מעבר מפלאנק לפלאנק צידי': {", en(A.en), en(B.en));
const F = 'data/exercises.json', raw = fs.readFileSync(F, 'utf8'), E = JSON.parse(raw);
if (JSON.stringify(E, null, 1) + '\n' !== raw && JSON.stringify(E) !== raw) throw new Error('exercises.json does not round-trip');
const pretty = JSON.stringify(E, null, 1) + '\n' === raw;
const e = E.exercises.find((x) => x.id === 'x370');
if (!REV) { if (JSON.stringify(e.s) !== JSON.stringify(OLD.he)) throw new Error('he steps changed under us');
  fs.writeFileSync('tools/patches/x370-forearm-steps.old.json', JSON.stringify(Object.fromEntries(Object.entries(e.sl).map(([l, v]) => [l, v.s])), null, 1) + '\n');
  e.s = NEW.he.slice(); for (const l of Object.keys(e.sl)) { if (!NEW[l]) throw new Error('no ' + l); e.sl[l].s = NEW[l].slice(); } }
else { e.s = OLD.he.slice(); const O = JSON.parse(fs.readFileSync('tools/patches/x370-forearm-steps.old.json', 'utf8')); for (const l of Object.keys(e.sl)) e.sl[l].s = O[l]; }
fs.writeFileSync(F, pretty ? JSON.stringify(E, null, 1) + '\n' : JSON.stringify(E));
console.log((REV ? 'reversed' : 'applied') + ': x370 steps in ' + (Object.keys(e.sl).length + 1) + ' languages');
