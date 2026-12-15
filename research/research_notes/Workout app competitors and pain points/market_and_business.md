# Fitness app market and business landscape for a small new entrant (as of December 2026)

Context: Klay is a minimal gym strength app, solo-built, no users yet besides its author, distributed as a Home Screen web app (PWA) and via Expo Go, data on device only. Accounts/sync and an LLM voice coach are possible next steps. Pricing is an open question (FUTURE.md).

Method note: about 17 search/fetch calls. Primary sources reached: RevenueCat SOSA 2026 Health & Fitness page, RevenueCat Hevy podcast page, WebKit storage-policy post, Federal Register (via search), Sensor Tower (via search). Many retention and revenue numbers exist only in secondary blogs or third-party estimates. Those are labelled.

## 1. Market size, growth and top apps (2024-2026)

### Takeaway
Health & fitness app spending is growing (about +13% in 2025 to $4.5B in in-app purchase revenue worldwide) while installs are flat (+0.8%). Revenue is highly concentrated: the top 10% of apps take over 90% of subscription revenue. Growth comes from charging existing users more, not from new users, so a newcomer has to take users from incumbents.

### Cited Findings
- 2025 health & fitness in-app purchase revenue worldwide: **$4.5B, +13% YoY**. Installs: **3.96B, +0.8% YoY** (Sensor Tower data as reported in search summary) — [Sensor Tower blog index](https://sensortower.com/blog/2025-q4-unified-top-5-health-and-fitness-units-us-600af518241bc16eb8dce802)
- The **top 10% of Health & Fitness apps capture 92.6%** of category subscription revenue (Adapty dataset, ~16,000 apps) — [Adapty State of In-App Subscriptions 2026](https://adapty.io/state-of-in-app-subscriptions-2026)
- US iOS 2025 leaders are mostly weight-loss and tracking apps, not workout apps. MyFitnessPal's weekly revenue peaked at about **$3M** in late April (Q2 2025) and about **$2.8M** in the last week of December (Q4 2025). Peloton app revenue fell from $1.1M to about $796K per week in Q1 2025. AllTrails went from $866K to $1.8M per week in Q2 2025 — [Sensor Tower Q2 2025 US revenue](https://sensortower.com/blog/2025-q2-ios-top-5-health%20and%20fitness-revenue-us-600af518241bc16eb8dce802); [Sensor Tower Q4 2025 US revenue](https://sensortower.com/blog/2025-q4-ios-top-5-health-and-fitness-revenue-us-600af518241bc16eb8dce802)
- **Hevy** (strength logbook, the closest successful indie comparable):
  - Users: the App Store listing says "Join +10 million users" (seen December 2026). Hevy's About page claims 18M+ users (undated). Google Play shows 5M+ downloads — [App Store](https://apps.apple.com/app/id1458862350); [Hevy About](https://www.hevyapp.com/about-us/); [Google Play](https://play.google.com/store/apps/details?id=com.hevy)
  - Earlier user counts: 2M+ downloads by June 2023, after four years; half of that growth came in the previous five months — [RevenueCat Sub Club, 2023](https://revenuecat.com/blog/growth/guillem-ros-hevy-podcast)
  - Revenue (third-party estimates only, and they disagree):
    - about $160K MRR (Nov 2024) — [Starter Story](https://www.starterstory.com/hevy-breakdown)
    - about $40K/month — [ASO Expert](https://aso-expert.kit.com/posts/boring-report-workout-tracking-app-makes-40k-a-month)
    - about $1M/month — [Adapty paywall library](https://adapty.io/paywall-library/hevy/)
    - "$2M annual revenue" headline — [Ottawa Business Journal](https://obj.ca/fitness-app-entrepreneur-pumped-by-hevys-progress-to-2m-in-annual-revenue)
    - No figure stated by the founders was found.
- **Ladder** (coach-led strength programmes, VC-backed): about 150,000 users in Dec 2024. Fortune estimated **$27M-$54M** annual revenue at that point. More than US$100M raised — [Fortune, Dec 2024](https://www.fortune.com/2024/12/10/strength-training-ladder-app-users-growth); [Fit Tech Global](https://www.fittechglobal.com/fit-tech-news/Ladder-raises-US105-million-to-grow-its-strength-training-app/354576). Third-party estimates of $6-7M/month are unverified — [Screensdesign](https://screensdesign.com/apps/ladder-strength-training-plans/)
- **Peloton** (connected hardware): paid connected fitness subscriptions fell **8.8% YoY to 2.553M** in fiscal Q4 2026 (quarter ended June 30, 2026), and further losses are guided into fiscal 2027 — [Motley Fool, Aug 2026](https://www.fool.com/investing/2026/08/06/why-peloton-stock-plunged-today/)
  - Fiscal 2026 revenue was about **$2.446B**; fiscal 2027 guidance is $2.3-2.4B — [SGB Online](https://sgbonline.com/peloton-delivers-soft-guidance-on-subscriber-losses/)
  - Job cuts: 6% in Aug 2025 — [Yahoo/Reuters](https://finance.yahoo.com/news/peloton-cut-more-jobs-forecasts-123143072.html); about 11% in Jan 2026 — [Motley Fool, Feb 2026](https://www.fool.com/investing/2026/02/05/why-peloton-stock-crashed-today)
  - First full year of positive net income, with $378M free cash flow — [Motley Fool](https://www.fool.com/investing/2026/08/06/why-peloton-stock-plunged-today/)
- **Gyms are growing, unlike home hardware:**
  - **81M Americans** belonged to a gym or studio in 2025, an all-time high and +5.2% vs 2024 — [Athletech News on HFA US report](https://athletechnews.com/us-gym-memberships-visits-hit-all-time-highs-hfa-report/)
  - **Gen Z aged 18-24 has the highest penetration, at 35.5%** — [SGB Online](https://sgbonline.com/hfa-gym-membership-climbs-5-6-percent-in-2025/)
  - Europe: 75.5M members and €39.1B in 2025, about +5.8% — [Health Club Management](https://www.healthclubmanagement.co.uk/health-club-management-features/Research-World-of-fitness/38535)
  - HFA global report: **50% of new gym members cancel within six months** — [Health Club Management HFA Global 2025](https://www.healthclubmanagement.co.uk/HFAglobal25)

### Inferences
- The market is large, but flat installs plus heavy concentration mean distribution is the bottleneck, not demand.
- Record gym membership combined with 50% six-month gym churn fits Klay's "people who quit" positioning: there is a large pool of people who pay for a gym and stop going.
- The shift from home hardware (Peloton shrinking) to gyms favours a gym-floor app over home-workout content.

### Gaps
- No full-year Appfigures or Sensor Tower ranking of strength/workout apps specifically (Hevy, Strong, Fitbod, Ladder, Boostcamp) was found.
- No primary revenue figures exist for Hevy, Strong, Fitbod or Boostcamp.
- Tonal's 2025-2026 state (layoffs, revenue) was not found.
- The 2026 HFA Global Report was not checked.

## 2. Retention benchmarks, renewal and churn

### Takeaway
Fitness apps keep roughly a quarter of users on day 1, about 10% on day 7 and 3-8% on day 30. Fitness subscriptions also renew worst of any category: about 30% at first renewal (Adapty). Trial-to-paid conversion is strong (35-38%), so fitness apps convert well and then lose people. That gap matches Klay's thesis.

### Cited Findings
- **Health & Fitness, RevenueCat SOSA 2026, category medians:**
  - Funnel:
    - Download-to-trial: **6.9%**
    - Trial-to-paid: **37.7%** (top quartile >51.4%)
    - Download-to-paid by day 35: **2.9%** (top quartile >6.2%)
    - **82.1% of trial starts happen on day 0**
  - Revenue:
    - Revenue per install: **$0.48** at day 14, **$0.66** at day 60
    - Realised lifetime value per payer: **$35.64** median after 1 year (yearly plans); $24.23 after 1 month (monthly)
  - Source: [RevenueCat SOSA 2026 Health & Fitness](https://www.revenuecat.com/state-of-subscription-apps-2026-health-and-fitness/)
- **Health & Fitness is last of all categories on first-renewal retention, at 30.3%.** Trial-to-paid leads at 35.0% (Adapty dataset; not directly comparable with RevenueCat) — [Adapty 2026](https://adapty.io/state-of-in-app-subscriptions-2026)
- All categories, RevenueCat 2026: lower-priced apps keep a median **36%** of subscribers, against **23%** for high-priced apps. Freemium apps keep **28%** of yearly subscribers after a year, hard-paywall apps **27%** — [RevenueCat SOSA 2026](https://www.revenuecat.com/state-of-subscription-apps-2026/); [RevenueCat blog benchmarks 2026](https://www.revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026)
- **Day-N user retention** (secondary sources, conflicting):

  | Source | Day 1 | Day 7 | Day 30 |
  |---|---|---|---|
  | Adjust, fitness median (2026 table) | about 25% | 10% | 5% |
  | Adjust, fitness top performers (2026 table) | 35-45% | 15-22% | 8-12% |
  | Adjust (another summary) | 27% | n/a | 8% |
  | AppsFlyer, 2023 data | n/a | n/a | **3%** |
  | Table attributed to AppsFlyer 2025 | 27-28% | 17-18% | 8-9% |
  | Adjust, all categories | 26% | 13% | 7% (10% on day 14) |

  Sources: [UXCam benchmarks](https://uxcam.com/blog/mobile-app-retention-benchmarks/); [Adjust](https://www.adjust.com/blog/what-makes-a-good-retention-rate/); [GetStream guide](https://getstream.io/blog/user-retention/); [Business of Apps H&F benchmarks](https://businessofapps.com/data/health-fitness-app-benchmarks)
- **January spike:** MyFitnessPal's Q4 2025 weekly revenue peaked in the last week of December, at about $2.8M, ahead of the New Year intake — [Sensor Tower Q4 2025](https://sensortower.com/blog/2025-q4-ios-top-5-health-and-fitness-revenue-us-600af518241bc16eb8dce802)
  - Hevy added 500,000 users "since January" in one year — [Ottawa Business Journal](https://obj.ca/fitness-app-entrepreneur-pumped-by-hevys-progress-to-2m-in-annual-revenue) (date of article not confirmed; likely 2023)

### Inferences
- A useful week-four target for Klay's planned 10-20 tester beta (FUTURE.md) is above about 10% day-30 retention, which is top-performer territory.
- Benchmarks count app opens, not training sessions. Klay should count "trained in week 3/4" as its own metric.
- First-renewal churn of about 70% in fitness means an annual plan is commonly bought and then abandoned. An app whose whole pitch is staying is aimed at the weakest number in the category.
- A January launch, or a beta just before it, catches the seasonal intake. Klay could plausibly run testers through January 2027.

### Gaps
- The original Adjust and AppsFlyer reports were not fetched. The day-N figures above are secondary and partly undated.
- No retention data was found specifically for strength-logging apps, as opposed to all fitness apps.
- RevenueCat's monthly and annual renewal rates for Health & Fitness sit in the part of the page that was not read.

## 3. Monetisation models and pricing

### Takeaway
Fitness relies on annual plans (about 60-68% of subscriptions), 5-9-day trials started on day 0, and mixed paywalls. Hard paywalls convert about 5x better than freemium, with similar one-year retention. The strength-logger niche is cheap: Hevy is $2.99/mo or $23.99/yr, and Strong and Liftosaur charge $30-40 per year or about $100 for a lifetime purchase. Lifetime purchases are common in this niche and answer subscription fatigue.

### Cited Findings
- Health & Fitness, RevenueCat 2026:
  - 59% of apps use a mixed trial strategy (trial and non-trial options), the highest of any category; only 18.3% have no trial
  - 54% of trials are 5-9 days
  - **68% of subscriptions are annual**. The page also says 59% of revenue comes from annual plans, so it is internally inconsistent
  - Source: [RevenueCat SOSA 2026 H&F](https://www.revenuecat.com/state-of-subscription-apps-2026-health-and-fitness/)
- Adapty: H&F is the only category where annual plans dominate, at 60.6% — [Adapty 2026](https://adapty.io/state-of-in-app-subscriptions-2026)
- All categories: **hard paywall median day-35 trial-to-paid is 10.7%, against 2.1% for freemium**. Day-14 revenue per install is **$2.32 for hard paywalls against $0.27 for freemium** — [RevenueCat blog 2026](https://www.revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026); [RevenueCat SOSA 2026 H&F](https://www.revenuecat.com/state-of-subscription-apps-2026-health-and-fitness/)
- Price points (some from competitor marketing pages, so not neutral):

  | App | Monthly | Yearly | Lifetime | Source |
  |---|---|---|---|---|
  | Hevy Pro | $2.99 | $23.99 | $74.99 | [Adapty](https://adapty.io/paywall-library/hevy/); [Hevy pricing comparison](https://www.hevyapp.com/hevy-pricing-comparison/) |
  | Strong PRO | $4.99 | $29.99 | $99.99 ("Forever"; seen on promotion at $79.99) | [SensAI Strong review](https://www.sensai.fit/blog/strong-app-review-2026); [Adapty](https://adapty.io/paywall-library/strong-workout-tracker-gym-log/) |
  | Liftosaur Premium | $4.99 | $39.99 | $99.99 (no trial on lifetime) | [SensAI Liftosaur review](https://www.sensai.fit/blog/liftosaur-review) |

  Liftosaur has a 14-day trial on its subscriptions.
- Hevy priced below competitors on purpose. The founder argues against raising prices even when users would pay more, and relies on virality to make up for low lifetime value — [RevenueCat podcast](https://revenuecat.com/blog/growth/guillem-ros-hevy-podcast)
- Ladder, a coach-led app with "human" programmes, earns far more per user (Fortune estimated $27-54M from about 150K users, roughly $180-360 per user per year) — [Fortune 2024](https://www.fortune.com/2024/12/10/strength-training-ladder-app-users-growth)
- Subscription fatigue: competitor guides argue that workout logging "should be a durable, one-time purchase" (opinion, commercial source) — [Lagerland guide](https://lagerland-apps.github.io/guides/workout-app-without-subscription/)

### Inferences
- There are two price tiers:
  - Logbook tier: $24-40 a year or about $75-100 lifetime, a crowded race to the bottom.
  - Coach tier: Ladder and Future-style apps, roughly $10-30 a month.
- Klay's "decides everything" pitch, especially with an LLM coach, argues for coach-tier value at a price between the two.
- Lifetime pricing fits a no-account, on-device app with no ongoing server cost. Once an LLM voice coach adds per-use costs, a subscription is easier to justify.
- On the web, Klay can charge through Stripe outside Apple's commission. Conversion on the web without Apple Pay in-app sheets is unknown.

### Gaps
- No fitness-specific study of user attitudes to subscriptions (survey data) was found.
- No data on conversion rates for web or PWA payments in fitness.
- Apple's commission terms were not verified in this session: the Small Business Program rate and the 2025 US anti-steering ruling that allows external purchase links.

## 4. Growth tactics that worked for indie fitness apps

### Takeaway
The best-documented indie success, Hevy, grew almost entirely organically: a strong product, a social feed (following other lifters), word of mouth, store algorithms and low prices, with about $15K in total ad spend reported. The evidence on creator programmes, ASO and gym partnerships for this niche is thin.

### Cited Findings
- **Hevy** (RevenueCat Sub Club podcast, June 2023):
  - Growth: from single-digit downloads to **over 2M in four years**, with **about $15K in ad spend**
  - "Very little ASO" early on; growth came from word of mouth and the App Store and Google Play algorithms
  - Bootstrapped and profitable
  - Social features: a feed where users follow one another, which the founder calls "a major reason people return". Virality was a deliberate way to offset low lifetime value
  - Source: [RevenueCat](https://revenuecat.com/blog/growth/guillem-ros-hevy-podcast)
  - Hevy says it was built because existing trackers lacked a way "to interact with friends" — [Hevy how we built](https://www.hevyapp.com/how-we-built-hevy/)
- Hevy's App Store listing shows "Featured by Apple" — [App Store](https://apps.apple.com/app/id1458862350)
- ACSM 2027 trends: "Influencer/Ambassador-led Fitness Programs" returned to the top 20 after dropping out in 2026 — [ACSM 2027 trends](https://www.acsm.org/2027-fitness-trends/) (page returned 403; via search summary)
- Ladder's model is human coaches with team chat rooms, using AI to read the sentiment of each team's chat. That is community-led retention rather than solo tracking — [Fortune 2024](https://www.fortune.com/2024/12/10/strength-training-ladder-app-users-growth)

### Inferences
- For a solo founder, Hevy's path (product quality, a built-in share loop, low price, patience) is the most replicable.
- A share loop for Klay that fits its tone would be something like a "lighter is the flex" or owned-rep card for social posts, not a public feed of numbers.
- A web build helps sharing: a link opens the app instantly with no store step. But it gives up store algorithms and Apple featuring, which were two of Hevy's main channels.

### Gaps
- No primary-source growth stories were found for Strong, Liftosaur, Boostcamp or Gentler Streak. Searches returned pricing pages only.
- No data on TikTok or creator-programme ROI for strength apps.
- No evidence on gym partnerships for indie apps.
- Gentler Streak's Apple Design Award and featuring story was not checked.

## 5. Trends 2025-2026

### Takeaway
Wearables are the top professional trend two years running, and training for older adults is #2 for 2026. Traditional strength training rose in the 2027 list. AI coaches launched everywhere in 2025, so AI is becoming table stakes rather than a differentiator. GLP-1 users are a real but unproven strength segment: experts push resistance training, but users mostly walk.

### Cited Findings
- **ACSM 2026 top 5** (survey of about 2,000 professionals): 1 Wearable technology, 2 Fitness programmes for older adults, 3 Exercise for weight management, 4 Mobile exercise apps, 5 Balance, flow and core strength. Exercise for mental health rose to #6 — [ACSM 2026 trends](https://acsm.org/top-fitness-trends-2026); [Rec Management](https://recmanagement.com/articles/155523/acsm-announces-top-fitness-trends-2026)
- **ACSM 2027:** wearables are #1 again and **traditional strength training rose two places** — [ACSM 2027](https://www.acsm.org/2027-fitness-trends/) (via search summary; page blocked)
- **AI coaches launched in 2025:**
  - Apple **Workout Buddy** in watchOS 26 (WWDC, June 2025) — [Fitt Insider](https://insider.fitt.co/apple-launches-ai-workout-buddy/)
  - Google's **Gemini-powered Fitbit personal health coach**: preview Aug 2025, public preview for Premium on Oct 29, 2025 — [Google blog](https://blog.google/products/fitbit/personal-health-coach-public-preview/); [eWeek](https://www.eweek.com/news/fitbit-gemini-health-coach/)
  - iFIT AI Coach, beta in 19 countries (Jun 2025) — [Athletech](https://athletechnews.com/ifit-takes-ai-coach-global-launching-in-19-countries/)
  - Virtuagym MAX AI for gyms — [Virtuagym](https://business.virtuagym.com/news/vituagym-announces-max-ai-coach/)
  - Therabody Coach (Jan 2025) — [TechCrunch](https://techcrunch.com/2025/01/06/therabody-launches-coach-an-ai-powered-digital-recovery-app)
- **64% of Gen Z and 59% of Millennials** have already used an AI-powered fitness or wellness app (HFA, via trade press) — [Health Club Management](https://www.healthclubmanagement.co.uk/health-club-management-features/Research-World-of-fitness/38535)
- **GLP-1:**
  - A Les Mills / ukactive report estimates that **20-50% of weight lost on GLP-1s may be lean mass** and urges strength training — [Les Mills GLP-1 report](https://www.lesmills.com/nordic/articles/glp1-report)
  - Equinox, Xponential and Life Time offer GLP-1 programmes, and Noom and FitOn added "Muscle Defense" — [Athletech](https://athletechnews.com/ozempic-muscle-mass-retention-programs/); [Athletech](https://athletechnews.com/fitness-stakeholders-urge-strength-training-for-glp-1-users/)
  - But in MeAgain app data, **walking is about half of GLP-1 users' logged workouts and weight training only 5%** — [Athletech](https://athletechnews.com/glp-1-users-are-walking-a-lot-but-not-strength-training-much-meagain-data/)
  - Trial evidence specific to GLP-1 users is still being built, for example NCT07104539, a 14-week programme for people aged 50+ — [Sahha blog](https://sahha.ai/blog/glp1-digital-weight-management/)
- Connected hardware is declining: see the Peloton figures in section 1.

### Inferences
- GLP-1 users are anxious, often new to the gym, and told to protect muscle but not doing it. They look like Klay's second persona: someone anxious about the gym, with everything decided for them. This is a plausible niche message ("keep the muscle"), but it needs care on health claims.
- Older adults (#2 trend) fit Klay's "clear to an 80-year-old" principle and its control-first, light-weight philosophy.
- Since Apple and Google now give AI coaching away free on their watches, an LLM coach alone will not differentiate Klay. Its voice and "the AI only translates" design could.
- Wearables at #1 means Apple Health/Watch integration is expected eventually. It requires a native build.

### Gaps
- The full ACSM 2027 top-20 list could not be fetched (403).
- No market-size figure for GLP-1 users who strength train.
- No data was found on Whoop, Oura, Fitbod or Strava AI features, or on hybrid-training trend data.
- No data on women's strength-training growth.

## 6. PWA vs native for a fitness app on iOS

### Takeaway
A Home Screen web app on iOS works for a beta, but data can be wiped. WebKit evicts whole origins under storage pressure or after a period of non-use, and persistent storage is granted only by heuristics. Push works only for Home Screen apps (iOS 16.4+), and installing takes several manual taps. No HealthKit, Watch, widgets or Live Activities. EU Home Screen web apps survived Apple's 2024 attempt to remove them.

### Cited Findings
- **WebKit storage policy (Aug 10, 2023):**
  - Browser-app origin quota is up to **60% of disk**, and up to 80% overall. Home Screen web apps get the same quotas
  - Eviction removes whole origins, least-recently-used first, when quota is exceeded, under storage pressure, or "when a site has gone unused for some time"
  - An origin is spared if it is in **persistent mode**. `navigator.storage.persist()` is granted by heuristics, and running as a Home Screen web app is one of them
  - Source: [WebKit blog](https://webkit.org/blog/14403/updates-to-storage-policy/)
- A **7-day cap on script-writable storage** has existed since iOS 13.4 / Safari ITP. Sources disagree on whether Home Screen apps are exempt, and an Apple forum thread found no Apple documentation confirming the exemption — [Apple Developer Forums](https://developer.apple.com/forums/thread/710157); [swoff docs](https://swoff.netlify.app/docs/concepts/ios-safari-limitations); [commandlinux](https://commandlinux.com/blog/why-some-industries-ship-pwas-instead-of-app-store-builds/)
- Storage is not shared between Safari and the Home Screen app — [Tigren](https://www.tigren.com/?p=80784)
- Web Push arrived in **iOS 16.4, for Home Screen web apps only**, with permission asked by the user — [commandlinux](https://commandlinux.com/blog/why-some-industries-ship-pwas-instead-of-app-store-builds/); [MagicBell](https://www.magicbell.com/blog/pwa-ios-limitations-safari-support-complete-guide)
- A forum report says adding to the Home Screen in iOS 26 takes at least five taps — [Apple Developer Forums](https://developer.apple.com/forums/thread/801602)
- **EU:** Apple first removed Home Screen web apps in the EU in the iOS 17.4 beta. On **March 1, 2024** it reversed, and WebKit-based Home Screen web apps keep working — [TechCrunch](https://techcrunch.com/2024/03/01/apple-reverses-decision-about-blocking-web-apps-on-iphones-in-the-eu/); [MacRumors](https://www.macrumors.com/2024/03/01/apple-walks-back-decision-to-disable-eu-web-apps/)
  - A claim that EU PWAs have no push is unverified — [Tigren](https://www.tigren.com/?p=80784)

### Inferences
- Klay's single blob in local storage is at real risk on web. Mitigations:
  - call `navigator.storage.persist()` on first launch from the Home Screen
  - prompt for a backup file after the first sessions
  - prioritise the planned Supabase sync (FUTURE.md already flags this)
- If a tester skips the gym for a few weeks, their data may be at risk: exactly the user Klay is designed for.
- Rest timers in the background and screen wake lock are less reliable on web than native. No sourced detail on these was gathered, so they need testing on a device.
- Install friction (five-plus taps, no store) will lower conversion from link to installed app. A browser tab is a fallback.

### Gaps
- No primary source for current (iOS 26) Screen Wake Lock API support, background timer throttling, or audio playback while the screen is locked in Home Screen apps.
- No authoritative statement on the 7-day rule for Home Screen apps in 2026.

## 7. Regulation and privacy

### Takeaway
Workout data is "data concerning health" under GDPR Article 9 once it reveals health status, which requires explicit consent or another Article 9 basis once Klay stores data server-side. In the US, the FTC's amended Health Breach Notification Rule (effective July 29, 2024) explicitly covers health and fitness apps outside HIPAA. It treats unauthorised sharing, not just hacks, as a breach. On-device-only data avoids most of this, and adding sync or an LLM brings it all in.

### Cited Findings
- FTC amended HBNR:
  - Final rule announced **Apr 26, 2024** (3-2 vote), published in the Federal Register on **May 30, 2024**, effective **July 29, 2024**
  - Explicitly covers health apps and similar technologies not covered by HIPAA
  - A "breach of security" includes **unauthorised disclosure** (for example, sharing with advertising SDKs), not only intrusions
  - Notification is required without undue delay and **within 60 days**
  - Sources: [Federal Register](https://www.federalregister.gov/documents/2024/05/30/2024-10855/health-breach-notification-rule); [Morrison Foerster](https://www.mofo.com/resources/insights/240514-ftc-issues-final-rule-to-expand); [Hogan Lovells](https://hoganlovells.com/en/publications/ftc-finalizes-revised-health-breach-notification-rule-expanding-its-scope-and-updating-companies-obligations)
  - Commentators expect challenges to the FTC's authority — [Venable](https://www.venable.com/insights/publications/2024/07/final-changes-to-health-breach-notification)
- GDPR Article 9 lists "data concerning health" as a special category, processed only under exceptions such as explicit consent — [GDPR Art. 9](https://gdpr-info.eu/art-9-gdpr/) (standard legal text; not re-fetched this session)

### Inferences
- Keeping data on device is a privacy feature worth stating in marketing.
- When sync arrives:
  - collect explicit consent
  - use an EU region if EU testers are involved
  - avoid ad or analytics SDKs that receive health-related events
- Sending voice or text to an LLM provider counts as disclosure to a processor. It needs consent and a processor agreement.
- Tester data collection (an open question in FUTURE.md) needs a consent step even for a beta.

### Gaps
- App Store review rules relevant here were not researched in this session:
  - guideline 3.1.2 (auto-renewing subscriptions)
  - HealthKit data use under guideline 5.1.3
  - 2025 US external-link rules after Epic v. Apple
- Whether training logs without weight or body data count as "health data" under EDPB guidance was not checked.
