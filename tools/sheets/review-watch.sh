#!/bin/sh
# sh tools/sheets/review-watch.sh [seconds=90] - every N seconds, review-save.mjs for each page in exercise-sheets/review-pages.json;
#   prints one line per page whose decisions changed ("CHANGED <file>"), nothing otherwise - made for Monitor, so a 'send' of his
#   wakes the session, which commits the file by path and pushes. Reads the key from $TEMP/wk-test/review-key.txt into the
#   environment only; it is never printed or written.
cd "$(dirname "$0")/../.." || exit 1
export REVIEW_BASE=${REVIEW_BASE:-https://nutrition-push.nutrition-push.workers.dev}
export REVIEW_KEY=${REVIEW_KEY:-$(cat "$TEMP/wk-test/review-key.txt")}
N=${1:-90}
while :; do
  node -e "const j=require('./exercise-sheets/review-pages.json');for(const p of j.pages)console.log(p.file+' '+p.video+' '+p.page)" |
  while read f v p; do node tools/sheets/review-save.mjs "$f" "$v" "$p" 2>&1 | grep -E "^CHANGED|server [0-9]|Error" ; done
  sleep "$N"
done
