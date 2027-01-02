# STATUS-pipeline - the fast workout tool (workout.mjs)

The state of the work on the one-command pipeline "YouTube workout -> exercises in dev". Updated at every milestone and
pushed. A new session starts HERE, not from memory. `STATUS.md` on main belongs to the other session - not touched from this branch.

- **Branch:** `worktree-bridge-cse_017EqyLAyUobSZWn8M16PWaZ` (on GitHub). Never pushed to main, never merged into main,
  until Asaf has checked the tool on a whole video (Asaf, 15 Dec).
- **Last pushed commit:** see `git log -1 origin/worktree-bridge-cse_017EqyLAyUobSZWn8M16PWaZ` (this file is committed
  with it; the hash of the commit that carries this file cannot be written inside it).
- **The brief:** Asaf's message of 15 Dec (the opening of this work) - one command from the link to dev, one gate page,
  an equipment catalogue with pilots, buttons on the server behind a key, a failures table inside the tool. No credits
  while building. Its rules are below under "Rules".

## Rules (Asaf, 15 Dec) - they hold for every session that continues this

1. **No Higgsfield at all** from this work: no production, no upload, no price check, no history. The account allows
   2 parallel runs and the first session uses them. The first real run of the tool is on the NEXT video, not on one
   already produced.
2. Work only in this branch / its worktree. Do not touch the first session's files: the M0nREQKiAdo and AnYl6Nk9GOA
   folders (read only), `dev/index.html`, `data/`, `.claude/skills/exercise-animation/SKILL.md` (changes to it go into
   `tools/sheets/SKILL-PROPOSAL.md`), the open-tasks memory file. `push-server/` is this work's.
3. Heavy steps (4K, OCR, MediaPipe over many frames) only when the first session is not cutting or processing, and one
   at a time. Check with `tasklist //FI "IMAGENAME eq python.exe"` and `... ffmpeg.exe`.
4. No 4K or other large media in commits. Everything large is rebuilt (see "Recreate").
5. The review key is never written anywhere in the repo, a commit message, memory or this file.
6. Push at every milestone and at least every hour. Update this file at every milestone.
7. Answer Asaf in Hebrew; end each report with "מחכה לך".
8. **A rejection is not a go to spend credits (Asaf, 16 Dec - for ever).** Credits leave only after his click on 'להפיק' /
   'להפיק מחדש' on a page. A move rejected for its loop, pace or a jump in the seam gets the local repair first (measure the
   seam, another cut point, another repetition of the result, a mirror when the camera faces her, a uniform speed change),
   recorded in notes.local_try; only if nothing closes without invented frames does the page show the reason, the seam and
   the button. An instruction that says 're-run' still goes through the repair first; one that contradicts this = stop and
   ask. Before any run: how many runs, which moves, how many credits. workout.mjs enforces it (rerunBlock, --reclip and prod).

## Server (push-server, worker `nutrition-push`)

- **Deployed 15 Dec** with Asaf's approval: R2 bucket `olimei-review`, secret `REVIEW_KEY`, `wrangler deploy`.
  Current version `3b6f5de9-106c-4b16-b47b-767f01507084`.
- **Rollback:** the version before it is `d8e53834-6539-4d35-8c60-720cffce42e3` (meal prep, 14 Dec):
  `cd push-server && npx wrangler rollback d8e53834-6539-4d35-8c60-720cffce42e3`.
  Asaf's condition: **if the daily reminder does not arrive on the evening of 15 Dec, roll back.**
- Checked on the live server after the deploy: `/subscribe` answers exactly as before (GET 404, OPTIONS 204, POST {} 400);
  `/review/*` without a key or with a wrong key is 404; a page with a video served from `/review/p/probe/` plays
  (headless Chrome: `playing` fired); the cron ran twice with outcome ok and no exception (`wrangler tail`).
- **The key:** only as the Cloudflare secret `REVIEW_KEY`, and in one local file outside the repo on Asaf's computer,
  `%TEMP%\wk-test\review-key.txt`, which the tools read through the env var `REVIEW_KEY`. If that file is lost: make a
  new key and `npx wrangler secret put REVIEW_KEY` (the old links stop working; nothing else depends on it).
  Asaf got the link with the key in a chat message only.
- Use from the tool: `REVIEW_BASE=https://nutrition-push.nutrition-push.workers.dev REVIEW_KEY=$(cat "$TEMP/wk-test/review-key.txt")`
  - pages go up with PUT `/review/p/<video>/<file>`, his buttons write to `/review/d/<video>/<page>`.
- Code: `push-server/src/review.js`, 4 lines in `src/worker.js`, the binding in `wrangler.toml`.
  Test: `cd push-server && node test/review.test.mjs` (local wrangler dev, local R2+KV; 26 checks incl. /subscribe and the cron).

## Built and checked, in order

1. `tools/sheets/workout.mjs <link|id>` - stages download, scan, structure, match, ranges, overlay, clips, gate, then
   (with `--decide`) decide, prod, post, products, ship (`workout-after.mjs`, `workout-ship.mjs`). Each stage writes
   `<out>/NN-stage.json`; a re-run continues; `--from=<stage>` redoes from there; `--to=<stage>` stops after one.
   `--failures` prints the failures table.
2. Scan (`workout-scan.py`): cuts, OCR regions, the name label, picture-in-picture previews, thin bars; `--cache` makes a
   re-run fast. AnYl6Nk9GOA: all 20 moves read correctly.
3. Ranges (`workout-range.py`): period search with the half-period rule, zoom / edge / pose checks, hold detection.
   AnYl: 7 now 2.48 s (was 4.96), 19 a hold (exception).
4. Structure: repeats / other side confirmed by torso angle (`workout-same.py`); AnYl 12 is its own move (seated, not 9).
5. Match: a video already in `data/workouts.json` (by `src`) maps by position. AnYl after merging main: **15 of 15
   exist, each id as in dev (x434-x445 ...), 0 new** - by name alone it read 3 new + 4 similar.
6. Clips from the full-quality file, OCR coverage check on the sent clip (`workout-verify.py`), crop check. AnYl: all pass.
   New, not yet run: `ve-count.py` on the sent clip - a second person (mirror) is a gate exception.
7. Gate page: one page, exceptions on top with the reason, everything else pre-approved; fits a phone; lists any gap of
   over 20 s between moves that no rest explains (M0nREQKiAdo: 5, incl. the missed LUNGE OPENER OPP.; AnYl: 0).
8. Post stage = `postOne()` in `workout-after.mjs`, dry run `tools/sheets/workout-post-dry.mjs` on results already paid for.
   **AnYl6Nk9GOA, all 13 results: verdict, loop tool and figure flags identical to the first session's**; the flips in 2
   and 12 found at frame 49 and fixed automatically from `edit-raw.mp4`. One difference: `--bridge=auto` put 4 in-between
   frames at the join where the first session used 2 (101 vs 99 frames).
9. **Time per move in the post stage: ~60 s**, not 20 min: ve-count ~20 s, ve-pose-check ~15 s, ve-loop 9-17 s,
   ve-feet ~5.5 s, ve-jumps <1 s, ve-unflip ~7 s when needed. At 4 in parallel, 13 moves are ~4 min.
   So the ~20 min a move the first session saw was not these tools - to find out where it went (see "Remaining").
10. `tools/sheets/equipment.json`: catalogue (bodyweight, mat, dumbbells, BOSU both ways) and pilots (kettlebell,
    bands, balls, medicine ball, pilates ring, TRX), each with its prompt sentence and its own check questions.
11. `tools/sheets/review-kit.mjs`: optional `{post, init}` - buttons save to the server; backwards compatible.

## The swipe mode (Asaf, 17 Dec - for BOTH sessions' review pages)
- `swipeKit(pageKey, videoId, {post, cards, fix, title, version})` in tools/sheets/review-kit.mjs: one card at a time, full width, no sideways
  scroll; card = looping video, name + YouTube, kit + expected price, one line of what was checked; 'כרטיס 7 מתוך 40' on top. Right =
  approved (saved, next); left = 'לא' with quick reasons (SWIPE_REASONS: כיתוב, לולאה לא נסגרת, גוף או ציוד חתוך, ציוד שגוי, מהיר מדי, תנועה
  לא מלאה, יש כבר הדגמה) + free text, 'הבא' saves; up (fix:true, results pages only) = 'התנועה מאושרת, לתקן בלי קרדיטים' with the same
  sheet. Fixed buttons below (מאושר right, לא left, the fix on results pages) and 'חזרה' (undo the last). Every decision is POSTed at once
  (no 'שלח'); reopened, the page takes the server's copy and opens on the first undecided card; the end: counts + 'העתק החלטות'.
  Stored shape unchanged: {} approved, {no, tags, note}, {no, fix, tags, note} -> review-notes.mjs (now keeps reasons + fix,
  notes-reasons.mjs) and pool-add.mjs read it. A swipe never produces; production stays a separate 'להפיק את המנה' on the batch page.
- Gate pages: notes.swipe = true -> gate-page.mjs builds the swipe page (tools/patches/gate-swipe.mjs). L-l100-w1 and -w2 are swipe + pool.
- 'לא' goes back to the process by its reasons: `node tools/sheets/swipe-route.mjs <run> <page>` -> w/route-<page>.json (drop / another range
  or video / clean the caption / local loop fix / read). Ready again -> a new card on the next page with his note (his) and 'מה תוקן' (fixed).
- Tested on a test copy as an iPhone 13 (touch swipes through CDP), L-swipetest t1 + t2 on the review server: right, left with two
  reasons + text, up (fix), 'חזרה', closed and reopened in a fresh context (opened on the first undecided card from the server), end
  screen; review-notes read the note and the reasons back word for word. 0 page errors. Not yet on his phone.

## NOW (27 Dec): session 2 is back, on branch claude/project-thread-pi6yg4 (Asaf's word to start; no credits)
- **In dev on this branch (27 Dec, his lines of 14:14Z, dev only):** x512 barbell suitcase deadlift, x513 cable reverse crunch, x514 Smith upright row, x515 TRX hamstring curl,
  x516 TRX single leg squat, x517 cable Romanian deadlift (the repaired one). All new rows: L-l100-w2/ship-b8/ (make.mjs, then workout-ship.mjs --out). The coordinator brings the branch into main.
  Smith inverted row (gym2:8): rejected twice, final. Smith deadlift: off the list. L-s2-alt3: Bulgarian squat and cable side bend approved as clips; Batch 9: approved by Asaf 27 Dec 18:33Z, ten clips, est. 82 (nine of batch9-send + L-s2-alt4:1 incline press); the COORDINATOR produces it, not this session; line in L-l100-w2/w/decisions-chat-batch9.json. Produced (82 credits, w/runs-batch9.json); ten closed silent loops + trainer clips + cards in L-l100-w2/res-b9/, DECIDED 27 Dec 19:29Z (w/decisions-res-b9.json): eight in dev on this branch only (x337 x191 x146 x133 got their demo; new x518 standing mini band kickback, x519 reverse hyper machine, x520 barbell Bulgarian, x521 cable side bend; ship-b9/); the hanging side knee raise (one side only) and the incline press (pace) rejected: free local repairs in fix-b9/. Merged to main (PR 26). **L-l100-w2/fix-b9/ - all three in dev on his line of 27 Dec 20:03Z (x339, x3, new x522 hanging oblique knee raise; ship-fix-b9/):** sumo RDL (x339), incline press re-timed (x3), hanging side knee raise with BOTH sides (the raw result had them, the first cut dropped one). Tools: L-s1-tools/still-camera.py (cancels a drifting trainer camera), finish-loop.py --frames/--view. Sumo RDL (x339, L-s1-fix4:1) rejected for the moving camera only: L-s2-alt5 (fixed camera) produced by the coordinator on his yes (8 credits, 27 Dec 19:30Z); its loop is in fix-b9/.
