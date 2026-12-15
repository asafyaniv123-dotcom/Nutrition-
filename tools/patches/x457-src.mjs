// x457: move 7 of KayKay's band workout (youtu.be/M0nREQKiAdo), One-Arm Band Front Raise, approved by Asaf on 15 Dec with its even
//   re-loop (fix7.html: one rep every 3.88 s, her pace). Same shape as x456-src.mjs; the dumbbell sibling is x82 Front Raise. She
//   does all the reps with one arm, the other hand on the hip, then switches.
export const ROWS = [
['x457', 'הרמה קדמית ביד אחת בגומייה', ['כתפיים'], ['גומייה'], 'One-Arm Band Front Raise', ['הרמה קדמית חד-ידית בגומייה'], 'הרמה קדמית', 'מתחיל',
 { de: 'Einarmiges Frontheben mit Band', es: 'Elevación frontal a una mano con banda', fr: 'Élévation frontale à un bras à l’élastique', it: 'Alzata frontale a un braccio con elastico', pt: 'Elevação frontal unilateral com elástico', ja: 'バンド・ワンアーム・フロントレイズ', 'zh-Hans': '弹力带单臂前平举', 'zh-Hant': '彈力帶單臂前平舉', ar: 'الرفع الأمامي بذراع واحدة بشريط المقاومة' },
 { s: ['עמוד זקוף על גומייה ארוכה, כפות הרגליים ברוחב האגן, ואחוז בה ביד אחת מול הירך. היד השנייה על המותן.', 'הרם את הזרוע הישרה קדימה ולמעלה עד גובה הכתף.', 'הורד אותה לאט חזרה לקדמת הירך. בצע את כל החזרות ביד אחת, ואז החלף.'],
   m: ['תנופה מהגב במקום הרמה מהכתף.', 'כיפוף המרפק.', 'נפילה מהירה למטה במקום הורדה מבוקרת.'] },
 { s: ['Stand tall on a long band with your feet hip-width apart, holding it in one hand in front of your thigh. Rest the other hand on your hip.', 'Raise your straight arm forward and up to shoulder height.', 'Lower it slowly back to the front of your thigh. Do all your reps with one arm, then switch.'],
   m: ['Swinging with your back instead of lifting from the shoulder.', 'Bending your elbow.', 'Dropping the arm instead of lowering it with control.'] }],
];
export const SL = { x457: {
 de: { s: ['Stell dich aufrecht auf ein langes Band, die Füße hüftbreit, und halte es mit einer Hand vor dem Oberschenkel. Die andere Hand liegt an der Hüfte.', 'Heb den gestreckten Arm nach vorn und oben bis auf Schulterhöhe.', 'Senk ihn langsam wieder vor den Oberschenkel. Mach alle Wiederholungen mit einem Arm, dann wechsle.'],
       k: ['Mit dem Rücken Schwung holen, statt aus der Schulter zu heben.', 'Den Ellbogen beugen.', 'Den Arm fallen lassen, statt ihn kontrolliert abzusenken.'] },
 es: { s: ['Ponte de pie sobre una banda larga, con los pies a la anchura de la cadera, y sujétala con una mano delante del muslo. Apoya la otra mano en la cadera.', 'Eleva el brazo estirado hacia delante y arriba hasta la altura del hombro.', 'Bájalo despacio hasta delante del muslo. Haz todas las repeticiones con un brazo y luego cambia.'],
       k: ['Impulsarte con la espalda en lugar de elevar desde el hombro.', 'Doblar el codo.', 'Dejar caer el brazo en lugar de bajarlo con control.'] },
 fr: { s: ['Tiens-toi droit sur un long élastique, pieds écartés à la largeur des hanches, et tiens-le d’une main devant la cuisse. Pose l’autre main sur la hanche.', 'Lève le bras tendu vers l’avant et vers le haut jusqu’à hauteur d’épaule.', 'Redescends-le lentement devant la cuisse. Fais toutes les répétitions d’un bras, puis change.'],
       k: ['Prendre de l’élan avec le dos au lieu de lever depuis l’épaule.', 'Plier le coude.', 'Laisser retomber le bras au lieu de le redescendre avec contrôle.'] },
 it: { s: ['Stai in piedi su un elastico lungo, piedi alla larghezza dei fianchi, e tienilo con una mano davanti alla coscia. L’altra mano sul fianco.', 'Solleva il braccio teso in avanti e in alto fino all’altezza della spalla.', 'Riabbassalo lentamente davanti alla coscia. Fai tutte le ripetizioni con un braccio, poi cambia.'],
       k: ['Slanciarsi con la schiena invece di sollevare dalla spalla.', 'Piegare il gomito.', 'Lasciar cadere il braccio invece di abbassarlo con controllo.'] },
 pt: { s: ['Fique em pé sobre um elástico longo, com os pés na largura do quadril, e segure-o com uma mão à frente da coxa. Apoie a outra mão no quadril.', 'Eleve o braço estendido para a frente e para cima até a altura do ombro.', 'Abaixe devagar de volta à frente da coxa. Faça todas as repetições com um braço e depois troque.'],
       k: ['Dar impulso com as costas em vez de elevar a partir do ombro.', 'Dobrar o cotovelo.', 'Deixar o braço cair em vez de abaixá-lo com controle.'] },
 ja: { s: ['長いバンドの上に足を腰幅に開いてまっすぐ立ち、片手で太ももの前でバンドを持つ。もう一方の手は腰に置く。', '伸ばした腕を前方に、肩の高さまで上げる。', 'ゆっくりと太ももの前まで下ろす。片腕ですべての回数を行い、反対側に替える。'],
       k: ['肩から上げずに背中の反動を使う。', '肘を曲げる。', 'コントロールせずに腕を落とす。'] },
 'zh-Hans': { s: ['双脚与髋同宽，挺直站在一根长弹力带上，一只手在大腿前握住弹力带，另一只手叉腰。', '手臂伸直向前向上抬到与肩同高。', '慢慢放回大腿前方。一侧手臂做完所有次数后再换边。'],
       k: ['用背部借力，而不是从肩部抬起。', '弯曲手肘。', '手臂直接落下，而不是有控制地放下。'] },
 'zh-Hant': { s: ['雙腳與髖同寬，挺直站在一條長彈力帶上，一隻手在大腿前握住彈力帶，另一隻手叉腰。', '手臂伸直向前向上抬到與肩同高。', '慢慢放回大腿前方。一側手臂做完所有次數後再換邊。'],
       k: ['用背部借力，而不是從肩部抬起。', '彎曲手肘。', '手臂直接落下，而不是有控制地放下。'] },
 ar: { s: ['قف مستقيمًا على شريط مقاومة طويل، والقدمان بعرض الوركين، وأمسكه بيد واحدة أمام الفخذ. ضع اليد الأخرى على الورك.', 'ارفع الذراع المستقيمة إلى الأمام وإلى الأعلى حتى مستوى الكتف.', 'أنزلها ببطء إلى أمام الفخذ. نفّذ كل التكرارات بذراع واحدة، ثم بدّل.'],
       k: ['أخذ الزخم من الظهر بدل الرفع من الكتف.', 'ثني المرفق.', 'إسقاط الذراع بدل إنزالها بتحكم.'] },
} };
