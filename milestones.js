// Works out every milestone from your data. Nothing here depends on which areas you chose.
import { GROUPS } from './catalogue.js';
import { store } from './store.js';
import { S, P, areas, checkedIn, ci, dayScore, rangeScore, habitRate, isRest, uptimeInfo, missed, wkStart, seasonEnd, trackingStart } from './logic.js';
import { today, addDays, diffDays, dow, range, avg, parseKey } from './util.js';

const TIERS = ['bronze', 'silver', 'gold'];

function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return `${y}-${String(mo).padStart(2, '0')}-${String(da).padStart(2, '0')}`; }
const OT = ['genesis', 'exodus', 'leviticus', 'numbers', 'deuteronomy', 'joshua', 'judges', 'ruth', 'samuel', 'kings', 'chronicles', 'ezra', 'nehemiah', 'esther', 'job', 'psalm', 'psalms', 'proverbs', 'ecclesiastes', 'song', 'isaiah', 'jeremiah', 'lamentations', 'ezekiel', 'daniel', 'hosea', 'joel', 'amos', 'obadiah', 'jonah', 'micah', 'nahum', 'habakkuk', 'zephaniah', 'haggai', 'zechariah', 'malachi'];
const bookOf = (ref) => (ref || '').toLowerCase().replace(/^[0-9]\s*/, '').trim().split(/\s+/)[0] || '';
const hourOf = (iso) => (iso ? new Date(iso).getHours() : null);

