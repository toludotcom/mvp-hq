# MVP HQ web app: build spec

This is the spec for building the Minimum Viable Person tracker as a real website, from the approved mockups ("Web app screens" page of the design canvas). It is the source of truth for the GitHub build.

## Versions
- **Tolu's copy:** login (email + password or magic link), owner-only, sign-ups off, data in her Supabase project, syncs across devices.
- **Buyer copy (The MVP Kit):** works in the browser out of the box (data stored on the device). Optional: connect their own free Supabase project to get login and sync. Their data never goes to the seller.
- **Delivery:** a GitHub repo (sold via Polar's GitHub access, or as a ZIP) plus a plain-English setup guide. Hosting: GitHub Pages (Tolu's choice; no host branding). Free GitHub Pages needs a public repo, so Tolu's live copy lives in its own public repo, separate from the private kit repo sold to buyers. Her data stays private in Supabase behind login and row-level security. Installable on phones (home-screen app that works offline and syncs when back online).

## Screens
Navigation has 9 items: **HQ, Today, Review, Word, Plan, Progress, Milestones, Icebox, Settings**, plus a small "? Start here · how it works" link at the bottom of the sidebar.
- **Plan** opens a page with tabs: Goals · Plan your week · Seasons. Habit setup and the close-season flow sit under Seasons.
- **Progress** opens a page with tabs: Insights · History.
- The sidebar shows the tab names under Plan and Progress. It's collapsible (« / »).
- Under 760px wide, the sidebar becomes a bottom bar (HQ, Today, Review, Word, More). More holds Plan, Progress, Milestones, Icebox, Settings, Start here and filming mode.
- Every screen must work on phones.

