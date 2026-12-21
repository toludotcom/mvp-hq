// The milestone list (306 with seven areas). Each set has bronze, silver and gold.
export const GROUPS = [
{
"id": "showing",
"name": "Showing up",
"color": "#FFA344",
"items": [
{
"k": "S",
"id": "ci1",
"name": "Check-ins",
"desc": "{n} check-ins.",
"icon": "✓",
"c": "checkins",
"t": [
1,
3,
7
]
},
{
"k": "S",
"id": "ci2",
"name": "Regular",
"desc": "{n} check-ins.",
"icon": "✓",
"c": "checkins",
"t": [
14,
30,
50
]
},
{
"k": "S",
"id": "ci3",
"name": "Committed",
"desc": "{n} check-ins.",
"icon": "✓",
"c": "checkins",
"t": [
75,
100,
150
]
},
{
"k": "S",
"id": "ci4",
"name": "Lifer",
"desc": "{n} check-ins.",
"icon": "✓",
"c": "checkins",
"t": [
200,
365,
500
]
},
{
"k": "S",
"id": "early",
"name": "Early bird",
"desc": "Check in before 9am, {n} times.",
"icon": "☀",
"c": "early_checkins",
"t": [
1,
10,
50
]
},
{
"k": "S",
"id": "night",
"name": "Night owl",
"desc": "Check in after 10pm, {n} times.",
"icon": "☾",
"c": "late_checkins",
"t": [
1,
10,
50
]
},
{
"k": "S",
"id": "wknd",
"name": "Weekend warrior",
"desc": "{n} weekend check-ins.",
"icon": "◐",
"c": "weekend_checkins",
"t": [
4,
20,
52
]
},
{
"k": "S",
"id": "mon",
"name": "Monday energy",
"desc": "{n} Monday check-ins.",
"icon": "▲",
"c": "monday_checkins",
"t": [
4,
12,
52
]
},
{
"k": "S",
"id": "months",
"name": "Active months",
"desc": "{n} months with 20+ check-ins.",
"icon": "▦",
"c": "active_months",
"t": [
1,
6,
12
]
},
{
"k": "S",
"id": "fullweek",
"name": "Seven for seven",
"desc": "{n} weeks with a check-in every day.",
"icon": "7",
"c": "full_weeks",
"t": [
1,
10,
52
]
},
{
"k": "S",
"id": "quick",
"name": "Quick standup",
"desc": "{n} check-ins done in under 5 minutes.",
"icon": "⚡",
"c": "fast_checkins",
"t": [
10,
50,
200
]
},
{
"k": "S",
"id": "system",
"name": "Full system week",
"desc": "{n} weeks with every check-in, a review and a Word.",
"icon": "⚙",
"c": "full_system_weeks",
"t": [
1,
12,
52
]
}
]
},
{
"id": "uptime",
"name": "Uptime",
"color": "#5CD6D6",
"items": [
{
"k": "S",
"id": "run",
"name": "Warming up",
"desc": "{n} days in a row checked in.",
"icon": "⏱",
"c": "best_run",
"t": [
3,
7,
14
]
},
{
"k": "S",
"id": "up1",
"name": "Uptime",
"desc": "{n} days without missing twice.",
"icon": "⏱",
"c": "best_uptime",
"t": [
7,
14,
30
]
},
{
"k": "S",
"id": "up2",
"name": "High availability",
"desc": "{n} days without missing twice.",
"icon": "⏱",
"c": "best_uptime",
"t": [
60,
90,
180
]
},
{
"k": "S",
"id": "up3",
"name": "Always on",
"desc": "{n} days without missing twice.",
"icon": "∞",
"c": "best_uptime",
"t": [
365,
500,
730
]
}
]
},
{
"id": "comebacks",
"name": "Comebacks",
"color": "#FF7B72",
"items": [
{
"k": "S",
"id": "cb",
"name": "Comeback kid",
"desc": "{n} comebacks (missed a day, back the next).",
"icon": "↺",
"c": "comebacks",
"t": [
1,
5,
10
]
},
{
"k": "S",
"id": "low",
"name": "Showed up anyway",
"desc": "Checked in on {n} low-energy days (1–2 out of 7).",
"icon": "↗",
"c": "low_energy_checkins",
"t": [
1,
10,
25
]
},
{
"k": "S",
"id": "away",
"name": "Welcome back",
"desc": "Came back after 7+ days away, {n} times.",
"icon": "⌂",
"c": "long_returns",
"t": [
1,
3,
5
]
},
{
"k": "S",
"id": "revive",
"name": "Revived",
"desc": "Brought {n} habits back above 50% after a dip.",
"icon": "♻",
"c": "habits_revived",
"t": [
1,
5,
10
]
},
{
"k": "O",
"id": "neverseason",
"name": "Never twice, all season",
"desc": "Finish a season with no double misses.",
"icon": "∞",
"c": "seasons_no_double_miss",
"t": 1
},
{
"k": "O",
"id": "cbseason",
"name": "Comeback sprint",
"desc": "3 comebacks in one sprint and still 60%+.",
"icon": "↺",
"c": "comeback_sprints",
"t": 1
}
]
},
{
"id": "habits",
"name": "Habits",
"color": "#C4A1FF",
"items": [
{
"k": "S",
"id": "h1",
"name": "Ticks",
"desc": "{n} habits done.",
"icon": "◆",
"c": "habit_ticks",
"t": [
1,
50,
100
]
},
{
"k": "S",
"id": "h2",
"name": "Habit builder",
"desc": "{n} habits done.",
"icon": "◆",
"c": "habit_ticks",
"t": [
250,
500,
1000
]
},
{
"k": "S",
"id": "h3",
"name": "Habit legend",
"desc": "{n} habits done.",
"icon": "◆",
"c": "habit_ticks",
"t": [
2500,
5000,
10000
]
},
{
"k": "S",
"id": "fh1",
"name": "Full house",
"desc": "{n} days with every habit due, done.",
"icon": "★",
"c": "full_days",
"t": [
1,
7,
30
]
},
{
"k": "S",
"id": "fh2",
"name": "Full house pro",
"desc": "{n} days with every habit due, done.",
"icon": "★",
"c": "full_days",
"t": [
60,
100,
200
]
},
{
"k": "S",
"id": "pw",
"name": "Perfect sprint",
"desc": "{n} sprints with every habit due, done.",
"icon": "✦",
"c": "perfect_sprints",
"t": [
1,
4,
12
]
},
{
"k": "S",
"id": "wk",
"name": "Target hit",
"desc": "Hit {n} \"× a week\" targets.",
"icon": "◎",
"c": "weekly_targets_hit",
"t": [
1,
10,
25
]
},
{
"k": "S",
"id": "age",
"name": "Old faithful",
"desc": "Keep one habit going for {n} days.",
"icon": "⌛",
"c": "oldest_habit_days",
"t": [
30,
90,
365
]
},
{
"k": "O",
"id": "sched",
"name": "Made a plan",
"desc": "Give a habit set days or a weekly target.",
"icon": "▤",
"c": "habits_scheduled",
"t": 1
},
{
"k": "O",
"id": "newhabit",
"name": "New habit",
"desc": "Add a habit mid-season.",
"icon": "+",
"c": "habits_added",
"t": 1
}
]
},
{
"id": "balance",
"name": "Balance",
"color": "#7CB4FF",
"items": [
{
"k": "S",
"id": "every",
"name": "Every area moving",
"desc": "{n} days with a tick in every area.",
"icon": "⬡",
"c": "all_area_days",
"t": [
1,
10,
30
]
},
{
"k": "S",
"id": "bal",
"name": "Balanced sprint",
"desc": "{n} sprints where every area got a tick.",
"icon": "⬡",
"c": "balanced_sprints",
"t": [
1,
4,
12
]
},
{
"k": "S",
"id": "allr",
"name": "All-rounder",
"desc": "{n} sprints with every area at 50%+.",
"icon": "◐",
"c": "allrounder_sprints",
"t": [
1,
3,
8
]
},
{
"k": "S",
"id": "deep",
"name": "Deep work",
"desc": "{n} weeks with 10+ hours in one area.",
"icon": "▮",
"c": "deep_weeks",
"t": [
1,
5,
20
]
},
{
"k": "S",
"id": "hours",
"name": "Hours logged",
"desc": "{n} hours logged across your areas.",
"icon": "⏲",
"c": "hours_total",
"t": [
50,
250,
1000
]
},
{
"k": "O",
"id": "many",
"name": "Many, not one",
"desc": "Log hours in every area in the same week.",
"icon": "✺",
"c": "all_area_hours_weeks",
"t": 1
},
{
"k": "O",
"id": "champ",
"name": "Area champion",
"desc": "Any area at 90%+ for a whole season.",
"icon": "♛",
"c": "champion_seasons",
"t": 1
},
{
"k": "O",
"id": "newarea",
"name": "New chapter",
"desc": "Add a new area.",
"icon": "+",
"c": "areas_added",
"t": 1
},
{
"k": "O",
"id": "reshape",
"name": "Reshaped",
"desc": "Rename or recolour an area.",
"icon": "✎",
"c": "areas_edited",
"t": 1
},
{
"k": "O",
"id": "spectrum",
"name": "Full spectrum",
"desc": "Run 8 areas at once.",
"icon": "◉",
"c": "max_areas",
"t": 8
}
]
},
{
"id": "area",
"name": "Your areas",
"color": "#5EDB8F",
"items": [
{
"k": "S",
"id": "at",
"name": "{area}",
"desc": "{n} habits done in {area}.",
"icon": "●",
"c": "area_ticks",
"t": [
1,
25,
100
]
},
{
"k": "S",
"id": "ah",
"name": "{area} hours",
"desc": "{n} hours logged in {area}.",
"icon": "⏲",
"c": "area_hours",
"t": [
10,
50,
200
]
}
]
},
{
"id": "shipping",
"name": "Shipping",
"color": "#FFD27A",
"items": [
{
"k": "S",
"id": "g1",
"name": "Shipper",
"desc": "{n} goals shipped.",
"icon": "🚀",
"c": "goals_shipped",
"t": [
1,
3,
5
]
},
{
"k": "S",
"id": "g2",
"name": "Fleet",
"desc": "{n} goals shipped.",
"icon": "⚓",
"c": "goals_shipped",
"t": [
10,
25,
50
]
},
{
"k": "S",
"id": "gs",
"name": "Builder",
"desc": "{n} goals started.",
"icon": "▶",
"c": "goals_started",
"t": [
1,
10,
30
]
},
{
"k": "S",
"id": "ot",
"name": "On time",
"desc": "{n} goals shipped before their date.",
"icon": "⏰",
"c": "goals_on_time",
"t": [
1,
5,
15
]
},
{
"k": "S",
"id": "o1",
"name": "One-offs",
"desc": "{n} one-off tasks done.",
"icon": "○",
"c": "oneoffs_done",
"t": [
1,
25,
100
]
},
{
"k": "S",
"id": "o2",
"name": "Getter-doner",
"desc": "{n} one-off tasks done.",
"icon": "○",
"c": "oneoffs_done",
"t": [
250,
500,
1000
]
},
{
"k": "O",
"id": "clear",
"name": "Roadmap cleared",
"desc": "Ship every goal on a season roadmap.",
"icon": "✓",
"c": "cleared_roadmaps",
"t": 1
},
{
"k": "O",
"id": "everyship",
"name": "Shipped everywhere",
"desc": "A shipped goal in every area in one season.",
"icon": "⬡",
"c": "all_area_ship_seasons",
"t": 1
},
{
"k": "O",
"id": "early2",
"name": "Way ahead",
"desc": "Ship a goal 2+ weeks early.",
"icon": "⏩",
"c": "very_early_ships",
"t": 1
},
{
"k": "O",
"id": "eachseason",
"name": "Ships every season",
"desc": "Ship at least one goal in 4 seasons running.",
"icon": "⚓",
"c": "ship_season_run",
"t": 4
}
]
},
{
"id": "reflection",
"name": "Word & reflection",
"color": "#F5D04C",
"items": [
{
"k": "S",
"id": "w1",
"name": "Word of the week",
"desc": "{n} Words chosen.",
"icon": "✦",
"c": "words",
"t": [
1,
4,
12
]
},
{
"k": "S",
"id": "w2",
"name": "In the Word",
"desc": "{n} Words chosen.",
"icon": "📖",
"c": "words",
"t": [
26,
52,
104
]
},
{
"k": "S",
"id": "w3",
"name": "Rooted",
"desc": "{n} Words chosen.",
"icon": "🌳",
"c": "words",
"t": [
156,
208,
260
]
},
{
"k": "S",
"id": "wrun",
"name": "Word streak",
"desc": "{n} weeks in a row with a Word.",
"icon": "✦",
"c": "word_run",
"t": [
4,
12,
52
]
},
{
"k": "S",
"id": "r1",
"name": "Listening",
"desc": "{n} \"what I received\" notes.",
"icon": "✎",
"c": "received_notes",
"t": [
10,
50,
100
]
},
{
"k": "S",
"id": "r2",
"name": "Overflowing",
"desc": "{n} \"what I received\" notes.",
"icon": "✎",
"c": "received_notes",
"t": [
250,
500,
1000
]
},
{
"k": "S",
"id": "med",
"name": "Meditated all week",
"desc": "{n} weeks with notes on 3+ days.",
"icon": "✎",
"c": "meditated_weeks",
"t": [
1,
4,
12
]
},
{
"k": "S",
"id": "books",
"name": "Explorer of books",
"desc": "Words from {n} different books.",
"icon": "⌘",
"c": "word_books",
"t": [
3,
10,
25
]
},
{
"k": "O",
"id": "both",
"name": "Both testaments",
"desc": "Words from the Old and the New Testament.",
"icon": "⚖",
"c": "both_testaments",
"t": 1
},
{
"k": "O",
"id": "gospels",
"name": "The four Gospels",
"desc": "A Word from Matthew, Mark, Luke and John.",
"icon": "✝",
"c": "gospels_covered",
"t": 4
},
{
"k": "O",
"id": "psalms",
"name": "Psalm season",
"desc": "4 Words from the Psalms.",
"icon": "♪",
"c": "psalm_words",
"t": 4
}
]
},
{
"id": "reviews",
"name": "Sprint reviews",
"color": "#A1E3A1",
"items": [
{
"k": "S",
"id": "sr1",
"name": "Retro",
"desc": "{n} sprint reviews.",
"icon": "↻",
"c": "reviews",
"t": [
1,
4,
12
]
},
{
"k": "S",
"id": "sr2",
"name": "Reviewer",
"desc": "{n} sprint reviews.",
"icon": "↻",
"c": "reviews",
"t": [
26,
52,
104
]
},
{
"k": "S",
"id": "srrun",
"name": "Never skip Sunday",
"desc": "{n} reviews in a row, on time.",
"icon": "⟳",
"c": "review_run",
"t": [
4,
8,
26
]
},
{
"k": "S",
"id": "fix",
"name": "Debugger",
"desc": "{n} fixes written.",
"icon": "🛠",
"c": "fixes",
"t": [
10,
50,
100
]
},
{
"k": "S",
"id": "bug",
"name": "Bug squasher",
"desc": "{n} bugs fixed the very next sprint.",
"icon": "🐞",
"c": "bugs_squashed",
"t": [
1,
10,
25
]
},
{
"k": "S",
"id": "top3",
"name": "Top 3 hit",
"desc": "{n} sprints with all top 3 done.",
"icon": "③",
"c": "top3_hit",
"t": [
1,
5,
20
]
},
{
"k": "S",
"id": "learn",
"name": "Lessons kept",
"desc": "{n} learnings captured.",
"icon": "💡",
"c": "learnings",
"t": [
10,
50,
200
]
},
{
"k": "S",
"id": "content",
"name": "Content machine",
"desc": "{n} content ideas from reviews.",
"icon": "🎬",
"c": "content_ideas",
"t": [
1,
10,
50
]
}
]
},
{
"id": "seasons",
"name": "Seasons",
"color": "#E0A0FF",
"items": [
{
"k": "S",
"id": "ss1",
"name": "Shipped a season",
"desc": "{n} seasons shipped.",
"icon": "🏁",
"c": "seasons_shipped",
"t": [
1,
2,
4
]
},
{
"k": "S",
"id": "ss2",
"name": "Veteran",
"desc": "{n} seasons shipped.",
"icon": "🏁",
"c": "seasons_shipped",
"t": [
6,
8,
12
]
},
{
"k": "S",
"id": "th",
"name": "Lived the theme",
"desc": "{n} seasons where you lived the theme.",
"icon": "✓",
"c": "themes_lived",
"t": [
1,
3,
6
]
},
{
"k": "S",
"id": "carry",
"name": "Carried over",
"desc": "{n} habits carried into a new season.",
"icon": "↪",
"c": "habits_carried",
"t": [
5,
15,
40
]
},
{
"k": "O",
"id": "s1",
"name": "v1.0 launched",
"desc": "Launch your first season.",
"icon": "◆",
"c": "seasons_launched",
"t": 1
},
{
"k": "O",
"id": "pm",
"name": "First post-mortem",
"desc": "Write your first post-mortem.",
"icon": "✎",
"c": "postmortems",
"t": 1
},
{
"k": "O",
"id": "keep",
"name": "Keeper",
"desc": "Keep a habit for 3 seasons in a row.",
"icon": "∞",
"c": "long_kept_habits",
"t": 1
},
{
"k": "O",
"id": "kill",
"name": "Brave cut",
"desc": "Kill a habit that was not working.",
"icon": "✂",
"c": "habits_killed",
"t": 1
},
{
"k": "O",
"id": "pivot",
"name": "Pivot",
"desc": "Pivot a habit into a better version.",
"icon": "↪",
"c": "habits_pivoted",
"t": 1
},
{
"k": "O",
"id": "bigyear",
"name": "Big year",
"desc": "Ship 4 seasons within 12 months.",
"icon": "★",
"c": "big_years",
"t": 1
}
]
},
{
"id": "ideas",
"name": "Ideas",
"color": "#9FD4FF",
"items": [
{
"k": "S",
"id": "i",
"name": "Idea bank",
"desc": "{n} ideas parked in the icebox.",
"icon": "❄",
"c": "ideas",
"t": [
1,
10,
25
]
},
{
"k": "S",
"id": "ip",
"name": "From ice to roadmap",
"desc": "{n} ideas brought into a season.",
"icon": "↑",
"c": "ideas_promoted",
"t": [
1,
5,
15
]
},
{
"k": "S",
"id": "im",
"name": "Let it go",
"desc": "{n} ideas melted.",
"icon": "≈",
"c": "ideas_melted",
"t": [
1,
5,
20
]
},
{
"k": "O",
"id": "strong",
"name": "Strong pull",
"desc": "Promote an idea with full pull (●●●).",
"icon": "●",
"c": "strong_promotions",
"t": 1
}
]
},
{
"id": "body",
"name": "Energy & rest",
"color": "#FFB3C7",
"items": [
{
"k": "S",
"id": "sl",
"name": "Well rested",
"desc": "{n} sprints averaging 7h+ sleep.",
"icon": "☾",
"c": "rested_sprints",
"t": [
1,
4,
12
]
},
{
"k": "S",
"id": "en",
"name": "Charged",
"desc": "{n} sprints averaging energy 5+ out of 7.",
"icon": "⚡",
"c": "charged_sprints",
"t": [
1,
4,
12
]
},
{
"k": "S",
"id": "e5",
"name": "Fully charged",
"desc": "{n} days at energy 7 out of 7.",
"icon": "⚡",
"c": "energy7_days",
"t": [
1,
10,
50
]
},
{
"k": "S",
"id": "rest",
"name": "Rest well",
"desc": "{n} rest days taken.",
"icon": "☁",
"c": "rest_days",
"t": [
4,
12,
52
]
},
{
"k": "S",
"id": "sleeplog",
"name": "Sleep tracker",
"desc": "Sleep logged on {n} days.",
"icon": "☾",
"c": "sleep_logs",
"t": [
30,
100,
365
]
},
{
"k": "S",
"id": "mood",
"name": "Mood check",
"desc": "Mood logged on {n} days.",
"icon": "☺",
"c": "mood_logs",
"t": [
30,
100,
365
]
},
{
"k": "O",
"id": "sabbath",
"name": "Sabbath rhythm",
"desc": "Take your rest day 12 weeks running.",
"icon": "☁",
"c": "rest_run",
"t": 12
}
]
},
{
"id": "learning",
"name": "Learning",
"color": "#B8F28C",
"items": [
{
"k": "S",
"id": "t1",
"name": "TIL",
"desc": "{n} \"today I learned\" notes.",
"icon": "💡",
"c": "tils",
"t": [
1,
10,
50
]
},
{
"k": "S",
"id": "t2",
"name": "Encyclopedia",
"desc": "{n} \"today I learned\" notes.",
"icon": "💡",
"c": "tils",
"t": [
100,
365,
1000
]
},
{
"k": "S",
"id": "trun",
"name": "Always learning",
"desc": "{n} days in a row with a TIL.",
"icon": "💡",
"c": "til_run",
"t": [
7,
30,
100
]
}
]
},
{
"id": "setup",
"name": "Make it yours",
"color": "#D9D9D2",
"items": [
{
"k": "S",
"id": "backup",
"name": "Safe keeping",
"desc": "{n} backups downloaded.",
"icon": "⤓",
"c": "backups",
"t": [
1,
5,
12
]
},
{
"k": "O",
"id": "install",
"name": "On my home screen",
"desc": "Install the app on your phone.",
"icon": "📱",
"c": "installed",
"t": 1
},
{
"k": "O",
"id": "sync",
"name": "Everywhere",
"desc": "Turn on sync across devices.",
"icon": "⇄",
"c": "synced",
"t": 1
},
{
"k": "O",
"id": "theme",
"name": "Fresh coat",
"desc": "Change the look in Appearance.",
"icon": "🎨",
"c": "theme_changed",
"t": 1
},
{
"k": "O",
"id": "collector",
"name": "Theme collector",
"desc": "Try all six looks.",
"icon": "🎨",
"c": "themes_tried",
"t": 6
},
{
"k": "O",
"id": "remind",
"name": "Nudge me",
"desc": "Set up a reminder.",
"icon": "🔔",
"c": "reminders_set",
"t": 1
},
{
"k": "O",
"id": "film",
"name": "Lights, camera",
"desc": "Record with filming mode on.",
"icon": "●",
"c": "filming_used",
"t": 1
}
]
},
{
"id": "secret",
"name": "Secret",
"color": "#FF9EEA",
"items": [
{
"k": "X",
"id": "bday",
"name": "Birthday commit",
"desc": "Check in on your birthday.",
"icon": "🎂",
"c": "birthday_checkins",
"t": 1
},
{
"k": "X",
"id": "xmas",
"name": "Christmas commit",
"desc": "Check in on Christmas Day.",
"icon": "🎄",
"c": "christmas_checkins",
"t": 1
},
{
"k": "X",
"id": "ny",
"name": "Fresh start",
"desc": "Check in on New Year’s Day.",
"icon": "🎆",
"c": "newyear_checkins",
"t": 1
},
{
"k": "X",
"id": "easter",
"name": "He is risen",
"desc": "Check in on Easter Sunday.",
"icon": "✝",
"c": "easter_checkins",
"t": 1
},
{
"k": "X",
"id": "leap",
"name": "Leap of faith",
"desc": "Check in on 29 February.",
"icon": "🐸",
"c": "leap_checkins",
"t": 1
},
{
"k": "X",
"id": "midnight",
"name": "Midnight shipper",
"desc": "Ship a goal between midnight and 1am.",
"icon": "🌙",
"c": "midnight_ships",
"t": 1
},
{
"k": "X",
"id": "dawn",
"name": "Before the sun",
"desc": "Check in before 6am.",
"icon": "🌅",
"c": "dawn_checkins",
"t": 1
},
{
"k": "X",
"id": "perfect10",
"name": "Perfect 10",
"desc": "Energy 7 and every habit done on the same day.",
"icon": "🔟",
"c": "perfect10_days",
"t": 1
},
{
"k": "X",
"id": "sameword",
"name": "Back to it",
"desc": "Choose a scripture you have had before.",
"icon": "↺",
"c": "repeat_words",
"t": 1
},
{
"k": "X",
"id": "eve",
"name": "Launch eve",
"desc": "Check in on the last day of a season.",
"icon": "🚪",
"c": "season_last_days",
"t": 1
},
{
"k": "X",
"id": "dayone",
"name": "Day one again",
"desc": "Check in on the first day of a new season.",
"icon": "🌱",
"c": "season_first_days",
"t": 1
},
{
"k": "X",
"id": "oneofeach",
"name": "One of everything",
"desc": "A habit, one-off, idea, note and goal in one day.",
"icon": "🎁",
"c": "everything_days",
"t": 1
},
{
"k": "X",
"id": "anniv",
"name": "Anniversary",
"desc": "One year since your first check-in.",
"icon": "🥂",
"c": "anniversaries",
"t": 1
},
{
"k": "X",
"id": "sunship",
"name": "Sunday shipping",
"desc": "Ship a goal on a Sunday.",
"icon": "☀",
"c": "sunday_ships",
"t": 1
},
{
"k": "X",
"id": "lowfull",
"name": "Against the odds",
"desc": "Every habit done on a day you rated your energy 1.",
"icon": "💪",
"c": "lowfull_days",
"t": 1
},
{
"k": "X",
"id": "win3",
"name": "Hat trick of wins",
"desc": "Three wins in a row about the same area.",
"icon": "🎩",
"c": "win_streaks",
"t": 1
},
{
"k": "X",
"id": "thanks",
"name": "Shout-out",
"desc": "A win that is about someone else.",
"icon": "🙌",
"c": "shoutout_wins",
"t": 1
},
{
"k": "X",
"id": "quiet",
"name": "Quiet week",
"desc": "A full rest week, and you still wrote your Word notes.",
"icon": "🕊",
"c": "quiet_weeks",
"t": 1
}
]
}
];
