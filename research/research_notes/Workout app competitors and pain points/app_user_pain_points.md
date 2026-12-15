# Pain points and frustrations with workout apps (the software), in users' own words

Scope note: Searched December 2026. **Reddit could not be reached**: the search tool rejects reddit.com and the domain blocks the crawler. Reddit evidence below therefore comes second-hand, through app-company blogs that say they analysed Reddit threads. Those blogs have a commercial interest and give no thread links, so treat that evidence as weaker. Primary evidence came from App Store review pages, Trustpilot and complaint aggregators, Hacker News (via the Algolia API) and peer-reviewed papers. Dates are marked where known. Anything before 2024 is marked [older].

Strength key: **Strong** = many independent sources or a large study. **Medium** = several sources or repeated in reviews. **Weak/anecdotal** = one or two reviews.

---

## 1. Logging friction mid-set (taps, timers, watch)

### Takeaway
Slow set logging is the complaint people most often give for switching apps, according to secondary Reddit analyses. App Store reviews add rest timers that get in the way, fiddly weight adjustment, and Apple Watch/phone desync. A decided-for-you app wins most if it logs a set in about one tap and keeps the timer out of the way of editing.

### Cited Findings
- **Most common switching reason (Medium; second-hand):** a Reddit-analysis blog by a competitor app says "too many taps to log a set" is the single most common reason people switch apps. Users want to log a set in about 2–3 seconds. The blog gives no thread links, and it says its quotes are paraphrased composites. — [Cora Health blog, "Best Workout Tracker per Reddit: 200+ Threads Analyzed" (2026)](https://www.corahealth.app/blog/best-workout-tracker-reddit); the same claim appears in [Setgraph blog (2025)](https://setgraph.app/es/ai-blog/best-workout-tracker-app-reddit)
- Strong is repeatedly named the fastest logger. The same blogs describe a pattern of users moving from Strong to Hevy for features, then back to Strong for speed. — [Setgraph blog](https://setgraph.app/es/ai-blog/best-workout-tracker-app-reddit)
- **Rest timer in the way (Weak/anecdotal, 2025):** a Strong App Store review titled "What have you done!!!" (08/06/2025) says: "Those timers under each set are Very inconvenient". Tapping slightly too low while editing reps starts the timer, which then has to be reset. The reviewer asks for a separate timer window that stays out of the way. — [Strong App Store reviews (AU)](https://apps.apple.com/au/app/strong-workout-tracker-gym-log/id464254577?see-all=reviews&platform=iphone)
- **An update broke the core loop (Weak/anecdotal, 2025):** a Strong review titled "Used to love it — recent update broke the core experience" (10/12/2025) says "watch and phone no longer sync properly". The reviewer could start independent sessions on each device. Set completion did not update reliably, adjusting weight was "difficult and error-prone", rest-time settings reset after updates, programs reverted to old copies, and timers were "a mess". — [Strong App Store reviews](https://apps.apple.com/au/app/strong-workout-tracker-gym-log/id464254577?see-all=reviews&platform=iphone). A separate May 2025 Strong review: "Love the app, but the last watch update sucks". — [same listing, via search snippet](https://apps.apple.com/au/app/strong-workout-tracker-gym-log/id464254577?see-all=reviews&platform=iphone)
- Strong's own release notes list fixes for freezing ("Freezing for users with large workout histories"), timer issues and crashes, which suggests the reported problems were real. — [Strong App Store listing](https://apps.apple.com/ge/app/strong-workout-tracker-gym-log/id464254577)
- **Bodyweight edge case [older, 2018]:** in Strong, bodyweight exercises were set up with weights, and entering reps without a weight did not start the timer. — [Strong App Store reviews](https://apps.apple.com/au/app/strong-workout-tracker-gym-log/id464254577?see-all=reviews&platform=iphone)
- **Supersets and freezing (Weak):** a Fitlist reviewer says the app "thinks they're finished" during a superset before all sets are done, and that it sometimes became unresponsive mid-workout. — [Fitlist App Store](https://apps.apple.com/us/app/-/id696350076)
- **Apple Watch:** a 2026 comparison blog says Hevy's Watch sync has had periods of failing (usually fixed in updates) and Strong's is "less consistent". — [PonteFuerte blog, Hevy vs Strong 2026](https://www.pontefuerteai.com/blog/hevy-vs-strong-vs-pontefuerteai-workout-app-comparison). A Fitbod reviewer mentions occasional Apple Watch connection delays. — [Fitbod App Store reviews](https://apps.apple.com/us/app/fitbod-gym-fitness-planner/id1041517543?see-all=reviews&platform=iphone)
- **Praise is the mirror image:** Hevy's positive reviews praise speed: "Logging a set takes seconds between sets" (nikhildv, Nov 2026). — [Hevy App Store reviews](https://apps.apple.com/us/app/hevy-workout-tracker-gym-log/id1458862350?see-all=reviews&platform=iphone)
- Competitors market tap reduction directly: prefilled previous weights and reps (Loopday), swipe to repeat a set (Setgraph), one tap to add a set (Strength Log). — [Loopday](https://apps.apple.com/us/app/loopday/id6754866075), [Setgraph](https://apps.apple.com/us/app/setgraph-workout-tracker/id1209781676), [Strength Log by GYM](https://apps.apple.com/us/app/strength-log-by-gym/id1661838502)

### Inferences
- Klay's model (weight decided, tap a circle to log the set) directly targets the top switching reason. The danger is the edge cases: correcting a mis-tap, editing reps after a short set, and a timer that starts when you didn't mean it. Reviews show exactly these break trust.
- Regressions after updates are a big, repeated source of anger for loyal users ("used to love it"). Once people rely on the core loop, changing it is risky.
- With no Watch app, Klay avoids the desync category entirely. The cost is that some users want to log from the wrist.

### Gaps
- No primary Reddit quotes on sweaty hands, small targets or the phone locking mid-set: Reddit was unreachable. The search turned up no App Store reviews naming these, though they are plausible.
- No quantitative split of logging complaints by app.

---

## 2. Busy gym realities (machine taken, swaps, travel, missing equipment)

### Takeaway
The searches found little direct evidence. Store reviews show that **wrong equipment assumptions** in generated plans annoy people (for example, weights a machine cannot be set to). Strong user-quoted evidence about taken machines, swaps and travel gyms was not reachable.

### Cited Findings
- Fitbod "seems unaware what standard weight options are for the most used machines, often listing numbers that aren't possible" (Runion, 3★, Nov 2026). — [Fitbod App Store reviews](https://apps.apple.com/us/app/fitbod-gym-fitness-planner/id1041517543?see-all=reviews&platform=iphone)
- A Fitbod reviewer reports trouble finding specific workouts and exercises. — [Fitbod App Store reviews](https://apps.apple.com/us/app/fitbod-gym-fitness-planner/id1041517543?see-all=reviews&platform=iphone)
- A Strong reviewer [older, 2023] asks for fuzzy exercise search and better handling of exercise variations. — [Strong App Store reviews](https://apps.apple.com/au/app/strong-workout-tracker-gym-log/id464254577?see-all=reviews&platform=iphone)
- Fitbod's main draw is equipment-aware generated workouts. Its positive reviews value not having to design a session ("less planning effort"). — [Fitbod App Store reviews](https://apps.apple.com/us/app/fitbod-gym-fitness-planner/id1041517543?see-all=reviews&platform=iphone)

### Inferences
- Klay's "a skipped lift comes back after the others" approach and its today-only swaps answer a real need. The Fitbod machine-weight complaint means suggested weights must snap to what the equipment can actually be set to. Klay's "reductions use the weights available" rule is the right instinct, and it should apply to increases as well.

### Gaps
- No user quotes found on taken machines, crowded gyms or travel gyms. This needs Reddit (r/fitness, r/gym) or manual App Store mining, which the tools here could not reach.

---

## 3. Programming problems (progression, generic plans, ignoring the person)

### Takeaway
For "smart" apps (Fitbod above all), the strongest complaint is **weight suggestions that are wrong or that go backwards**, plus sudden large jumps. Generated plans feel generic and ignore what the user said in onboarding (BetterMe). Experienced lifters reject apps that won't run a written program as given.

### Cited Findings
- **Regressing suggestions (Medium):** "I maxed out one exercise at 13 reps for 50 pounds. A couple days later Fitbod wants me to do 15 reps for 40 pounds." — quoted in [Dr. Muscle's Fitbod review (2025; a competitor, so biased)](https://dr-muscle.com/fitbod-workout-app-review/)
- **Implausible starting weights:** a Fitbod reviewer was given 5 kg as the starting weight for hack squat, far off their other leg lifts. Another says suggestions are off until the app learns your numbers. — [Fitbod reviews on JustUseApp](https://justuseapp.com/en/app/1041517543/fitbod-workout-fitness-plans/reviews); [GhostFit, Fitbod reviews 2026](https://ghostfit.ai/blog/app-comparisons/fitbod-app-reviews-2026-is-fitbod-worth-it-pros-cons)
- **Dangerous jumps (Weak, 2026):** a Fitbod reviewer describes a glitch that raises required weights "by up to 90 pounds" and calls it "dangerous". — [Fitbod App Store reviews](https://apps.apple.com/us/app/fitbod-gym-fitness-planner/id1041517543?see-all=reviews&platform=iphone)
- **"Not intelligent":** "it doesn't seem to anticipate and adjust in a way that seems very intelligent" (opsciboy, Nov 2026, Fitbod). — [Fitbod App Store reviews](https://apps.apple.com/us/app/fitbod-gym-fitness-planner/id1041517543?see-all=reviews&platform=iphone)
- **Loggers lack progression:** users of the logging apps ask for automatic progression. A Strong reviewer [older, 2023] asks for automatic template progression. Fitbod custom workouts need progression by hand. — [Strong App Store reviews](https://apps.apple.com/au/app/strong-workout-tracker-gym-log/id464254577?see-all=reviews&platform=iphone); [GhostFit](https://ghostfit.ai/blog/app-comparisons/fitbod-app-reviews-2026-is-fitbod-worth-it-pros-cons). A Fitbod reviewer: "I do wish it would provide more features for progression" and finds progress tracking unclear. — [Fitbod App Store reviews](https://apps.apple.com/us/app/fitbod-gym-fitness-planner/id1041517543?see-all=reviews&platform=iphone)
- **Generic, repetitive, "AI-feeling" plans (Medium; BetterMe):** about 16% of the 1–3★ BetterMe reviews in one roundup are about workout quality: "Too repetitive. I did the 7-day workout and all of the exercises only focused on abs when I specified other areas." "Too expensive, mostly AI content." — [Unstar, BetterMe 1-star reviews (2026)](https://unstar.app/blog/is-betterme-legit-worth-it-fitness-app-reviews-2026)
- **The opposite camp:** Reddit users reportedly dislike apps that impose their own programming and won't accept programs such as GZCLP, 5/3/1 or nSuns as written. They also want deload weeks without hitting free-tier limits. — [Cora Health blog (second-hand)](https://www.corahealth.app/blog/best-workout-tracker-reddit)
- **Recovery blindness:** "Your workout tracker doesn't know you slept 4 hours" (a paraphrased composite). Users want HRV, resting heart rate and sleep to adjust training. — [Cora Health blog (second-hand; Cora sells this feature)](https://www.corahealth.app/blog/best-workout-tracker-reddit)
- Fitbod is generally seen as suiting beginners who want workouts built for them. Experienced lifters prefer simple loggers. — [Fitbod reviews summary, GhostFit](https://ghostfit.ai/blog/app-comparisons/fitbod-app-reviews-2026-is-fitbod-worth-it-pros-cons)

### Inferences
- A decided-for-you app is judged on whether its first numbers are believable. A silly starting weight or a regression with no explanation is when trust breaks. Klay's plan to say why a number changed (the reason read out, "Reps before weight", a reload explained) answers the Fitbod "not intelligent" complaint, which is really about numbers with no reason given.
- Never let a suggestion jump by a large amount without a plain sentence explaining it. Cap increases and decreases.
- Klay is deliberately not the "run my 5/3/1 as written" app. It should accept losing that group rather than chase it.

### Gaps
- No data on how often users complain about missing deloads, or about apps ignoring injuries and soreness, beyond the competitor blog.
- No evidence found on decision fatigue from too many exercise choices specifically, beyond the older-adult research (section 8).

---

## 4. Clutter, feature bloat, confusing UI, long onboarding

### Takeaway
"Bloated" is now an explicit positioning word. Several 2025–26 indie launches pitch themselves against bloated workout apps, and Hevy is described as getting heavier. Older adults in particular call fitness apps overcomplicated and overloaded with information.

### Cited Findings
- Hacker News "Show HN" launches 2024–26 framed against bloat: "I built an open source alternative to bloated workout apps" (Jan 2026); "Just Log – Minimalist fitness tracker focused on simple workout logging" (Jun 2025); "Axletic – a local-first workout tracker" (Jul 2026); "My workout tracker tells you what to lift next" (Oct 2026); "After 15 years of lifting and spreadsheets, I built my own workout app" (May 2026). — [HN Algolia search](https://hn.algolia.com/api/v1/search?query=workout%20app%20tracker&tags=story&numericFilters=created_at_i>1704067200); [opentrainer](https://github.com/house-of-giants/opentrainer); [justlog.app](https://justlog.app/); [Axletic](https://www.axletic.app); [Beat It](https://apps.apple.com/us/app/workout-tracker-beat-it/id6785606371). Most of these threads had 0–2 comments, so this shows builders' perception more than user demand.
- Hevy "has become heavier over time", which some users find overbuilt, and its social features are polarising. JEFIT is described as having a dated UI. — [Cora Health blog (second-hand)](https://www.corahealth.app/blog/best-workout-tracker-reddit)
- Strong: a 2024 fan redesign notes that the app's features "can just be hard to find". A critic calls its design outdated. — [Medium, "Flexing my UI muscles to redesign the Strong app" (Mar 2024)](https://medium.com/@charles_p/flexing-my-ui-muscles-to-redesign-the-strong-app-a1aaf90bdb29); [Dr. Muscle, Strong review](https://dr-muscle.com/strong-workout-app-review/)
- Fitbod: editing height and weight sends the user to a website, and a reviewer finds this broken. — [Fitbod App Store reviews](https://apps.apple.com/us/app/fitbod-gym-fitness-planner/id1041517543?see-all=reviews&platform=iphone)
- Fitbod sign-up was felt to end in a paywall before the user could use the app (onboarding effort, then a paywall). — [GhostFit](https://ghostfit.ai/blog/app-comparisons/fitbod-app-reviews-2026-is-fitbod-worth-it-pros-cons)
- Research (mHealth data visualisation): star ratings don't reliably reflect concerns. Users with high star ratings still complained about how their data was shown. — [arXiv 2202.10620 [older, 2022]](https://arxiv.org/pdf/2202.10620)

### Inferences
- "Simple" is a crowded claim among indie builders. Being minimal alone won't set Klay apart. The decided-for-you part plus the no-guilt tone is the stronger difference.
- Onboarding that asks many questions and then hits a paywall is a known way to annoy people. Klay's "no questions about you, the plan shown whole, then Start" approach (recent commit) avoids it.

### Gaps
- No quantitative evidence on how long onboarding questionnaires are versus drop-off.

---

## 5. Monetisation (paywalls, trials, cancellation, ads, quiz funnels)

### Takeaway
This is the **strongest and best-documented** category. In big-brand apps, paid features "not worth it" is one of three dissatisfier clusters across 28k Fitbit 1★ reviews. For quiz-funnel apps (BetterMe, MadMuscles), most 1★ anger is about billing: hard cancellation (~28%), cheap trials renewing into big charges (~24%) and refunds that can't be claimed (~16%). Loggers draw anger when core logging sits behind a paywall. People praise a generous free tier.

### Cited Findings
- **Fitbit (Strong, peer-reviewed) [older data 2019–20, published 2023]:** across 67,467 1★/5★ Google Play reviews (28,664 1★), "paid services" was one of three dissatisfier clusters: "paid services of the Fitbit app do not meet users' expectations or provide users with substantial benefits". — [Kim & Lee 2023, Behavioral Sciences 13(9):782](https://pmc.ncbi.nlm.nih.gov/articles/PMC10525533/)
- **BetterMe 1–3★ breakdown (2026):** cancellation ~28% ("you have to click 10 steps until you cancel"; "Cancelling the subscription is very frustrating! I'm still trying to do it."); trial billing ~24% ("Paid for a $12 trial and didn't realise they had automatically renewed a $50 subscription"); refunds ~16% ("the 30-day money-back is BS"); crashes after paying ~16% ("App keeps crashing after paying for a subscription."). Banner ads in a paid app: "The next time I see a banner ad on my PAID app I'll uninstall." Add-ons appeared after three months without consent. — [Unstar (2026)](https://unstar.app/blog/is-betterme-legit-worth-it-fitness-app-reviews-2026). The percentages are the roundup's rough shares, not a formal method.
- **BetterMe Fasting:** a renewal of 49.95 appeared without warning. The company replied that purchases need explicit approval at checkout. — [Trustpilot, BetterMe Fasting](https://ca.trustpilot.com/review/betterme-fasting.com)
- **MadMuscles (2025):** charges continued after cancellation (subscribed Aug 2025, cancelled Nov 2025, still charged). A card was charged twice after cancelling on the website. "Additional Features" were charged without being ordered. A 50% discount was offered instead of a refund. Trustpilot score 3.5/5. — [Trustpilot, MadMuscles](https://ca.trustpilot.com/review/madmuscles.com); [Sikayetvar/Xolvie, MadMuscles](https://www.sikayetvar.com/en/madmuscles-us)
- **Fitbod:** charged after cancelling through the Play Store, repeated charges, trouble cancelling, unresponsive support. — [GhostFit](https://ghostfit.ai/blog/app-comparisons/fitbod-app-reviews-2026-is-fitbod-worth-it-pros-cons); [PissedConsumer, Fitbod](https://fitbod.pissedconsumer.com/review.html)
- **Logger free-tier limits:** Strong's free tier limits routines to 3. — [Cora Health blog](https://www.corahealth.app/blog/best-workout-tracker-reddit). [Older, 2018] a Strong reviewer complained of a 10-workouts-a-month free limit and a $7/month subscription after buying a one-time version. — [Strong App Store reviews](https://apps.apple.com/au/app/strong-workout-tracker-gym-log/id464254577?see-all=reviews&platform=iphone)
- **Free tier as praise:** "The free version covers everything I need — no paywall pressure just to log a basic workout." (Hevy, Nov 2026). — [Hevy App Store reviews](https://apps.apple.com/us/app/hevy-workout-tracker-gym-log/id1458862350?see-all=reviews&platform=iphone)
- **Prices:** Hevy Pro is about $2.99/month, $23.99/year, or $74.99 lifetime. A lifetime option exists and people value it. — [Hevy App Store listing](https://apps.apple.com/us/app/hevy-%ED%97%AC%EC%8A%A4%EC%9D%BC%EC%A7%80-%EC%9A%B4%EB%8F%99%EA%B8%B0%EB%A1%9D-%ED%94%BC%ED%8A%B8%EB%8B%88%EC%8A%A4%EC%95%B1/id1458862350?l=ru); comparison in [PonteFuerte 2026](https://www.pontefuerteai.com/blog/hevy-vs-strong-vs-pontefuerteai-workout-app-comparison)
- **Hevy (AlternativeTo):** some features are behind a paywall, and one user complains Hevy needs an internet connection to log. — [AlternativeTo, Hevy](https://alternativeto.net/software/hevy-workout-tracker/about)

### Inferences
- Lifting audiences distrust quiz funnels and hard paywalls. If Klay ever charges, the ways to avoid this anger are: core use free and never interrupted mid-session, one-tap cancel, no trial that silently converts, and a lifetime purchase.
- "Crashes after I paid" turns a bug into a billing complaint. Reliability matters more once money is involved.

### Gaps
- No primary Reddit data on demand for lifetime purchases. That evidence is inferred from Hevy offering one and from second-hand blogs.
- Detailed documentation of the quiz-funnel tactics themselves (fake loading screens, "your plan is ready" plus a countdown discount) was not found in this pass.

---

## 6. Data: loss, phone switches, export, sync, accounts, privacy

### Takeaway
Workouts not saving after an update is among the most emotional complaints ("four years without problems... now it fails to save nearly every workout"). Lock-in is real: Hevy imports Strong history, but not the reverse. Apps that keep data only on the device warn users to export by hand. Sync between a wearable and the phone is one of three Fitbit dissatisfier clusters.

### Cited Findings
- A Strong user is quoted saying they used the app for four years without problems until an update, and that it now fails to save nearly every workout. — [App Imp workout-tracker report via search snippet](https://appimp.app/deep/workout-tracker-app) (the page could not be fetched in full; it is a marketing-style report)
- Strong 2025: programs revert to old copies, and watch and phone run separate sessions. — [Strong App Store reviews](https://apps.apple.com/au/app/strong-workout-tracker-gym-log/id464254577?see-all=reviews&platform=iphone)
- **Lock-in:** Hevy can import Strong history, but going from Hevy back to Strong "means starting fresh with no history import". — [PonteFuerte 2026](https://www.pontefuerteai.com/blog/hevy-vs-strong-vs-pontefuerteai-workout-app-comparison)
- Hevy and Strong offer CSV export from settings. Do 1 More stores history only on the device ("does not use cloud storage or online accounts") and recommends exporting a CSV now and then. — [Do 1 More App Store](https://apps.apple.com/lb/app/do-1-more/id6739065675); [My Workout Logs support (restore from file)](https://myworkoutlogs.com/support)
- **Phone switches:** users report Apple Fitness activity history lost after switching phones. — [Apple Community thread](https://discussions.apple.com/thread/254883670). Active Network warns that historical workouts disappear if you log in on the new device before syncing the old one. — [Active Network support](https://support.activenetwork.com/usersupport/articles/en_US/Article/Historical-Workout-Data-Disappear-in-New-Device-Couch-to-5k-5k-to-10k)
- **Data held hostage:** a 2025 Substack describes intercepting an app's network traffic to recover your own logged sets when there is no export. — [Kevin Rudd Athlete AI Substack](https://kevinruddathleteai.substack.com/p/your-apps-are-hiding-your-data-heres)
- **Wearable sync:** "users often experience syncing and connecting problems with the app and wearable device". This is one of three Fitbit dissatisfier clusters, alongside "functional issues" that appear after updates or resets. — [Kim & Lee 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10525533/)
- Positive signal: the indie launch Axletic leads with "local-first". — [HN / Axletic (Jul 2026)](https://www.axletic.app)

### Inferences
- Keeping data on the phone is a selling point (privacy, no account) and also a risk (losing the phone means losing the history). Klay's file backup should be visible and easy, ideally with a gentle reminder or an automatic backup to iCloud Files. It should also import Strong/Hevy CSVs, because lock-in stops people switching to Klay.
- Not saving a workout is the worst possible bug. Write state continuously and survive the app being killed mid-session.

### Gaps
- No direct user quotes found about privacy concerns over health data in strength apps specifically, or about forced account creation.

---

## 7. Motivation features that backfire (streaks, notifications, social, body image)

### Takeaway
Peer-reviewed evidence shows that losing a streak or missing a daily goal triggers guilt and frustration, and sometimes complete disengagement. Notifications can make users feel "pestered". Streaks can also raise activity in the short term, so the evidence cuts both ways.

### Cited Findings
- A UCL/Loughborough study in the *British Journal of Health Psychology* analysed **58,881** posts on Twitter (now X) about five leading fitness apps. Missing daily goals or losing a streak triggered guilt and frustration, and appeared to contribute to "avoidant behaviors or complete disengagement". Some users felt "pestered" by notifications. — [Newsweek](https://www.newsweek.com/fitness-apps-study-says-they-can-do-more-harm-than-good-10913928); [StudyFinds](https://studyfinds.com/fitness-app-motivation-study-myfitnesspal/); [Athletech News](https://athletechnews.com/popular-fitness-apps-may-reduce-motivation-study/); [Inside Precision Medicine](https://www.insideprecisionmedicine.com/topics/precision-medicine/fitness-apps-can-have-a-negative-impact-on-users/). The study is observational social-media analysis, not a trial.
- **Counter-evidence:** in a field study on step counts, participants were more likely to meet a challenge when streaks were in play, even though broken streaks cause distress. — ["On or Off Track: How (Broken) Streaks Affect Consumer Decisions" (working paper)](https://cdn.prod.website-files.com/685e7d4bd7a0cadecd02f0c9/686287d048dc9706f2d2d85f_Doc%203.pdf)
- Unverified claims seen in secondary sources, not to be cited as fact: a "BJPsych Open, 493 users" study, and a MyFitnessPal "Flexible Streak" with a 22% abandonment figure. — [Wanture](https://www.wanture.com/health/fitness-app-guilt-tracking-compulsion-health-risk/) (no primary source found)
- Social features are polarising in Hevy: some reviewers say "The social component has been very engaging", while other users dislike them. — [Hevy App Store reviews](https://apps.apple.com/us/app/hevy-workout-tracker-gym-log/id1458862350?see-all=reviews&platform=iphone); [Cora Health blog](https://www.corahealth.app/blog/best-workout-tracker-reddit)
- Healthy-eating and fitness apps have been linked to maladaptive eating and exercise behaviours in young people [older, 2019]. — [PMC6604512](https://pmc.ncbi.nlm.nih.gov/articles/PMC6604512/)

### Inferences
- Klay's "missed days create no debt", rotation not calendar, and no-guilt tone match the evidence well. "Move every day" must not turn into a daily streak counter. Showing "this week" without a broken-chain visual is safer.
- No notifications by default fits the "pestered" finding.

### Gaps
- Body-image messaging complaints in strength apps specifically were not found in this pass.

---

## 8. Accessibility and specific users (older adults, beginners, women, larger bodies, non-English)

### Takeaway
Research on older adults consistently finds current fitness apps **overcomplicated, overloaded with information, and rigid to navigate**. They also dislike manual logging. Beginners value structure, demos and not having to plan. That fits Klay's "80-year-old understands it" principle.

### Cited Findings
- **Co-design focus groups (JMIR Aging, 2026):** experienced users said current fitness apps were overcomplicated and overloaded with information, which made them hard to understand. The study was designing an app for muscle-strengthening in older adults. — [JMIR Aging 2026;e87332](https://aging.jmir.org/2026/1/e87332)
- **Interviews with 20 US older adults:** rigid navigation flows, cognitive overload and a mismatch with users' needs remained significant barriers, even though apps and wearables were widely adopted. Personalisation was strongly wanted. — [PMC13674519](https://pmc.ncbi.nlm.nih.gov/articles/PMC13674519)
- **Senior Fit (24 weeks, n=20, 2024 abstract):** participants wanted automatic tracking like wearables. They were frustrated by manual logging and limited personalisation, and reluctant to use camera features. — [Innovation in Aging 2024, doi 10.1093/geroni/igae098.2571](https://doi.org/10.1093/geroni/igae098.2571)
- **Meta-synthesis:** engagement is hindered by low motivation, health or mobility issues, environmental barriers and technical difficulties. It is helped by user-friendly design, accessibility and personalisation. — [Springer, EURAPA 2025](https://link.springer.com/article/10.1186/s11556-025-00394-7)
- **Scoping review 2014–2024:** the success of fitness technologies for older adults is "considerably limited". — [JMIR 2025;e75667](https://www.jmir.org/2025/1/e75667)
- **Beginners and neurodivergent users:** Hevy reviewers credit built-in plans, exercise demos and step-by-step instructions for helping new lifters. Several mention ADHD or memory struggles as reasons the app helped them stay consistent. — [Hevy App Store reviews](https://apps.apple.com/us/app/hevy-workout-tracker-gym-log/id1458862350?see-all=reviews&platform=iphone)
- Fitbod reviewers credit the app with consistency after injuries and surgeries, and with less planning effort. — [Fitbod App Store reviews](https://apps.apple.com/us/app/fitbod-gym-fitness-planner/id1041517543?see-all=reviews&platform=iphone)
- **Women over 40:** a dedicated review site assesses Fitbod for this group (useful framing, though not user-voice evidence). — [Her Daily Fit](https://www.herdailyfit.com/programs/fitbod/)

### Inferences
- Older users' frustration with manual logging supports Klay's "the app decides, you tap one circle" over typing numbers.
- The ADHD/memory praise for Hevy suggests that an app that decides for you can help people with executive-function difficulties too. That is an underexplored audience.

### Gaps
- No primary evidence gathered for women-specific complaints (r/xxfitness was unreachable), larger bodies, or non-English users.

---

## 9. Early abandonment vs. later churn; wish list

### Takeaway
The evidence points to two patterns. **Early quitting** comes from onboarding that ends in a paywall, generic or implausible first plans, and billing surprises. **Later churn** comes from update regressions, sync or data loss, guilt after a broken streak, and switching to a faster logger. The wish list is consistent: log a set in about 2–3 seconds, automatic progression, long-term trend graphs, a generous free tier, recovery-aware training, and importing programs and history.

### Cited Findings
- **Early:** a paywall at the end of sign-up (Fitbod) — [GhostFit](https://ghostfit.ai/blog/app-comparisons/fitbod-app-reviews-2026-is-fitbod-worth-it-pros-cons); a trial converting to a large charge, and plans ignoring quiz answers (BetterMe) — [Unstar](https://unstar.app/blog/is-betterme-legit-worth-it-fitness-app-reviews-2026); implausible starting weights — [JustUseApp Fitbod](https://justuseapp.com/en/app/1041517543/fitbod-workout-fitness-plans/reviews)
- **Months in:** "Used to love it — recent update broke the core experience" (Strong, Dec 2025) — [Strong App Store](https://apps.apple.com/au/app/strong-workout-tracker-gym-log/id464254577?see-all=reviews&platform=iphone); a four-year user whose workouts stopped saving — [App Imp](https://appimp.app/deep/workout-tracker-app); streak loss leading to complete disengagement — [Newsweek on the BJHP study](https://www.newsweek.com/fitness-apps-study-says-they-can-do-more-harm-than-good-10913928); "functional issues" after updates or resets (Fitbit cluster) — [Kim & Lee 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10525533/)
- **Wish list (second-hand, from Reddit-analysis blogs):** log a set in about 2–3 s; progress graphs over long periods (for example 6 months of bench); routines that accept written programs (GZCLP, 5/3/1, nSuns, PPL); a truly unrestricted free tier; HRV, resting heart rate and sleep adjusting training; recovery and training data in one place; deloads without paywall limits. — [Cora Health blog](https://www.corahealth.app/blog/best-workout-tracker-reddit)
- **Wish list (App Store):** automatic template progression and fuzzy search for exercise variations (Strong [older, 2023]); a rest timer separate from set editing (Strong 2025); "more features for progression" (Fitbod 2026). — [Strong App Store](https://apps.apple.com/au/app/strong-workout-tracker-gym-log/id464254577?see-all=reviews&platform=iphone); [Fitbod App Store](https://apps.apple.com/us/app/fitbod-gym-fitness-planner/id1041517543?see-all=reviews&platform=iphone)
- A GitHub issue in another tracker asks for a "Last time" preview, quick-fill of previous values, and repeat last workout. — [benchmrk issue #55](https://github.com/fvnky07/benchmrk/issues/55)
- **Research on complaint categories:** technical issues, missing features and inaccurate tracking drive dissatisfaction across 16 lifestyle apps (2,835 comments). Accuracy is reported as the top complaint aspect (38%) in another health and fitness app analysis. — [ResearchGate, thematic analysis of Google Play reviews of lifestyle apps](https://www.researchgate.net/publication/370965040_Thematic_analysis_of_google_play_reviews_of_lifestyle_apps) (figures from a search snippet; the full text could not be parsed); [PMC9808748, satisfaction motivations for mobile fitness apps](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9808748/)

### Inferences
- For Klay, the first week depends on the first session being believable: sensible weights, no questions, no paywall. Months later, it depends on never losing a workout, never regressing the core loop, and never guilting a gap.
- Wish-list items that fit Klay without adding clutter: automatic progression (core already), a "last time" number to beat (already planned), CSV import from Strong/Hevy, and one long-term trend per lift. Recovery-aware adjustment through HealthKit is a later idea. It would conflict with the minimal UI if it brought in settings.

### Gaps
- No cohort data on day-7 versus month-3 churn reasons specifically for strength apps. The split above is inferred from review content, not measured.
- Reddit primary threads ("what workout app do you use", "why I stopped using X") could not be accessed. That is the biggest evidence gap: manual browsing or a different tool would close it.