- **batch10: DONE, in dev on this branch (his line of 28 Dec 09:04Z, dev only):** x523 TRX Y fly, x524 TRX suspended lunge, x525 barbell reverse lunge, x526 band prone single-leg
  hamstring curl. All new rows (x231 Barbell Lunge steps forward and still has no demo; x143 is with dumbbells): L-l100-w2/ship-b10/, w/decisions-res-b10.json. x505 waits for his answer (fix-x505/).
- **batch14: DONE, in dev (Asaf, 31 Dec 09:21Z):** the single-leg Romanian deadlift with one dumbbell in the opposite hand is x528 (res-b14, ship-b14). ONE_DB in tools/build-workout-templates.mjs now lists x528 and not x152; the shipped templates were not rebuilt.
- **batch15: DONE, in dev (his card of 31 Dec 10:53Z):** the medicine ball slam is x529 (res-b15, ship-b15). Stable gets it with the next release only. The inchworm walkout of batch15-send is not offered.
- **batch16: OFF. PLAE is a refused source from 31 Dec, like OPEX:** no new clips from it. Asaf, 10:54Z: "הבאת את כל הרפרנסים החדשים מסטודיו אחד, וכל הרפרנסים האלה אני לא אוהב כל כך את ההדגמות שלהם". x528 and x529, made from it earlier, stay.
- **refs-b17: decided 31 Dec 13:13Z (decisions-refs-b17.json): eight references approved, the cable chest press is a no. References only, production needs his own yes.** Nine exercises, each with the best clip and a runner-up from different coaches (L-l100-w2/refs-b17/refs.json, links with start and end). Clips: the dumbbell squat is in (b17-1.mp4, one repetition, 3.96 s); seven are missing because YouTube limits this connection on and off (youtube-check.json). One try on 1 Jan 15:36, after a day of rest, was refused too; no further try is planned, the seven need another source or a file from Asaf. Nothing produced.
- **batch18: waiting for his decision.** The dumbbell squat (a weight in each hand), produced once by the coordinator on his card of 2 Jan 05:35Z, 8 credits (w/runs-batch18.json). The closed loop is in L-l100-w2/res-b18: 3.0 s, seam 0.38. Nothing in dev. The duplicate gate names x164, the sumo squat with one dumbbell; say it on the card.
- **batch12: DONE, in dev on this branch (his line of 29 Dec 16:45Z, dev only):** demos for the existing rows x77 push press, x126 farmer's hold (now a kettlebell exercise, steps corrected in 11 languages), x255 side plank hip dips, x356 skaters. w/decisions-res-b12.json. The barbell side bend was produced (10 credits); approved 29 Dec 17:21Z, in dev as the new x527 (ship-b13/, w/decisions-res-b13.json). Stable gets all of these with the next release only.
- **x505: approved 28 Dec 14:08Z, in dev as x505:2.** Stable gets it with the next release only.
- review-kit.mjs: `posters(html, dir)` embeds every video's first frame, and a touch anywhere plays the card on screen. A page of your own passes `dir` (the folder of its videos) to swipeKit, or wraps its html in posters() and adds PLAY_ON_TOUCH.
- **batch12 is DECIDED (Asaf, 28 Dec 13:43Z, w/decisions-chat-batch12.json); the coordinator produces, then the loop stage (result URLs come from it).** Yes: L-s2-nodemo 1 push press, 9 skaters, 8 side plank hip dips, 5 farmer.
  No: rack pull, jumping jacks, Smith row. Open: barbell side bend (its videos did not show on his card). Withheld by the coordinator: weighted dips, band pull-up, kettlebell sumo. When x126 ships, its equipment must match the demo (kettlebells). As prepared: L-l100-w2/batch12-preview/ (nine clips + closest demo + cards.json) and batch12-send/. All nine are library exercises with NO demo today:
  x77 push press, x59 rack pull, x23 weighted dips, x32 band-assisted pull-up, x126 farmer (march in place), x353 jumping jacks, x334 kettlebell sumo deadlift, x255 side plank hip dips, x356 skaters. Run L-s2-nodemo (list s2-nodemo.txt).
  Approved ones get an EX_DEMO entry on the existing row, no new row. No clean clip: x31 weighted pull-up, x222 sled push. L-s2-nodemo:8 was cropped by hand (1300x732+350+240 of clip.mp4): use the file in batch12-send/.
  The 59 library exercises without a demo, sorted (reuse proposals, cardio, open): exercise-sheets/lists/no-demo-28dec.md. Nothing is wired.
- **batch11 was SENT to Asaf with two only: barbell side bend and Smith row.** The Russian twist and the banded squat were dropped by the coordinator (movement already shown). As first prepared: L-l100-w2/batch11-preview/ (four clips + the closest demo of each + cards.json) and batch11-send/.
  gym4b:3 barbell side bend, w1:3 medicine ball Russian twist, gym1:18 Smith row, w1:15 banded squat. The other nine of the 13 are out, each with its reason in cards.json (left_out);
  the pool has no more clean clips: the next batch needs new trainer videos. Two clips were finished by hand, so rebuild-clips.mjs alone does not remake them:
  gym4b:3 = source 63.2-68.5 s + 66.85-67.13 played back (the source fades to white), w1:15 = cropped 3532x1986+0+174 (corner logo). The files in batch11-send/ are the ones to use.
- How batch10 was prepared (27 Dec): L-l100-w2/batch10-preview/ and batch10-send/.
  Six clips were cut again to one whole repetition, or one to each side (L-s1-tools/recut.mjs, then rebuild-clips.mjs); w1:22 was filmed by hand and is steadied (L-s1-tools/steady.py - run it again after any rebuild).
  Left out: fix2:3 (the cable can hardly be seen, seen from behind), gym4b:1 (from behind, stacked plates as a box), w1:16 (hydrants from the side: the opening of the leg is hidden), gym1:18, gym2b:1, gym2c:1, gym4b:3, fix1:3, w1:5, w1:6, w2:2.
- **$TEMP was emptied (~26 Dec):** every yt-* folder, the rbg venv and pose.task were empty shells. Rebuilt: venv (Recreate section), ffmpeg copied into
  $TEMP/fftool, results downloaded from runs.json. A clip is put back at its own path with L-s1-tools/rebuild-clips.mjs <run>:<n>. ffmpeg 9 has no
  -vsync: ve-loop.py now uses -fps_mode. Approved loops are kept in the repo from now on, not only in $TEMP.
- **fix-b7 (decided 27 Dec: gym1:12 in dev, gym2:8 out):** /review/p/L-l100-w2/fix-b7.html (spec L-s1-tools/fix-b7.json, loops in L-l100-w2/fix-b7/).
  - gym1:12: the top cable erased in 89 frames; 0 px changed in the body + handle (lossless frames); seam 1.07. The small ring over the hand stays.
  - gym2:8: the old span and the noted 0.12-1.42 both miss the top (head 44-74, the top is 6-20). The best FULL repetition is frames 8-45 (0.333-1.917 s),
    original frames only, 1.58 s, seam 2.46 - over 1.2, said on the card. No join of two original spans is better either.
  - gym2:22: DROPPED (pool-s1.json, dropped): SORINEX stays, an arm leaves the frame, the full two-sided cycle has a seam of 5.78.
- **batch8 was produced (27 Dec, by the project's coordinator session on Asaf's yes to six clips): 5 of 6, 40 credits net.** Runs and charges in each run's runs.json
  (w/runs-batch8.json). Loops + trainer clips + cards for the phone: L-l100-w2/res-b8-preview/ - decided: all five in dev.
  gym4:7 (landmine lunge) was blocked by the provider's safety system and refunded: not sent again without his word. His four rejections: gym3:2, gym4:2, gym4:6, w2:9.
  - Loops now: L-s1-tools/finish-loop.py cuts them from the model's own frames at 22 fps (ve-loop --target slows with interpolated frames, which he does not want), silent.
    The raw results carry a music track: never commit one. The model cannot draw a lying head's chin: the sliver beside it is erased there (--chin/--head).
- **Phone previews:** the keyed pages do not open on Asaf's phone. Each page's videos + cards.json go to a <page>-preview/ folder beside the run.
- **Replacement videos:** eight of the nine approved as clips (relayed, w/decisions-replace-relayed.json in L-s2-alt1), in the pools with replaced_by on the old ones; the
  incline bench rejected (angle). L-s2-alt3 = incline bench, Bulgarian squat with a barbell, Smith deadlift, cable side bend: clips being cut, then a preview folder.

## איפה עצרנו - LANDING MODE (Asaf, 18 Dec evening: away for a few days; nothing new starts)
Nothing runs: no production, no preparation, no background job of this session. No page of this session waits for him.

**dev vs stable (origin/main, 18 Dec):** dev/index.html EX_DEMO = 440 demos (435 before res-b7); index.html (stable) = 397 demos
(stable/assets/exdemo holds 398 mp4). dev is ahead by 38 demos plus everything else in dev - one release carries ALL of dev.
Release tonight did NOT happen: it needs his explicit yes to the `./release.sh` dry-run list, in the same conversation.

**Approved clips waiting in the pools (not produced):**
- pool-s1.json (exercise-sheets/lists): 26 - barbell 9, machine 6, cable 5, barbell+bench 3, machine+bench 1, barbell+box 1, machine+box 1.
- l100-pool.json (exercise-sheets): 22 - trx 5, band-mini 4, pullup-bar 4, medicine-ball+wall 2, medicine-ball 1, dumbbell-pair 1,
  box 1, barbell+box 1, barbell 1, barbell+bench 1, mat 1.
- Gym prep (session 1) is paused by Asaf until the sound and the demos are ready.

**Open, by name:**
1. res-b7 (his send 18:34:45Z, w/decisions-res-b7.json; the same line relayed by session 1): APPROVED for dev with tags and
   pattern - L-s1-gym1:20 'דחיקת אגן במכונה', L-s1-gym2:2 'סקוואט קדמי בפולי', L-s1-gym2:7 "סקוואט קדמי בסמית'",
   L-s1-gym2b:5 'פשיטת גב במכונה, בישיבה', L-l100-w2:33 'לחיצת חזה באחיזה צרה' (x116 is the name match - check dups first).
   IN DEV 18 Dec ~21:30 (his word: the release first, landing after): x160, x116 (demos), x509 x510 x511 (new rows, tags +
   pattern); all five play 540x540 (dev-check); dev = 440 demos. RELEASE-from-pipeline.md updated (it also lacked x507, x508,
   x180, the res-b6 seven and the 16 Dec seam fixes - added). Session 1 told; it runs the checks, the dry run and --go on his yes.
