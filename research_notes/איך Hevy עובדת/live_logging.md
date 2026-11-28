# Hevy: the live workout logging screen (2025-2026)

Source note: almost all hevyapp.com feature pages and help-center articles carry no publication date. They are live pages, seen 28 Nov 2026, and the site footer says (c) 2026. Treat them as describing the current app unless marked otherwise. The help.hevyapp.com articles returned HTTP 403 to direct fetch, so the help-center claims below come from search-engine extracts of those pages and should be checked against the app. The App Store's current version history: 3.2.8 (20 Nov 2026) and 3.2.7 (14 Nov 2026), neither about logging — [App Store](https://apps.apple.com/us/app/hevy-workout-tracker-gym-log/id1458862350).

## Q1: What does a set row look like, and what does tapping the check do?

### Takeaway
All exercises sit on one scrolling page. Each exercise is a card: its name, a note field, a "Rest Timer" line, then a table of set rows (SET | PREVIOUS | KG/LBS | REPS | [RPE] | check) and a grey "+ Add Set" button. Tapping the check completes the set. That starts the exercise's rest timer, can fire a live PR alert and play a "check" sound, and adds the set to the header's set count and volume.

### Cited Findings
- **Screen layout and header.** A stopwatch at top left shows workout duration. Beside it are the number of completed sets and the volume load. "Finish" sits at top right. Tapping the stopwatch lets you change the duration, change the start date/time, or pause and restart the timer. — [Hevy: Track workouts](https://www.hevyapp.com/features/track-workouts/)
- **Adding exercises.** Exercises are added by scrolling to the bottom of the workout and tapping the blue "+ Add Exercise" button. You can search or filter the library, custom exercises included. This implies the whole session is one vertical list, not one exercise at a time. — [Hevy: Track workouts](https://www.hevyapp.com/features/track-workouts/)
- **Columns.** SET is on the left, then a KG or LBS weight column, then REPS. Duration exercises have "a single TIME column" instead. With RPE tracking enabled, an RPE column appears "on the right next to the REPS column". — [Hevy: How to write sets and reps](https://www.hevyapp.com/features/how-to-write-sets-and-reps)
- **PREVIOUS column.** Last performance is shown under a PREVIOUS label, to the left of the entry fields (see Q2). — [Hevy: Track exercises](https://www.hevyapp.com/features/track-exercises/)
- **Header taps.** Tapping the KG/LBS header switches units. Tapping REPS switches between a single rep count and a rep range (e.g. 6–8). For timed exercises like the plank the column is TIME, and you tap the hyphen to enter a target duration. — [Hevy: Exercise programming options](https://www.hevyapp.com/features/exercise-programming-options/)
- **RPE limits.** The RPE column does not appear for duration exercises. It has to be enabled under Profile > Settings > Workouts. — [Hevy: Exercise programming options](https://www.hevyapp.com/features/exercise-programming-options/); [Hevy: Workout settings](https://www.hevyapp.com/features/workout-settings/)
- **Inline Timer setting.** This adds a start/pause control on each set under the TIME column, for timed holds. — [Hevy: Workout settings](https://www.hevyapp.com/features/workout-settings/)
- **Adding and deleting sets.** The grey "+ Add Set" button adds a set. Swiping a set left reveals a red "Delete" button. — [Hevy: Exercise programming options](https://www.hevyapp.com/features/exercise-programming-options/)
- **Set number menu.** Tapping the set number opens a menu: Warm Up, Normal, Failure, Drop Set. The bottom option deletes the set. — [Hevy: Exercise programming options](https://www.hevyapp.com/features/exercise-programming-options/)
- **What the check does.**
  - Marking a set complete starts the automatic rest timer, if the exercise has one. — [Hevy: Track workouts](https://www.hevyapp.com/features/track-workouts/)
  - It can trigger a live personal-record notification, if enabled. — [Hevy: Track workouts](https://www.hevyapp.com/features/track-workouts/)
  - A "check volume" setting controls the sound played on completion. — [Hevy: Workout settings](https://www.hevyapp.com/features/workout-settings/)
  - With Smart Superset Scrolling on, completing a set auto-scrolls to the next exercise of the superset. — [Hevy: Workout settings](https://www.hevyapp.com/features/workout-settings/)
- **Exercise card order.** The rest timer "appears near the top of each movement, just below the custom note section". So each card reads: name, then note, then rest timer, then the sets. — [Hevy: Rest timer](https://www.hevyapp.com/features/workout-rest-timer/)
- **"Keep Awake During Workout" setting.** Stops the phone sleeping mid-session, so you don't unlock it for each set. — [Hevy: Workout settings](https://www.hevyapp.com/features/workout-settings/)

### Inferences
- The header's sets and volume figures appear to count only completed (checked) sets. The finish rule saves only checked sets (Q6), which is consistent with this, but no page says it outright.
- Logging is direct entry in a table on the main list, with no separate per-set screen. Every action is a tap or a swipe on the row.

### Gaps
- **Visual state of a completed row.** It is widely remembered as turning green with a filled check, but I found no Hevy source that says so.
- **Exact format of PREVIOUS text** (e.g. "100kg x 8"): not documented in text. The pages' screenshots are not readable as text.
- **Number keyboard:** whether a custom keyboard or the system one is used. The only mention is a "Calculator button at the bottom left, above the keyboard" for the plate calculator.

## Q2: How does the Previous column work, and how are new sets pre-filled?

### Takeaway
When you add an exercise you have done before, Hevy pre-fills the same number of sets with the weights and reps you did last time, and you edit them. The PREVIOUS column shows the last performance per set, and tapping a previous value copies it into the current set. A setting decides whether "previous" means the last time you did that exercise anywhere, or the last time within this same routine.

### Cited Findings
- When you add an exercise done before, "the number of sets, the weight, and the reps you've done previously are also added", and you can adjust them. — [Hevy: Track workouts](https://www.hevyapp.com/features/track-workouts/); same wording at [Hevy: Exercise programming options](https://www.hevyapp.com/features/exercise-programming-options/) and [Hevy: How to write sets and reps](https://www.hevyapp.com/features/how-to-write-sets-and-reps)
- Previous performance appears under PREVIOUS the next time you log the exercise, from a routine or an empty workout. "You can tap on a previous value to instantly add it to your current workout." — [Hevy: Track exercises](https://www.hevyapp.com/features/track-exercises/) (via search extract)
- The "Previous Workout Values" setting shows either the previous performance on the exercise from any routine, or only from the same routine. It is in Profile > gear > Workouts. — [Hevy: Workout settings](https://www.hevyapp.com/features/workout-settings/)
- The setting affects only the PREVIOUS column, not the standard target values for reps and weights. — [Hevy help: Workout Settings](https://help.hevyapp.com/hc/en-us/articles/33882110558743-Workout-Settings-Preferences-Timer-Warm-up-calculator-Plate-Calculator-Smart-Superset-Scrolling) (via search extract; direct fetch 403)
- Routines can give a recommended starting weight if the exercise has been logged at least once. — [Hevy: Track exercises](https://www.hevyapp.com/features/track-exercises/) (via search extract)
- The App Store description says: "See last session's weights and reps for every exercise, right where you need them." — [App Store](https://apps.apple.com/us/app/hevy-workout-tracker-gym-log/id1458862350)

### Inferences
- There are two separate layers: (a) the PREVIOUS column, which is reference only and tap-to-copy, and (b) the values in the KG/REPS fields, which are the routine's targets or the pre-fill. The help-center sentence keeps the two apart.

### Gaps
- **Placeholder or real value:** I found no source saying whether pre-filled numbers are grey placeholders, which need the check to accept them, or real values.
- **Mismatched set counts:** what is shown when last time had fewer sets than today.

## Q3: How are routine targets (rep ranges, RPE) shown during a workout?

### Takeaway
A routine can hold, per set, a weight target, a rep count or a rep range (two values, e.g. 8–12), or a duration target. These carry into the live session's set rows. RPE cannot be prescribed in a routine: it is only selected while logging a live session, from a 6–10 picker.

### Cited Findings
- Routines can include a weight target, a rep count or rep range, or a duration target per set. — [Hevy: How to write sets and reps](https://www.hevyapp.com/features/how-to-write-sets-and-reps)
- Tapping the REPS text switches between reps and a rep range. "Rep Range allows you to choose two values." — [Hevy: How to write sets and reps](https://www.hevyapp.com/features/how-to-write-sets-and-reps)
- Selecting an RPE value per set "is only available while logging a live session but not while creating a routine". — [Hevy help: What is RPE?](https://help.hevyapp.com/hc/en-us/articles/34490600233111) (via search extract)
- With RPE enabled, you tap the RPE button for a set and pick a value from 6 to 10. — [Hevy: How to calculate RPE](https://www.hevyapp.com/features/how-to-calculate-rpe/) (via search extract)
- **Workaround for RPE targets:** start a workout and write the RPE values in beforehand. — [Hevy: RPE scale](https://www.hevyapp.com/rpe-scale/) (via search extract)
- **Hevy Trainer** (the auto-program) prescribes sets, target rep ranges and automatic rest times. It raises the weight only after the top of the range is hit on all prescribed sets. — [Hevy: Workout plan generator](https://www.hevyapp.com/features/workout-plan-generator/) (via search extract)
- The 3.2.8 release notes (20 Nov 2026) say: "Hevy Trainer now uses 12–20 reps for hard-to-progress exercises like lateral raises." — [App Store](https://apps.apple.com/us/app/hevy-workout-tracker-gym-log/id1458862350)
- **Live Activity:** it shows "prescribed weight and reps" for the current set. — [Hevy: Live Activity](https://www.hevyapp.com/features/live-activity/)

### Gaps
- **How a rep range renders in the live REPS cell** (e.g. "8-12" as a placeholder): not described in text.
- **Whether the weight target is a placeholder or a value:** no source says.

## Q4: How do the rest timer, supersets, warm-up sets, set types and the plate calculator work?

### Takeaway
- **Rest timer:** per exercise, set from the "Rest Timer" line under the exercise name. It starts automatically when a set is checked, adjusts by ±15 s, and alerts at zero. It is skipped before a drop set.
- **Supersets:** made from the three-dot menu. Each gets its own colour, and there is optional auto-scroll to the next exercise.
- **Set types:** changed by tapping the set number.
- **Warm-ups:** can be generated by a percentage calculator.
- **Plate calculator:** a Calculator button above the keyboard, for bar exercises.

### Cited Findings

**Rest timer**
- **Setting it.** Tap "Rest Timer" below the exercise name, in an active workout or a routine, choose a duration, and tap Done. — [Hevy help: Rest Timer](https://help.hevyapp.com/hc/en-us/articles/35385404949143-Rest-Timer-Default-Rest-Timer-How-to-Add-Adjust-Volume-and-Sound) (via search extract)
- **Range.** "anything from five seconds to five minutes". Scroll it to "off" to disable it. — [Hevy: Rest timer](https://www.hevyapp.com/features/workout-rest-timer/)
- **Default rest timer.** It applies to each newly added exercise and can be off. — [Hevy: Workout settings](https://www.hevyapp.com/features/workout-settings/)
- **Changing the default** affects only exercises that never had a timer set manually. — [Hevy help: Rest Timer](https://help.hevyapp.com/hc/en-us/articles/35385404949143) (via search extract)
- **While it runs.** The countdown starts when a set is marked complete. During rest, +15 and −15 add or remove 15 seconds. Hevy notifies you at zero. — [Hevy help: Rest Timer](https://help.hevyapp.com/hc/en-us/articles/35385404949143) (via search extract); [Hevy: Rest timer](https://www.hevyapp.com/features/workout-rest-timer/)
- **Sounds.** Timer sound choice, timer volume (off/low/normal/high) and check volume. — [Hevy: Workout settings](https://www.hevyapp.com/features/workout-settings/)
- **Drop sets.** "The automatic rest timer doesn't start if the next set is labeled as a Drop Set." — [Hevy: Set types](https://www.hevyapp.com/features/workout-set-types/)
- **Hevy Trainer** workouts use their own "Rest Timer Length" setting. — [Hevy help: Rest Timer](https://help.hevyapp.com/hc/en-us/articles/35385404949143) (via search extract)

**Supersets**
- **Creating one.** Three dots on the exercise, "+ Add To Superset", then choose an exercise already in the workout. More than two exercises are allowed. — [Hevy: Exercise programming options](https://www.hevyapp.com/features/exercise-programming-options/)
- **Colour.** "Each superset in a workout has a unique color for easy distinction during training." — [Hevy: What are supersets](https://www.hevyapp.com/features/what-are-supersets/)
- **Smart Superset Scrolling.** An optional setting: after a set is checked, the screen auto-scrolls to the next exercise in the superset. — [Hevy: What are supersets](https://www.hevyapp.com/features/what-are-supersets/); [Hevy: Workout settings](https://www.hevyapp.com/features/workout-settings/)
- **Rest in a superset.** Each exercise can have its own rest period. Hevy "displays your rest timer and notifies you when it's time to do a set of the next movement". — [Hevy: What are supersets](https://www.hevyapp.com/features/what-are-supersets/)

**Set types**
- **Options.** Normal, Warm-up, Drop set, Failure. Change them by tapping the number in the SET column. Types can be mixed within an exercise. — [Hevy: Set types](https://www.hevyapp.com/features/workout-set-types/); [Hevy help: Set Types](https://help.hevyapp.com/hc/en-us/articles/34896293707927-Set-Types-in-Hevy-Explained-Drop-Sets-Warm-Up-Sets-and-More)
- **Labels.** The menu labels read "D - Dropset" and "F - Failure set". A drop set shows as a "blue D on the left" in place of the number. — [Hevy help: Set Types](https://help.hevyapp.com/hc/en-us/articles/34896293707927) (via search extract); [Hevy: Set types](https://www.hevyapp.com/features/workout-set-types/)
- **Failure sets.** Log the last completed rep, not the one you failed. — [Hevy help: Set Types](https://help.hevyapp.com/hc/en-us/articles/34896293707927) (via search extract)
- **"Warm Up Sets" setting.** Decides whether warm-ups count toward stats. Turning it off makes Hevy recalculate past totals, volume and PRs. — [Hevy: Workout settings](https://www.hevyapp.com/features/workout-settings/)

**Warm-up calculator**
- **What it does.** Adds "percentage-based warm-up sets" for weighted exercises. The formula and plate/dumbbell rounding are configurable. It is reached from the exercise's three-dot menu once enabled. — [Hevy: Workout settings](https://www.hevyapp.com/features/workout-settings/); [Hevy: Exercise programming options](https://www.hevyapp.com/features/exercise-programming-options/)
- **Default formula.** 40% × 5, 60% × 5, 80% × 3. — [Hevy: Warm-up sets](https://www.hevyapp.com/warm-up-sets/) (via search extract)

**Plate calculator**
- **How it works.** Enable it in settings and use a barbell, short bar or EZ-bar exercise. Enter a load target, tap the Calculator button at bottom left above the keyboard, and select your plates and bar weight to get the plate loading. — [Hevy: Track workouts](https://www.hevyapp.com/features/track-workouts/); [Hevy: Workout settings](https://www.hevyapp.com/features/workout-settings/)

### Gaps
- **Where the running timer is drawn in-app:** I found no source saying whether it is a bottom bar or a sheet.
- **Skip button in-app:** no explicit source. Skip is documented only for the Live Activity.
- **Warm-up and failure markers:** the W/F letters and colours in the row are not confirmed (only the blue D is).
- **Superset rest:** whether rest is skipped between superset members is not documented.

## Q5: Notes, replacing and reordering, instructions and animations, finishing

### Takeaway
- **Menu:** the three-dot menu on each exercise holds Reorder (drag), Replace, Add To Superset, warm-up sets, and Remove.
- **Notes:** come in two kinds, a per-workout note and a pinned note that recurs.
- **Instructions:** tapping the exercise name opens its details (animation, instructions, history) without ending the session.
- **Finishing:** "Finish" opens a save screen. Only checked sets are saved, and at least one set must be checked.

### Cited Findings
- **Three-dot menu.** Reorder (drag-and-drop), Replace (from the library), "+ Add To Superset", warm-up sets (if enabled), Remove. — [Hevy: Exercise programming options](https://www.hevyapp.com/features/exercise-programming-options/)
- **Replace with Hevy Trainer.** It can suggest four alternatives, or you can browse the full library. — [Hevy: Workout plan generator](https://www.hevyapp.com/features/workout-plan-generator/) (via search extract)
- **Notes.**
  - A note written during the workout applies only to that session. — [Hevy: Exercise programming options](https://www.hevyapp.com/features/exercise-programming-options/); [Hevy: Track workouts](https://www.hevyapp.com/features/track-workouts/)
  - A pinned note is exercise-specific and appears each time the exercise is added to a routine or a live workout. — [Hevy: Exercise programming options](https://www.hevyapp.com/features/exercise-programming-options/)
- **Instructions.**
  - Each library exercise has a demonstration animation and step-by-step instructions. — [Hevy: Exercise library](https://www.hevyapp.com/features/exercise-library/) (via search extract)
  - During a live session, tapping the movement's name opens this information, and doing so "won't pause or discard the session". — [Hevy: Exercise library](https://www.hevyapp.com/features/exercise-library/) (via search extract)
  - The exercise's History tab lists all past sessions with dates, sets, reps and weights. — [Hevy help: Exercise library](https://help.hevyapp.com/hc/en-us/articles/35688251991575-Hevy-Exercise-Library-400-Exercises-and-Custom-Exercises) (via search extract)
- **Finishing.**
  - You can finish "so long as you mark at least one set as complete". Only completed sets and exercises are saved and displayed. — [Hevy: Workout log](https://www.hevyapp.com/features/workout-log/)
  - A separate "Discard Workout" button sits at the bottom of the session. — [Hevy: Start empty workout](https://www.hevyapp.com/features/start-empty-workout/) (via search extract)
- **Save screen.** Name, duration, start date/time, a review of volume and sets, up to 3 photos (or 2 photos + 1 video), a description with @ tags, visibility (public / followers / private), and sync to Apple Health or Strava. — [Hevy: Workout log](https://www.hevyapp.com/features/workout-log/); [Hevy: Track workouts](https://www.hevyapp.com/features/track-workouts/)
- **Changed routine.** If the routine was changed during the workout, the app asks whether to update it ("Keep Original Routine" keeps the template). — [Hevy: Workout log](https://www.hevyapp.com/features/workout-log/)
- **After saving.** A summary shows the workout count, active streak, any PRs, seven-day consistency, duration / exercises / sets / volume, a muscle diagram, and a volume comparison (e.g. "a truck"). — [Hevy: Workout log](https://www.hevyapp.com/features/workout-log/); [Hevy: Track workouts](https://www.hevyapp.com/features/track-workouts/)

### Gaps
- **Unchecked sets:** I found no source for a confirmation dialog about them on Finish. Only checked sets being kept is documented.

## Q6: What can be done from the lock screen, Live Activity, Apple Watch and Wear OS?

### Takeaway
- **Live Activity** (iOS lock screen; Android as a persistent notification): shows the current and next set, the prescribed weight and reps, previous performance, the workout duration and the rest timer. You can mark a set complete, adjust rest by ±15 s or skip it, all without unlocking. It is free.
- **Apple Watch:** a companion app. You can log sets, start rest timers, follow routines, see heart rate and finish the workout. It live-syncs with the phone and saves when it reconnects.
- **Wear OS:** offers routines, live sync and a Tile.

### Cited Findings
- **Live Activity contents.** Current exercise and set, next set/exercise, sets done on the current exercise, prescribed weight and reps, workout duration, rest timer, and the previous workout's performance on that set. — [Hevy: Live Activity](https://www.hevyapp.com/features/live-activity/)
- **Live Activity actions.** Mark sets complete without unlocking or opening the app. Adjust the rest timer by ±15 s or skip it. Get notified at zero. — [Hevy: Live Activity](https://www.hevyapp.com/features/live-activity/); [Hevy help: Live Activity](https://help.hevyapp.com/hc/en-us/articles/35649846517399-How-to-Use-Hevy-s-Live-Activity-on-iOS-and-Android) (via search extract)
- **Live Activity on both platforms.** It works on iOS and Android. On Android you enable notifications with lock screen, badge and pop-up. It is on the free version. — [Hevy: Live Activity](https://www.hevyapp.com/features/live-activity/)
- **Dynamic Island.** The App Store listing names "Dynamic island to never lose track of your workout" among its iOS features. — [App Store (apple.co link)](https://apple.co/2VvCsFt) (via search extract). The Live Activity feature page does not mention it. — [Hevy: Live Activity](https://www.hevyapp.com/features/live-activity/)
- **Apple Watch.**
  - "Log sets, start rest timers, and finish your workout without touching your phone." You can monitor heart rate and add watch-face complications. "Workouts save automatically when your watch reconnects to your phone." — [App Store](https://apps.apple.com/us/app/hevy-workout-tracker-gym-log/id1458862350)
  - It can follow routines, live-sync with the phone, and mark sets as warm-up / normal / drop / failure. — [App Store (IL)](https://apps.apple.com/il/app/id1458862350) (via search extract)
- **Heart rate and calories.** Supported when logging on watchOS or Wear OS. After the workout you get average heart rate, a heart-rate graph and calories. — [Hevy](https://www.hevyapp.com/?p=10398) (via search extract)
- **Wear OS.** Track workouts on the watch, use routines, live-sync with the phone, and a Hevy Tile. — [Google Play](https://play.google.com/store/apps/details?id=com.hevy) (via search extract)
- **Wear OS history.** Support launched in app version 1.32.0, which is older (pre-2025). — [APKMirror 1.32.0](https://www.apkmirror.com/apk/hevy-gym-workout-tracker/hevy-gym-log-workout-tracker/hevy-gym-log-workout-tracker-1-32-0-release/). Wear OS 2.5.4 added a muscle-distribution heatmap viewable while logging. — [APKMirror Wear OS](https://www.apkmirror.com/apk/hevy-gym-workout-tracker/hevy-gym-log-workout-tracker-wear-os)
- **Watch sync reliability.** One reviewer cites Apple Watch sync errors when ending workouts as a downside. — [Android Authority review](https://cellphoneplans.androidauthority.com/CellPhones/Guides/hevy-app-review) (via search extract; reviewer opinion)

### Inferences
- The watch is phone-dependent rather than standalone. It "live syncs" and "saves when it reconnects", which suggests it can run briefly while disconnected but the phone holds the record. This is not confirmed.

### Gaps
- **Dynamic Island content:** what is shown there (compact or expanded) is not documented in any text source found.
- **Watch screen layout:** whether weights and reps can be edited on the watch or only checked off is not documented.
- **Wear OS rest timer:** not documented in the sources found.
