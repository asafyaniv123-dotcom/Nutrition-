#!/bin/sh
# exercise-sheets/workouts/seam-fix/build.sh - a fixed candidate for each of the 11 loops seam-scan.py found jumping (Asaf, 16 Dec:
#   "the current loop beside a fixed one - one repetition, the pace by the range, a direct join if possible - I decide each").
#   ve-loop.py --target from the model's own result (edit.mp4), written as loop-v3.mp4 beside the loop in use; nothing replaced.
#   target = her rep (prod.json len, or the fJQ list in loops-v2.mjs), held in the range: control 2.5-6 (outside: into 2.5-4.5),
#   strength 1.5-4 (outside: the near end). x462 at 3.88, her pace as measured on 15 Dec. x192 has no source: its own file, a hold.
#   Not VCcar3MA07w - the other session builds those. No credits.
PY="$TEMP/rbg/Scripts/python.exe -I"; W=exercise-sheets/workouts
run() { d=$1; shift; echo "== $d"; $PY tools/sheets/ve-loop.py "$W/$d/edit.mp4" "$W/$d/loop-v3.mp4" "$@" || echo "FAIL $d"; }
run 3guGRzS1oLA/ve/23-standing-side-leg-lift-elbow-to-knee --sent=3.9 --factor=1 --target=3.9
run 3guGRzS1oLA/ve/73-side-lying-hamstring-curl --sent=3.1 --factor=0.9355 --target=2.9
run 3guGRzS1oLA/ve/88-prone-cactus-pull-reach --sent=3.4 --factor=1 --target=3.4
run 3guGRzS1oLA/ve/92-prone-swim-arms-leg-open-close --sent=3.2 --factor=1 --target=3.2
run M0nREQKiAdo/ve/15 --sent=3.84 --factor=1 --target=3.84
run vJCex3OdKtE/ve/7-bosu-crunch-march --sent=4 --factor=1.22 --target=3.88
run fJQmoPKvjTg/ve/upright-row-90 --sent=5.56 --factor=1.223 --target=4.0
run fJQmoPKvjTg/ve/lateral-to-front --sent=5.00 --factor=1 --target=4.0
run fJQmoPKvjTg/ve/bent-over-row-alt --sent=4.10 --factor=1 --target=4.0
run fJQmoPKvjTg/ve/reverse-curl-alt --sent=5.80 --factor=1 --target=4.0
echo "== x192"; $PY tools/sheets/ve-loop.py assets/exdemo/x192.mp4 "$W/seam-fix/x192-v3.mp4" --sent=2.6 --factor=1 --min=2.5 || echo "FAIL x192"
echo DONE