2. Local fixes, no credits (session 1 took them on 18 Dec; landing mode may have held them - ask session 1 / its STATUS.md):
   - L-s1-gym1:12 'דדליפט רומני בפולי' - erase the top cable only, body and handle untouched; card before/after VIDEOS, after the release.
   - L-s1-gym2:8 "חתירה הפוכה בסמית'" and L-s1-gym2:22 'פשיטת גב עם סיבוב ב-GHD' - 'movement not full': cut a full repetition from
     the result if one exists; if none, NOT produced again. 22 also has SORINEX twice on the frame + a second machine.
   - Files: $TEMP/yt-<run>/w/p<n>/ (edit.mp4, edit-raw.mp4, loop.mp4, loop.json); jobs 823a36fe, ca29d68c, 499736c5.
3. Set aside: L-s1-gym2:10 (reverse hyper machine) - sent clip still shows its caption + the Gym 66 logo; notes.wait[10] stays;
   session 1 re-cuts after his yes on L-s1-audit/fix. 08-clips.json of L-s1-gym3, gym4, gym4b, fix1-3 was only local; session 1 committed it in 2d91ac4 (main).
   Out of batch7 for writing in the clip: w2:32, gym1:18, gym2c:1, gym2c:3, gym1c:1; gym2:16 is OPEX (refused channel).
4. AFTER THE FLIGHT (below): the recolour of the ~198 November demos with the zero-pixel body/reflection proof.
5. x28 alias (from the 11 Dec duplicates triage) still waits.

**Known tool faults:**
- workout.mjs keeps only the LAST --job/--result of one call: record ONE item per call.
- workout.mjs --decide/--result throws without REVIEW_BASE/REVIEW_KEY in the env.
- The post's products stage republishes <run>/products.html every time: void it after (void-page.mjs ... --why).
- batch-page.mjs reads notes.balance, which goes stale: set it from `balance` before building.
- results-swipe.mjs shows YouTube titles for s1 runs: pass Hebrew names as `he` in --checks.
- Pose check: arms hidden by a pad read as 'angle' fails; the floor reflection reads as a second figure (multi_pose). Look by eye.
- Test folders L-swipetest, L-zz-cfs, L-zz-sc and L-l100-w2/w/kbtest.json were MOVED (not deleted) to $TEMP/parked-untracked-18dec so git status is clean.
- A `nohup ... &` from the Bash tool dies when the call ends: use run_in_background.
- The cover in 08-clips can hide only a corner while the caption stays (gym2:10) - batch-page refuses text unless notes.cover.

**Credits:** balance 828.29 (Higgsfield `balance`, 18 Dec ~19:00). Today 208 (batch7 64).

**First step when he is back:** check that tonight's release ran (session 1 STATUS.md / git log of index.html). If it did:
after a --go restore stable exercises AND workouts.json if any were held back (memory dev-ahead-of-stable). If it did not: `./release.sh`
dry run, the FULL list to him, --go only on his yes in that conversation. Then the open items above, one at a time.

## AFTER THE FLIGHT - a task Asaf set (18 Dec, fix-b3 'old-amber' rejected, chat)
- The ~198 November demos (ids < x380, list in $TEMP/eqaudit/audit.json; rebuild with the audit script in the 18 Dec entry) keep
  their amber equipment FOR NOW. Later: a local recolour that PROVES no pixel of the body or of its reflection changed (diff the
  body mask + the floor reflection region, before vs after, must be 0). Only what passes enters dev; everything else comes to
  him as a card with a video before and a video after. Run it at night, only when no preparation is running (heavy steps rule).
- Black dumbbells and kettlebell: fine as they are (Asaf).

## NOW (18 Dec, ~19:10): batch7 PRODUCED (8 of 9, 64 credits, 0 failed); results page res-b7 waits for his swipes
- Page: /review/p/L-l100-w2/res-b7.html (8 cards, 'העתק החלטה'; iPhone walk 390, no errors). Products pages of gym1, gym2,
  gym2b, l100-w2 were republished by the post and are VOID -> res-b7.
- By eye (his four checks): 7 pass. gym2:22 FAILS 'no writing' (SORINEX twice on the frame + a second machine). gym1:12 has a
  double cable (top + bottom pulley; hers is one low cable), seam 1.47. gym1:20 auto-fail 'angle 65' = hidden arms, motion right.
  gym2:7 small '67' on the frame (as hers); gym2:8 yellow collars (as hers); gym2b:5 the machine's icon sticker (as hers).
- Jobs: gym1 12 823a36fe, 20 ae8da8a5; gym2 2 4dc9a5e8, 7 cd402d52, 8 ca29d68c (floor ref), 22 499736c5; gym2b 5 f27acc60;
  w2 33 3832e3e8. Pools marked produced 'batch7 2026-12-18'.
- TOOL TRAP: workout.mjs keeps only the LAST --job/--result in one call - record one item per call.
- Session 1 told: gym2:10 needs a re-cut (caption + Gym 66 logo); gym3/gym4/fix lack 08-clips.json. They do it after his yes
  on L-s1-audit/fix; gym prep is paused by Asaf until sound and demos are ready.

## Earlier (18 Dec, ~18:20): batch7 producing (8 of 9; gym2:10 held - caption in the sent clip); fix-b3 done
- fix-b3 (his send 16:09:17Z + chat): w2-5 -> x508 'סקוואט ב-TRX' new row (L-l100-w2/w/library.json, res-b2's rows in
  library-res-b2.json), x180 Smith calf raise with the ORIGINAL loop (his note: not the recoloured one); old-amber rejected.
  TRX promoted to catalog (his word); barbell, bench, cable, machine promoted too (the pilot report, batch7 is built on them).
- batch7 (his click 16:08:27Z = his chat): notes posture/pos/machine/hold written for gym1 12, 20; gym2 2, 7, 8, 22; w2 33.
  11-prod of batch6 / batch2 kept as 11-prod-batch6.json / 11-prod-batch2.json, 10-decide likewise.

## Earlier (18 Dec, ~17:15): his res-b6 + fix-b2 decisions done; fix-b3 (3 cards, no credits) and batch7 (9 clips, ~72) wait for him
- Into dev (8ded200, dev-check: all 8 play): x132 x258 x328 x314 x347 x138 (res-b6), x357 (w2-41 at 1.5 s), x507 = NEW row
  'בעיטת חמור עם גומייה' (w1-17, lilac band; x450 is the forearms one and holds the alias 'בעיטת חמור בגומייה').
  L-l100-w1/w/library.json = x507 (+ extra_demo); res2's x504 rows kept in library-res2.json.
- His rule (18 Dec): only the body is amber. tools/patches/equip-not-amber.mjs (reverses byte for byte): BASE sentence, a `colour`
  + clause on all 21 kinds of equipment.json (steel frames/bars metal grey; proven black dumbbells/kettlebell and the BOSU kept), the
  question 'אין ציוד בצבע הדמות' in every kind's check; two kinds in one move say the clause once.
- w2-5 re-produced at his yes (3a20c746, 8 credits, balance 892.29): pass, loop r 0.78. Run in a COPY ($TEMP/w25re/w, decide.produce=[5])
  - the real run's 11-prod/post-items untouched; old result kept in $TEMP/yt-L-l100-w2/w/p5-r1-orig. The copy re-published
  L-l100-w2/products.html twice: voided both times (void-products.json) - a --out copy still publishes, remember it.
- gym1d-2 Smith recoloured locally ($TEMP/g1d2fix/recolor.py: rembg u2net_human_seg mask per frame, the plate found as a
  recurring Hough circle, steel grey outside the body). gym1c-3: a camera-angle CUT at 2 s, not a flip -> not re-produced; the
  products page now says flip / angle change in words.
- Audit of all 254 dev demos with equipment ($TEMP/eqaudit/audit.json + contact sheets): almost every November demo (198 ids < x380)
  draws its equipment amber; December ones are right. ~4 min local per demo -> asked on fix-b3 (old-amber) before 13 h of work.