export function counters() {
  const st = S(), t = today(), C = {};
  const days = Object.keys(st.checkins).filter(checkedIn).sort();
  const start = trackingStart();
  const allDays = start <= t ? range(start, t) : [];
  const weeks = []; for (let ws = wkStart(start); ws <= t; ws = addDays(ws, 7)) weeks.push(ws);
  const pastWeeks = weeks.filter((w) => addDays(w, 6) < t);
  const acts = areas();
  C.checkins = days.length;
  C.early_checkins = days.filter((k) => { const h = hourOf(ci(k).at); return h != null && h < 9; }).length;
  C.dawn_checkins = days.filter((k) => { const h = hourOf(ci(k).at); return h != null && h < 6; }).length;
  C.late_checkins = days.filter((k) => hourOf(ci(k).at) >= 22).length;
  C.weekend_checkins = days.filter((k) => dow(k) >= 5).length;
  C.monday_checkins = days.filter((k) => dow(k) === 0).length;
  const byMonth = {}; days.forEach((k) => (byMonth[k.slice(0, 7)] = (byMonth[k.slice(0, 7)] || 0) + 1));
  C.active_months = Object.values(byMonth).filter((n) => n >= 20).length;
  C.full_weeks = pastWeeks.filter((w) => range(w, addDays(w, 6)).every(checkedIn)).length;
  C.fast_checkins = days.filter((k) => ci(k).dur && ci(k).dur < 300).length;
  C.full_system_weeks = pastWeeks.filter((w) => range(w, addDays(w, 6)).every(checkedIn) && st.reviews[w]?.at && st.words[w]?.ref).length;
  const up = uptimeInfo();
  C.best_run = up.bestRun; C.best_uptime = up.best; C.comebacks = up.comebacks;
  C.low_energy_checkins = days.filter((k) => ci(k).energy && ci(k).energy <= 2).length;
  let lr = 0; for (let i = 1; i < days.length; i++) if (diffDays(days[i - 1], days[i]) > 7) lr++; C.long_returns = lr;
  let rev = 0; st.habits.forEach((h) => { let dip = false; pastWeeks.forEach((w) => { const r = habitRate(h, w, addDays(w, 6)); if (r == null) return; if (r < 0.5) dip = true; else if (dip && r >= 0.5) { rev++; dip = false; } }); }); C.habits_revived = rev;
  const shipped = st.seasons.filter((s) => s.status === 'shipped');
  C.seasons_no_double_miss = shipped.filter((s) => { let last = false; for (const k of range(s.start, seasonEnd(s))) { const m = missed(k); if (m && last) return false; last = m; } return true; }).length;
  C.comeback_sprints = pastWeeks.filter((w) => { let n = 0; range(w, addDays(w, 6)).forEach((k) => { if (checkedIn(k) && missed(addDays(k, -1))) n++; }); return n >= 3 && (rangeScore(w, addDays(w, 6)).rate || 0) >= 0.6; }).length;
  let ticks = 0; const areaTicks = {}, areaHours = {};
  for (const k of Object.keys(st.checkins)) { const c = st.checkins[k]; for (const [hid, v] of Object.entries(c.ticks || {})) if (v) { ticks++; const h = st.habits.find((x) => x.id === hid); if (h) areaTicks[h.areaId] = (areaTicks[h.areaId] || 0) + 1; } for (const [aid, n] of Object.entries(c.hours || {})) areaHours[aid] = (areaHours[aid] || 0) + Number(n || 0); }
  C.habit_ticks = ticks; C.area_ticks = areaTicks; C.area_hours = areaHours;
  C.full_days = allDays.filter((k) => { const s = dayScore(k); return s.due > 0 && s.done === s.due; }).length;
  C.perfect_sprints = pastWeeks.filter((w) => { const r = rangeScore(w, addDays(w, 6)); return r.due > 0 && r.done === r.due; }).length;
  let wt = 0; st.habits.filter((h) => h.mode === 'weekly').forEach((h) => weeks.forEach((w) => { let n = 0; range(w, addDays(w, 6)).forEach((k) => { if (ci(k)?.ticks?.[h.id]) n++; }); if (n >= (h.target || 1)) wt++; })); C.weekly_targets_hit = wt;
  C.oldest_habit_days = Math.max(0, ...st.habits.filter((h) => h.status === 'active').map((h) => diffDays(h.created, t)));
  C.habits_scheduled = st.habits.filter((h) => h.mode !== 'daily').length;
  C.habits_added = st.stats.habitsAdded || 0;
  C.all_area_days = allDays.filter((k) => acts.length && acts.every((a) => st.habits.some((h) => h.areaId === a.id && ci(k)?.ticks?.[h.id]))).length;
  const weekAreaTick = (w, a) => range(w, addDays(w, 6)).some((k) => st.habits.some((h) => h.areaId === a.id && ci(k)?.ticks?.[h.id]));
  C.balanced_sprints = pastWeeks.filter((w) => acts.length && acts.every((a) => weekAreaTick(w, a))).length;
  C.allrounder_sprints = pastWeeks.filter((w) => acts.length && acts.every((a) => { const rs = st.habits.filter((h) => h.areaId === a.id).map((h) => habitRate(h, w, addDays(w, 6))).filter((r) => r != null); return rs.length && avg(rs) >= 0.5; })).length;
  const weekHours = (w, aid) => range(w, addDays(w, 6)).reduce((n, k) => n + Number(ci(k)?.hours?.[aid] || 0), 0);
  C.deep_weeks = weeks.filter((w) => acts.some((a) => weekHours(w, a.id) >= 10)).length;
  C.hours_total = Object.values(areaHours).reduce((a, b) => a + b, 0);
  C.all_area_hours_weeks = weeks.filter((w) => acts.length && acts.every((a) => weekHours(w, a.id) > 0)).length;
  C.champion_seasons = shipped.filter((s) => acts.some((a) => { const rs = st.habits.filter((h) => h.areaId === a.id).map((h) => habitRate(h, s.start, seasonEnd(s))).filter((r) => r != null); return rs.length && avg(rs) >= 0.9; })).length;
  C.areas_added = st.stats.areasAdded || 0; C.areas_edited = st.stats.areasEdited || 0; C.max_areas = acts.length;
  const g = st.goals;
  C.goals_shipped = g.filter((x) => x.status === 'shipped').length;
  C.goals_started = g.filter((x) => x.status !== 'backlog').length;
  C.goals_on_time = g.filter((x) => x.status === 'shipped' && x.due && x.shippedAt && x.shippedAt.slice(0, 10) <= x.due).length;
  C.very_early_ships = g.filter((x) => x.status === 'shipped' && x.due && x.shippedAt && diffDays(x.shippedAt.slice(0, 10), x.due) >= 14).length;
  C.oneoffs_done = st.oneoffs.filter((o) => o.done).length;
  C.cleared_roadmaps = st.seasons.filter((s) => { const gs = g.filter((x) => x.seasonId === s.id); return gs.length && gs.every((x) => x.status === 'shipped'); }).length;
  C.all_area_ship_seasons = st.seasons.filter((s) => acts.length && acts.every((a) => g.some((x) => x.seasonId === s.id && x.areaId === a.id && x.status === 'shipped'))).length;
  let run = 0, best = 0; [...st.seasons].sort((a, b) => (a.start < b.start ? -1 : 1)).forEach((s) => { if (g.some((x) => x.seasonId === s.id && x.status === 'shipped')) { run++; best = Math.max(best, run); } else run = 0; }); C.ship_season_run = best;
  C.midnight_ships = g.filter((x) => x.shippedAt && hourOf(x.shippedAt) === 0).length;
  C.sunday_ships = g.filter((x) => x.shippedAt && new Date(x.shippedAt).getDay() === 0).length;
  const words = Object.entries(st.words).filter(([, w]) => w.ref);
  C.words = words.length;
  let wr = 0; for (let w = wkStart(t); st.words[w]?.ref; w = addDays(w, -7)) wr++; if (!wr) for (let w = addDays(wkStart(t), -7); st.words[w]?.ref; w = addDays(w, -7)) wr++; C.word_run = wr;
  C.received_notes = words.reduce((n, [, w]) => n + (w.notes || []).length, 0);
  C.meditated_weeks = words.filter(([, w]) => new Set((w.notes || []).map((n) => n.date)).size >= 3).length;
  const books = words.map(([, w]) => bookOf(w.ref)).filter(Boolean);
  C.word_books = new Set(books).size;
  C.both_testaments = books.some((b) => OT.includes(b)) && books.some((b) => !OT.includes(b)) ? 1 : 0;
  C.gospels_covered = ['matthew', 'mark', 'luke', 'john'].filter((b) => books.includes(b)).length;
  C.psalm_words = books.filter((b) => b.startsWith('psalm')).length;
  const refs = words.map(([, w]) => w.ref.trim().toLowerCase()); C.repeat_words = refs.length - new Set(refs).size;
  const reviews = Object.entries(st.reviews).filter(([, r]) => r.at);
  C.reviews = reviews.length;
  let rr = 0; for (let w = addDays(wkStart(t), -7); st.reviews[w]?.at; w = addDays(w, -7)) rr++; if (st.reviews[wkStart(t)]?.at) rr++; C.review_run = rr;
  C.fixes = reviews.filter(([, r]) => (r.fixes || '').trim()).length;
  C.bugs_squashed = reviews.filter(([, r]) => r.lastBugFixed).length;
  C.top3_hit = reviews.filter(([, r]) => r.top3Done && r.top3Done.length && r.top3Done.every(Boolean)).length;
  C.content_ideas = reviews.filter(([, r]) => (r.content || '').trim()).length;
  const tilDays = Object.keys(st.checkins).filter((k) => (st.checkins[k].til || '').trim()).sort();
  C.tils = tilDays.length; C.learnings = tilDays.length;
  let tr = 0, tb = 0, prev = null; tilDays.forEach((k) => { tr = prev && diffDays(prev, k) === 1 ? tr + 1 : 1; tb = Math.max(tb, tr); prev = k; }); C.til_run = tb;
  C.seasons_shipped = shipped.length; C.seasons_launched = st.seasons.length;
  C.themes_lived = shipped.filter((s) => s.post?.lived === 'yes').length;
  C.postmortems = st.seasons.filter((s) => (s.post?.lesson || '').trim()).length;
  C.habits_carried = st.stats.habitsCarried || 0; C.habits_killed = st.stats.habitsKilled || 0; C.habits_pivoted = st.stats.habitsPivoted || 0;
  C.long_kept_habits = st.habits.filter((h) => (h.seasons || []).length >= 3).length;
  const sd = shipped.map((s) => seasonEnd(s)).sort(); C.big_years = sd.some((d, i) => i >= 3 && diffDays(sd[i - 3], d) <= 365) ? 1 : 0;
  C.ideas = st.ideas.length; C.ideas_promoted = st.ideas.filter((i) => i.status === 'promoted').length; C.ideas_melted = st.ideas.filter((i) => i.status === 'melted').length;
  C.strong_promotions = st.ideas.filter((i) => i.status === 'promoted' && i.pull === 3).length;
  const wkAvg = (w, f) => avg(range(w, addDays(w, 6)).map((k) => ci(k)?.[f]).filter((x) => x != null && x !== ''));
  C.rested_sprints = pastWeeks.filter((w) => (wkAvg(w, 'sleep') || 0) >= 7).length;
  C.charged_sprints = pastWeeks.filter((w) => (wkAvg(w, 'energy') || 0) >= 5).length;
  C.energy7_days = days.filter((k) => ci(k).energy === 7).length;
  C.rest_days = allDays.filter((k) => isRest(k) && k < t).length;
  C.rest_run = pastWeeks.length;
  C.sleep_logs = Object.values(st.checkins).filter((c) => c.sleep != null && c.sleep !== '').length;
  C.mood_logs = Object.values(st.checkins).filter((c) => c.mood).length;
  C.backups = st.stats.backups || 0; C.installed = st.stats.installed || (matchMedia('(display-mode: standalone)').matches ? 1 : 0);
  C.synced = store.sync.user ? 1 : 0; C.theme_changed = st.stats.themeChanged || 0; C.themes_tried = (st.stats.themesTried || []).length;
  C.reminders_set = Object.values(P().reminders || {}).some((v) => v === true) ? 1 : 0; C.filming_used = st.stats.filmingUsed || 0;
  const md = (k) => k.slice(5);
  C.birthday_checkins = P().birthday ? days.filter((k) => md(k) === P().birthday.slice(5)).length : 0;
  C.christmas_checkins = days.filter((k) => md(k) === '12-25').length;
  C.newyear_checkins = days.filter((k) => md(k) === '01-01').length;
  C.easter_checkins = days.filter((k) => k === easter(parseKey(k).getFullYear())).length;
  C.leap_checkins = days.filter((k) => md(k) === '02-29').length;
  C.perfect10_days = days.filter((k) => { const s = dayScore(k); return ci(k).energy === 7 && s.due && s.done === s.due; }).length;
  C.lowfull_days = days.filter((k) => { const s = dayScore(k); return ci(k).energy === 1 && s.due && s.done === s.due; }).length;
  C.season_last_days = st.seasons.filter((s) => checkedIn(seasonEnd(s))).length;
  C.season_first_days = st.seasons.slice(1).filter((s) => checkedIn(s.start)).length;
  C.everything_days = allDays.filter((k) => { const c = ci(k); return c && Object.values(c.ticks || {}).some(Boolean) && st.oneoffs.some((o) => o.date === k) && st.ideas.some((i) => i.created === k) && Object.values(st.words).some((w) => (w.notes || []).some((n) => n.date === k)) && g.some((x) => x.created === k); }).length;
  C.anniversaries = days.length && diffDays(days[0], t) >= 365 ? 1 : 0;
  C.shoutout_wins = Object.values(st.checkins).filter((c) => /\b(thanks|thank you|grateful for|shout ?out|helped|@)/i.test(c.win || '')).length;
  C.win_streaks = 0;
  C.quiet_weeks = pastWeeks.filter((w) => range(w, addDays(w, 6)).every((k) => ci(k)?.rest) && (st.words[w]?.notes || []).length >= 3).length;
  return C;
}