1. **First-time setup:** name → areas (rename/recolour, 3–8) → rest day and week start → first season (name, 60/75/90 days or any custom length 7–365, theme, optional vision) → goals and habits per area (any number of each; goal target optional; habits can link to a goal) → where data lives (this browser, or sync).
2. **Login:** owner-only.
3. **HQ:** vision line (if set) under the greeting ("I am becoming …" or "You are becoming …", per the Settings toggle), Word of the week strip (scripture, latest received note, add note, link to all weeks), 4 stats that count up (sprint score, avg energy /7, avg sleep, uptime: "N days without missing twice · N comebacks"), daily standup (habits due today with their schedule, plus one-offs, plus energy), this sprint chart, product lines, roadmap preview, icebox, milestone-unlocked toast.
4. **HQ day one:** empty states with a Get started checklist. Every screen has a friendly empty state with one next step.
5. **Daily check-in:** Today list = habits due + tasks for that day, grouped by area then goal (or a flat list), with goal progress next to each goal; add a task with a goal. Miss reasons fold behind "+ missed a habit? tag why". A Quick / Full switch at the top. **Quick (about 1 minute):** habits, energy, one win, ship; it counts as a full check-in for uptime and milestones. **Full (about 5 minutes):** everything below. Hours per area is optional and folded behind "+ log hours". The default mode is set in Settings. Contents: habits due today (with schedule tags) and a list of what isn't due; optional miss reasons for habits not done (tired, no time, forgot, didn't want to, other); one-offs today with an add box; energy (1–7, where 1 = drained and 7 = great, with a label under each number), mood, sleep, hours per area; win, blocker, tomorrow's top priority, today I learned; ship button with a success animation; week strip.
6. **Sprint review:** wins and learnings are filled in from check-ins; bugs, fixes, new ideas → icebox, next sprint top 3, Word of the week (scripture plus what I received), optional content idea.
7. **Word of the week journal:** this week's scripture with dated notes; previous weeks grouped by season and expandable; search; counts. Each Word shows its Bible version (e.g. "esv").
8. **Milestones:** 306 milestones (see below), with tiered bronze/silver/gold cards and secret milestones.
9. **Goals (was Roadmap):** goal cards with area, status (not started / in progress / done), optional target + unit with progress bar, +1 button, linked habits and upcoming tasks. Progress counts by hand (+1), from habit ticks and goal tasks, or done/not done. Area filter, edit, delete, done goals collapsed. Recommend 1–2 goals per area; soft note at 3+.
9b. **Plan your week:** 7-day planner. Add tasks (text, goal or area, day); move a task a day earlier/later; tick or delete. Side list shows each goal's tasks/habits this week and flags goals with nothing planned. Unticked tasks from past days move to today automatically (marked "moved from …").
10. **Icebox:** park an idea (area, pull 1–3); pick for next season; melt.
11. **Season:** current season, launch checklist, theme, pre-mortem ("it's the last day and this season flopped. Why?": 2–3 reasons, each with a guard), not-shipping list, habit stack table (links to habit setup, shows "ready to level up"), post-mortem ("Did I live the theme?"), release history.
12. **Habit setup:** each habit is set to every day, set days (pick the days) or × a week (target 1–7), and shows the goal it moves. Shows a "week at a glance" and planned one-offs by date. Level up: when a habit is at 90%+ for 3 sprints in a row, it suggests "make it harder", "mark as shipped" (now automatic, so it leaves the stack) or "not yet". Optional set-up line per habit ("Gym bag packed by the door"): blank by default with "+ add set-up · optional". When a habit is missed as "forgot" 3+ times, it nudges you to add one (here and in Insights).
13. **Close season, launch next:** post-mortem → keep, kill or pivot each habit → bring in icebox picks and unfinished goals → name, length, theme and pre-mortem → archive and launch (celebration screen).
14. **History:** month calendar coloured by score, with rest days, missed days and comebacks marked; click a day to see its check-in; edit a day or add a late check-in.
15. **Insights:** "Why habits get missed" (share of each tagged reason, when it happens, and a suggested fix); a commit grid for the season (columns are weeks, rows are Mon–Sun, month labels, a tooltip and click for each day, future days outlined); sprint over sprint; energy and sleep by weekday; product lines; release vs release.
16. **Start here:** rhythm (daily 1–5 min, Sunday review, ideas, season launch with pre-mortem), the 5 rules, "your tools" (vision (optional), season theme, pre-mortem, quick or full check-in, miss reasons, habits move goals, level up, habit set-up (optional), Word of the week, milestones, energy 1–7), glossary (including pre-mortem, uptime, one-off, level up, milestone), and troubleshooting with answers (missed a week, a habit isn't working, want to start something new, feeling behind, short on time). Must be updated whenever a feature is added.
17. **Settings:** account; Appearance (6 looks plus accent colour, live preview); sync; vision (one line, shown under the HQ greeting; optional; stays across seasons; a toggle picks whether it reads "I am becoming …" or "You are becoming …", default "I am", saved automatically); areas (rename, recolour, reorder, add; archive, never delete); reminders (daily check-in, Sunday review, Monday Word; by phone or email; all off by default and only work with sync on); Bible version; filming mode; install on phone; backup and restore; default check-in (Quick or Full); week start; delete all data.
18. **Install screen** (phone): iPhone and Android steps, plus an offline banner.

## Explanations
First-time explainer cards (dismissible, "got it ×") on Goals, Plan your week and Today; Settings → Tips → Show tips again. Setup step 5 explains goal / habit / task. Start here covers goals, habits and tasks, Plan your week, and "I have too many goals".

## Areas (Tolu's copy)
Ventures, Creativity, Curiosity, Health, Soul, Relationships and **Service** (serving, giving, helping; teal #5CD6D6). Service starts with "One act of service", 2× a week. Buyers pick their own areas (3–8) during setup.
No screen hardcodes the number of areas or habits: every count in the copy ("the 7 areas of life you're building", "Seven areas of life", scores like 3/6) is calculated from the person's real areas and habits.

## Bible version
- Settings → Bible version. Type a reference (e.g. "Ephesians 2:10") and the verse text fills in; the person can always paste any translation themselves instead.
- Options: KJV and WEB (public domain, no key needed); ESV (needs the person's own free Crossway API key, personal non-commercial use only, must show the "ESV" label); NKJV and others (need the person's own API.Bible key; free plan if the translation is eligible, otherwise paid).
- Keys are entered once in Settings and saved with the person's data. They are never shipped in the kit.
- Tolu's copy defaults to ESV.

## Habit scheduling rules
- Modes: `daily`, `days` (set of weekdays), `weekly` (target count, any days; the habit shows until the target is hit, then drops off for the week).
- A habit is only "due" on days it's scheduled. Hit rate = done ÷ due. Days a habit isn't scheduled never count as misses.
- Rest day: habits scheduled for that day still show, but misses there never count.
- One-offs: tasks for a specific date with an area. Ticked one-offs count as wins for their area.
- Never miss twice: a comeback is a check-in on the day after a missed day. Uptime = days since the last double miss (two missed days in a row). HQ and Review show uptime as the big number, with comebacks in the small line.

## Seasons: theme, not thesis
Each season has a **theme**: one phrase for the chapter (v1.0: "Many, not one"), plus an optional line on why it matters. The post-mortem asks "Did I live the theme?" (yes / partly / no). The word "thesis" is not used anywhere.
The **vision** is different: one optional line about who you're becoming ("Someone who builds, creates and serves…"). It sits under the greeting on HQ and stays the same across seasons until you edit it in Settings. Areas have no identity lines.

## Energy scale
Energy is rated 1–7: 1 drained, 2 low, 3 meh, 4 okay, 5 good, 6 strong, 7 great. Every place it's shown says "/7" or "1 = drained · 7 = great". Low-energy days are 1–2.

## Milestones
- 306 milestones with Tolu's 7 areas (300 with 6, 282 with 3). Most come in tiered sets: one card with bronze, silver and gold steps, and each tier counts as a milestone. There are also one-off milestones, and 18 secret ones that stay hidden ("Secret milestone · keep going") until they unlock.
- All rules use generic counters, so they work whatever areas a person chooses. The "Your areas" group is generated from the person's own areas: two tiered sets per area (ticks 1/25/100 and hours 10/50/200), using that area's name and colour. Renames follow automatically.
- Item shapes: set (id, name, desc with {n}, icon, counter, [bronze, silver, gold]); one-off or secret (id, name, how to unlock, icon, counter, target). Unlocking is checked after every save. A new unlock or new tier shows the toast and gets a date stamp.
- Page: total unlocked with bronze/silver/gold counts, latest unlock, closest three, filters (all / unlocked / in progress / secret), and groups that show 6 cards with "show all".
- Word of the week is always on, for every copy (buyers included). Its milestones always apply.

### Full milestone list

**Showing up**
- Check-ins (bronze/silver/gold): N check-ins. N = 1, 3, 7 (`checkins`)
- Regular (bronze/silver/gold): N check-ins. N = 14, 30, 50 (`checkins`)
- Committed (bronze/silver/gold): N check-ins. N = 75, 100, 150 (`checkins`)
- Lifer (bronze/silver/gold): N check-ins. N = 200, 365, 500 (`checkins`)
- Early bird (bronze/silver/gold): Check in before 9am, N times. N = 1, 10, 50 (`early_checkins`)
- Night owl (bronze/silver/gold): Check in after 10pm, N times. N = 1, 10, 50 (`late_checkins`)
- Weekend warrior (bronze/silver/gold): N weekend check-ins. N = 4, 20, 52 (`weekend_checkins`)
- Monday energy (bronze/silver/gold): N Monday check-ins. N = 4, 12, 52 (`monday_checkins`)
- Active months (bronze/silver/gold): N months with 20+ check-ins. N = 1, 6, 12 (`active_months`)
- Seven for seven (bronze/silver/gold): N weeks with a check-in every day. N = 1, 10, 52 (`full_weeks`)
- Quick standup (bronze/silver/gold): N check-ins done in under 5 minutes. N = 10, 50, 200 (`fast_checkins`)
- Full system week (bronze/silver/gold): N weeks with every check-in, a review and a Word. N = 1, 12, 52 (`full_system_weeks`)

**Uptime**
- Warming up (bronze/silver/gold): N days in a row checked in. N = 3, 7, 14 (`best_run`)
- Uptime (bronze/silver/gold): N days without missing twice. N = 7, 14, 30 (`best_uptime`)
- High availability (bronze/silver/gold): N days without missing twice. N = 60, 90, 180 (`best_uptime`)
- Always on (bronze/silver/gold): N days without missing twice. N = 365, 500, 730 (`best_uptime`)

**Comebacks**
- Comeback kid (bronze/silver/gold): N comebacks (missed a day, back the next). N = 1, 5, 10 (`comebacks`)
- Showed up anyway (bronze/silver/gold): Checked in on N low-energy days (1–2 out of 7). N = 1, 10, 25 (`low_energy_checkins`)
- Welcome back (bronze/silver/gold): Came back after 7+ days away, N times. N = 1, 3, 5 (`long_returns`)
- Revived (bronze/silver/gold): Brought N habits back above 50% after a dip. N = 1, 5, 10 (`habits_revived`)
- Never twice, all season: Finish a season with no double misses. (`seasons_no_double_miss` ≥ 1)
- Comeback sprint: 3 comebacks in one sprint and still 60%+. (`comeback_sprints` ≥ 1)

**Habits**
- Ticks (bronze/silver/gold): N habits done. N = 1, 50, 100 (`habit_ticks`)
- Habit builder (bronze/silver/gold): N habits done. N = 250, 500, 1000 (`habit_ticks`)
- Habit legend (bronze/silver/gold): N habits done. N = 2500, 5000, 10000 (`habit_ticks`)
- Full house (bronze/silver/gold): N days with every habit due, done. N = 1, 7, 30 (`full_days`)
- Full house pro (bronze/silver/gold): N days with every habit due, done. N = 60, 100, 200 (`full_days`)
- Perfect sprint (bronze/silver/gold): N sprints with every habit due, done. N = 1, 4, 12 (`perfect_sprints`)
- Target hit (bronze/silver/gold): Hit N "× a week" targets. N = 1, 10, 25 (`weekly_targets_hit`)
- Old faithful (bronze/silver/gold): Keep one habit going for N days. N = 30, 90, 365 (`oldest_habit_days`)
- Made a plan: Give a habit set days or a weekly target. (`habits_scheduled` ≥ 1)
- New habit: Add a habit mid-season. (`habits_added` ≥ 1)

**Balance**
- Every area moving (bronze/silver/gold): N days with a tick in every area. N = 1, 10, 30 (`all_area_days`)
- Balanced sprint (bronze/silver/gold): N sprints where every area got a tick. N = 1, 4, 12 (`balanced_sprints`)
- All-rounder (bronze/silver/gold): N sprints with every area at 50%+. N = 1, 3, 8 (`allrounder_sprints`)
- Deep work (bronze/silver/gold): N weeks with 10+ hours in one area. N = 1, 5, 20 (`deep_weeks`)
- Hours logged (bronze/silver/gold): N hours logged across your areas. N = 50, 250, 1000 (`hours_total`)
- Many, not one: Log hours in every area in the same week. (`all_area_hours_weeks` ≥ 1)
- Area champion: Any area at 90%+ for a whole season. (`champion_seasons` ≥ 1)
- New chapter: Add a new area. (`areas_added` ≥ 1)
- Reshaped: Rename or recolour an area. (`areas_edited` ≥ 1)
- Full spectrum: Run 8 areas at once. (`max_areas` ≥ 8)

**Your areas** (both sets repeat for every area the person has)
- {area} (bronze/silver/gold): N habits done in {area}. N = 1, 25, 100 (`area_ticks`)
- {area} hours (bronze/silver/gold): N hours logged in {area}. N = 10, 50, 200 (`area_hours`)

**Shipping**
- Shipper (bronze/silver/gold): N goals shipped. N = 1, 3, 5 (`goals_shipped`)
- Fleet (bronze/silver/gold): N goals shipped. N = 10, 25, 50 (`goals_shipped`)
- Builder (bronze/silver/gold): N goals started. N = 1, 10, 30 (`goals_started`)
- On time (bronze/silver/gold): N goals shipped before their date. N = 1, 5, 15 (`goals_on_time`)
- One-offs (bronze/silver/gold): N one-off tasks done. N = 1, 25, 100 (`oneoffs_done`)
- Getter-doner (bronze/silver/gold): N one-off tasks done. N = 250, 500, 1000 (`oneoffs_done`)
- Roadmap cleared: Ship every goal on a season roadmap. (`cleared_roadmaps` ≥ 1)
- Shipped everywhere: A shipped goal in every area in one season. (`all_area_ship_seasons` ≥ 1)
- Way ahead: Ship a goal 2+ weeks early. (`very_early_ships` ≥ 1)
- Ships every season: Ship at least one goal in 4 seasons running. (`ship_season_run` ≥ 4)

**Word & reflection**
- Word of the week (bronze/silver/gold): N Words chosen. N = 1, 4, 12 (`words`)
- In the Word (bronze/silver/gold): N Words chosen. N = 26, 52, 104 (`words`)
- Rooted (bronze/silver/gold): N Words chosen. N = 156, 208, 260 (`words`)
- Word streak (bronze/silver/gold): N weeks in a row with a Word. N = 4, 12, 52 (`word_run`)
- Listening (bronze/silver/gold): N "what I received" notes. N = 10, 50, 100 (`received_notes`)
- Overflowing (bronze/silver/gold): N "what I received" notes. N = 250, 500, 1000 (`received_notes`)
- Meditated all week (bronze/silver/gold): N weeks with notes on 3+ days. N = 1, 4, 12 (`meditated_weeks`)
- Explorer of books (bronze/silver/gold): Words from N different books. N = 3, 10, 25 (`word_books`)
- Both testaments: Words from the Old and the New Testament. (`both_testaments` ≥ 1)
- The four Gospels: A Word from Matthew, Mark, Luke and John. (`gospels_covered` ≥ 4)
- Psalm season: 4 Words from the Psalms. (`psalm_words` ≥ 4)

**Sprint reviews**
- Retro (bronze/silver/gold): N sprint reviews. N = 1, 4, 12 (`reviews`)
- Reviewer (bronze/silver/gold): N sprint reviews. N = 26, 52, 104 (`reviews`)
- Never skip Sunday (bronze/silver/gold): N reviews in a row, on time. N = 4, 8, 26 (`review_run`)
- Debugger (bronze/silver/gold): N fixes written. N = 10, 50, 100 (`fixes`)
- Bug squasher (bronze/silver/gold): N bugs fixed the very next sprint. N = 1, 10, 25 (`bugs_squashed`)
- Top 3 hit (bronze/silver/gold): N sprints with all top 3 done. N = 1, 5, 20 (`top3_hit`)
- Lessons kept (bronze/silver/gold): N learnings captured. N = 10, 50, 200 (`learnings`)
- Content machine (bronze/silver/gold): N content ideas from reviews. N = 1, 10, 50 (`content_ideas`)

**Seasons**
- Shipped a season (bronze/silver/gold): N seasons shipped. N = 1, 2, 4 (`seasons_shipped`)
- Veteran (bronze/silver/gold): N seasons shipped. N = 6, 8, 12 (`seasons_shipped`)
- Lived the theme (bronze/silver/gold): N seasons where you lived the theme. N = 1, 3, 6 (`themes_lived`)
- Carried over (bronze/silver/gold): N habits carried into a new season. N = 5, 15, 40 (`habits_carried`)
- v1.0 launched: Launch your first season. (`seasons_launched` ≥ 1)
- First post-mortem: Write your first post-mortem. (`postmortems` ≥ 1)
- Keeper: Keep a habit for 3 seasons in a row. (`long_kept_habits` ≥ 1)
- Brave cut: Kill a habit that was not working. (`habits_killed` ≥ 1)
- Pivot: Pivot a habit into a better version. (`habits_pivoted` ≥ 1)
- Big year: Ship 4 seasons within 12 months. (`big_years` ≥ 1)

**Ideas**
- Idea bank (bronze/silver/gold): N ideas parked in the icebox. N = 1, 10, 25 (`ideas`)
- From ice to roadmap (bronze/silver/gold): N ideas brought into a season. N = 1, 5, 15 (`ideas_promoted`)
- Let it go (bronze/silver/gold): N ideas melted. N = 1, 5, 20 (`ideas_melted`)
- Strong pull: Promote an idea with full pull (●●●). (`strong_promotions` ≥ 1)

**Energy & rest**
- Well rested (bronze/silver/gold): N sprints averaging 7h+ sleep. N = 1, 4, 12 (`rested_sprints`)
- Charged (bronze/silver/gold): N sprints averaging energy 5+ out of 7. N = 1, 4, 12 (`charged_sprints`)
- Fully charged (bronze/silver/gold): N days at energy 7 out of 7. N = 1, 10, 50 (`energy7_days`)
- Rest well (bronze/silver/gold): N rest days taken. N = 4, 12, 52 (`rest_days`)
- Sleep tracker (bronze/silver/gold): Sleep logged on N days. N = 30, 100, 365 (`sleep_logs`)
- Mood check (bronze/silver/gold): Mood logged on N days. N = 30, 100, 365 (`mood_logs`)
- Sabbath rhythm: Take your rest day 12 weeks running. (`rest_run` ≥ 12)

**Learning**
- TIL (bronze/silver/gold): N "today I learned" notes. N = 1, 10, 50 (`tils`)
- Encyclopedia (bronze/silver/gold): N "today I learned" notes. N = 100, 365, 1000 (`tils`)
- Always learning (bronze/silver/gold): N days in a row with a TIL. N = 7, 30, 100 (`til_run`)

**Make it yours**
- Safe keeping (bronze/silver/gold): N backups downloaded. N = 1, 5, 12 (`backups`)
- On my home screen: Install the app on your phone. (`installed` ≥ 1)
- Everywhere: Turn on sync across devices. (`synced` ≥ 1)
- Fresh coat: Change the look in Appearance. (`theme_changed` ≥ 1)
- Theme collector: Try all six looks. (`themes_tried` ≥ 6)
- Nudge me: Set up a reminder. (`reminders_set` ≥ 1)
- Lights, camera: Record with filming mode on. (`filming_used` ≥ 1)

**Secret** (hidden until unlocked)
- Birthday commit: Check in on your birthday. (`birthday_checkins` ≥ 1)
- Christmas commit: Check in on Christmas Day. (`christmas_checkins` ≥ 1)
- Fresh start: Check in on New Year’s Day. (`newyear_checkins` ≥ 1)
- He is risen: Check in on Easter Sunday. (`easter_checkins` ≥ 1)
- Leap of faith: Check in on 29 February. (`leap_checkins` ≥ 1)
- Midnight shipper: Ship a goal between midnight and 1am. (`midnight_ships` ≥ 1)
- Before the sun: Check in before 6am. (`dawn_checkins` ≥ 1)
- Perfect 10: Energy 7 and every habit done on the same day. (`perfect10_days` ≥ 1)
- Back to it: Choose a scripture you have had before. (`repeat_words` ≥ 1)
- Launch eve: Check in on the last day of a season. (`season_last_days` ≥ 1)
- Day one again: Check in on the first day of a new season. (`season_first_days` ≥ 1)
- One of everything: A habit, one-off, idea, note and goal in one day. (`everything_days` ≥ 1)
- Anniversary: One year since your first check-in. (`anniversaries` ≥ 1)
- Sunday shipping: Ship a goal on a Sunday. (`sunday_ships` ≥ 1)
- Against the odds: Every habit done on a day you rated your energy 1. (`lowfull_days` ≥ 1)
- Hat trick of wins: Three wins in a row about the same area. (`win_streaks` ≥ 1)
- Shout-out: A win that is about someone else. (`shoutout_wins` ≥ 1)
- Quiet week: A full rest week, and you still wrote your Word notes. (`quiet_weeks` ≥ 1)

## Appearance (themes)
The whole UI reads CSS variables: `--bg, --surface, --hero, --border, --text, --muted, --accent, --accent2, --on-accent, --radius, --font-head, --font-body, --font-label, --font-num`, plus label style (case and tracking), texture and copy flavour. Saved per user (synced).
- **Original:** near-black #111110, grid texture, amber #FFA344, JetBrains Mono + Inter, 14px corners, `> snake_case` labels.
- **System (level-up gamer):** #04060E with blue and violet glows, panels with glowing blue borders (pulsing), accent #4FA3FF, Orbitron + Rajdhani, sharp 3px corners, `[ UPPERCASE ]` labels, game wording (Daily quest, Player, Rank, Title acquired).
- **Cosy (cosy gamer):** warm browns, café feel: oat #F2E6D6 with faint wood-grain lines, latte #E6D0B4 hero, cinnamon accent #A0643C, moss green #6E8B4E, dark brown text #4A3426, Fredoka + VT323 pixel labels, 18px corners and pill buttons, soft wording (today's little quests, new badge!), gently bobbing icons.
- **Soft (aesthetic, neutral):** stone #F3F0EA, mocha accent #8A7560 + sage #7E9A7A, charcoal text #34312C, Instrument Serif + DM Sans, 20px corners, round checkboxes, spaced uppercase labels.
- **Pink:** petal #FFE9F2 background, hot-pink #FF3D8B accent and a solid pink season banner (white text), plum text #4A1630, Fraunces + DM Sans, 22px corners, round checkboxes, lowercase labels, playful wording ("Hi Tolu, welcome back ♡", "this era").
- **Purple:** deep violet #130C22 with lilac and orchid glows, gradient purple season banner (white text), lilac accent #A78BFA + orchid #F0ABFC, Space Grotesk, serif italic for scripture, 16px corners, glowing progress bars.
- **Accent colours** (work on any look): theme default, Ocean #4FA3FF, Rose #FF6F9C, Emerald #34D399, Red #EF4444.
- Area colours stay the same across themes.
- Saving: picking a look or an accent applies and saves instantly. There's no save button; it shows "Saved automatically". The choice is stored in the `settings` row (synced copy) or on the device (browser-only copy), so it follows you to every signed-in device.

## Animations (all of these must ship)
Every animation is turned off when `prefers-reduced-motion: reduce` is set.
- **Page load:** sections rise and fade in, staggered about 60ms apart.
- **Progress bars:** fill from 0 when a screen opens (scaleX, 0.9s).
- **HQ stats:** count up from 0 (900ms, ease-out).
- **Habit tick:** the checkbox bounces in with an overshoot, and its colour fades.
- **Check-in shipped:** the button turns green; a success card slides in with a spinning tick pop.
- **Milestone unlocked:** a toast slides in, holds, then fades (6s). The latest milestone card shimmers. Badges pop in.
- **Insights grid:** squares pop in one by one, in date order.
- **Phone More menu:** the sheet slides up and the backdrop fades in.
- **Sidebar:** width animates when collapsing and expanding.
- **Season launch:** confetti burst plus a "v1.1 is live" pop.
- **Buttons:** press in slightly when tapped (scale 0.96); cards brighten on hover.
- **Themes:** the System look's panels pulse their glow; the Cosy look's icons bob; switching themes cross-fades.

## Privacy and filming mode
- Filming mode blurs elements marked private: wins, blockers, priorities, learnings, one-offs, "what I received" notes and lessons. Scores and charts stay visible.
- Money is never tracked.

## Data (as built)
Built as v1: one Supabase table `mvp_data` (user_id, data jsonb, updated_at) with owner-only row-level security; the whole tracker is one JSON document, saved on the device first and synced (newest wins). Setup SQL is `supabase-setup.sql` in the site folder. The table list below is the shape of that JSON.

## Data (Supabase tables, scoped by user_id)
profiles (+ optional vision line, vision voice: i / you), areas, seasons (+ theme, theme why, pre-mortem reasons and guards, "lived the theme" answer), habits (schedule mode, days, weekly target, linked goal ids, optional set-up text, level-up status: active / harder / shipped), checkins (date, energy 1–7, mood, sleep, hours per area, texts, rest/comeback flags), miss_reasons (habit, date, reason), habit_ticks, oneoffs, goals, ideas, reviews, words (scripture, week), word_notes, milestone_unlocks, settings (theme, accent, reminders, filming).
Row-level security: owner only. Local mode keeps the same JSON in the browser (localStorage). Backup and restore is one JSON file.