- batch7: gym2b:5, w2:33, gym1:12, 20, gym2:10, 2, 7, 22, 8. Out: gym2:16 (OPEX), w2:32 / gym1:18 / gym2c:1, 3 / gym1c:1 (writing in
  the clip, needs a cover), gym3/gym4/gym4b/fix* (no 08-clips.json in the repo - session 1's). notes.balance fixed to 892.29.

## Earlier (18 Dec, ~15:40): batch 6 results page res-b6 waits for his swipes (L-l100-w2/res-b6.html, 8 cards)
- Posts: gym2 11 fail (the pendulum machine came out amber, not black), 17 pass, 23 pass, 24 pass (figures FLAG: one figure seen). After his swipes: review-notes.mjs L-l100-w2 res-b6, ship per s1 run.

## Earlier (18 Dec, ~14:55): batch 6 PRODUCED (8 of 10, 64 credits, balance 900.29)
- His chat 'לחצתי להפיק את המנה במנה 6' = the approval; the server click (12:09:54Z) matches it (w/decisions-batch6.json, -chat-batch6.json).
- Produced (Higgsfield kling_4_0_flash, 8 each): gym1d:2 d4697d6e (post: 'fail' = angle 174, a false flag on an upright calf raise),
  gym1b:2 1e7cec69 (pass, figures FLAG - look), gym1c:3 0236fb02 (FAIL: the model cut at 2 s, camera jumps; maybe one rep in 0-2 s),
  gym1:5 3b434893 (pass), gym2:11 458846fb, 17 28f90802, 23 da96bf9d, 24 547f64d3 (posts running: task in this session; when they
  finish: a batch results page with the three buttons, 'העתק החלטה' included).
- Held back: gym1:8 (OPEX on the wall: the box reaches the top of her head when she stands; blue bar bottom-left) and gym2b:5 (HAMMER).
  Session 1 is re-cutting both with covers (fb0ad74); warned about the head. A re-cut is >15 min prep: production of these two only
  after his word.
- Review pages, both sessions (his 18 Dec rule, CLAUDE.md 'A line he pastes in chat is his click'): 'העתק החלטה' everywhere
  (tools/patches/review-copy-void.mjs, reverses byte for byte), voidBlock + tools/sheets/void-page.mjs; voided: L-l100-w2 batch3/4/5,
  L-opex-puregym reprep-probe (w/void-*.json). workout-after: notes.hold[n] may be {kind: text}.

## Earlier (18 Dec, ~14:50): batch 6 (10 gym clips) waits for his click; batches 3, 4, 5 are VOID
- Session 1 marks duplicates as item.dup {of, why} in both pools (8c16c12); an approved clip is judged by dup, never by family-check OUT. x328 is back (barbell+band = another kit). Pool-s1 = 40 (7c12115).
- Batch 6: L-l100-w2/batch6.html - the ten of batch 4, ~80 credits.

## Earlier (18 Dec, ~14:30): batch 5
- His rule (18 Dec): before every batch read the 'duplicate' marks; never a marked clip; two clips of the same exercise on the same kit = stop and ask.
  batch-page.mjs does it (tools/patches/batch-dups.mjs): pool dup/duplicate/כפול marks + session 1's family-check.mjs (OUT) + same family+kit / same id in the batch.
  It refused the old batch 4 (L-s1-gym2:17 x328 = sumo deadlift on a barbell, as x335 and L-l100-w2 26).
- Batch 5: L-l100-w2/batch5.html, 9 clips, ~72 credits - batch 4 without x328.
- pool-s1.json holds 26 (none produced); gym3/gym4/gym4b have no saved decisions in the repo yet - his ~40 wait on session 1 saving them.

## Earlier (18 Dec, ~13:30): batch 4 page (10 gym clips from pool-s1) waits for his click; session 1's five tool faults fixed
- Batch 4: L-l100-w2/batch4.html, ~80 credits, 2 per new kit: barbell x339 (gym1:8), x328 (gym2:17); bench x347 (gym2:24), x314 (gym2:23);
  cable x258 (gym1:5), gym1c:3; Smith x132 (gym1b:2), x180 (gym1d:2); machine gym2b:5, x138 (gym2:11). x138 and x314 covered + re-cut
  (self-check passes). Batch 3 is VOID - do not run decide on L-l100-w2 for batch3. After his click: posture/hold/pilot/ref per run, then decide per run.
- Tool fixes (his message 18 Dec, from session 1), each proven on the case that failed and one that worked:
  1. workout-range.py: the pose r only from frames really read (>=80% read, >=8 pairs), else the pixel r. L-s1-gym1e 1: 1,463,070 -> 1.26 (pixels), posture floor; L-l100-w2 39 unchanged (0.49, pose).
  2. workout-range.py: the real reason. L-s1-gym2 3: 'the camera moves (0.6%/s)'; L-l100-w2 2 (still camera): 'nothing repeats'; a 1.2 s window still 'window too short'.
  3. cover-from-scan.mjs: the frame size from 01-download (never crop+offset) and the clip's own OCR too. L-s1-gym2 5 Concept2: 0.789 -> 0.672 (hand cover 0.668); L-l100-w1 4, 15 (edge crops) identical.
  4+5. manual-range.mjs: a hand range (notes.range) always wins, read by workout.mjs and self-check.mjs. Test copy of L-s1-gym2: 3 loses 'אין חזרה שלמה', 22's bad auto range (r 2.46) replaced by the hand one; the other 22 items identical.
- gate-page.mjs: notes.family[n] first on the card, bold on amber (session 1's request).

## Earlier (18 Dec, ~11:20): res-b2 decided - 5 in dev; batch 3 page and the fix-card page wait for his clicks
- His res-b2 (w/decisions-res-b2.json + -chat-res-b2.json): 1, 4, 19, 31, 39 into dev - shipped 2f578b4 (x505 Scapular Pull-Up, x506 TRX Chest Press new; demos for x117, x11, x355), all play in dev.
- Catalog (tools/sheets/equipment.json): long band + mini-band = matte pale lilac, in the sentence, + check 'הגומייה בצבע שנקבע ונבדלת מהגוף'; TRX = both straps from one anchor above the head, seen whole up to it, + check. No TRX in batches until he approves the TRX fix.
- Batch 3 page: L-l100-w2/batch3.html - 5 clips (~40 cr): w2 3 + session 1's gym pilots x5, x339, x258, x132 (pool-s1.json). After his click: posture/hold/pilot/ref in the s1 runs' notes, then `node tools/sheets/workout.mjs <run> --list=... --from=decide --decide` per run.
- Fix page: L-l100-w2/fix-b2.html (w/fix-b2.json) - 41 sped up (1.5 / 2.0 s), w1 17 partial lilac paint + re-produce (default no), w2 5 re-produce (default no), band audit (x169 body-coloured).
- 42 not produced again (no answer). OPEX Fitness is a refused channel from 18 Dec (session 1): no new clips from it.

## Earlier (18 Dec, ~04:00): batch 2 produced; results page res-b2 waits for his swipes

- His press 22:11Z; 9 videos, 72 credits, balance 965.79. Pilots: pull-up bar 1, TRX 4+5, dip bars 19, long band 42 + w1 17.
- res-b2 (L-l100-w2/res-b2.html, ?k= in chat only): 8 cards - w2 1,4,5,19,31,39,41 + w1-17. results-swipe.mjs takes <run:n> (results-multirun.mjs, reverses byte for byte).
  After his swipes: review-notes.mjs L-l100-w2 res-b2, then ship per run: w2 approved into 14-ship.json + library.json (rows x30-style ids for x117/x11/x355/x357 rows exist already - those get EX_DEMO only), w1-17 into L-l100-w1.
- 42 failed the posture check (camera turned to profile; my floor reference is a side view). notes.local_try[42] closed:false - a re-run waits for his word, with figure-standing.png and "Seated on the floor facing the camera".
- Posts took ~20 min each on this machine; the 2 h background limit killed the chain once - resume per item.
- Fix-card lists ready: exercise-sheets/lists/l100-w2b.txt (15) and l100-w1c.txt (6) - next heavy step after his swipes.

## Earlier (17 Dec, ~23:40): batch 2 page waits for his press - nothing produced

- x504 (move 20, the local loop with her posture) in dev at his res2 yes (0b0e03c); RELEASE-from-pipeline.md has x501-x504. Mini-band pilot passed.
- Batch 2 page: L-l100-w2/batch2.html (link with ?k= in chat only). 9 clips, ~72 credits, balance 1038.54: w2 1,4,5,19,31,39,41,42 + w1 17.
  batch-page.mjs now takes <run:n> (tools/patches/batch-multirun.mjs, reverses byte for byte); each run got its own notes.decide_from
  pointing at this one page, so after his click: `workout.mjs --list=exercise-sheets/lists/l100-w2.txt --from=decide --decide` and the same for l100-w1.txt.
- Covers: w2 1 (OPEX), 42 (two-line caption, by hand - the scan box hit only its middle), 39 fill (drawing panel); w1 17 (S graphic). as_is 4 (kettlebells read RRR), 5 (shirt).
- Out: w2 26 and w1 18 - OPEX X behind the head, no cover possible. w1 17 is a LONG band (kinds band-long), not mini.
- The 10th: only TRX 9/10/13 pass, TRX is at its cap of 2 - asked him.
- Next while he decides: the w1b/w2b fix cards from $TEMP/l100/alt2-search.json, then wave 3. Session 1 (gym prep) claims exercise-sheets/lists/claims-s1.txt - never take those.

## Earlier (17 Dec, ~21:40): res1 decided (his 18:25), the posture check fixed, the self-check built - L-100 continues
- **Shipped to dev (34827ad)**: x501 Medicine Ball Woodchop (8), x502 Medicine Ball Lateral Lunge (12), x503 Banded Plank Jacks (21),
  with his tags/pattern (library.json by a sub-agent, checked by workout-ship.mjs). The library learned מיני-בנד as equipment
  (tools/patches/equip-miniband.mjs). Stable untouched. Pilot: medicine ball passed; mini-band passed on 21 -> STANDING ONLY until understood.
- **20 'לא' (his note: our figure collapses into its own shoulder while she is upright)**: why it passed - ve-pose-check compared six
  moments and the trunk LINE (her 18-20 deg, ours 8-9, limit 25); nothing measured how high the shoulders stand above the floor. And the
  cause before the model: MY posture sentence ("hips lifted, both legs straight", band at the ankles) did not match her (propped on a
  straight arm, bottom knee bent, band at the knees), with the standing reference. The result's FIRST 2 s were collapsed, from 2.0 s it
  sat exactly like her; best-rep took candidate 1 (collapsed). Local: candidate 2 (2.17-3.67, best-rep r 0.37) has the right posture ->
  $TEMP/yt-L-l100-w1/w/p20/loop2.mp4, a card for his eye, no credits.
- **The check, fixed**: tools/patches/pose-posture.mjs (ve-pose-check.py test 5: shoulders' height above the floor / body length, and the
  trunk, along EVERY frame of the LOOP's window, a HELD run over the limit fails: height 0.15 x 3 frames, trunk 12 deg x 6 frames, the
  result's own value steady) + post-posture.mjs (workout-after: the loop is the first best-rep candidate that passes posture AND closes;
  a ball/BOSU under the body -> eye) + post-dry-full.mjs (the dry post tool passes reps_sent etc.). All reverse byte for byte.
  Proof on 47 earlier results ($TEMP/l100/chk/posture-all3.txt): 20 fails (14 frames, 0.36); 8/12/21 pass posture (8 still fails the
  OLD angle test, approved by eye); opex 18 and swissball 1 (not approved) fail; the two over a ball go to the eye.
- **The self-check** (his 18:23): tools/sheets/self-check.mjs <run> [--write] - measures + a recorded look per card (notes.eye, refuses
  without it); held cards are off the swipe page (selfcheck-gate.mjs). w1b: 9 of 10 held -> NOT sent; 1/5/7/10 clean by eye (1: box
  logo covered; 10: no range closes <= 1.2). Alternatives searched for w1b's 7 + w2's 17 ($TEMP/l100/alt2-search.json).
  tools/sheets/cover-from-scan.mjs <run> <n> [--write]: scan boxes -> source covers, refused on the body.
- **Next batch** (his: only after the check is proven; 10 from the pool, medicine ball first, mini-band standing only): the remaining
  medicine-ball clips all fail the self-check (3: TOORX behind the feet; 5/6: the ball at the frame edge) -> alternatives; mini-band standing:
  15 caption crosses the feet, 18 covered (reclip pending: workout.mjs --list=exercise-sheets/lists/l100-w1.txt --reclip=18 --from=clips --to=clips).
  Passing by eye: w2 4, 5 (TRX pilots), 41; w2 26 and 39 need covers (OPEX, a runner drawing - the scan missed both).
  **Balance 43.79 allows 2 productions (stop under 20)** - 10 needs credits: his call.
- w2 12 (TRX Face Pull) out: never shown before wave 2 (checked every run); 29 Pendlay Row: x43 was approved then held back by him 17 Nov,
  tile shows x41 - other exercise, same barbell -> back to him with that explanation.

## Earlier (17 Dec, ~19:20): L-100 - prepare all four waves to the gate, then produce in batches (Asaf's plan, chat 17 Dec; memory l100-plan)
- **The plan**: every wave goes to its gate page without waiting for him. What he approves there ('לאשר את הקטע') is an approved clip in
  exercise-sheets/l100-pool.json (tools/sheets/pool-add.mjs <run>, from his saved clicks only). Production in batches of 5-10, only from
  the pool, each on his click 'להפיק את המנה' with the exercises, the sum and the balance at the top. Pilots first, 2 per new kind, in his
  order: medicine ball, mini-band, TRX, foam roller, sliders, pilates ring, chair, jump rope, dip bars, roman chair. 2 in parallel, price
  check each; a kind failing twice in a row leaves the batches; balance under 20 -> stop and report.
- **Pool pages**: notes.pool = true -> gate-page.mjs speaks approval, not production (tools/patches/gate-pool.mjs, reverses byte for byte).
- **Batch 1 PRODUCED (his press 16:30:47Z, decisions-batch1.json), 32 credits, balance 43.79.** Results page in cards
  res1 (tools/sheets/results-swipe.mjs; right 'להכניס ל-dev', left 'לא', up 'לתקן בלי קרדיטים' - swipe-yes-label.mjs): 12 side lunge
  clean; 8 wood chop - the ball smears in one frame, pose check fail; 20 and 21 - the mini-band in the wrong place both times (a strip
  to the floor; a belt on the hips) -> **mini-band out of the next batches** (his rule: a kind failing twice in a row) until its
  sentence changes. Medicine ball passed on 12. No text in any frame of the four loops (text-scan on loop.mp4).
  Production is by hand: media_upload + hf-upload.mjs + media_confirm, estimate (roles video_references / image_references), generate
  from the quote_ref, `--job=n:id`, then `--result=n:url` ONE per call (two flags = only the last is read).
- **Wave 2** L-l100-w2: AT THE GATE, 43 cards, ~312 credits vs 43.79, every card walked as an iPhone (videos load). Waiting for his swipes.
- **Wave 1** L-l100-w1: HIS SWIPES 15:28 (decisions-gate.json + decisions-chat-1528.json). 12 approved -> exercise-sheets/l100-pool.json
  (3,5,6,8,12 medicine ball; 15-18,20-22 mini-band). **Batch 1 = pilot 8, 12, 20, 21, ~32 of 75.79, page batch1 waits for his press**
  (tools/sheets/batch-page.mjs; notes.decide_from -> batch1). After his press: `node tools/sheets/workout.mjs --list=exercise-sheets/lists/l100-w1.txt --from=decide --decide`
  (prod refuses while notes miss anything - fix notes, never spend around it). 15 and 18 carry writing: cover before a batch.
  Page faults 7/13/14 = no range (she travels) -> a 261-byte fallback mp4 = black: gate-swipe-fix2.mjs (fallback inside the move, a
  video under 20 KB is shown as words) + manual-range.mjs (notes.range). 'יש כבר הדגמה' on 7/9/13 was wrong - other equipment (fix2).
- **Wave 1b** L-l100-w1b: the 10 returning cards (list l100-w1b.txt, notes with his_note + fixed per card, gate-swipe-his.mjs): 4
  alternative videos (1 slam, 10 squat-press, 11 sit-up, 19 seated abduction), 2/4 captions covered or cut out, 7/13/14 ranges by hand,
  9 = V-up WITH a ball vs x198 without: a separate exercise. Runs to the gate after wave 2 (one heavy step at a time); then walk every
  card as an iPhone (video readyState, size > 20 KB) before the link goes to him.
- **Wave 2** L-l100-w2 (pull-up bar 53-55, TRX 56-66, part A 30 library rows without a demo, 44 items): list and notes ready; runs after
  wave 1 (heavy steps one at a time). Kinds added: pullup-bar, box, dip-bars, roman-chair (pilot), LIBKIT in workout-dups (l100-kit2.mjs).
- **Waves 3-4**: searches running ($TEMP/l100/w3-search.json, w4-search.json); catalogue kinds for the foam roller (light, whole
  cylinder), sliders, chair, jump rope still to write.
- **The app's picker** has mini-band, sliders, chair (f6675a0, dev); the foam roller is 'רולר', the pilates ring 'טבעת פילאטיס', the jump rope 'חבל קפיצה'.
- Waiting on him from before: sb5 (dead bug alternative, 'להפיק (כ-8 קרדיטים)'); porcelain pictures for the three new picker items (credits).

## Earlier (17 Dec, ~12:45): L-swissball page sb5 - the dead bug alternative, waiting for his click (his sb4 send 10:24:49Z + chat 11:25; w/decisions-sb4.json, -chat-sb4.json)
- In dev (43b55db, main), no credits: x499 plank circles (5, native loop), x500 dumbbell press and fly (a12: the produced demo as is,
  97 frames, square.py only), x491 / x492 replaced in place by the recoloured ball (ve-replace, EX_DEMO 2). dev-check: all eleven
  ball demos (x345, x491-x500) decode at 540x540. RELEASE-from-pipeline.md has the ball list.
- Dead bug: run L-swissball-alt4 (lists/swissball-alt4.txt, V9vHOx3Q8wM; four others rejected, reasons in its notes), free stages to
  the gate, --no-publish. Clip 6.39-10.47 (one full cycle, both sides measured), caption check 0, ends r 1.35. Page
  review/p/L-swissball/sb5.html ('להפיק (כ-8 קרדיטים)' / 'לא להפיק', default no); decide_from page sb5, map d1 -> 1.
  On his yes: node tools/sheets/workout.mjs --list=exercise-sheets/lists/swissball-alt4.txt --from=decide (price check first).

## Earlier (17 Dec, ~12:30): L-swissball page sb4 - his send 10:24:49Z (his sb3 send 09:46:26Z + chat 10:48; w/decisions-sb3.json, -chat-sb3.json)
- His working rules from 10:48 (memory act-on-clear-decisions): a clear decision runs at once, no page between; ask only for
  credits he did not approve or an equipment change; a clear question -> my recommendation, done, one sentence in the report;
  prepare the next list's first page while productions run (none open: lists/ has nothing after swissball); one page per round.
- In dev (30e240d, main): x493 crunch (4), x494 push-up to pike (9), x495 feet-on-ball plank (10, the FLUX still as it is, his
  word; gif.mjs still), x496 dumbbell chest press (alt 1), x345 pike gets its first demo (alt 3), x497 rollout (alt 5), x498 back
  extension (alt2 1). Native-frame loops -> square.py 540. library.json rows (11 languages, tags) via $TEMP/x167g/sb3-library.mjs;
  L-swissball ships through extra_demo (its 11-prod now holds only 5). dev-check: all decode at 540x540.
- Produced, 16 credits (transactions; today 97.5, balance 75.79): 5 plank circles (instead of stir the pot, a3 not produced;
  job 8c1e54b2) and a12 press + fly (alt3 1, job 88623cee; notes.moving added - its range was measured by hand).
  5: native loop 0-50, seam 0.91, 2.88 s, pass. a12: NO native closure (best seam 2.74 > 1.2: the result is 4 s, her rep 4.56),
  the tool's bridge loop r 5.07 - on sb4 with a separate 'produce again' (8) item, my recommendation.
- x491 / x492 ball recoloured locally ($TEMP/recol: track.py = Hough on the edge around the last circle, x492 on a x6-stretched
  image; recolour.py = lit sphere in the catalogue blue + the glow screened on; FLOOR 45 for x491, 25 for x492). Measured:
  0 pixels changed outside the ball, 0 on the figure inside it. Before/after on sb4 (c7, c13); replaces dev only on his yes.
- Dead bug mirror (x476's mirror-loop way): NOT allowed by his condition - the camera is side-on, so in the mirror the head goes
  from ~130 to ~410 of 540 px and the ball from ~220 to ~320. On sb4 with the picture; I recommend an alternative video.
- Page review/p/L-swissball/sb4.html (builder $TEMP/x167g/sb4page.mjs, media $TEMP/sb4-page); live check: 10/10 videos, 13 buttons.

## Earlier (17 Dec, ~11:30): L-swissball page sb3 - his send 09:46:26Z (his sb2 send 08:15:41Z + chat; w/decisions-sb2.json, -chat-sb2.json)
- Page review/p/L-swissball/sb3.html (builder $TEMP/x167g/sb3page.mjs, media $TEMP/sb3-page). Defaults 'לא להכניס' / 'לא להפיק'.
- In dev (e97fb6d, main): x491 = 7 hamstring curl, x492 = 13 wall squat - native-frame loops, then $TEMP/x167g/square.py (the
  loop tool's own crop to 540x540, fps 24 by repeating frames, no minterpolate). Tags in library.json; patterns.json rerun.
- Produced this round, 49.5 credits (transactions; balance 91.79; local day 17 Dec 81.5): 4, 9 (runs.json), alt 1 chest press,
  3 pike, 5 rollout (L-swissball-alt/runs.json), alt2 1 back extension (posture fixed first: legs long, toes on the floor),
  10 plank still FLUX 1.5 (h10 in $TEMP/yt-L-swissball/w) - STUCK at the gate (face, opaque, unclear shape under the shorts).
  Every result checked frame by frame: no text, pale-blue ball (alt 1 came out mint), no extra limb. Loops: native frames,
  $TEMP/x167g/native-loops.mjs (+ native-seam.py: range searched anywhere in the clip by seam, then loop-check must pass) -
  $TEMP/x167g/native-loops.json. Results on sb3 with three buttons: 4, 9, a2, a6, a11, a8.
- Questions on sb3: 1 dead bug (only a one-side loop is clean; his rule - stopped, picture), re13 / re7 (black balls, made before
  the colour rule; I recommend 13 again with a lighter wall), a3 vs 5 (the same exercise; I recommend a3 only), a12 (12's
  alternative: sba216C-qrE, same channel, both arms, range 9.18-13.74 measured by hand, r 1.04; run L-swissball-alt3, list
  swissball-alt3.txt; BV-Pn7C8vjA and 7gFGtVidh0c rejected), p10 retry (I recommend no).
- Ball colour rule (Asaf, sb2): equipment.json ball-large = one matte pale sky blue, plain, with the check question; promoted.
- decide_from (tools/patches/decide-from.mjs): an alternatives run reads its gate clicks from the page that showed it (map).

## Earlier (17 Dec, ~10:15): L-swissball page sb2 - his send 08:15:41Z (w/decisions-sb2.json)
- Page review/p/L-swissball/sb2.html (builder $TEMP/x167g/sb2page.mjs, media in $TEMP/sb-page). Every item defaults to 'לא להפיק'.
- Pilot produced 07:02-07:12 UTC, 24 credits: 7 and 13 pass (loops from native frames only: L7 42 frames 3.6 s seam 0.33,
  L13 32 frames 2.0 s seam 0.99 - in $TEMP/yt-L-swissball/w/L7, L13; three buttons each). 13: the wall is invisible (same dark
  as the floor) - said on the page, no new production offered. 1 failed: a third leg near frame 90; no local closure (one side
  only, seam 2.98) - 'להפיק מחדש' offered with two cycles + 'exactly two legs'.
- 4, 5, 9: one button 'להפיק את 4, 5, 9 (כ-24)' = his approval of the pilot = `--promote` of ball-large. Not before the click.
- NEW RULE (Asaf 07:57, in the skill, step 3): a move that fails the gate gets 2-3 alternative videos I search myself; the best
  runs through the same pipeline free and shows beside the original with its link, one sentence on the difference, and what
  else was searched. Here: lists swissball-alt.txt (run L-swissball-alt: 1=2 chest press jTNeCpgtquk, 2=3 stir the pot
  IfOtFv6zz8I, 3=6 pike x345 63vm11vzVX4, 5=11 rollout -deGqrlnCzU) and swissball-alt2.txt (L-swissball-alt2: 1=8 back
  extension TizvV0WRALA; the first candidate WUH5DpfhtJU closes no range, r 2.71). Notes per run in w/notes.json (replaces,
  kinds, cover/fill, as_is). Alt 1's 'Fitball' is not read as a ball by dups-ball (match said x7 chest press machine) - kinds by hand.
- 12 cleaned free: notes.from 6.8 (after the caption), reps 1, cover on the NORTHERN LIGHTS logo; scan 0 letters. For 0.25 s
  the dumbbell touches the cover's top edge and the cover draws a dark streak under it - shown on the page.
- 10 plank: one still from 7 s ($TEMP/sb-page/p10-src.jpg), ~1.5 credits, button on the page.
- review-notes.mjs read 'name: link' list lines as ids (bad links in decisions-gate.json) - fixed, tools/patches/notes-list-link.mjs.
- Credits 17 Dec by transactions: 8 (00:07) + 24 (pilot) = 32; balance 141.29.

## Earlier (17 Dec, 02:10): L-swissball gate page - his click 06:56 (w/decisions-gate.json)
- List exercise-sheets/lists/swissball.txt (13 links), run dir exercise-sheets/workouts/L-swissball/w, page review/p/L-swissball/gate.html.
- Everything found by eye is in w/notes.json, in words (except/cleaned/show/pilot_why/tags) - none of it is his decision.
- Pilot by ball position: 7 (under the legs), 1 (between hands and knees), 13 (between the back and the WALL) - 24 credits. Under
  the back has no clean video (4 trouser text, 2 caption over the ball, 12 caption at the shoe + logo on the ball).
- 6 Swiss Ball Pikes = x345 (no demo) -> status 'target', the demo goes to x345. Blocked on the wall text beside her hips: delogo
  left stripes (w/text-tried-6.jpg); the fix is a NEW erase tool (replace only light letter pixels in the box) - asked him, not built.
- Exceptions with a reason + recommendation: 2, 3, 4, 5, 6, 8, 9, 10, 11, 12.
- Tool changes (each a reversible patch, reversal checked byte for byte; test-libmatch.mjs on L-opex: same 5/5):
  tools/patches/dups-ball.mjs (ball names = equipment; 'target'; 'near' = ball vs floor/bench, produced as new; leg curl != curl),
  tools/patches/clips-fill-from.mjs (notes.fill paint, notes.from, every sent clip read by text-scan.py), tools/patches/gate-ball.mjs
  (cards for target/near, notes.except/cleaned/show/pilot_why, pilot per kind). New reader tools/sheets/text-scan.py: the text
  detector on EVERY frame (~1 s a frame here - 100 frames ~3 min); on 12 it found NORTHERN LIGHTS on the ball, which the 3-frame verify missed.
- equipment.json: ball-large sentence + 6 questions; new kind 'wall' (pilot).
- Open for stage 2: shipping a 'target' must write the demo into x345, not a new row (workout-ship has no such path yet); posture/shoes notes.

## Earlier (17 Dec): the battle ropes on page rope - waiting for his click (Asaf, chat 17 Dec)
- Page review/p/L-opex-puregym/rope.html (w/rope.html, record w/rope.json, decisions /review/d/L-opex-puregym/rope); 3 buttons each, no re-produce.
- **19** power slams (https://youtu.be/7wDx6mZDxA8): his only r1 note was "התנועה מהירה מדי". The r1 result itself runs ~2.2 s a
  repetition; the old loop played it at 1.5. New loop: the best-closing repetition (0.667-2.875, seam 0.12), slowed uniformly to 2.5 s,
  53 frames all from the result (none made, none repeated). No credits.
- **18** alternating waves (https://youtu.be/ZujykKeVZpM): approved on the gate page and never produced - the tool deferred it behind
  the battle-ropes pilot (19), and then MY note in notes.json ("wait for the anchor point") blocked both. Produced now: 3 reps sent,
  8 credits (quote 8), prompt = the tool's own (w/11-prod-r18.json, runs-r18.json, post-items-r18.json). Loop 0.17-1.71 (seam 0.71)
  slowed uniformly 1.67 -> 2.0 s, 40 frames from the result. The tool's angle check reads 95 (fail), as 19 read 146 in r1.
- Checked every list for "approved, never produced": none besides 18 (3guGRzS1oLA, AnYl6Nk9GOA, M0nREQKiAdo, fJQmoPKvjTg,
  vJCex3OdKtE, VCcar3MA07w all produced what he approved).
- Before the next ship: the library now has pt (first session, 0ecfe81) - a new row needs patterns-record, tools/add-patterns.mjs, split.
- Credits 17 Dec: 8.

## Earlier (17 Dec): L-opex-puregym CLOSED - waiting for the next list, no production (Asaf, chat; w/decisions-chat-close.json)
- x490's "R" on the bench leg: stays; no erase tool is built for it.
- (corrected 17 Dec: there was no anchor-point question of his - see NOW.)
- **What it gave the app (all dev, none stable; the list for the first session: exercise-sheets/RELEASE-from-pipeline.md):**
  new x484-x490 (7), a demo for x476, demos replaced in place x68 x370 x56 x51 (EX_DEMO v2), x370's steps (11 languages),
  a pattern for every exercise (exercise-sheets/patterns.json, 11 words). Credits: 160 on 16 Dec, 0 since the res3 runs.
- **What it taught (each now a step or a check, not only this note):**
  1. A tag must survive the build: workout-ship checked the m2 tag and the build then wrote the family's m2 over it (x486-x488
     shipped wrong). Fixed: workout-ship writes the tag's m2 after the build, and the walk reads the secondary muscles on screen.
  2. Replacing a demo is its own path (tools/sheets/ve-replace.mjs: same x, EX_DEMO version +1, reversed byte for byte), and three
     things go with it: re-measure the EX_GUIDE (grep for it - I said x51 had none and it had one), compare the steps with the new
     movement (x370 said a high plank, the new demo a forearm plank), and compare the equipment (x344 box vs bench = stop and ask;
     his answer: a new exercise - every variant its own demo).
  3. Measure a loop on the native frames: a minterpolate slow-down reported seam 3.61 for 23; native it was 0.79.
  4. Before calling something an artefact, diff rest against motion frames: two of 23's three "extra bars" were fixed machine parts
     that the lever and the arms uncover (my res3 note was wrong and had to be corrected on the page).
  5. A generated result copies what is printed in the source: the caption on 3 (HALF TURKISH GET UP), the bench's "R" on 10. Look
     for text and logos in every result before the page.
  6. A page button means what its label says, not what it is stored as: on x476 'לאשר את הלולאה' is stored no:true. Every decisions
     file carries the page's own words ("words"), and review-save keeps fields another session added.
  7. A check that compares bytes must survive a CRLF checkout (patterns-record failed in the first session's copy only).
  8. A vocabulary with holes leaves rows empty: PATTERNS had no word for single-joint work or a stretch (139 empty) until he added
     בידוד and מוביליות.
  9. A question on something he already decided is one worded question with a recommendation at the end of the report - never the
     old page again (his rule, 16 Dec 22:34).
  10. A note of mine is not his decision: "the ropes wait for the anchor point" was my eye-check note, and it held back a move he had
     approved (18) for a day. A deferral the tool makes (a pilot) must be released once the pilot is decided, and a hold needs his words.
- Next: the next list he names. Free stages to the gate page only after he sends it; nothing paid without his explicit word.

## Earlier (17 Dec, ~00:30): his 22:34 answers carried out (chat, w/decisions-chat-2234.json); no credits
- **x490** Glute Bridge with Feet on a Bench (new, kit ספסל, from move 10 = the cmp5 bench demo); x344 (box) untouched. w/library-2234.json.
- **x51** Machine Row: the m23 demo replaced it in place (EX_DEMO v2); its EX_GUIDE re-measured (w/guide-x51.jpg).
- **x370** steps rewritten to the forearm plank, 11 languages (tools/patches/x370-forearm-steps.mjs, reversed byte for byte; the build
  from the sources agrees with the library).
- Patterns: PATTERNS += isolation בידוד, mobility מוביליות; patterns.json gives all 488 a pattern (0 empty, --check passes).
- Walked he/en/ar on x490/x51/x370: ALL OK. RELEASE-from-pipeline.md updated; סשן 1 told.
- Open question for him (worded in the report, no page): the "R" mark on x490's bench leg.
- Credits: 0; 160 today.

## Earlier (17 Dec, ~00:00): his round of answers carried out; two items wait for him
- In dev (main 8b688f6): **x489** Single Arm Dumbbell Thruster (r3b, chat), **x476**'s demo (click 21:06:51Z), cmp5 (click 21:05:18Z):
  **x68, x370, x56 replaced in place**, EX_DEMO v2, x68's EX_GUIDE re-measured. tools/sheets/ve-replace.mjs is the replace path.
- Walked he/en/ar (all 7: found by name, demo decodes, muscles, equipment, secondary muscles; w-VCcar3MA07w builds). ALL OK.
- exercise-sheets/patterns.json (tools/sheets/patterns-record.mjs): the pattern of every exercise until the app's field exists.
- exercise-sheets/RELEASE-from-pipeline.md: the list for the first session; message sent to סשן 1 (x476 ready, the list, patterns).
- WAITING ON HIM: **x344** (new demo on a bench, old on a box - his rule: different equipment = stop and ask); **23** = x51 Machine
  Row already has a demo (same exercise: replace x51, keep x51, or its own variant); x370's steps say a high plank, the new demo a
  forearm plank. Decisions: w/decisions-cmp5.json, VCcar3MA07w/w/decisions-x476.json, w/decisions-chat-m23-r3b.json.
- Credits: 0 since the res3 runs; 160 today.

## Earlier (16 Dec, 23:30): x487 + x488 in dev; 23's machine on page m23, waiting for his click
- His res3 click (20:47:38Z, w/decisions-res3.json): 14 and 3 into dev, 3 = the repaired loop (no alt flag in the record).
  Shipped: **x487 Bear Crawl**, **x488 Half Turkish Get Up** (w/library-res3.json; d923ab2). Walked in he/en/ar/ja/de.
- Found while shipping: workout-ship checked the secondary-muscle tag and then let the build write the family's m2 over it - fixed
  (the tag lands), x486/x487/x488 corrected, reversed byte for byte. The pattern tag has no field in the app at all - open, his call.
  ve-ship wrote a fixed date (13 Dec) on every ship - now today's.
- 23: page review/p/L-opex-puregym/m23.html (record w/m23.json): two of the three "extra" bars are fixed machine parts uncovered by
  the lever and the arms (my res3 note was wrong); the third is the far lever, pull only. No after: removing it is a new erase step
  over 15 min - his click on fix starts it. 'להכניס ל-dev כמו שהיא' ships with kit מכונה.
- Credits: 0 since the three res3 runs; 160 today.

## Earlier (16 Dec, 22:45): res3 - the three fix3 results on one page, waiting for his click
- His fix3 send (click 20:12:50Z, w/decisions-fix3.json): 14, 23, 3s produce; 3 "הלולאה לא יפה" -> local repair.
- 3 runs, 24 credits (w/runs-fix3.json, prompts w/11-prod-fix3.json); all completed, all pass the post checks (w/post-items-fix3.json).
- Page review/p/L-opex-puregym/res3.html (record w/res3.json, decisions /review/d/L-opex-puregym/res3), nothing lit until he picks:
  - 14 loop 2.12 s native, seam 1.69 (above 1.2; best of all cuts). 23 loop 2.21 s native, seam 0.79; extra machine bars mid-pull noted.
  - 3: repaired round-2 loop (seam 5.97 -> 2.16) beside the new one (2.46); 'המתוקנת' / 'החדשה' / fix / no (kit.choice o.alt, new).
- Next: read his click (review-save), then workout-ship what he approved - 23 with the machine equipment tag.

## Earlier (16 Dec, 21:20): fix3 - 14 crawl, 23 seated row, 3 half get-up, on one page; no credits
- His answers (chat, 20:40): 14 was never rejected (recorded 'no' without a note by mistake); 23 rejected for a clip too long;
  3 rejected for the caption only - the movement is approved.
- Page review/p/L-opex-puregym/fix3.html (record w/fix3.json, decisions /review/d/L-opex-puregym/fix3):
  - 14: one full gait cycle 2.67-4.87 (period 2.2 s from the limbs relative to the hips, tools/sheets/gait-period.py), caption out.
  - 23: one rep 43.3-47.6 from the wide shot, beside the old set-up clip; subtitles out (tools/sheets/subtitle-median.py).
  - 3: the round-2 result with the caption out, the shoe filled from frame 0 (tools/sheets/caption-plate-first.py), zoom before/after
    embedded; same loop (seam 5.97); three buttons. Fallback 3s: the source clip covered (tools/sheets/caption-plate.py), default לא.
  - 14, 23, 3s: 'להפיק (כ-8 קרדיטים)' / 'לא להפיק', default לא - at most 24 credits, nothing runs before his click.

## Earlier (16 Dec, 21:00): r3 done - three pages wait for his click; the match stage fixed
- His r3 click (18:10:03Z, w/decisions-r3.json): 4 into dev -> shipped as **x486** Counterbalance Pistol Squat (3e864b4; walked in
  he/en/ar/ja/de). 5: "הלולאה לא נקייה מספיק" = local repair: **r3b** (review/p/L-opex-puregym/r3b.html) - the 2nd repetition of
  the result at 2.0 s, seam 1.91 -> 0.23, no invented frames, beside the current loop; 'להכניס ל-dev' / 'לא להכניס'.
- **Three buttons on every results page** (CLAUDE.md, SKILL.md, review-kit choice fix, review-save, products-page, b30e034).
- **x476** (VCcar3MA07w): mirror loop from the paid result - no closure (best seam 4.29, end->start 3.13, camera at three-quarter
  side). Page review/p/VCcar3MA07w/x476.html: 'לאשר את הלולאה' / 'לא, להפיק מחדש (כ-10 קרדיטים)', nothing chosen. No production before his click.
- **cmp5** (review/p/L-opex-puregym/cmp5.html): x68, x370, x186, x56, x344 - old demo beside the new, the YouTube link, same
  equipment (x344 no: box vs bench); 'להשאיר את הישנה' (default) / 'להחליף בחדשה'.
- **The match stage**: workout-dups.mjs libMatch - the whole library by he/en name, aka and movement (head words), partial, no motion
  needed, equipment reported not required; last pass of dupCheck -> 'exists' + partial (gate card: 'יש כבר הדגמה (x…)' + link, why,
  equipment, up to 3 more; default 'לא להפיק'). workout-after does not block a partial match the gate already showed (his 'produce anyway').
  Test: tools/sheets/test-libmatch.mjs against 81e49a8 (main as the check saw it): **before 0/5, after 5/5**; flags 24 of the 26.
  Not yet walked on a real gate page (needs a new run).
- Waiting on him: r3b, x476, cmp5 clicks; reasons for 14 and 23 and the half get-up (3) he answers separately.
- Credits: 0 since 18:00; 136 today.

## Earlier (16 Dec, 19:55): L-opex-puregym round 3 - 4 and 5 produced, results page waits for his yes
- His click on reprep (server, 17:48:31Z): produce 4, 5; not 2, 25 (w/decisions-reprep.json). Price check 8 + 8, sent, both
  landed (w/runs-r3.json, 11-prod-r3.json; prompts built with workout-after's BASE; notes.posture/hold for 4, 5).
- Post (postOne, w/post-items-r3.json): 4 pass, one rep, seam r 4.26 (bridge; the join picture looks identical); 5 pass, best of
  2 reps, seam 1.91, the figure-count flag on frames 24/32 is a false double (one figure in the picture).
- Page: review/p/L-opex-puregym/r3.html ('להכניס ל-dev' / 'לא להכניס', default לא, no credit button). Both are NEW
  exercises (no counterbalance pistol, no single-arm dumbbell thruster in the library): ship as new x ids after his yes.
- Credits today: 136 (120 + 16).

## Earlier (16 Dec, 18:40): L-opex-puregym re-preparation page
- Page: review/p/L-opex-puregym/reprep.html (decisions /review/d/L-opex-puregym/reprep; in review-pages.json, so review-save.mjs
  keeps them). Items 2, 4, 5, 25: his reason, old clip beside the new, one sentence of what changed, 'להפיק (כ-8 קרדיטים)' /
  'לא להפיק', default לא. Record: w/reprep.json (ranges, boxes, the clips in %TEMP%/yt-L-opex-puregym/w/n<n>/sent.mp4).
  - 2: no new clip - the kettlebell is outside the SOURCE frame whenever he stands. 4: caption painted out locally, one full rep.
    5: caption painted out, two reps. 25: ve-crop stretched the 9:16 source to 16:9 ('התמונה נמרחה') - fixed in ve-crop.py (a tall
    source is cropped to the body's height and padded, never stretched; a 16:9 clip gives the identical result, checked on c4).
    25 is a pec deck = x17, which already has a demo in dev and stable; 10-decide.json now says x17, not x7.
  - 14 and 23: no reason stored on the server (his gate send had none) -> asked him, not guessed.
- The note round trip proved on a probe copy (reprep-probe): a real click + a 160-character note with commas and quotes, sent,
  read back from /review/d word for word, and review-save.mjs wrote it (kit.choice now has rkb- ids and a hidden rk-l name).
- If he clicks להפיק: run ONLY those items from w/reprep.json's sent clips, 8 credits each, after the price check.

## Earlier (16 Dec, 18:20): L-opex-puregym - x484 and x485 in dev (main); 3 stopped on its caption
- His products click (15:45:47Z) and his message: 9, 13, 16, 17 from round 2; not L16/L17; 11 as it is (his note on re11);
  3: no credits, remove the caption locally, then a page with לאשר / לא לאשר. Saved word for word: w/decisions-products.json.
- In dev (e88b4f2 + merge, pushed to main): x484 Single-Leg Glute Bridge (move 11, round 2, seam 3.31 - approved as it is,
  2.54 s), x485 Pistol Squat (move 12, round 1, 3.63 s). Words in 11 languages, tags; walked by typing into the library in
  he/en/ar/ja/de (tools/sheets/browser/walkLibEx.cjs, WALK_PORT - 8765 is the other session's server).
- NOT shipped, waiting for him: 9 = x68, 13 = x370, 16 = x186, 17 = x56 and 10 = x344 already have demos in dev AND stable
  (the gate called them new; the library has them). Replace or keep is his call.
- 3: the caption's P lies on the planted shoe; a local removal (OpenCV inpaint of the white pixels) damages the shoe -> stopped,
  reported with pictures on review/p/L-opex-puregym/caption3.html. No credits. (Also: the kettlebell touches the top edge.)
- Credits today: 120 (72 round 1 + 48 round 2). None since. Nothing running.
- Next: his answer on 3 and on the five existing demos; ship 10/12-style words for 3 only after his לאשר.

## The first real run: VCcar3MA07w (Caroline Girvan, 15 min kettlebell, Asaf 15 Dec) - IN MAIN. 16 Dec, in main (99807fa): x167 = the 2.2 s swing with its re-measured guide, x477-x480 and x482 = the rebuilt loops (one rep, trainer pace, short bridge). Walked in he/en/ar.

Asaf's brief for it (15 Dec): stage 1 free to a gate page on the server; match by motion and equipment, never by name (a kettlebell
swing or row is not the dumbbell one; one bell or two, one hand or two, differ); a kettlebell pilot of three moves marked on the
page (close to the body / a swing / overhead or hand to hand), produced first, the rest only if they pass; on top: new, existing,
exceptions with why, cost. Production (stage 2) only after he presses the page: Higgsfield allows **2 in parallel, not 4**; caps 10
a move, 150 a video; price check before each run; one real fail = mark and go on, two in a row = stop and report. Stage 3 (dev):
**not alone** - after he approves the products, stop and report; he decides when the branch merges. Report time, real charge and
balance at the end of each stage.

- Media: `$TEMP/yt-VCcar3MA07w/` (uhd 1920x1080 vp9, light 1280x720). Stage files: `exercise-sheets/workouts/VCcar3MA07w/w/`.
- New in the tool for it: a **timer-ring** scan mode (no label while she works; the set = the rise of the ring's dark fill, the
  name by OCR around each set's start), `workout-motion.py` + a **motion** stage after ranges, the pilot on the gate, the exact
  kettlebell sentence + its check in `equipment.json`, prod refusing a kettlebell move without `notes.hold[n]`.
- Structure read: 20 sets in 10 blocks of 2 x 30 s; 11 distinct moves (goblet squat, alternating lunge pass unders, uneven lunge
  (+ opposite leg), Romanian deadlift, bent over row (+ switch arm), overhead press, upright row, tricep press) and kettlebell
  swings between every pair (9 repeats).
- **Stage 1 done (15 Dec, 17:04): the gate page is on the server** (`/review/p/VCcar3MA07w/gate.html`, behind the key). 9 distinct
  moves: 1 exists (2 swings = x167), 2 similar (1 goblet squat ~ x130, whose demo shows a DUMBBELL - so it is produced; 9 RDL ~ x167),
  6 new. 3 exceptions (1, 3 the alternating lunge: no closed repetition + the timer left in its clip, 9). Pilot: 1 goblet squat (close
  to the body), 15 overhead press (overhead); the swing category is x167 already. ~16 credits for the pilot, ~64 for all 8 clips.
- Machine time of the free stages, last pass of each: download 4.4 min, scan 5.8, structure 3.5, ranges 6.4, motion 2.1 (with the
  demos' motion read once), clips 5.4, gate 0.5 = **~28 min** to the page from nothing. Wall clock today 15:17-17:04, because the
  tool was being fixed on this video (7 failures, in the table).
- **Stage 2 (Asaf, 15 Dec 17:2x: "approved everything", plus three additions):** (1) every move gets its own new demo, the
  swing (x167) and the 'similar' ones too - existing demos stay in the library untouched (`notes.produce_all`); the pilot is goblet
  squat (1), swing (2), overhead press (15) (`notes.pilot`). (2) The kettlebell must never leave the frame: found in every frame
  (`ve-crop.py --kb / --kbscan`), never blanked over, inside the crop; cut even uncropped = not sent. Before the fix it was cut in 19
  by the crop (plus a smear: the timer's blank box covered the left third of the frame); after it, in no clip, and in no source range.
  (3) Move 3 (alternating lunge pass-under): the full two-sided cycle is now found (188.88-195.04, 6.16 s, r 0.73), its timer
  blanked by the ring mask, the loop paced to 6 s. Also: the swing range was 3 swings (5 s) -> one (1.68 s); the pace rule
  1.5-4 s a rep (alt <= 6) and `loop-reps.py` (one rep in the loop) are in post/products. Balance before stage 2: 431.29.
- **Pilot done (18:25): 1 of 3 passed - STOPPED, waiting for Asaf.** Charged 24 (3 x 8, as quoted); balance 431.29 -> 407.29.
  2 swing PASS: one bell, round body and handle, in the hands, whole at the top; the model swung twice in its 4 s (a second figure
  flashing in the second swing) - the loop is now the result's FIRST repetition at her pace (1.79 s), automatic in postOne.
  1 goblet squat REAL FAIL: down, half up, down again in one repetition. 15 overhead press REAL FAIL: stays at the chest ~2.5 s,
  presses at the end, never lowers; the loop closes with a bridge (r 2.93). Kettlebell itself right in all three. Both fails look
  like the model filling 4 paid seconds with a 3.1 s clip - proposal: send the clip at exactly the paid length (4.0 s). Not re-run
  (no retry without Asaf). Products page on the server: `/review/p/VCcar3MA07w/products.html`.
- **After the pilot (Asaf, 15 Dec, message 6):** all approved but 15; the 1 result is kept as a NEW exercise "1½ rep goblet squat"
  (`w/library.json`, provisional id x475, 11 languages; loop `p1h`), never in her workout; one attempt each for the regular goblet
  squat and for 15 with 15% headroom; the sent clip is exactly the paid length (4.0/5.0 s, held by tpad); the kettlebell
  promoted to the catalog; rules in `SKILL-PROPOSAL.md`.
- **Stage 2 done (15 Dec 18:35-19:08): 8 runs, 2 at a time, each priced (8) before it.** Charged **64** (transactions: 8 x 8);
  balance 407.29 -> **343.29**; this video 88 of 150. Results: 1 goblet squat pass by eye (the pose flag "profile->back" is the
  tool: she turns the same way); 3, 5, 9, 11, 17 pass by eye (flags on the page: angle, 2 peaks, a second figure read in 1-2
  frames that the strip does not show, reps of 4.1-4.3 s just over the 4 s pace limit, 3 at 6.5 s); **15 REAL FAIL again** (holds at
  the face, presses once at the end, the bell touches the top edge in 16/104 frames - the 15% band did not help: the model
  reframes); **19 REAL FAIL** (the motion is right, the kettlebell came out see-through, outlines only). Never two in a row.
  The "filling": gone - no result pads with an idle hold; each is one repetition across the paid 4 s.
- **Bug found and fixed before anything shipped:** `--decide=products` reused the pilot's products page (13-products.json) AND the
  pilot's saved decision ("all but 15"), and wrote 14-ship.json approving 8 results Asaf never saw. Nothing reached dev (ship is a
  separate tool, not run). Now: a decision saved before the page was published is no decision (`decisions(..., since)`), and the
  page is rebuilt when its results changed. Re-run against the same stale decision: "older than the page - waiting". New products
  page published (19:07): `/review/p/VCcar3MA07w/products.html` - 9 results, 7 exceptions, 2 pre-approved (2, 11).
- **Products (Asaf, 15 Dec ~21:15): all approved but 1 and 3.** 1: "down, half up, down again" - but the hip trace of the
  second result (mediapipe, 24 fps) has ONE descent and ONE rise; re-looped free with main's ve-loop.py (--keep=1.375-4.04
  --target=2.96): one rep, 2.96 s, direct join r 1.42, no in-between frames, loop-reps 1 (the old loop kept as p1/loop-v2.mp4).
  3: its old loop closed with a 10-frame bridge at r 11 (the "morph"); in the 4 s result the best seam after both sides was r 7
  -> one attempt at 5.0 s (`notes.sent`, the other 7 clips byte-identical after the re-cut), quoted 10, charged 10 (balance
  343.29 -> **333.29**; this video 98 of 150). The new result still ends at the bottom of the second lunge: best seam r 2.5-3.1,
  the bell in the other hand at the two standings -> REAL FAIL, no artificial loop, not re-run. Small page with buttons:
  `/review/p/VCcar3MA07w/fix13.html` (`fix13.mjs`), saves to /review/d/VCcar3MA07w/fix13. Tool: a bridge over r 1.2 is a
  loop failure on the products page; the rule in SKILL-PROPOSAL.md.
- **16 Dec morning - swing pace** (Asaf: "the motion is good, too fast"): swing.mjs now publishes 2.2 / 2.6 / 3.0 s, each one
  swing (frames 0-59 of p2/edit.mp4 - the model's extra drop f66-84 left out; the 1.67 s version had it), ve-loop --target,
  direct seams r 0.59-0.86, loop-reps 1. `swing.mjs --read` -> the one he approves replaces assets/exdemo/x167.mp4 (dev only);
  then x167's EX_GUIDE is measured again on it before it goes in. Not done yet - waiting for his click.
- **List mode** (`tools/patches/list-mode.mjs`, `prod-placeholders.mjs`, both reverse byte for byte): `workout.mjs --list=
  exercise-sheets/lists/opex-puregym.txt` (26 links, id L-opex-puregym). Pace ranges, kettlebell ballistic 2.2-3 s, post always
  ve-loop --target (the raw first-rep trim is gone), gym kinds barbell / bench / cable / machine / battle-ropes as pilots,
  the equipment tag checked in ship. VCcar3MA07w's gate rebuilt from a copy: the same verdict and exceptions.
- **16 Dec 00:05: pushed to main** (Asaf: "push"; main had not moved since d05f958 - a fast-forward, 395046c..6834c06).
- **Standing rule of the tool (Asaf, 16 Dec):** a decision ONLY from the server, ONLY newer than the page's publish time, ONLY
  if he clicked. `tools/patches/decide-click-only.mjs` (reverses byte for byte): --line refused, the gate page records its
  publish time, the review kit posts nothing before a trusted click and marks every save `_by.click`. Tested: the old
  products decision -> none (older); --line and no publish time -> refused; in Chrome a page load and a script's click send
  nothing, a real click sends with _by. Pages published before the rule carry the old kit: their clicks no longer count.
- **Swing page** (`exercise-sheets/workouts/VCcar3MA07w/swing.mjs`, publish time in w/swing.json; `--read` reads his answer
  under the rule): x167's demo beside the new swing - re-looped free from p2/edit.mp4: direct, r 1.1, 1.67 s = her rep, loop-reps
  1. Untouched = keep the old. If the new: it REPLACES x167 (no second row) in dev, then stable by the 15 Nov rule, and x167's
  EX_GUIDE (stop times and lit points per step, measured on the old clip) must be measured again on the new one first.
- **Found after the push:** five of the loops now in main are BRIDGES over a large gap, made before the r <= 1.2 rule and approved
  by sight on the products page: x477 r 6.33 (5 frames), x478 7.24 (6), x479 5.15 (4), x480 8.38 (7), x482 10.73 (10). x475
  1.42 direct, x481 1.27 direct, x483 0.4 direct. Not touched - his call (a free re-loop like 1's, on a page).
- 3 (x476) stays without a demo for now (Asaf, 16 Dec).
- **Into dev on the branch (15 Dec, ~23:40), stopped before main** (Asaf: "approved all but 3"; 3 - one side does not close
  either: best seam r 2.3-2.6, the kettlebell changes hands and the body turns - no loop, no rerun). main merged first (d05f958).
  `node exercise-sheets/workouts/VCcar3MA07w/lib-build.mjs` writes w/library.json; `node tools/sheets/workout-ship.mjs VCcar3MA07w
  --out=exercise-sheets/workouts/VCcar3MA07w/w` ran: x475 goblet (kettlebell), x476 alternating pass-under lunge (NO demo), x477 offset
  split squat, x478 RDL, x479 supported one-arm row, x480 two-hand overhead press, x481 upright row, x482 lying triceps extension,
  x483 1 1/2 goblet (own exercise, not in her workout). Swing -> x167, its existing demo kept (the new swing loop waits for Asaf).
  Library add and workouts.json reversed byte for byte by the tool; EX_DEMO reversed by hand (== HEAD up to EOL); the 12 find-*
  outputs identical before/after; template and split --check quiet; dev-check: 8 demos decode. Walked he/en/ar (`$TEMP/vc-walk.cjs`):
  the card, 9 rows, 20 intervals by the Next button in order, no page errors.
  FOUND (player, first session's code - not touched): an exercise with no demo keeps the previous interval's video - x476 plays the
  swing under the lunge's name.
- Server check (21:40): `wrangler tail` - the every-minute cron runs, outcome ok, no exceptions. Reading the subscription
  records (to see today's `last` / `lastStatus`) was refused by the session's permission check - Asaf to confirm on the phone.
- Earlier: **Waiting for Asaf's decisions on the page.** Before prod: `exercise-sheets/workouts/VCcar3MA07w/w/notes.json` with shoes, posture
  per move and the kettlebell hold per move (prod refuses without them); Higgsfield 2 in parallel.

## Remaining, in order

1. Run the new figure count on a sent clip (AnYl clip 1 from `$TEMP/yt-AnYl6Nk9GOA/w/`), and see it flag a clip with
   the mirror in it.
2. Find where the first session's ~20 min a move went (its products.mjs / post.mjs, ve-mirror-cover on 4K, waits) and
   shorten that. Our post tools are ~1 min.
3. Automate the he/en/ar browser walk at the end of `workout-ship.mjs` (now by hand).
4. Reference images for the pilot equipment (`equipment.json` ref: null) - needs Asaf; no credits.
5. The first real run, on the next video Asaf names: free stages to the gate page, published to the server.
6. After Asaf checks the tool on a whole video: merge into main (his call).

## Open failures (also in the tool: `node tools/sheets/workout.mjs --failures`)

| id | video | what | tried |
|---|---|---|---|
| label-dropped | M0nREQKiAdo | a 30 s move missing from the scan (label over a camera change) | 1 s pieces joined by ink, OCR only groups of 3 s; still missing -> the gate lists the gap |
| label-split | M0nREQKiAdo | KICK BACK as three segments; RDL read DL | same text within 15 s joins; these gaps are longer |
| names-dont-match | AnYl6Nk9GOA | library names describe the motion, her labels do not | a produced video maps by position; a new video's names stay a proposal, the gate shows her beside our demo |

## The duplicate gate (28 Dec)

- `tools/sheets/dup-check.mjs` compares a candidate with every exercise that has a demo (names, aliases, equipment, muscles, movement family).
  Required before any clip search (`--list=`) and any page (`<run:n>` / `--pools`); the skill, step 2. `--test` = the nine batch 10 cases as Asaf decided them.
- `batch-page.mjs`, `card-page.mjs`, `gate-page.mjs` and `workout.mjs` read `exercise-sheets/lists/dup-check.json` and refuse a blocked, missing or out of date item.
  Each card shows the closest existing demo beside the trainer clip. A block is lifted only by `notdup: {why}` on the pool item, in Asaf's words.
- Batch 10: four loops in `exercise-sheets/workouts/L-l100-w2/res-b10/`, waiting for Asaf; nothing in dev.

## How to continue from here

```bash
# the worktree, if it was deleted (from the main checkout C:\Projects\Nutrition-)
git fetch origin worktree-bridge-cse_017EqyLAyUobSZWn8M16PWaZ
git worktree add .claude/worktrees/pipeline worktree-bridge-cse_017EqyLAyUobSZWn8M16PWaZ
cd .claude/worktrees/pipeline && cat STATUS-pipeline.md

# the free run on a video, to the gate page (stops there)
node tools/sheets/workout.mjs <youtube link or id>
#   media in $TEMP/yt-<id>/ (downloaded again if missing), stage files in exercise-sheets/workouts/<id>/w (--out= to move)
#   tests here used: --out=$TEMP/wk-test/an-out --uhd=$TEMP/yt-AnYl6Nk9GOA/hd.mp4 --light=$TEMP/yt-AnYl6Nk9GOA/hd.mp4

# the post stage on results already produced, no Higgsfield
node tools/sheets/workout-post-dry.mjs exercise-sheets/workouts/AnYl6Nk9GOA [n ...] [--out=<dir>]

# the server test
cd push-server && node test/review.test.mjs
```

## Recreate what is not in the repo

- Python: venv at `$TEMP/rbg` with numpy 2, opencv, mediapipe, yt_dlp; `rapidocr_onnxruntime` installed with
  `--no-deps` (otherwise pip tries to replace opencv). MediaPipe pose model at `$TEMP/mp/pose.task`.
- Videos: stage 1 downloads them again (`yt-dlp`, full quality + a light copy) into `$TEMP/yt-<id>/`.
- Scan cache, stage files, test outputs (`$TEMP/wk-test/`, `$TEMP/wk-post-dry/`): rebuilt by re-running the stages.
- The review key: see "Server".