// Every milestone as a card, with progress.
export function catalogue() {
  const C = counters(), st = S(), out = [];
  for (const g of GROUPS) {
    const items = g.id === 'area' ? areas().flatMap((a) => g.items.map((it) => ({ ...it, area: a }))) : g.items;
    for (const it of items) {
      const area = it.area; const key = area ? `${it.id}:${area.id}` : it.id;
      const raw = area ? (C[it.c]?.[area.id] || 0) : (C[it.c] || 0);
      const name = it.name.replace('{area}', area?.name || ''), desc0 = it.desc.replace(/\{area\}/g, area?.name || '');
      if (it.k === 'S') {
        const got = it.t.filter((n) => raw >= n).length; const next = it.t[got];
        out.push({ key, group: g.id, groupName: g.name, color: area?.color || g.color, name, icon: it.icon, kind: 'S', tiers: it.t, got, value: raw, next,
          desc: desc0.replace('{n}', next ?? it.t[2]), dates: [0, 1, 2].map((i) => st.unlocks[`${key}:${i}`]).filter(Boolean) });
      } else {
        const got = raw >= it.t ? 1 : 0;
        out.push({ key, group: g.id, groupName: g.name, color: g.color, name, icon: it.icon, kind: it.k, tiers: [it.t], got, value: raw, next: got ? null : it.t, desc: desc0, dates: [st.unlocks[`${key}:0`]].filter(Boolean) });
      }
    }
  }
  return out;
}
export const totalCount = (cards) => cards.reduce((n, c) => n + (c.kind === 'S' ? 3 : 1), 0);
export const unlockedCount = (cards) => cards.reduce((n, c) => n + c.got, 0);
export const tierName = (i) => TIERS[i];

// Record any new unlocks; returns the newest few for the toast.
export function checkUnlocks() {
  const st = S(); const cards = catalogue(); const fresh = []; const first = !Object.keys(st.unlocks).length;
  for (const c of cards) for (let i = 0; i < c.got; i++) { const k = `${c.key}:${i}`; if (!st.unlocks[k]) { st.unlocks[k] = new Date().toISOString(); fresh.push({ ...c, tier: c.kind === 'S' ? i : -1 }); } }
  return first && fresh.length > 3 ? fresh.slice(-1) : fresh.slice(-2);
}
