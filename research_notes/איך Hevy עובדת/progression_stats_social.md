# Hevy: progression, statistics, the end-of-workout summary and the social layer (2025-2026)

Sources: Hevy's own feature pages on hevyapp.com (all carry a 2026 footer; most have no publication date), the July 2026 community update, and third-party 2026 reviews. The help-center article on Trainer (help.hevyapp.com) returned HTTP 403 to the fetcher, so its content below comes only from a search snippet. I found no Reddit threads.

## Does Hevy tell the user what weight to lift next time?

### Takeaway
The free logger does not suggest a weight. It shows what you did last time (the "Previous" column) and leaves it to you to beat it. Automatic weight suggestions exist only inside **Hevy Trainer**, a Pro feature. Trainer uses a deterministic algorithm, not AI, and its rule is double progression: hit the top of the rep range on every prescribed set, and the weight goes up.

### Cited Findings
- **Free logger, no suggestion.** Hevy's own progressive-overload guide tells users to look at the "Previous" tab, which shows set-by-set results from the last session, and to match or beat it. Its examples:
  - add reps first, then weight: 20 lb x 15, then 25 lb, then work back up to 15 reps
  - beat the last session slightly, e.g. 3x8 becomes 3x9 at the same weight
  - add 5 lb increments, "conservative rather than aggressive"
  
  The guide also points to per-exercise volume-load and weight graphs, RPE per set, set types and notes. It does not mention Trainer as a progression tool. — [Hevy: Progressive Overload](https://www.hevyapp.com/progressive-overload/)
- **Hevy Trainer** builds a program from goals, experience, equipment, schedule and time limits. The program includes exercises, rep ranges, rest periods, starting-weight suggestions and tips, and you can pick a priority muscle group. — [Announcing Hevy Trainer](https://www.hevyapp.com/announcing-hevy-trainer/)
  - It lists "Automatic weight progression based on performance".
  - It gives "Suggested starting weights for new exercises", but only for an exercise logged at least once before.
  - It gives "Gentle reminders to maintain intensity if progress stalls".
- **Trainer's progression rule** (FAQ): "You must hit the upper end of the rep range with a specific weight on all prescribed sets for Trainer to increase it." — [Hevy Trainer feature page](https://www.hevyapp.com/features/workout-plan-generator/)
  - The page does not say how much the weight goes up.
  - It does not say what happens when reps are missed, beyond "reminders to push hard if progression stalls".
- **Trainer deloads** are off by default and turned on with the "Program Variety" toggle. Once on, a deload comes "after every six weeks of training": "the suggested weight for every exercise drops by 40%, while your sets and reps stay the same." — [Hevy Trainer feature page](https://www.hevyapp.com/features/workout-plan-generator/)
- **Trainer's variety options:**
  - focused 6-week blocks
  - the same training continuously, with manual changes
  - a varied plan where some exercises change every week
  
  — [Hevy Trainer feature page](https://www.hevyapp.com/features/workout-plan-generator/)
- **Algorithm, not AI.** The feature page calls Trainer "an adaptive strength programming system based on a sophisticated algorithm". Hevy's help centre, as quoted by a review dated Oct 2026, says its programmes "are generated using an algorithm and do not rely on AI". — [Hevy Trainer feature page](https://www.hevyapp.com/features/workout-plan-generator/); [aitoolsbakery review, Oct 2026](https://aitoolsbakery.com/blog/hevy-review/)
- **Where suggestions appear in the UI** (from a search snippet of the help center, not verified by a fetch):
  - Trainer shows the next scheduled workout, chosen from a drop-down on the Workout tab, with a "Modify Next Workout" option.
  - A small indicator marks the movements you have progressed on.
  - Trainer "will let you know when to increase your weight and by how much based on your performance".
  
  — [Help: What is Hevy Trainer?](https://help.hevyapp.com/hc/en-us/articles/38385724273047-Hevy-Trainer-Explained-How-It-Builds-Your-Workout-Program)
- **Trainer upgrades in the July 2026 community update** (Pro):
  - swap an exercise for a single session or for all future workouts (beta)
  - a full program view
  - optional cardio in workouts
  - "personalized rest timers"
  
  The update lists no AI and no new progression logic. — [Community update, July 2026](https://www.hevyapp.com/community-updates/july-26/)
- **AI only through outside assistants.** Hevy lists a "Hevy Plugin for ChatGPT" and a "Hevy Connector for Claude" among its features; I did not research what they do. — [Hevy features](https://www.hevyapp.com/features/)
- **A competitor's view.** Alpha Progression claims its recommendations are more detailed than Hevy's: a specific weight and rep count for every working set. Alpha Progression is a rival app, so treat this as a biased source. — [Alpha Progression vs Hevy](https://alphaprogression.com/en/blog/alpha-progression-vs-hevy)

### Inferences
- Hevy's design keeps the logger "dumb". Progression is either the user's own job (Previous column, PR banners, graphs) or handed to a separate paid program (Trainer). There is no in-between suggestion in an ordinary self-made routine.
- Trainer's progression is classic double progression with a 6-week block and a 40% deload. It is simple, explainable rules, not a model.

### Gaps
- The increment size, and the behaviour after a missed range: the help article was blocked (403) and the feature page does not say.
- Whether a free user in a self-made routine gets any hint at all, such as an arrow or colour on the Previous column. No source says so.
- Trainer's launch date. The announcement has no date; it existed by mid-2026, when the July update upgraded it.
- No r/Hevy threads were found on how users progress without Trainer.

## Which statistics exist, and what is free vs Pro?

### Takeaway
Free users get almost every metric, but graphs only load the last 3 months. Pro (about $2.99/mo, $23.99/yr or $74.99 lifetime in the US) unlocks 1-year and all-time ranges. It also removes the 4-routine and 7-custom-exercise caps, gives unlimited measurement types, and includes the warm-up calculator and Trainer.

### Cited Findings
- **Personal records:** heaviest weight for reps, 1RM, best-set volume (sets x reps x weight), most reps, and best duration (e.g. plank).
  - A live banner appears when a completed set beats a previous best; turn it on at Profile > gear > Workouts > Live Personal Record Notification.
  - Recent PRs show on the Profile tab, and per exercise in the Exercises library.
  
  — [Hevy: Live PR](https://www.hevyapp.com/features/live-pr/)
- **Per-exercise statistics** (Profile > Exercises):
  - Summary: heaviest lift, projected or true 1RM, best set and session volume, most reps.
  - Set Records: the most weight for given rep counts.
  - Strength Level: deadlift, squat and bench only, ranking Beginner/Intermediate/Advanced/Elite against lifters of similar age, weight and sex.
  - History: session by session.
  
  — [Hevy: Track Progress](https://www.hevyapp.com/features/gym-progress/)
  - One 2026 review says the Strength Level comparison covers 13 lifts. This conflicts with Hevy's page, which names three. — [search summary of 2026 reviews; SensAI](https://www.sensai.fit/blog/hevy-review-2026)
- **Profile > Statistics** — [Hevy: Track Progress](https://www.hevyapp.com/features/gym-progress/)
  - "Last 7 days" body graph: how often you trained and which muscles were hit.
  - Set count per muscle group: weekly views for the last 30 days, or monthly views for the last year.
  - Muscle distribution (chart): workouts, duration, volume and sets over 30 days, 3 months, 1 year or all time. "The latter two are only available for Pro users."
  - Muscle distribution (body): sets per muscle, week by week, on a diagram.
  - Main exercises: the most-logged exercises.
- **Body heatmap:** the "Last 7 days" diagram highlights trained muscles "in blue on a muscle diagram". The page describes no multi-period heatmap.
  - Sets per muscle group views: weekly, monthly or yearly; filters of 30 days, 3 months, year or all time (year and all-time are Pro).
  - Custom date ranges are not supported ("No, as of now").
  - Counting: custom exercises need "the appropriate primary and secondary muscle targets" or they don't appear on the graphs. Whether secondary muscles count fully, partly or not at all is not stated.
  
  — [Hevy: Sets per muscle group per week](https://www.hevyapp.com/features/sets-per-muscle-group-per-week/)
- **Streak and calendar** — [Hevy: Workout Consistency & Streak](https://www.hevyapp.com/features/gym-consistency/)
  - The streak is **weekly**: consecutive weeks with at least one session.
  - A missed week can be rescued: log a session dated in that week and it joins the previous streak instead of resetting it.
  - Profile > Calendar shows blue circles on workout days; tap one to open the session, or log onto an empty date.
  - You can set the day the week starts on; there are year and all-time views.
  - The rest days since your last workout appear at the top, with the active streak on the left.
- **Reports:** Hevy lists a Monthly Report, a Year in Review and Progress Photos as features; I did not open those pages. — [Hevy features](https://www.hevyapp.com/features/)
- **Measurements:** the progress page mentions a body-weight graph over the last 3 months. — [Hevy: Track Progress](https://www.hevyapp.com/features/gym-progress/)
  - Free users can track only body weight and waist; Pro gets unlimited measurement types. — [aitoolsbakery review, Oct 2026](https://aitoolsbakery.com/blog/hevy-review/)
- **The free/Pro split** — [Hevy: Track Progress](https://www.hevyapp.com/features/gym-progress/); [aitoolsbakery review, Oct 2026](https://aitoolsbakery.com/blog/hevy-review/); [SensAI review 2026](https://www.sensai.fit/blog/hevy-review-2026)
  - Hevy's FAQ: free users get all the metrics, but "you can only load graphs from the last three months".
  - Free: unlimited logging, 4 routines, 7 custom exercises, 3 months of stats.
  - Pro: unlimited routines and custom exercises, all-time history, warm-up calculator, Trainer.
  - Both tiers: a 150-set cap per workout or routine.
- **Price.** Hevy's own page and most 2026 reviews say $2.99/mo, $23.99/yr or $74.99 lifetime. The Oct 2026 review saw $2.99 or $3.99 monthly on the App Store. Older guides quote $4.99/mo or $5.99/mo (likely outdated). Help centre: "Lifetime subscriptions are never discounted." Pro does not cover Family Sharing. — [aitoolsbakery](https://aitoolsbakery.com/blog/hevy-review/); [Android Authority guide](https://cellphoneplans.androidauthority.com/CellPhones/Guides/hevy-app-review)
- **Trainer's access is stated two ways.** The announcement says "Trainer is included with a standard subscription", which also means Pro at no price change. The feature page says it is a Pro feature. Read together, "standard subscription" = Pro, and Trainer is not free. — [Announcement](https://www.hevyapp.com/announcing-hevy-trainer/); [feature page](https://www.hevyapp.com/features/workout-plan-generator/)
- **Trainer's progress report:** consistency, training time, completed sets, individual exercise progress, weekly volume by muscle group, and body weight. — [Announcement](https://www.hevyapp.com/announcing-hevy-trainer/)

### Inferences
- Hevy's paywall is about history depth and capacity (routines, custom exercises, measurement types), not about which metrics exist. A free user sees every chart, cut at 3 months.
- Its "volume per muscle" lives in three overlapping views: set count, distribution chart and body diagram.

### Gaps
- Whether leaderboards, the live PR banner, the calendar and the streak are free: the pages do not say, though reviews imply that social features and logging are free.
- How sets are attributed to muscles (fractional or full credit for secondary muscles).
- What the Monthly Report and Year in Review contain: those pages were not fetched.

## What does the post-workout summary contain, and how is it shared?

### Takeaway
"Finish" opens a save screen:
- an editable title, duration and date
- the set count and volume
- a description with @-tags
- up to 3 photos, or 2 photos + 1 video (another Hevy page says 4 + 0 or 3 + 1)
- public or private visibility
- sync targets (Apple Health, Strava)
- an "update routine?" prompt

After saving come post-save slides: the workout's ordinal number, PRs, and several auto-generated shareable images for Instagram Stories in light, dark or transparent styles.

### Cited Findings
- **The save screen** (opened from Finish), per Hevy's page — [Hevy: Saving a Workout](https://www.hevyapp.com/features/workout-log/)
  - editable session name, duration, and date/time (for logging after the fact)
  - the set count and volume load
  - a description with @-tagging
  - "Add a photo / video", with a limit of three images, or two images and one video
  - visibility: public (or followers only, if the profile is private), or private (only you)
  - sync destinations such as Apple Health and Strava
  - if you changed a routine, a prompt asking whether to update it
  - **After saving:** the PRs and the "ordinal number of the workout" appear on post-save slides.
- **The media limit conflicts.** The feed page says you can upload "four photos, or three photos and a video", and that videos appear first in the feed. — [Hevy: Social Feed](https://www.hevyapp.com/features/content-feed/); contradicted by [Hevy: Saving a Workout](https://www.hevyapp.com/features/workout-log/) (3 images, or 2 images + 1 video)
- **Shareables:** "as soon as you log a workout and mark it as complete, Hevy generates multiple shareables". Their content: — [Hevy: Social Media Shareables](https://www.hevyapp.com/features/shareable/)
  - personal records
  - training volume
  - a muscle distribution chart
  - fun comparisons, e.g. total weight lifted expressed as a truck
  
  Each can have a light, dark or **transparent** background.
- **Sharing to Instagram:** — [Hevy: Social Media Shareables](https://www.hevyapp.com/features/shareable/)
  - Tap "Stories" to post directly; Hevy suggests tagging @hevyapp.
  - Or More > Save Image, then use the transparent image as an overlay on your own photo or video in Instagram.
  - Past workouts can be shared from Profile > ... > Share Workout.
- **Strava sync** sends full detail (exercises, sets, reps or duration, weight) since early June 2026. — [Community update, July 2026](https://www.hevyapp.com/community-updates/july-26/)

### Inferences
- The summary is built as two steps: first a **post** (title, text, media, audience), then a **celebration and share** step (ordinal number, PRs, images). The images are generated without the user doing anything and are designed for Stories overlays. The transparent background is the deliberate design choice.

### Gaps
- No source shows the exact order of the post-save slides, or whether they compare against the previous session (e.g. "+X kg vs last time").
- Whether the summary shows a per-muscle body map for that session specifically, beyond the "muscle distribution chart" shareable.

## How central is the social feed, and how do users feel about it?

### Takeaway
The social feed is central and cannot be removed: it sits on the home screen, profiles are public by default, and Hevy says outright that the feed cannot be switched off. The only alternative is to make yourself private. Users split: some call it the best part of the app or good motivation, others ignore it and use Hevy as a logger.

### Cited Findings
- **Feed mechanics** — [Hevy: Social Feed](https://www.hevyapp.com/features/content-feed/)
  - The feed shows people you follow: session name, description, duration, volume, personal bests, average heart rate (for watch-logged workouts) and media.
  - Likes, comments with clickable links, likes on comments and replies to comments.
  - A carousel of suggested athletes, which can be hidden (Profile > gear > Privacy & Social > "Hide Suggested Users").
  - An invite-a-friend flow.
  - A share arrow to post a session outside Hevy.
- **Privacy** — [Hevy: Social Feed](https://www.hevyapp.com/features/content-feed/)
  - A private profile means users must request to follow you.
  - Individual workouts can be set private.
  - For a log-only setup, Hevy suggests: private profile + hide suggested users + default workout visibility set to private.
- **Discover feed:** a separate feed of workouts by people you don't follow; you can copy a workout and log it set by set. — [Hevy: Discovery feed](https://www.hevyapp.com/features/discovery-feed/) (via search summary)
- **The feed cannot be turned off.** Hevy's help centre: the Discover feed stays on the home screen and "there is no way to remove this feature". — [aitoolsbakery review, Oct 2026](https://aitoolsbakery.com/blog/hevy-review/)
- **Leaderboards:** per exercise, 38 lifts, among people you follow who have done that lift, ranked by heaviest weight lifted.
  - They update immediately when a PR is set or when you follow someone.
  - Records have no date limit.
  - Tapping a person opens the workout where they set the record.
  - Found at Profile > Statistics > Leaderboard Exercises, or the exercise's Leaderboard tab.
  
  — [Hevy: Leaderboards](https://www.hevyapp.com/features/gym-leaderboard/)
- **Hevy's own position:** the team bets that social features keep people motivated (company view). — [Hevy social features](https://www.hevyapp.com/features/social-features/) (via search summary)
- **Users split:** — [App Store listing](https://apps.apple.com/il/app/id1458862350); [Product Hunt reviews](https://www.producthunt.com/products/hevy/reviews) (via search summary; individual quotes not verified by fetch)
  - A Product Hunt reviewer: the social side is "great for motivation", with "great data metrics for free".
  - One App Store reviewer: "I don't really use the 'social media' part."
  - Another App Store reviewer called it the best part of the app.
- **Roadmap:** in July 2026, social improvements were listed as "on our radar" with no specifics; nothing social shipped in that update. — [Community update, July 2026](https://www.hevyapp.com/community-updates/july-26/)
- **The feed is free.** — [WhistleOut / Android Authority review](https://www.whistleout.com/CellPhones/Apps/hevy-app-review)

### Inferences
- Social is load-bearing in Hevy's identity: the feed is the home screen, the leaderboards are among friends, and the shareables are made for Instagram. Opting out is possible only by going private, not by removing the feed.
- The leaderboard deliberately ranks among people you follow, not globally. A global leaderboard appears as an open request on r/Hevy (search snippet).

### Gaps
- No Reddit threads were retrieved, so there is no quantified sentiment, and no well-sourced complaints about the feed beyond "can't remove it".
- No user numbers for how many people actually follow anyone.
- Whether there is a notification setting per like or comment was not covered.
