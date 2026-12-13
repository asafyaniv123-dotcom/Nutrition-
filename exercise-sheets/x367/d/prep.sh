# bash exercise-sheets/x367/d/prep.sh [frame...] - the prep of x367 by the 13 Dec method (flux-prep2.py), from exercise-sheets/x367/d
P="$TEMP/rbg/Scripts/python"; T=../../../../tools/sheets/flux-prep2.py; A=../../../x358/fseq2/start.png; PL="1.4249838187702266,-6,182"
S="570,390,770,515"; PO="640,390;775,390;775,483;750,485;712,490;696,530;640,560"; B="815,600,890,665"
run() { f=$1; shift; case " ${SEL:-$f} " in *" $f "*) (cd $f && $P -I $T ref.png $A . $PL "$@" | tail -1);; esac; }
SEL="$*"
run f-plank --equip="680,479,920,610" --erase="570,390,770,479" --poly="$PO" --band="$B"
run f-grab  --equip="680,479,920,615" --erase="570,390,770,479" --poly="$PO" --band="$B"
run f-mid   --equip="370,440,575,650" --erase="$S" --band="$B"
run f-side  --equip="160,545,400,760" --erase="$S" --band="$B"
run f-grab2 --equip="180,530,420,730" --erase="$S" --band="330,540,410,600"
run f-back  --equip="380,455,565,615;565,500,680,615" --erase="$S"
