# Hevy: core workflow, program library, Trainer, onboarding and pricing (2025-2026)

Research date: 28 Nov 2026. Note on sources: help.hevyapp.com returned HTTP 403 to the fetcher, so help-centre facts below come from search-result snippets of those articles. Everything quoted from hevyapp.com feature pages and the US App Store listing was fetched directly. Third-party reviews are marked as such; SensAI and Fitbod are competitors and not neutral.

## 1. What a new user goes through, and what onboarding asks

### Takeaway
The first-launch flow asks almost nothing about training. It covers account creation, notifications, units, Apple Health, a Pro paywall, a short welcome tour and a "how did you hear about us" survey. Questions about goal, level and equipment appear only later: as filters in the program library, or as the Trainer questionnaire, which is Pro-only.

### Cited Findings
- Captured onboarding order, with timestamps from a screen-recording of the iOS app (capture date unknown):
  1. feature carousel;
  2. account creation (Apple, Google or email, then a form for email, password and username);
  3. a notification-permission warm-up screen, then the system prompt;
  4. unit selection for weight, distance and body measurements (defaults kg, km, cm);
  5. "Enable Apple Health" / "Not now", then the system Health permission;
  6. a subscription paywall ("Unlock Pro": monthly, yearly or lifetime, yearly preselected, a Free vs Pro comparison, reviews, an FAQ and restore purchases);
  7. a welcome tour (welcome, "Measure progress", social features, then a completion screen with Skip / Get Started);
  8. an attribution survey ("how did you hear about us", App Store preselected).

  — [ScreensDesign capture](https://screensdesign.com/apps/hevy-workout-tracker-gym-log/?vs=212387)
- Screens in the same capture whose position is not confirmed: an email-permission request ("Sure!" / "No, thanks"), a persona question ("what best describes them", three options), and "How to get started" and "Routine Help" tutorial screens. The capture shows no onboarding questions about gender, birthday, goal or experience. Gender and birthday appear only in profile editing. — [ScreensDesign](https://screensdesign.com/apps/hevy-workout-tracker-gym-log/?vs=212387)
- The Trainer questionnaire is a separate flow, reached through a "Start with Hevy Trainer" button. — [Hevy help centre, snippet](https://help.hevyapp.com/hc/en-us/articles/38385724273047-Hevy-Trainer-Explained-How-It-Builds-Your-Workout-Program)
- The App Store description says the app is free with no ads, and that users can keep using it for free without buying Pro. — [App Store US](https://apps.apple.com/us/app/hevy-workout-tracker-gym-log/id1458862350)

### Inferences
- A new free user lands on an empty Workout tab with no plan. Their routes to "something to train" are an empty workout, building a routine by hand, importing a library program, or paying for Trainer.

### Gaps
- No official Hevy documentation of the onboarding flow was found, and the capture is undated, so the order may have changed (for example with the July 2026 Liquid Glass / Material 3 redesign).
- The persona question's three answer options were not visible in the captured text.

## 2. How routines, folders and programs are structured, and how a workout starts from them

### Takeaway
The Workout tab is one screen:
- **+ Start Empty Workout** at the top;
- a **New Routine** button and a new-folder button;
- **Explore**, the library;
- the user's **Routines**, grouped into folders.

A routine is a reusable template with per-set targets. A saved library program becomes a folder of routines. A workout starts from **Start Routine** or from the empty-workout button.

### Cited Findings

**Workout tab layout.** It holds New Routine, + Start Empty Workout (at the top), Routines and Explore. — [hevyapp.com Track workouts](https://www.hevyapp.com/features/track-workouts/)

**Empty workout**
- A stopwatch at top left tracks duration, with completed sets and volume beside it.
- Exercises are added with + Add Exercise, sets with + Add Set; swiping left on a set reveals Delete.
- Tapping the set number marks it as warm-up, drop set or failure.
- Each set takes weight and reps, or a duration. A PREVIOUS column shows the last session's values.
- Completing a set starts an automatic rest timer, adjustable per exercise.
- RPE is opt-in under Profile > gear > Workouts.
- **Finish** (top right) opens a summary where name, duration and start time can be edited, photos, video and a note added, and the workout made private before saving.

— [Track workouts](https://www.hevyapp.com/features/track-workouts/)

**Creating a routine**
1. Workout tab > **New Routine**.
2. Choose a folder, if there is more than one.
3. Name it, then use the blue **+ Add Exercise** button.
4. For each exercise, set the sets, set types, load, reps or a rep range (or duration), and rest.
5. Optionally add warm-ups, supersets and notes.
6. Save.

— [Track workouts](https://www.hevyapp.com/features/track-workouts/)

**Rep targets**
- Tapping the **REPS** header toggles between a single rep target and a two-value rep range (for example 8 to 12).
- Load, reps and duration targets are per set.
- RPE targets cannot be set in the routine builder, only logged live.

— [How to write sets and reps](https://www.hevyapp.com/features/how-to-write-sets-and-reps)

**Folders**
- The folder button is on the Workout tab, under + Start Empty Workout — [Gym routines feature page](https://www.hevyapp.com/features/gym-routines/). A help article instead places a folder icon above "Explore"; this may be a version difference — [help centre snippet](https://help.hevyapp.com/hc/en-us/articles/34953606698903-Build-a-Workout-Program-Create-Organize-Routines).
- Routines can be added to a folder from the folder itself, from its three-dot menu, or by picking the folder in New Routine — [help centre snippet](https://help.hevyapp.com/hc/en-us/articles/34953606698903).
- Folders and routines can be shared — [Share folders](https://www.hevyapp.com/features/share-folders-routines/).

**Starting a routine.** Workout tab > Routines > **Start Routine**. Editing is through the three-dot menu > Edit Routine. — [Track workouts](https://www.hevyapp.com/features/track-workouts/); [sets & reps](https://www.hevyapp.com/features/how-to-write-sets-and-reps)

**Explore library: size and split**
- **26 programs** and **8 routine categories**: At Home, Travel, Dumbbells Only, Band, Cardio & HIIT, Gym, Bodyweight, Suspension Band. Each category holds 4 to 8 routines.
- By level and equipment:

  | Level | Programs | Gym | Dumbbell-only | Equipment-free |
  |---|---|---|---|---|
  | Beginner | 8 | 4 | 3 | 1 |
  | Intermediate | 10 | 5 | 3 | 2 |
  | Advanced | 8 | 4 | 3 | 1 |

- Goals: muscle gain, strength, weight loss.

— [Gym workout routines](https://www.hevyapp.com/features/gym-workout-routines/). The help centre lists only 7 categories, without Suspension Band — [help snippet](https://help.hevyapp.com/hc/en-us/articles/36011518408983-How-to-Access-and-Use-Hevy-s-Routine-and-Program-Library).

**Explore flow**
- Workout tab > Explore (under Routines).
- The default view shows the top 3 programs, with **Level / Goal / Equipment** filters at the top or "Show all 26 programs".
- A program page shows experience level, required equipment, objective and the individual workouts.
- One routine can be saved through its three-dot menu, or the whole program with the blue **Save Program** button.
- A saved program appears as a **folder** under Routines on the Workout tab.

— [Gym workout routines](https://www.hevyapp.com/features/gym-workout-routines/); [help snippet](https://help.hevyapp.com/hc/en-us/articles/36011518408983)

**Library is free.** The routine library is on the free version, and any program or routine can be imported — [Gym workout routines](https://www.hevyapp.com/features/gym-workout-routines/). Hevy says the existing program library "will remain available and free" alongside Trainer — [Announcing Hevy Trainer](https://www.hevyapp.com/announcing-hevy-trainer/).

### Inferences
- Saving one 4-day program as a free user would likely use the whole 4-routine allowance (see section 4). This is inferred, not stated by Hevy.

### Gaps
- I could not confirm whether library programs write a rep range per exercise (for example 8-12), or a fixed target, or how many sets each exercise has. No fetched page showed a library program's exercise rows. The help centre, which might say, was blocked.
- I could not confirm the exact visual layout of a program page beyond the fields listed above.

## 3. The Trainer (personalised program) feature

### Takeaway
Hevy Trainer is a Pro-only, rule-based (explicitly "not AI") program generator. Third-party reviews say it launched in February 2026; I found no Hevy date for this. It asks six questions and outputs a full program with sets, rep ranges, rest and starting weights. It adapts through double progression: weight goes up only after the top of the range is hit on every set. Options include deloads, variety blocks, injuries and cardio.

### Cited Findings

**The six questions**, quoted exactly — [Workout plan generator page](https://www.hevyapp.com/features/workout-plan-generator/):
1. "What's your experience level?"
2. "What's your current fitness goal?"
3. "What equipment do you have available?"
4. "How often do you want to work out?"
5. "How long do you want each workout to be?"
6. "Do you want to give extra attention to any muscle group?"

**Answer ranges (third-party).** Goal is strength, muscle or fat loss; training days 1 to 6 per week; equipment; injuries. — [AIToolsBakery review, Oct 2026](https://aitoolsbakery.com/blog/hevy-review/)

**Output**
- A full program with exercises, sets, target rep ranges and automatic rest times.
- A recommended starting weight, only if the exercise has been logged in Hevy before.
- Each workout shows its exercise count, estimated duration and a preview.
- Programs can be gym-based or home-based (from one pair of dumbbells).

— [Workout plan generator](https://www.hevyapp.com/features/workout-plan-generator/)

**Customisation**
- Replace, reorder, add or delete exercises. A swap can be permanent or for one session.
- "Don't Recommend Again" excludes an exercise; reversible in Program Settings.
- Settings change equipment, focus muscle, duration, goal and frequency, plus a preferred rest timer.
- **Program variety** offers three modes: focused 6-week blocks, the same training continuously, or some exercises changed weekly.
- Optional cardio, with a timing preference.
- Injury selection, which swaps high-risk exercises or adds warnings.

— [Workout plan generator](https://www.hevyapp.com/features/workout-plan-generator/)

**Progression**
- The weight goes up only after hitting the top of the rep range at that weight on all prescribed sets.
- Trainer adjusts weights automatically, reminds the user to push when progress stalls, and shows previous performance.
- **Deloads** are optional and off by default. When on, one comes after every 6 weeks, at −40% weight with the same sets and reps.

— [Workout plan generator](https://www.hevyapp.com/features/workout-plan-generator/)

Trainer adjusts weight when the user progresses *or regresses* — [Personalized program use case](https://www.hevyapp.com/use-cases/personalized-program-app/).

**Method**
- Hevy describes it as "algorithm-based", "informed by exercise science research and backed by real-world coaching experience" — [Announcing Hevy Trainer](https://www.hevyapp.com/announcing-hevy-trainer/).
- Quoted by a reviewer: "Our programs are generated using an algorithm and do not rely on AI" — [AIToolsBakery](https://aitoolsbakery.com/blog/hevy-review/).
- No sleep, HRV or readiness inputs — [SensAI review, competitor](https://www.sensai.fit/blog/hevy-review-2026).

**Recent changes**
- Version 3.2.8 (20 Nov): "Hevy Trainer uses 12–20 reps for hard-to-progress exercises such as lateral raises". The same release adds a Claude integration in Settings > Integrations. — [App Store US](https://apps.apple.com/us/app/hevy-workout-tracker-gym-log/id1458862350)
- July 2026 "shipped recently": swap an exercise for one session or for all future ones (beta), a full program view, cardio in workouts, and personalised rest timers. Planned: injury management and reordering workouts. Injury selection is now on the feature page. — [Community update July 2026](https://www.hevyapp.com/community-updates/july-26/)

**Pro status**
- Pro-only — [Workout plan generator](https://www.hevyapp.com/features/workout-plan-generator/); [App Store](https://apps.apple.com/us/app/hevy-workout-tracker-gym-log/id1458862350).
- The announcement says Trainer is "included in Hevy Pro with no change in price" — [Announcing Hevy Trainer](https://www.hevyapp.com/announcing-hevy-trainer/).

**Launch date.** February 2026, according to third-party reviews only: [AIToolsBakery](https://aitoolsbakery.com/blog/hevy-review/); [iconpolls](https://iconpolls.com/blogs/hevy-review-2026-app-profile-login-coach-free-cost-pro-user-experience-frequently-asked-questions). The official announcement page shows no date.

**Reception.** A Trustpilot reviewer (April 2026) got a "40 mins, 5 days a week" program with "a grand total of 4 exercises" — [Trustpilot UK](https://uk.trustpilot.com/review/hevy.com) (seen via search snippet).

### Inferences
- The 12-20 range for small isolation lifts in v3.2.8 suggests Trainer assigns rep ranges per exercise type, not only per goal. This is only confirmed for that one case.
- Trainer adapts load. Nothing found says it adapts volume or structure based on performance; those change only through user settings, the variety mode and deloads.

### Gaps
- No official launch date.
- The answer options for experience level and session length are not published.
- The split logic (which split comes from which days per week) is undocumented.
- The size of the weight increment is undocumented.
- The help article "Hevy Trainer Explained" was blocked (403).

## 4. Free-tier limits and Pro prices

### Takeaway
Free covers unlimited logging, the whole program library and no ads. It is capped at **4 routines**, **7 custom exercises** and **3 months of graph history**. US App Store prices for Pro are **$2.99/month** (a second $3.99 monthly SKU also appears), **$23.99/year** and **$74.99 lifetime**. Trainer is Pro-only.

### Cited Findings

**Free vs Pro** — [SensAI review, checked 15 Sep 2026](https://www.sensai.fit/blog/hevy-review-2026); [help-centre Pro article, snippet](https://help.hevyapp.com/hc/en-us/articles/35119778922263-Hevy-Pro-Subscription-How-to-get-Pro-and-What-Does-It-Include)

| | Free | Pro |
|---|---|---|
| Workout logging | Unlimited | Unlimited |
| Routines | 4 | Unlimited |
| Custom exercises | 7 | Unlimited |
| Graph history | 3 months | Unlimited |
| Advanced body measurements | No | Yes |
| Hevy Trainer | No | Yes |

- The help centre is quoted as "Routine limit | Limit of 4 | Unlimited" — [help snippet](https://help.hevyapp.com/hc/en-us/articles/35119778922263).
- More free-tier detail: body measurements are only body weight and waist; the warm-up set calculator is Pro; a 150-set limit per workout or routine applies even on Pro — [AIToolsBakery, facts checked 21 Sep 2026](https://aitoolsbakery.com/blog/hevy-review/).
- Pro per the App Store description: Hevy Trainer, unlimited routines and custom exercises, complete training history — [App Store US](https://apps.apple.com/us/app/hevy-workout-tracker-gym-log/id1458862350).

**Prices (US App Store in-app purchases).** Monthly $2.99, Yearly $23.99, Lifetime $74.99, and a second Monthly at $3.99 that the listing does not explain — [App Store US](https://apps.apple.com/us/app/hevy-workout-tracker-gym-log/id1458862350). The same prices appear on [Hevy's plan generator page](https://www.hevyapp.com/features/workout-plan-generator/).

**Discounts and trial**
- A 50%-off first year on the annual plan runs a few times a year for first-time subscribers; lifetime is never discounted.
- No Pro free-trial terms were found.
- Hevy Coach, the separate product for trainers, has a 30-day trial.

— [AIToolsBakery](https://aitoolsbakery.com/blog/hevy-review/)

**Student page.** Hevy has a student offer page that also states the 4-routine free limit — [Hevy students](https://www.hevyapp.com/students/) (seen via search snippet).

**Older or conflicting prices.** Some sites list $4.99/month, or $9.99/month and $49.99/year. These look outdated or unreliable against the App Store listing — [search summary of third-party sites, e.g. Android Authority guide](https://cellphoneplans.androidauthority.com/CellPhones/Guides/hevy-app-review).

### Inferences
- Pro is cheap ($2/month on annual), so the paywall leans on the routine cap and on Trainer, not on price.

### Gaps
- Non-US prices were not collected.
- No explanation for the $3.99 monthly SKU (possibly a newer price for new buyers).
- The terms of the student discount were not fetched.
- Whether the free tier's history limit is 30 days or 3 months is inconsistent across third-party sources. Hevy's help-centre snippet says 3 months for graphs.
