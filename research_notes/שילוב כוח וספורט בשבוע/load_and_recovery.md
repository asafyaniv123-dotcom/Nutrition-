# Total weekly training load, recovery and injury/burnout risk for recreational adults doing several sports per week

Scope: recreational and intermediate adults, not elite athletes. These notes are for an app that caps weekly load and warns the user when they plan too much. Most of the evidence on load and injury comes from elite team sports and novice runners, so every threshold below is a heuristic for recreational adults, not a validated cutoff.

## 1. How to quantify load across different sports (session-RPE, weekly load, monotony, strain)

### Takeaway
Session-RPE puts every sport on one scale: CR-10 rating × minutes = arbitrary units (AU). The weekly sum is the load, mean/SD of the daily loads is the monotony, and load × monotony is the strain. It has been validated against heart-rate and VO2 measures in endurance, team and resistance training, which makes it the natural common unit for an app that mixes sports.

### Cited Findings
- **Formula.** Session load (AU) = session duration (min) × session RPE on the modified CR-10 scale. Worked example: 87 min × RPE 4 = 348 AU. — [Haddad et al. 2017, Front Neurosci](https://www.frontiersin.org/articles/10.3389/fnins.2017.00612/full)
- **CR-10 anchors (Foster 2001, modified).** 0 Rest; 1 Very, very easy; 2 Easy; 3 Moderate; 4 Somewhat hard; 5 Hard; 7 Very hard; 10 Maximal. 6, 8 and 9 have no label. The rating is given retrospectively for the whole session. — [Haddad et al. 2017](https://www.frontiersin.org/articles/10.3389/fnins.2017.00612/full)
- **Original paper.** Foster et al. 2001, "A New Approach to Monitoring Exercise Training", J Strength Cond Res 15(1):109–115. By 2017 it had about 950 citations, and 36 studies had examined the method's validity and reliability. — [Haddad et al. 2017](https://www.frontiersin.org/articles/10.3389/fnins.2017.00612/full)
- **Validity across sports.** Correlation with Edwards' TRIMP (heart rate): r = 0.54–0.78 in soccer and 0.83 in Australian football. Against VO2 in steady-state and interval sessions: r = 0.75, or 0.80 for %VO2max. Resistance training: ICC 0.88 (Day 2004) and 0.95 (McGuigan & Foster 2004). Basketball: ICC 0.95. It agrees poorly with high-speed running distance in soccer (r = 0.11). — [Haddad et al. 2017, Table 2](https://www.frontiersin.org/articles/10.3389/fnins.2017.00612/full)
- **Weekly load, monotony, strain (as described in the consensus statement).** "If these parameters are summated on a weekly basis, it is called the total training load… The daily mean divided by the SD was defined as the monotony. The product of the weekly training load and monotony was calculated as strain." Foster noted that spikes in monotony and strain lined up with later illness or injury. — [Meeusen et al. 2013 ECSS/ACSM consensus](https://pubmed.ncbi.nlm.nih.gov/23247672/) (text via [Loughborough repository](https://dspace.lboro.ac.uk/2134/17104))
- **Thresholds are personal, not fixed.** Foster 1998 (25 experienced athletes) found that "a high percentage of illnesses could be accounted for when individual athletes exceeded individually identifiable training thresholds, mostly related to the strain of training." — [Foster 1998, MSSE 30(7):1164–8](https://0-www-ncbi-nlm-nih-gov.brum.beds.ac.uk/pubmed/9662690)
- **Monotony in horses (the origin of the idea).** Horses tolerated progressive load increases "until the normal recovery days were made harder (e.g., the monotony of training was increased)". Performance then deteriorated and they showed signs resembling overtraining. — [Meeusen et al. 2013](https://pubmed.ncbi.nlm.nih.gov/23247672/)
- **People train harder than planned on easy days.** Foster found that on days the coach meant to be "easy", athletes often trained "meaningfully longer and/or more intense". — [Meeusen et al. 2013](https://pubmed.ncbi.nlm.nih.gov/23247672/)
- **Typical session values (football codes, elite).** Lower-intensity sessions are about 300–500 AU and higher-intensity sessions about 700–1000 AU. Weekly thresholds above which injury likelihood rose: 3000–5000 AU per week in preseason (50–80% likelihood of injury) and 1700–3000 AU per week in-season. — [Gabbett 2016, BJSM (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4789704)
- **Absolute week-to-week jumps (elite, in AU).** Rogalski: weekly change over 1750 AU gave OR 2.44–3.38, and a 2-weekly change over 4000 AU gave OR 4.74. Cross: a week-to-week change of 1069 AU raised injury risk in rugby union. — [Gabbett 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4789704)
- **RPE and intensity anchors in the WHO guideline.** Moderate is about 3 to <6 METs, or about 5–6 on a 0–10 effort scale. Vigorous is ≥6 METs, or about 7–8 on that scale. — [Bull et al. 2020, WHO guidelines, BJSM](https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/)

### Inferences
- An app can ask for one number per session: "how hard was the whole session, 0–10?". Multiplied by minutes, it gives load for running, lifting, ball sports or climbing alike. That makes it the right common unit for a mixed-sport week.
- The 0–10 scale matches the WHO intensity bands: RPE 5–6 counts as moderate minutes and RPE ≥7 as vigorous minutes. One rating therefore serves both the health floor and the load cap.
- Illustrative recreational week (my own arithmetic, not a source value): 3 × 45 min at RPE 4 = 540 AU, plus 2 × 60 min of lifting at RPE 6 = 720 AU, plus one 90 min game at RPE 7 = 630 AU. Total about 1900 AU, which sits inside the elite in-season band. The elite AU thresholds are therefore not usable as absolute caps for recreational users. Compare each user to their own recent weeks.
- Monotony is computed over 7 days including rest days (load 0). Rest days raise the SD, so more rest means lower monotony. A week with no rest day and similar sessions every day gives high monotony.

### Gaps
- I could not confirm the widely quoted monotony threshold of ">2.0" from Foster 1998 itself. The abstract describes individually identified thresholds. Treat 2.0 as folklore unless the full text is checked (MSSE 30(7):1164–1168).
- I found no published reference values of weekly AU for recreational adults. The ones above are elite team-sport values.
- Haddad et al. do not state the timing of the RPE rating (the commonly cited "about 30 min after the session" was not confirmed in the text I read).

## 2. Acute:chronic workload ratio (Gabbett 2016) and the later criticism: what remains defensible

### Takeaway
Gabbett's 0.8–1.3 "sweet spot" and ≥1.5 "danger zone" come from elite team-sport and cricket data. The ratio has since been heavily criticised as a causal or prognostic tool (Impellizzeri 2020; Lolli 2019, on mathematical coupling). What survives for an app is a simpler, weaker claim: avoid sudden jumps in weekly load relative to what the person has recently been doing, and avoid both chronic under-loading and abrupt spikes. Use it as a warning heuristic, never as a risk prediction.

### Cited Findings
- **Gabbett 2016, sweet spot and danger zone.** ACWR 0.8–1.3 is the "sweet spot" and ≥1.5 the "danger zone". Gabbett himself cautions that different sports may have different load–injury relationships. — [Gabbett 2016, BJSM 50(5):273–280](https://pmc.ncbi.nlm.nih.gov/articles/PMC4789704)
- **Cricket fast bowlers.** ACWR ≤0.99 was associated with about a 4% chance of injury in the next 7 days, and ACWR ≥1.5 with 2–4 times that risk. Similar patterns were reported in rugby league and soccer using weekly distance. — [Gabbett 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4789704)
- **Weekly change.** Loads held roughly constant (−5% to +10% vs the previous week) carried less than 10% injury risk. A ≥15% increase raised risk to about 21–49%. The recommendation to keep weekly increases under 10% rests on "unpublished observations". Piggott: about 40% of injuries followed a change of more than 10% in the preceding week. — [Gabbett 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4789704)
- **Paradox.** Athletes used to high training loads have fewer injuries than those training at lower loads. Under-training is also a risk. — [Gabbett 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4789704)
- **Systematic review support (pre-critique).** A review found "a trend towards the ratios of 0.80–1.30 demonstrating the lowest risk of injury." — [PMC7534940](https://pmc.ncbi.nlm.nih.gov/articles/PMC7534940)
- **Impellizzeri 2020 critique.** Recommending the ACWR as a prognostic factor implies a causal effect, and that raises conceptual and methodological problems. There are known issues with ratio data and unrecognised assumptions. The only reference model is Banister's impulse-response model, and an additive model was turned into a ratio without justification. The metrics lack a physiological, biological or computational rationale as causal factors in injury. IJSPP 15:907–913, doi 10.1123/ijspp.2019-0864. — [Impellizzeri et al. 2020, IJSPP (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC7534938)
- **"Time to dismiss ACWR".** In a companion Sports Medicine paper (2020/21), simulations with made-up chronic-load values gave similar associations. The authors conclude this "disprove[s] the etiological theory behind this ratio and its components." — [Impellizzeri et al., Sports Med 2021](https://iris.univr.it/retrieve/e34cfb98-e922-4c2f-aab5-18583ab7e31b/Impellizzeri_What%20Role%20Do%20Chronic%20Workloads%20Play_SportMed_2021.pdf)
- **Study design critique.** A Journal of Athletic Training critique (Part 2, 2020) argues that the design limitations make the existing studies unsuitable for deciding how to use acute load, chronic load and their ratio to reduce injury risk. — [PMC7472986](https://pmc.ncbi.nlm.nih.gov/articles/PMC7472986)
- **Lolli 2019, mathematical coupling.** In the conventional ratio, the acute week is included in the chronic average, which creates a spurious correlation (about r = 0.52 in their simulation). The proposed fix is an "uncoupled" ACWR that leaves the current week out of the chronic window. Worked example: 1.45 coupled vs 1.71 uncoupled. — [Lolli et al. 2019, BJSM 53(15):921](https://bjsm.bmj.com/content/53/15/921.abstract)
- **The coupling effect is small in practice (contested).** In 28 elite cricket fast bowlers, coupled and uncoupled ACWR gave R² = 0.99 and the same injury likelihoods. — [Windt/Gabbett-group study, PubMed 31291651](https://pubmed.ncbi.nlm.nih.gov/31291651/). Coyne et al. 2019 also found the differences small in elite sport. — [ECU repository](https://ro.ecu.edu.au/ecuworkspost2013/7321/)
- **Editorial stance.** A 2021 Frontiers in Physiology editorial titled "ACWR: Is there scientific evidence?" notes substantial criticism of the ratio (Impellizzeri 2020a,b; Wang 2020). — [PMC8138569](https://pmc.ncbi.nlm.nih.gov/articles/PMC8138569)

### Inferences
- What is defensible for an app:
  1. Compare this week's planned load with the average of the previous 3–4 weeks, excluding this week (uncoupled).
  2. Warn on large relative jumps. Above about +30% is a reasonable "you're spiking" flag, and above about +50% (equivalent to ACWR ≥1.5) is a stronger warning.
  3. Phrase both as "unusually big jump vs your recent weeks", not as an injury probability.
- Do not show injury percentages (for example "21–49% risk"). They come from elite cohorts, partly from unpublished data, and the critique says they are not causal.
- Taken together, the "<10%" weekly-increase advice is the weakest number here. It comes from unpublished observations, and the runner trials below found no benefit from it. A band of 10–30% is a more honest soft cap.
- For a new user with no history, chronic load is undefined. Start from the plan itself and the WHO floor, and only begin ratio warnings after about 3 weeks of logs.

### Gaps
- I found no study that validates the ACWR in recreational multi-sport adults.
- I could not read the full text of Impellizzeri 2020 (IJSPP). Its points above come from the abstract and indexed summaries.

## 3. Validity of the "10% rule" (Buist 2008; Nielsen 2014)

### Takeaway
The only RCT of the 10% rule in novices (Buist 2008, n = 532) found no reduction in injuries: 20.8% vs 20.3%. Nielsen 2014 (n = 874 novice runners, GPS) suggests risk may rise above about +30% per week, measured over 2 weeks, but that result was not statistically significant (HR 1.59, p = 0.07). The evidence supports avoiding big spikes, not the specific 10% figure.

### Cited Findings
- **Buist et al. 2008 (GRONORUN), Am J Sports Med 36:33–39.** RCT in novice runners preparing for a 4-mile (6.7 km) event. A standard 8-week programme was compared with a graded 13-week programme built on the 10% rule. Running-related injuries: graded 20.8% (52/250) vs standard 20.3% (48/236), p = 0.90. "No effect of a graded training program… applying the 10% rule, on the incidence of RRI." — [Groningen portal](https://research.rug.nl/en/publications/no-effect-of-a-graded-training-program-on-the-number-of-running-r/); [PEDro](https://search.pedro.org.au/search-results/record-detail/20220); results table in [PMC9528699](https://pmc.ncbi.nlm.nih.gov/articles/PMC9528699/table/i1938-162X-57-7-650-t02). One journal-club summary gives n = 352, which conflicts with the 532 above; 532 is the figure in the abstract-based sources.
- **Nielsen et al. 2014, JOSPT.** 874 healthy novice runners followed with GPS. Progression >30% vs <10% gave HR 1.59 (95% CI 0.96–2.66; p = 0.07), and the effect was concentrated in distance-related injuries (for example patellofemoral pain and Achilles problems). Authors: novices "may be well advised to progress their weekly distances by less than 30% per week over a 2-week period". There was no significant difference in overall injury rate across the three exposure groups. — [Aalborg portal](https://vbn.aau.dk/da/publications/excessive-progression-in-weekly-running-distance-and-risk-of-runn); [PMC4842282](https://pmc.ncbi.nlm.nih.gov/articles/PMC4842282)
- **Earlier pilot (Nielsen 2013, n = 60, 10 weeks).** Weekly increases above 30% may become harmful. "No clear evidence for safe progression of weekly volume exists". Some people tolerate 20–25% per week for short periods. — [research.rug.nl](https://research.rug.nl/en/publications/can-gps-be-used-to-detect-deleterious-progression-in-training-vol/)
- **Run Clever RCT (2018).** Progressing running volume vs progressing intensity made no difference to injury risk. — [PMC6253751](https://pmc.ncbi.nlm.nih.gov/articles/PMC6253751)

### Inferences
- A soft warning above about +30% per week (2-week window) has some observational support for running. A hard cap at +10% does not have RCT support.
- The running evidence is about distance in a single sport. In a mixed-sport week, session-RPE load is the more comparable unit, but there is no trial applying these percentages to combined load.

### Gaps
- I found no trial of progression rules for strength training or for multi-sport recreational athletes.

## 4. Practical caps by training age: sessions and hours per week, hard days, 80/20, rest days

### Takeaway
The firm recommendations are: at least one full passive rest day per week (ECSS/ACSM consensus), and most endurance time at low intensity with about 20% hard (Seiler's elite description, supported by trials in recreational athletes). I found no authoritative numeric caps on sessions, hours or hard days per week by training age for recreational adults. Any such caps would be the app's design choices, built from the principles below.

### Cited Findings
- **Rest day.** "It is generally recommended that athletes should have at least one passive rest day each week, because the absence of a recovery day, especially during intensified training periods, is closely related to the onset of signs of OR and underrecovery." — [Meeusen et al. 2013](https://pubmed.ncbi.nlm.nih.gov/23247672/)
- **Monotony is a training error.** The consensus checklist "Are there training errors?" lists: training volume increased (h/wk, km/wk), training intensity increased significantly, training monotony present, high number of competitions. — [Meeusen et al. 2013, Table 1](https://pubmed.ncbi.nlm.nih.gov/23247672/)
- **80/20.** Elite endurance athletes do about 80% of training at low intensity (<2 mM lactate, "zone 1") and about 20% at high intensity (≥4 mM, "zone 3"), with little threshold work ("zone 2", about 4 mM). — [Stöggl & Sperlich 2015, Front Physiol, citing Seiler 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC4621419/)
- **Recreational athletes.** "Emerging prospective randomized controlled studies have demonstrated superior responses… when applying a polarized TID in well-trained and recreational individuals" compared with emphasis on high-volume low-intensity or threshold training. Caveat: "polarized" is defined differently across studies. — [Stöggl & Sperlich 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4621419/)
- **Variation in response.** In 13 swimmers given the same 10-day overload, 7 coped, 3 struggled (higher POMS mood disturbance, lower muscle glycogen) and 3 had to be dropped from the study. The same plan does not fit everyone. — [Meeusen et al. 2013](https://pubmed.ncbi.nlm.nih.gov/23247672/)
- **Cricket spacing.** Bowlers with less than 2 days' recovery between sessions had a relative injury risk of 2.4. More than 5 days' recovery was also linked to higher risk (RR 1.8), which fits the "under-loading is risky too" message. — [Gabbett 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4789704)
- **Upper limit for health.** WHO sets no upper limit or harm threshold: "it is not possible to specify the physical activity levels where diminishing returns begin". Potential harms are managed by increasing activity gradually. — [Bull et al. 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/)

### Inferences
- Suggested app heuristics. These are my synthesis, not source values; label them as defaults the user can change:
  - At least 1 full rest day in 7, with no session logged.
  - Count RPE ≥7 sessions (WHO "vigorous" band) as hard days and aim for about 20% of weekly minutes in that band.
  - Do not put two hard days back to back for the same body region (see section 5 timelines).
  - Beginners: about 2–3 hard days per week. Intermediate: about 3–4.
- Weekly hours: tie any cap to the user's own recent history (section 2) rather than to an absolute number, since WHO gives no ceiling.
- Multi-sport implication: a ball game, a climbing session and an interval run all count as hard days if rated RPE ≥7, even though they are different sports. This is the main thing a mixed-sport planner misses.

### Gaps
- I found no source giving numeric weekly session or hour caps, or the number of hard days, stratified by training age (beginner, intermediate) for recreational adults. The 2–3 and 3–4 hard days above are unsourced design defaults.
- I could not verify the ACSM 2009 progression position stand (Ratamess) or ACSM 2011 (Garber) frequency figures in this round. The commonly quoted values are 2–3 resistance days per week for novices, up to 4–5 for advanced, and about 48 h between sessions for the same muscle group. They need a direct check before use.

## 5. Recovery timelines (heavy lower-body strength, hard run or intervals, long run, heavy pulling)

### Takeaway
Typical recovery windows:

| Session | Recovery window | Note |
|---|---|---|
| Heavy lower-body strength | about 48–72 h | |
| Upper-body strength, including heavy pulling | about 24 h or less | |
| Sets taken to failure | add about 24–48 h | |
| Moderate running intervals | about 24 h for most people | a minority still fatigued at 24 h |
| Hard long run | about 2–3 days before the next hard session | from coaching sources, not trials |
| Marathon | about 7 days | |

### Cited Findings
- **Lower vs upper body.** "Greater recovery times are needed for the lower body (48–72 hours) compared to 24 h or less for the upper body." Multi-joint, eccentric and lengthened-position exercises raise recovery demands. — [Sousa, Zourdos, Storey & Helms 2024, J Hum Kinet 91 (PMC11057610)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11057610)
- **Failure vs non-failure.** Countermovement jump (CMJ) was back to baseline as soon as 6 h after non-failure training but stayed reduced for up to 48 h after failure training. Morán-Navarro 2017 (equal volume): the failure groups needed 24–48 h longer to recover. — [Sousa et al. 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11057610); [Morán-Navarro 2017, PubMed 28965198](https://pubmed.ncbi.nlm.nih.gov/28965198/)
- **Other strength windows.**
  - Raastad 2000: 3 h after moderate intensity, 33 h after 100% intensity.
  - Raeder 2016: e1RM and jumps back to baseline by about 3 days.
  - Thomas 2018: jump about 48 h, strength and sprint about 72 h.
  - Howatson 2016: maximal force impaired for up to 24 h after strength work.
  - Caveat: these come from small lab studies, mostly of trained men, and the authors say the evidence "is not yet prescriptive". — [Sousa et al. 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11057610)
- **Muscle-damage markers depend on the initial strength loss.** A meta-analysis of 141 studies found that recovery time depends on how much strength was lost at 24–48 h. — [Sports Med Open 2023, s40798-023-00597-1](https://link.springer.com/10.1186/s40798-023-00597-1)
- **Creatine kinase.** CK rises after eccentric or unaccustomed exercise and stays elevated "from several days to up to a little over 1 wk". After one eccentric session with about a 10-fold CK rise, the response to concentric strength training was delayed "for several weeks". — [Meeusen et al. 2013](https://pubmed.ncbi.nlm.nih.gov/23247672/)
- **Intervals.** Twenty recreational club runners did 6 × 800 m. Most had recovered within 24 h, but a minority still showed fatigue, and those not recovered by 24 h were at increased risk of running-related injury. — [Frontiers Sports Act Living 2022, 10.3389/fspor.2022.830278](https://frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2022.830278/text)
- **Marathon.** In recreational runners, the physiological capacity linked to marathon performance was back within 7 days. — [PMC5613699](https://pmc.ncbi.nlm.nih.gov/articles/PMC5613699)
- **Long run (coaching source, lower quality).** An easy-pace long run needs little extra recovery. A hard long run needs the same as any hard workout: about 2 days for young runners, 3 or more for older runners. — [Outside/Run](https://run.outsideonline.com/training/recovery/long-run-recovery/?scope=anon)

### Inferences
- Default spacing rules for the app:
  - Heavy legs (squat or deadlift day) → no hard lower-body session (intervals, plyometrics, a hard game) for about 48 h, and about 72 h if sets went to failure or included a lot of eccentric work.
  - Heavy pull or push upper-body day → the same muscles can work hard again after about 24–48 h.
  - Interval run → about 24–48 h before the next hard session.
  - Hard long run or race → 2–3 days. Marathon → about 7 days before hard work.
- Cross-sport: heavy legs the day before a hard interval run or a football game stacks two lower-body loads inside the 48–72 h window. That is exactly the conflict a multi-sport planner should flag.
- Asking whether a set went to failure (or using RIR) changes the recommended gap by about 24–48 h, so it is worth one question.

### Gaps
- I found no study specific to recovery after heavy pulling. "Upper body ≤24 h" is the closest evidence, and back or grip-intensive work may differ.
- No source gave long-run recovery for recreational runners in hours. The 2–3 day figure is from coaching sources.
- I did not find interference (concurrent-training) spacing data. The commonly quoted figure of 6–24 h between strength and endurance sessions was not verified here.

## 6. Self-reportable signs of non-functional overreaching and overtraining (Meeusen 2013) and what the app should ask

### Takeaway
The consensus distinguishes functional overreaching (FOR; recovery in days to about 2 weeks), non-functional overreaching (NFOR; weeks to months) and overtraining syndrome (OTS; months or longer). They differ by time to recover, not by the type of training. No single marker is diagnostic, and resting HR is inconsistent. The best early signals a user can self-report are:
- performance that keeps falling despite rest
- mood disturbance (low vigour, high fatigue, and in OTS, depression)
- sleep problems
- illness, especially upper respiratory infections
- life stress
- the training errors (volume or intensity jumps, monotony)

### Cited Findings
- **Definitions.**
  - Overreaching: a short-term decrement in performance, "in which restoration… may take from several days to several weeks".
  - Overtraining: a long-term decrement where restoration "may take several weeks or months".
  - "It is possible to recover from a state of OR within a 2-wk period". Overtrained athletes "may take months or possibly years".
  - Source: [Meeusen et al. 2013, MSSE 45(1):186–205](https://pubmed.ncbi.nlm.nih.gov/23247672/)
- **NFOR signs.** "Performance decrements, psychological disturbance (decreased vigor, increased fatigue), and hormonal disturbances… athletes will need weeks or months to recover." Confounders: inadequate energy or carbohydrate intake, illness (most commonly URTI), psychosocial stressors (work, family) and sleep disorders. — [Meeusen et al. 2013](https://pubmed.ncbi.nlm.nih.gov/23247672/)
- **OTS core.** A sport-specific decrease in performance plus mood disturbance that "persists despite a period of recovery lasting several weeks or months". It is diagnosed by excluding other causes, and "the only certain sign is a decrease in performance". — [Meeusen et al. 2013](https://pubmed.ncbi.nlm.nih.gov/23247672/)
- **Mood is the early signal.** "As few as 2 d of intensified training can result in significant increases in POMS measures", and these changes precede biochemical markers such as cortisol. Mood disturbance follows a dose-response with load. In healthy athletes under overload, fatigue and vigour shift the most. In OTS, depression rises the most, and up to 80% of affected athletes show signs of clinical depression. Use "today / right now" wording when load changes over days. — [Meeusen et al. 2013](https://pubmed.ncbi.nlm.nih.gov/23247672/)
- **Mood-guided load adjustment.** Studies that reduced training load when POMS total mood disturbance exceeded a personal baseline, and increased it when disturbance was minimal, reported lower OTS incidence. No large controlled replications yet. — [Meeusen et al. 2013](https://pubmed.ncbi.nlm.nih.gov/23247672/)
- **Short instruments.**
  - TDS: a 7-item Training Distress Scale (5 depression + 2 anger items).
  - POMS "energy index": vigour minus fatigue, which responded to both training and recovery.
  - RESTQ-Sport: 77 items, 19 factors.
  - SFMS questionnaire: 54 yes/no items.
  - Source: [Meeusen et al. 2013](https://pubmed.ncbi.nlm.nih.gov/23247672/)
- **Heart rate.**
  - Short-term overload (<2 weeks): resting HR rose by about +4.5 bpm on average and max HR fell by about −7.5 bpm.
  - Longer intensified training (>2 weeks): only the lower max HR persisted (−3.6 bpm).
  - "Changes of resting heart rate are not consistently found in athletes experiencing OTS."
  - Source: [Meeusen et al. 2013](https://pubmed.ncbi.nlm.nih.gov/23247672/)
- **Carbohydrate and energy.** Runners who raced 16–21 km daily for 7 days lost less performance and had fewer overreaching symptoms on 8.5 g/kg/day carbohydrate than on 5.5 g/kg/day. Athletes in hard training tend not to raise their food intake and may be in negative energy balance. — [Meeusen et al. 2013](https://pubmed.ncbi.nlm.nih.gov/23247672/)
- **Prevention list.** Monitor combined performance, physiological, biochemical, immunological and psychological variables. "No single marker can be taken as an indicator". Rest and sleep come first. — [Meeusen et al. 2013](https://pubmed.ncbi.nlm.nih.gov/23247672/)

### Inferences
- A short daily or weekly check-in the app could ask, each item mapped to the consensus:
  1. Energy or vigour today (1–5).
  2. Fatigue (1–5). Item 2 minus item 1 gives an energy index.
  3. Sleep quality and hours.
  4. Mood (low or irritable).
  5. Muscle soreness (1–5).
  6. "Has performance in a usual session dropped for more than a week?"
  7. Illness or sore throat in the last week.
  8. Work or life stress (1–5).
  9. Appetite or eating less than usual.
  10. Optional: morning resting HR, compared with the user's own baseline.
- Warning logic:
  - A soft flag when 2 or more items are worse than the user's own baseline for 3 or more consecutive days and weekly load rose.
  - A strong flag ("consider 1–2 easy weeks; see a doctor if it persists") when performance has dropped for more than 2 weeks despite rest. That 2-week line is the FOR→NFOR boundary in the consensus.
- Weight resting HR low in the logic because the consensus calls it inconsistent.
- Because the reflection is the app's core, these items fit a daily summary. Mood carries the most weight because it moves first (2 days) and precedes the biochemical markers.

### Gaps
- No validated short (≤5 item) recreational-adult questionnaire was confirmed. The TDS (7 items) is the shortest validated tool found, and it was built from college swimmers.

## 7. Baseline and floor: WHO 2020 and ACSM

### Takeaway
WHO 2020 gives the floor for adults: 150–300 min of moderate aerobic activity, or 75–150 min vigorous, or an equivalent mix, per week. It adds muscle-strengthening of moderate or greater intensity for all major muscle groups on at least 2 days per week. Older adults add multicomponent balance and strength work on at least 3 days per week. There is no upper limit; going above 300 min moderate (or 150 min vigorous) may bring further benefit. The ACSM figures were not verified in this round.

### Cited Findings
- **Adults 18–64.**
  - Aerobic: "at least 150–300 min of moderate-intensity aerobic physical activity; or at least 75–150 min of vigorous-intensity… or an equivalent combination" per week.
  - Strength: muscle-strengthening at moderate or greater intensity, involving all major muscle groups, on 2 or more days per week.
  - Above the floor: more than 300 min moderate or 150 min vigorous per week may add benefit, unless chronic conditions contraindicate it.
  - Source: [Bull et al. 2020, WHO guidelines, BJSM 54:1451–1462](https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/)
- **Older adults (65+).** The adult recommendations plus "varied multicomponent physical activity that emphasises functional balance and strength training" at moderate or greater intensity on 3 or more days per week. — [Bull et al. 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/)
- **Sedentary time.** Reduce it. Replacing it with activity of any intensity helps. — [Bull et al. 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/)
- **No ceiling.** "It is not possible to specify the physical activity levels where diminishing returns begin". Manage harms by increasing gradually. — [Bull et al. 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/)
- **Vigorous counts double (WHO equivalence).** The equivalent-combination wording implies 1 min vigorous ≈ 2 min moderate, as the 75–150 vs 150–300 ranges show. — [Bull et al. 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/)

### Inferences
- The app can show two boundaries on a weekly view:
  - Floor: WHO-equivalent minutes ≥150, counting RPE 5–6 minutes ×1 and RPE ≥7 minutes ×2, plus at least 2 strength days.
  - Soft ceiling: personal, based on the load jump vs the last 3–4 weeks and on the rest-day and hard-day rules. It is not an absolute number, since WHO sets none.
- A multi-sport week that already meets the floor gains little health benefit from extra volume, while spike risk rises. That is a reasonable framing for "you're planning too much".

### Gaps
- ACSM 2009 (Ratamess, progression models) and ACSM 2011 (Garber, quantity and quality of exercise) were not fetched. Their frequency, rest-interval and progression numbers need direct verification before being cited.
