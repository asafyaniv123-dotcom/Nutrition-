# How the Gymshark Training app works (product flow teardown, 2025-2026)

> Research conditions (28 Nov 2026): almost every primary page refused automated fetches. The App Store listings (us/gb/hk) returned 404/429, Google Play returned 404, the Gymshark support articles returned 404, Tom's Guide returned only site chrome, Yahoo returned 403, and Medium returned 403. Much of what follows therefore rests on search-engine snippets of those pages plus two secondary pages that did load: mwm.ai's App Store mirror and fitnesstoolsreviewed.com. Snippet-only claims are marked **[snippet]**. **The single most important finding is the app's status, so it comes first:** Gymshark appears to have stopped developing the Training app, and has probably withdrawn it.

## 0. Status: the app is being wound down (context for everything else)

### Takeaway
Gymshark's own support pages state that the Training app gets no more fixes or features on iOS or Android and is no longer downloadable on Android. By November 2026 even those support pages and the UK App Store link were returning "not found". Anything below describes a product that has been frozen, not one that is still evolving.

### Cited Findings
- A Gymshark support article says the Training app "is no longer available to download on Android" and that "the Training App will no longer be updated with any fixes or new features for both IOS & Android". Earlier Android users may be able to reinstall it from "Not Installed" in Google Play settings. **[snippet]** — [Gymshark Support (en-GB)](https://support.gymshark.com/en-GB/article/the-gymshark-training-app); [Gymshark Support (sv)](https://support.gymshark.com/sv/article/the-gymshark-training-app)
- A Gymshark page reportedly says the Training app is "no longer available to download on the Google Play Store or IOS". **[snippet; the exact URL was not identified, so this is unverified]** — the search result cited [Gymshark Support](https://support.gymshark.com/en-US/article/the-gymshark-training-app), which returns 404 to a direct fetch.
- Gymshark's loyalty page calls it "the iOS-only training app" (worth 50 XP for downloading it). **[snippet]** — [Gymshark Loyalty UK](https://uk.gymshark.com/pages/gymshark-loyalty)
- A review published 15 Apr 2026 says the app is "now available only on iOS" and that Gymshark said the Android version was withdrawn. Its status update dated 7 Nov 2026 says Gymshark's support page now returns "not found" and the UK App Store link no longer works. — [Fitness Tools Reviewed](https://fitnesstoolsreviewed.com/app-reviews/gymshark-training-review-worth-the-hype-after-testing/)
- The App Store mirror shows the latest version as 2.62.0, first released 10 Mar 2019. Ratings stand at 4.8/5 from 28.2K, and written reviews average 4.0 from 1,364. — [mwm.ai](https://mwm.ai/apps/gymshark-training-and-fitness/1139151320)
- App Store reviews complain that the app "hasn't received a single update in 9 months", and that it was "hyped up for a massive overhaul featuring an AI trainer". A developer reply says "we aren't done yet". **[snippet]** — [App Store reviews (US)](https://apps.apple.com/us/app/gymshark-training-and-fitness/id1139151320?see-all=reviews&platform=watch)
- Reviews on v2.62.0 from Jul–Sep 2026 include: "Can no longer earn XP by logging workouts?!" (12 Sep 2026); "Losing loyalty points" (21 Sep 2026); "every time I finish a workout and close the app, it keeps counting as if I'm still training" (23 Aug 2026); "Doesn't show you old sets" (27 Aug 2026). — [mwm.ai](https://mwm.ai/apps/gymshark-training-and-fitness/1139151320)
- The separate Gymshark shopping app ("the most seamless way to shop Gymshark") has no workout features, only shop categories like "Hybrid Training" and "Lifting". — [Gymshark app page](https://www.gymshark.com/pages/gymshark-app)

### Inferences
- The promised overhaul (an AI trainer) seems never to have shipped. The training product looks parked while Gymshark puts its effort into commerce and loyalty. That is a cautionary data point, not a model to copy.
- No evidence was found that the training features moved into the shopping app.

### Gaps
- I could not find an official discontinuation date or announcement (newsroom/blog), or a statement on what happens to user data.

## 1. What screens a new user goes through, and what onboarding asks

### Takeaway
Onboarding is short and generic: an account plus a few profile fields (gender, measurement units) and a notification prompt. I found no evidence of a goal or level quiz that builds a plan.

### Cited Findings
- A reviewer says onboarding "is also simple and quick, collecting general data around gender, measurement system, and notifications push". **[snippet; date unknown, probably before 2025]** — [Medium, Liliia Mandrino](https://liliiamandrino.medium.com/gymshark-app-review-dee71c173f9b)
- Tom's Guide says the "overall layout isn't tailored to your goals or progress" and notes limited personalisation. **[snippet]** — [Tom's Guide](https://www.tomsguide.com/wellness/fitness/gymshark-training-app-review-effective-workouts-for-free)
- Gymshark Loyalty gives XP for downloading the app, so the app is tied to a Gymshark account. **[snippet]** — [Gymshark Loyalty UK](https://uk.gymshark.com/pages/gymshark-loyalty)

### Inferences
- There is no plan-building questionnaire. The user lands in a library and chooses for themselves.

### Gaps
- I found no exact screen sequence, no account options (Apple/Google sign-in), and no 2025-2026 change to onboarding. Screen galleries (Mobbin/ScreensDesign) were not reachable.

## 2. Home, tabs, and how workouts and programs are offered

### Takeaway
The app is a free library of trainer- and athlete-led workouts and multi-week programmes, filterable by equipment, body part, creator and training type. It has a "Create" tab for custom workouts and a 66-day habit programme (Gymshark66).

### Cited Findings
- The store description: "thousands of free workouts" led by trainers and athletes, covering gym, home, bodyweight and running plans. Workouts filter by **equipment, body part, creator, or training type**. — [mwm.ai (App Store mirror)](https://mwm.ai/apps/gymshark-training-and-fitness/1139151320)
- Categories span levels and types: HIIT, lifting, stretching, functional. The headline feature is **Gymshark66**, a 66-day programme where you pick three daily habits and track them. — [mwm.ai](https://mwm.ai/apps/gymshark-training-and-fitness/1139151320); background on the challenge: [Gymshark blog: What is #Gymshark66](https://www.gymshark.com/blog/article/what-is-the-gymshark-66-challenge)
- Programmes are designed and led by Gymshark athletes and coaches. They "typically run between four and twelve weeks" with weekly structures, aimed at muscle building, fat loss, strength and general fitness, and include home options. — [Fitness Tools Reviewed (Apr 2026)](https://fitnesstoolsreviewed.com/app-reviews/gymshark-training-review-worth-the-hype-after-testing/)
- The brand has claimed "over 450 free workouts and programmed training plans". **[snippet; an older figure]** — [Tom's Guide](https://www.tomsguide.com/wellness/fitness/gymshark-training-app-review-effective-workouts-for-free)
- Reviewers praise "easy navigation". The photos and videos "feel like they belong in a more premium (ie, expensive) app". **[snippet]** — [Tom's Guide](https://www.tomsguide.com/wellness/fitness/gymshark-training-app-review-effective-workouts-for-free)
- There are "no community features like leaderboards or forums". **[snippet]** — [Tom's Guide](https://www.tomsguide.com/wellness/fitness/gymshark-training-app-review-effective-workouts-for-free). Contradicted by Fitness Tools Reviewed, which mentions sharing workouts and celebrating milestones ([link](https://fitnesstoolsreviewed.com/app-reviews/gymshark-training-review-worth-the-hype-after-testing/)). That article reads as generic and should be weighted low.

### Inferences
- Discovery is browse-first: library, then filters, then a workout or programme. The "creator" filter (pick by athlete) is the distinctive brand-driven axis.

### Gaps
- I could not verify the exact names of the bottom tabs beyond "Create", the home layout, the duration and level filters, or the tap count to start a workout. No source described how a programme lays out the week (fixed days or flexible order).

## 3. The workout page and the in-workout screen

### Takeaway
It is a hybrid. Each exercise has a video demo with a built-in timer, and a rest timer can be adjusted mid-workout. The user also logs sets, reps and weight. Timed exercises are recorded after the fact rather than followed live.

### Cited Findings
- Every exercise has a video demonstration with coaching cues. — [Fitness Tools Reviewed](https://fitnesstoolsreviewed.com/app-reviews/gymshark-training-review-worth-the-hype-after-testing/); "Gymshark guides you through each exercise with a video demonstration" **[snippet]** — [Tom's Guide](https://www.tomsguide.com/wellness/fitness/gymshark-training-app-review-effective-workouts-for-free)
- Gymshark's help text says the rest timer can be changed during a workout via the rest timer icon. **[snippet]** — [Gymshark blog/help](https://uk.gymshark.com/blog/article/the-gymshark-training-app-for-ios-and-android)
- App Store reviewers mention "the built in timer on each video", and say the app "takes me through my workout and timed my rest periods". **[snippet]** — [App Store (US)](https://apps.apple.com/us/app/gymshark-training-and-fitness/id1139151320)
- A reviewer says timed exercises are tracked "post facto, so it doesn't follow the exercise in real time", and that you may need your own timer for variable rest. **[snippet]** — [Medium, Liliia Mandrino](https://liliiamandrino.medium.com/gymshark-app-review-dee71c173f9b)
- A 2026 bug report: after finishing and closing the app "it keeps counting as if I'm still training". — [mwm.ai](https://mwm.ai/apps/gymshark-training-and-fitness/1139151320)

### Gaps
- I found nothing on what the pre-start page shows (duration, equipment, exercise list), on how you advance to the next exercise (a swipe, a button, or automatic), or on audio cues or voice coaching. No source described a finish or summary screen.

## 4. Logging weights, progression, custom workouts, progress

### Takeaway
It logs sets, reps and weight, and automatically records 1RMs and PBs for the main lifts with graphs. It does not suggest progression. A custom-workout builder uses a library of about 700 exercises.

### Cited Findings
- From Gymshark's help text: "track your workouts and record your sets, reps, and weight". The progress view records PBs on the fundamental lifts (squat, bench, deadlift) with visual graphs, and "all 1 rep maxes are recorded automatically… automatically updated every time you hit a new PB". **[snippet]** — [Gymshark blog/help](https://uk.gymshark.com/blog/article/the-gymshark-training-app-for-ios-and-android)
- Builder: workouts are built from "over 700 exercises" with reps, sets and weights set per exercise. The path is "Select the 'Create' tab, select 'Workouts' and click 'Create a Workout'". **[snippet]** — [Gymshark blog/help](https://uk.gymshark.com/blog/article/the-gymshark-training-app-for-ios-and-android); a reviewer also describes a "Custom" section where you can add your own exercises **[snippet]** — [Medium, Liliia Mandrino](https://liliiamandrino.medium.com/gymshark-app-review-dee71c173f9b)
- The store description lists "progress tracking (reps, sets, workouts)" and building custom routines. — [mwm.ai](https://mwm.ai/apps/gymshark-training-and-fitness/1139151320)
- Analytics are "fairly basic" compared with rivals. — [Fitness Tools Reviewed](https://fitnesstoolsreviewed.com/app-reviews/gymshark-training-review-worth-the-hype-after-testing/)
- Users report "Doesn't show you old sets" (Aug 2026), meaning the previous performance is not shown while logging. — [mwm.ai](https://mwm.ai/apps/gymshark-training-and-fitness/1139151320)
- 2025: logged workouts earned loyalty XP, 10 XP per logged workout capped at 50 XP a week. The Loyalty programme launched in May 2025. By Sep 2026 users said they "can no longer earn XP by logging workouts". — [Gymshark Loyalty AU](https://au.gymshark.com/pages/gymshark-loyalty); [Retail Gazette, May 2025](https://www.retailgazette.co.uk/blog/2025/05/gymshark-loyalty-scheme/); [mwm.ai](https://mwm.ai/apps/gymshark-training-and-fitness/1139151320)

### Inferences
- Progress here means records (1RM/PB), not coaching. No source mentions "next time add weight" style suggestions. Combined with "doesn't show old sets", that is a clear gap.
- The biggest 2025 change was not inside the training product. It was the link to commerce: workouts became a way to earn shop loyalty XP. That link appears to have broken in 2026.

### Gaps
- I could not confirm streaks, a calendar, a history list, or a weekly schedule view.

## 5. Apple Health / watch, pricing, shop

### Takeaway
The app is free with no confirmed paid tier. It syncs with Apple Health but has no Apple Watch app. Its shop link runs mainly through loyalty XP rather than in-workout product placement (as far as I could find).

### Cited Findings
- It syncs workout data with Apple Health. — [mwm.ai](https://mwm.ai/apps/gymshark-training-and-fitness/1139151320)
- An App Store reviewer complained the app "is not compatible with apple watch". **[snippet]** — [App Store (Armenia storefront)](https://apps.apple.com/am/app/gymshark-training-and-fitness/id1139151320)
- Gymshark describes the app as free. The listing reportedly shows in-app purchases, but none are identified. — [Fitness Tools Reviewed](https://fitnesstoolsreviewed.com/app-reviews/gymshark-training-review-worth-the-hype-after-testing/); "stream on-demand workouts to your phone for free" **[snippet]** — [Tom's Guide](https://www.tomsguide.com/wellness/fitness/gymshark-training-app-review-effective-workouts-for-free)
- A user plea from Jul 2026: "Please keep it FREE". — [mwm.ai](https://mwm.ai/apps/gymshark-training-and-fitness/1139151320)

### Gaps
- I found no evidence on Android Health Connect / Google Fit, on Garmin, or on whether the app links to products in the shop (for example, the gear worn in a workout).
