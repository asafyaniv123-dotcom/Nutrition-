// node tools/patches/x353-x357-add.mjs <built-exercises.json> <exercises.json> [--undo] - adds wave 1 batch 1 of the follow-along timed
//   workout (Asaf, 1 Dec): x353 Jumping Jacks, x354 High Knees, x355 Butt Kicks, x356 Skaters, x357 Squat Jumps, exactly as
//   build-exercises.mjs makes them, plus their steps and mistakes in the nine languages the build cannot carry, each written from the
//   English. The library is NOT rebuilt (see x344-add.mjs for why). --undo removes the five, which must give back the file byte for byte.
import fs from 'node:fs';
const [BUILT, F] = process.argv.slice(2), undo = process.argv.includes('--undo');
const IDS = ['x353', 'x354', 'x355', 'x356', 'x357'];
const J = JSON.parse(fs.readFileSync(F, 'utf8'));
if (undo) { J.exercises = J.exercises.filter((e) => !IDS.includes(e.id)); fs.writeFileSync(F, JSON.stringify(J)); console.log('removed'); process.exit(0); }
if (J.exercises.some((e) => IDS.includes(e.id))) throw new Error('already there');
const built = JSON.parse(fs.readFileSync(BUILT, 'utf8')).exercises;

const L = {
  x353: {
    de: { s: ['Stell dich aufrecht hin, die Füße zusammen und die Arme seitlich am Körper.', 'Spring mit den Füßen weit auseinander und schwing dabei die Arme seitlich nach oben über den Kopf.', 'Spring mit den Füßen wieder zusammen, während die Arme seitlich nach unten zurückkommen.', 'Halte einen gleichmäßigen Rhythmus und lande weich auf den Fußballen.'],
          k: ['Mit gestreckten, durchgedrückten Knien landen.', 'Die Arme auf Schulterhöhe stoppen, statt sie ganz nach oben zu führen.', 'Schwer auf den Fersen landen.'] },
    es: { s: ['Ponte de pie, erguido, con los pies juntos y los brazos a los lados del cuerpo.', 'Salta abriendo bien los pies mientras llevas los brazos por los lados hasta encima de la cabeza.', 'Salta juntando de nuevo los pies mientras los brazos bajan a los lados.', 'Mantén un ritmo constante y aterriza con suavidad sobre la parte delantera de los pies.'],
          k: ['Aterrizar con las rodillas rectas y bloqueadas.', 'Detener los brazos a la altura de los hombros en lugar de subirlos del todo.', 'Aterrizar con fuerza sobre los talones.'] },
    fr: { s: ['Tiens-toi droit, les pieds joints et les bras le long du corps.', 'Saute en écartant largement les pieds tout en levant les bras sur les côtés jusqu’au-dessus de la tête.', 'Saute pour rejoindre les pieds pendant que les bras redescendent le long du corps.', 'Garde un rythme régulier et réceptionne-toi en douceur sur l’avant des pieds.'],
          k: ['Atterrir genoux tendus et verrouillés.', 'Arrêter les bras à hauteur d’épaules au lieu de les monter jusqu’en haut.', 'Atterrir lourdement sur les talons.'] },
    it: { s: ['Stai in piedi dritto, i piedi uniti e le braccia lungo i fianchi.', 'Salta aprendo bene i piedi mentre porti le braccia lateralmente sopra la testa.', 'Salta riunendo i piedi mentre le braccia tornano giù lungo i fianchi.', 'Mantieni un ritmo costante e atterra morbido sugli avampiedi.'],
          k: ['Atterrare con le ginocchia tese e bloccate.', 'Fermare le braccia all’altezza delle spalle invece di portarle fino in alto.', 'Atterrare pesantemente sui talloni.'] },
    pt: { s: ['Fique em pé, ereto, com os pés juntos e os braços ao lado do corpo.', 'Salte afastando bem os pés enquanto leva os braços pelos lados até acima da cabeça.', 'Salte juntando os pés de novo enquanto os braços descem ao lado do corpo.', 'Mantenha um ritmo constante e aterrisse com suavidade na ponta dos pés.'],
          k: ['Aterrissar com os joelhos retos e travados.', 'Parar os braços na altura dos ombros em vez de levá-los até em cima.', 'Aterrissar com força sobre os calcanhares.'] },
    ja: { s: ['足をそろえ、腕を体の横に下ろしてまっすぐ立ちます。', '跳びながら足を大きく開き、同時に腕を横から頭の上まで振り上げます。', '跳びながら足を閉じ、腕を体の横に戻します。', '一定のリズムを保ち、つま先側でやわらかく着地します。'],
          k: ['膝を伸ばしきって固めたまま着地する。', '腕を上まで上げずに肩の高さで止めてしまう。', 'かかとからドスンと着地する。'] },
    'zh-Hans': { s: ['站直，双脚并拢，双臂放在身体两侧。', '跳起时双脚向两侧大幅打开，同时双臂从两侧举过头顶。', '再跳起把双脚并拢，双臂放回身体两侧。', '保持稳定的节奏，用前脚掌轻柔落地。'],
          k: ['膝盖伸直锁死着地。', '手臂停在肩膀高度，没有举到头顶。', '用脚跟重重落地。'] },
    'zh-Hant': { s: ['站直，雙腳併攏，雙臂放在身體兩側。', '跳起時雙腳向兩側大幅打開，同時雙臂從兩側舉過頭頂。', '再跳起把雙腳併攏，雙臂放回身體兩側。', '保持穩定的節奏，用前腳掌輕柔落地。'],
          k: ['膝蓋伸直鎖死著地。', '手臂停在肩膀高度，沒有舉到頭頂。', '用腳跟重重落地。'] },
    ar: { s: ['قف مستقيماً، القدمان متلاصقتان والذراعان بجانب الجسم.', 'اقفز وافتح قدميك على اتساعهما، وفي الوقت نفسه أرجح ذراعيك من الجانبين إلى ما فوق رأسك.', 'اقفز وأعد قدميك متلاصقتين بينما تنزل ذراعاك إلى جانبي الجسم.', 'حافظ على إيقاع ثابت واهبط بنعومة على مقدمة القدمين.'],
          k: ['الهبوط بركبتين مستقيمتين ومقفلتين.', 'توقف الذراعين عند مستوى الكتفين بدل رفعهما حتى النهاية.', 'الهبوط بقوة على الكعبين.'] },
  },
  x354: {
    de: { s: ['Stell dich aufrecht hin, die Füße hüftbreit und die Hände auf Taillenhöhe vor dir.', 'Zieh ein Knie bis auf Hüfthöhe zur Hand hoch, während du dich mit dem anderen Fuß vom Boden abdrückst.', 'Wechsle die Beine schnell, wie beim Laufen auf der Stelle, und lande auf den Fußballen.', 'Halte die Brust die ganze Zeit aufrecht und den Bauch fest.'],
          k: ['Knie, die deutlich unter Hüfthöhe stehen bleiben.', 'Sich nach hinten lehnen, um die Knie höher zu bekommen.', 'Schwer auf ganzer Sohle landen.'] },
    es: { s: ['Ponte de pie, erguido, con los pies a la anchura de la cadera y las manos delante a la altura de la cintura.', 'Sube una rodilla hasta la altura de la cadera, hacia la mano, mientras te impulsas del suelo con el otro pie.', 'Cambia de pierna rápido, como si corrieras en el sitio, y aterriza sobre la parte delantera de los pies.', 'Mantén el pecho alto y el abdomen firme todo el tiempo.'],
          k: ['Rodillas que se quedan muy por debajo de la cadera.', 'Echarse hacia atrás para subir más las rodillas.', 'Aterrizar con fuerza sobre todo el pie.'] },
    fr: { s: ['Tiens-toi droit, les pieds écartés de la largeur des hanches et les mains devant toi à hauteur de la taille.', 'Monte un genou jusqu’à hauteur de hanche, vers la main, en poussant sur le sol avec l’autre pied.', 'Change de jambe rapidement, comme si tu courais sur place, en te réceptionnant sur l’avant des pieds.', 'Garde la poitrine haute et le ventre gainé tout du long.'],
          k: ['Des genoux qui restent bien en dessous de la hauteur des hanches.', 'Se pencher en arrière pour monter les genoux plus haut.', 'Atterrir lourdement sur le pied à plat.'] },
    it: { s: ['Stai in piedi dritto, i piedi alla larghezza del bacino e le mani davanti a te all’altezza della vita.', 'Porta un ginocchio all’altezza del bacino, verso la mano, mentre spingi da terra con l’altro piede.', 'Cambia gamba velocemente, come se corressi sul posto, atterrando sugli avampiedi.', 'Tieni il petto alto e l’addome contratto per tutto il tempo.'],
          k: ['Ginocchia che restano molto sotto l’altezza del bacino.', 'Inclinarsi indietro per portare le ginocchia più in alto.', 'Atterrare pesantemente a piede piatto.'] },
    pt: { s: ['Fique em pé, ereto, com os pés na largura do quadril e as mãos à frente, na altura da cintura.', 'Suba um joelho até a altura do quadril, em direção à mão, enquanto empurra o chão com o outro pé.', 'Troque de perna rápido, como se corresse no lugar, aterrissando na ponta dos pés.', 'Mantenha o peito erguido e o abdômen firme o tempo todo.'],
          k: ['Joelhos que param bem abaixo da altura do quadril.', 'Inclinar o tronco para trás para subir mais os joelhos.', 'Aterrissar com força sobre o pé inteiro.'] },
    ja: { s: ['足を腰幅に開いてまっすぐ立ち、両手を腰の高さで体の前に出します。', '片方の膝を腰の高さまで手に向かって引き上げ、同時に反対の足で床を押します。', 'その場で走るように素早く脚を入れ替え、つま先側で着地します。', '最初から最後まで胸を張り、お腹を引き締めておきます。'],
          k: ['膝が腰の高さよりかなり低いところで止まる。', '膝を高く上げようとして上半身が後ろに反る。', '足裏全体でドスンと着地する。'] },
    'zh-Hans': { s: ['站直，双脚与髋同宽，双手放在身前腰部高度。', '一侧膝盖向上抬到髋部高度、碰向手，同时另一只脚蹬地。', '像原地跑一样快速换腿，用前脚掌落地。', '全程挺胸，收紧核心。'],
          k: ['膝盖远低于髋部高度就停下。', '为了抬得更高而身体后仰。', '全脚掌重重落地。'] },
    'zh-Hant': { s: ['站直，雙腳與髖同寬，雙手放在身前腰部高度。', '一側膝蓋向上抬到髖部高度、碰向手，同時另一隻腳蹬地。', '像原地跑一樣快速換腿，用前腳掌落地。', '全程挺胸，收緊核心。'],
          k: ['膝蓋遠低於髖部高度就停下。', '為了抬得更高而身體後仰。', '全腳掌重重落地。'] },
    ar: { s: ['قف مستقيماً، القدمان بعرض الحوض واليدان أمامك بمستوى الخصر.', 'ارفع ركبة واحدة حتى مستوى الحوض نحو يدك، بينما تدفع الأرض بالقدم الأخرى.', 'بدّل الرجلين بسرعة كأنك تركض في مكانك، واهبط على مقدمة القدمين.', 'أبقِ صدرك مرفوعاً وعضلات بطنك مشدودة طوال الوقت.'],
          k: ['ركبتان تتوقفان أدنى بكثير من مستوى الحوض.', 'الميل إلى الخلف لرفع الركبتين أعلى.', 'الهبوط بقوة على القدم كاملة.'] },
  },
  x355: {
    de: { s: ['Stell dich aufrecht hin, die Füße hüftbreit und die Ellbogen seitlich gebeugt.', 'Lauf auf der Stelle und kick dabei eine Ferse hinter dir zum Gesäß hoch.', 'Wechsle die Beine schnell und lande weich auf den Fußballen.', 'Schwing die Arme wie beim Laufen mit und lass die Knie nach unten zeigen.'],
          k: ['Das Knie wandert nach vorn, statt unter dem Körper zu bleiben.', 'Den Oberkörper nach vorn lehnen.', 'Schwer auf den Fersen landen.'] },
    es: { s: ['Ponte de pie, erguido, con los pies a la anchura de la cadera y los codos flexionados a los lados.', 'Trota en el sitio llevando un talón hacia atrás, hacia el glúteo.', 'Cambia de pierna rápido y aterriza con suavidad sobre la parte delantera de los pies.', 'Mueve los brazos como al correr y mantén las rodillas apuntando hacia abajo.'],
          k: ['La rodilla se va hacia delante en lugar de quedarse bajo el cuerpo.', 'Inclinar el torso hacia delante.', 'Aterrizar con fuerza sobre los talones.'] },
    fr: { s: ['Tiens-toi droit, les pieds écartés de la largeur des hanches et les coudes fléchis le long du corps.', 'Trottine sur place en ramenant un talon derrière toi vers les fesses.', 'Change de jambe rapidement et réceptionne-toi en douceur sur l’avant des pieds.', 'Balance les bras comme en courant et garde les genoux orientés vers le sol.'],
          k: ['Le genou qui avance au lieu de rester sous le corps.', 'Pencher le buste vers l’avant.', 'Atterrir lourdement sur les talons.'] },
    it: { s: ['Stai in piedi dritto, i piedi alla larghezza del bacino e i gomiti piegati lungo i fianchi.', 'Corri sul posto portando un tallone indietro verso il gluteo.', 'Cambia gamba velocemente e atterra morbido sugli avampiedi.', 'Muovi le braccia come nella corsa e tieni le ginocchia rivolte verso il basso.'],
          k: ['Il ginocchio che va avanti invece di restare sotto il corpo.', 'Inclinare il busto in avanti.', 'Atterrare pesantemente sui talloni.'] },
    pt: { s: ['Fique em pé, ereto, com os pés na largura do quadril e os cotovelos dobrados ao lado do corpo.', 'Corra no lugar levando um calcanhar para trás, em direção ao glúteo.', 'Troque de perna rápido e aterrisse com suavidade na ponta dos pés.', 'Movimente os braços como na corrida e mantenha os joelhos apontando para baixo.'],
          k: ['O joelho indo para a frente em vez de ficar sob o corpo.', 'Inclinar o tronco para a frente.', 'Aterrissar com força sobre os calcanhares.'] },
    ja: { s: ['足を腰幅に開いてまっすぐ立ち、肘を体の横で曲げます。', 'その場で軽く走りながら、片方のかかとを後ろへお尻に向けて蹴り上げます。', '素早く脚を入れ替え、つま先側でやわらかく着地します。', '走るときのように腕を振り、膝は下に向けたままにします。'],
          k: ['膝が体の真下にとどまらず前に出てしまう。', '上半身が前に傾く。', 'かかとからドスンと着地する。'] },
    'zh-Hans': { s: ['站直，双脚与髋同宽，双肘在身体两侧弯曲。', '原地慢跑，把一侧脚跟向后踢向臀部。', '快速换腿，用前脚掌轻柔落地。', '像跑步一样摆臂，膝盖保持朝下。'],
          k: ['膝盖向前移，而不是留在身体下方。', '上身前倾。', '用脚跟重重落地。'] },
    'zh-Hant': { s: ['站直，雙腳與髖同寬，雙肘在身體兩側彎曲。', '原地慢跑，把一側腳跟向後踢向臀部。', '快速換腿，用前腳掌輕柔落地。', '像跑步一樣擺臂，膝蓋保持朝下。'],
          k: ['膝蓋向前移，而不是留在身體下方。', '上身前傾。', '用腳跟重重落地。'] },
    ar: { s: ['قف مستقيماً، القدمان بعرض الحوض والمرفقان مثنيان بجانب الجسم.', 'اركض في مكانك وارفع كعباً واحداً خلفك نحو الألوية.', 'بدّل الرجلين بسرعة واهبط بنعومة على مقدمة القدمين.', 'حرّك ذراعيك كما في الركض، وأبقِ الركبتين متجهتين إلى الأسفل.'],
          k: ['تقدّم الركبة إلى الأمام بدل بقائها تحت الجسم.', 'إمالة الجذع إلى الأمام.', 'الهبوط بقوة على الكعبين.'] },
  },
  x356: {
    de: { s: ['Stell dich auf das rechte Bein, das Knie leicht gebeugt, der linke Fuß knapp über dem Boden dahinter.', 'Drück dich nach links ab, spring seitlich und lande weich auf dem linken Fuß.', 'Lass das rechte Bein hinter dem linken vorbeischwingen und schwing die Arme quer vor dem Körper, wie ein Eisschnellläufer.', 'Drück dich direkt wieder nach rechts ab und spring weiter von Seite zu Seite.'],
          k: ['Mit gestrecktem, durchgedrücktem Knie landen.', 'Das Landeknie fällt nach innen.', 'Kleine Hüpfer statt eines echten Abdrucks zur Seite.'] },
    es: { s: ['Apóyate en la pierna derecha con la rodilla algo flexionada y el pie izquierdo justo por encima del suelo, detrás.', 'Impúlsate hacia la izquierda, salta de lado y aterriza con suavidad sobre el pie izquierdo.', 'Deja que la pierna derecha pase por detrás de la izquierda y cruza los brazos por delante del cuerpo, como un patinador de velocidad.', 'Impúlsate de nuevo hacia la derecha y sigue de un lado a otro.'],
          k: ['Aterrizar con la rodilla recta y bloqueada.', 'La rodilla de apoyo se va hacia dentro.', 'Saltitos pequeños en lugar de un impulso real hacia el lado.'] },
    fr: { s: ['Tiens-toi sur la jambe droite, genou légèrement fléchi, le pied gauche juste au-dessus du sol derrière.', 'Pousse vers la gauche, saute sur le côté et réceptionne-toi en douceur sur le pied gauche.', 'Laisse la jambe droite passer derrière la gauche et croise les bras devant toi, comme un patineur de vitesse.', 'Repousse aussitôt vers la droite et continue d’un côté à l’autre.'],
          k: ['Atterrir genou tendu et verrouillé.', 'Le genou d’appui qui rentre vers l’intérieur.', 'De petits sautillements au lieu d’une vraie poussée latérale.'] },
    it: { s: ['Stai sulla gamba destra con il ginocchio leggermente piegato e il piede sinistro appena sollevato da terra, dietro.', 'Spingi verso sinistra, salta di lato e atterra morbido sul piede sinistro.', 'Lascia che la gamba destra passi dietro la sinistra e porta le braccia incrociate davanti al corpo, come un pattinatore.', 'Spingi subito di nuovo verso destra e continua da un lato all’altro.'],
          k: ['Atterrare con il ginocchio teso e bloccato.', 'Il ginocchio d’atterraggio che cade verso l’interno.', 'Piccoli saltelli invece di una vera spinta laterale.'] },
    pt: { s: ['Fique sobre a perna direita com o joelho levemente dobrado e o pé esquerdo logo acima do chão, atrás.', 'Impulsione para a esquerda, salte de lado e aterrisse com suavidade sobre o pé esquerdo.', 'Deixe a perna direita passar por trás da esquerda e cruze os braços à frente do corpo, como um patinador de velocidade.', 'Impulsione de volta para a direita e continue de um lado para o outro.'],
          k: ['Aterrissar com o joelho reto e travado.', 'O joelho de apoio caindo para dentro.', 'Pulinhos curtos em vez de um impulso de verdade para o lado.'] },
    ja: { s: ['右脚で立ち、膝を軽く曲げ、左足は後ろで床から少し浮かせます。', '左へ蹴り出して横に跳び、左足でやわらかく着地します。', 'スピードスケートの選手のように、右脚を左脚の後ろへ流し、腕を体の前で交差するように振ります。', 'すぐに右へ蹴り返し、左右に跳び続けます。'],
          k: ['膝を伸ばしきって固めたまま着地する。', '着地した脚の膝が内側に入る。', 'しっかり横へ蹴り出さずに小さく跳ねるだけになる。'] },
    'zh-Hans': { s: ['右腿站立，膝盖微屈，左脚在身后稍稍离地。', '向左蹬地横跳，用左脚轻柔落地。', '像速滑运动员一样，让右腿从左腿后方摆过，双臂在身前交叉摆动。', '立刻向右蹬回，左右连续跳。'],
          k: ['膝盖伸直锁死着地。', '落地腿的膝盖内扣。', '只是小幅蹦跳，没有真正向侧面蹬出。'] },
    'zh-Hant': { s: ['右腿站立，膝蓋微屈，左腳在身後稍稍離地。', '向左蹬地橫跳，用左腳輕柔落地。', '像競速滑冰選手一樣，讓右腿從左腿後方擺過，雙臂在身前交叉擺動。', '立刻向右蹬回，左右連續跳。'],
          k: ['膝蓋伸直鎖死著地。', '落地腿的膝蓋內扣。', '只是小幅蹦跳，沒有真正向側面蹬出。'] },
    ar: { s: ['قف على رجلك اليمنى والركبة مثنية قليلاً، والقدم اليسرى مرفوعة قليلاً عن الأرض خلفها.', 'ادفع نحو اليسار واقفز جانباً، واهبط بنعومة على قدمك اليسرى.', 'دع رجلك اليمنى تمر خلف اليسرى وأرجح ذراعيك أمام جسمك، كمتزلج السرعة.', 'ادفع مباشرة عائداً نحو اليمين واستمر من جانب إلى آخر.'],
          k: ['الهبوط بركبة مستقيمة ومقفلة.', 'انحناء ركبة الهبوط إلى الداخل.', 'قفزات صغيرة بدل دفع حقيقي إلى الجانب.'] },
  },
  x357: {
    de: { s: ['Stell dich mit schulterbreit geöffneten Füßen hin.', 'Geh in die Kniebeuge, bis die Oberschenkel etwa parallel zum Boden sind, die Arme nach vorn gestreckt.', 'Schwing die Arme nach unten und hinten und spring so hoch du kannst gerade nach oben.', 'Lande weich wieder in der Kniebeuge und geh direkt in den nächsten Sprung.'],
          k: ['Mit gestreckten, durchgedrückten Knien landen.', 'Die Knie fallen in der Kniebeuge oder bei der Landung nach innen.', 'Eine flache Kniebeuge, aus der nur ein kleiner Hüpfer wird.'] },
    es: { s: ['Ponte de pie con los pies a la anchura de los hombros.', 'Baja en sentadilla hasta que los muslos queden más o menos paralelos al suelo, con los brazos estirados hacia delante.', 'Lleva los brazos hacia abajo y atrás y salta hacia arriba lo más alto que puedas.', 'Aterriza con suavidad de nuevo en la sentadilla y enlaza directamente el siguiente salto.'],
          k: ['Aterrizar con las rodillas rectas y bloqueadas.', 'Las rodillas se van hacia dentro en la sentadilla o al aterrizar.', 'Una sentadilla poco profunda que se queda en un saltito.'] },
    fr: { s: ['Tiens-toi debout, les pieds écartés de la largeur des épaules.', 'Descends en squat jusqu’à ce que les cuisses soient à peu près parallèles au sol, bras tendus devant toi.', 'Balance les bras vers le bas et l’arrière et saute droit vers le haut, aussi haut que possible.', 'Réceptionne-toi en douceur dans le squat et enchaîne directement le saut suivant.'],
          k: ['Atterrir genoux tendus et verrouillés.', 'Les genoux qui rentrent dans le squat ou à la réception.', 'Un squat trop haut qui ne donne qu’un petit sautillement.'] },
    it: { s: ['Stai in piedi con i piedi alla larghezza delle spalle.', 'Scendi in squat finché le cosce sono più o meno parallele al pavimento, con le braccia tese in avanti.', 'Porta le braccia in basso e indietro e salta dritto verso l’alto, più in alto che puoi.', 'Atterra morbido di nuovo nello squat e passa subito al salto successivo.'],
          k: ['Atterrare con le ginocchia tese e bloccate.', 'Le ginocchia che cadono verso l’interno nello squat o all’atterraggio.', 'Uno squat poco profondo che diventa un saltello.'] },
    pt: { s: ['Fique em pé com os pés na largura dos ombros.', 'Agache até as coxas ficarem mais ou menos paralelas ao chão, com os braços estendidos à frente.', 'Leve os braços para baixo e para trás e salte o mais alto que puder.', 'Aterrisse com suavidade de volta no agachamento e emende o próximo salto.'],
          k: ['Aterrissar com os joelhos retos e travados.', 'Os joelhos caindo para dentro no agachamento ou na aterrissagem.', 'Um agachamento raso que vira só um pulinho.'] },
    ja: { s: ['足を肩幅に開いて立ちます。', '太ももが床とほぼ平行になるまでしゃがみ、腕を前に伸ばします。', '腕を下から後ろへ振り、できるだけ高く真上に跳びます。', 'スクワットの姿勢にやわらかく着地し、そのまま次のジャンプに移ります。'],
          k: ['膝を伸ばしきって固めたまま着地する。', 'しゃがんだときや着地のときに膝が内側に入る。', 'しゃがみが浅く、小さく跳ねるだけになる。'] },
    'zh-Hans': { s: ['双脚与肩同宽站立。', '下蹲到大腿大致与地面平行，双臂向前伸直。', '双臂向下向后摆，尽力向正上方跳高。', '轻柔落地回到深蹲，直接接下一次跳跃。'],
          k: ['膝盖伸直锁死着地。', '下蹲或落地时膝盖内扣。', '蹲得太浅，只变成小幅蹦跳。'] },
    'zh-Hant': { s: ['雙腳與肩同寬站立。', '下蹲到大腿大致與地面平行，雙臂向前伸直。', '雙臂向下向後擺，盡力向正上方跳高。', '輕柔落地回到深蹲，直接接下一次跳躍。'],
          k: ['膝蓋伸直鎖死著地。', '下蹲或落地時膝蓋內扣。', '蹲得太淺，只變成小幅蹦跳。'] },
    ar: { s: ['قف والقدمان بعرض الكتفين.', 'انزل في القرفصاء حتى يصبح الفخذان موازيين للأرض تقريباً، والذراعان ممدودتان إلى الأمام.', 'أرجح ذراعيك إلى الأسفل والخلف واقفز إلى الأعلى مباشرة بأقصى ما تستطيع.', 'اهبط بنعومة عائداً إلى القرفصاء وانتقل مباشرة إلى القفزة التالية.'],
          k: ['الهبوط بركبتين مستقيمتين ومقفلتين.', 'انحناء الركبتين إلى الداخل في القرفصاء أو عند الهبوط.', 'قرفصاء سطحية تتحول إلى قفزة صغيرة فقط.'] },
  },
};

const check = (id, l, v, en) => {
  if (v.s.length !== en.s.length || v.k.length !== en.k.length) throw new Error(id + ' ' + l + ': line count differs from English');
  if ([...v.s, ...v.k].some((x) => !x.trim() || /[֐-׿]/.test(x))) throw new Error(id + ' ' + l + ': empty or Hebrew');
};
for (const id of IDS) {
  const e = built.find((e) => e.id === id);
  if (!e) throw new Error(id + ' not in the build');
  for (const [l, v] of Object.entries(L[id])) { check(id, l, v, e.sl.en); e.sl[l] = v; }
  if (Object.keys(e.sl).length !== 10) throw new Error(id + ': ' + Object.keys(e.sl).length + ' step languages');
  J.exercises.push(e);
}
fs.writeFileSync(F, JSON.stringify(J));
console.log('added', IDS.join(' '));
