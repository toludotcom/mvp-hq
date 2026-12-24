// The rules: what's due, scores, uptime, comebacks.
import { store } from './store.js';
import { today, addDays, diffDays, dow, weekStartOf, range, avg } from './util.js';

export const S = () => store.state;
export const P = () => store.state.profile;
export const areas = (all = false) => S().areas.filter((a) => all || !a.archived);
export const areaById = (id) => S().areas.find((a) => a.id === id) || { name: 'No area', color: '#888', id: '' };
export const liveSeason = () => S().seasons.find((s) => s.status === 'live') || null;
export const pastSeasons = () => S().seasons.filter((s) => s.status === 'shipped').sort((a, b) => (a.start < b.start ? 1 : -1));
export const seasonEnd = (s) => addDays(s.start, s.length - 1);
export const seasonDay = (s, k = today()) => diffDays(s.start, k) + 1;
export const daysLeft = (s, k = today()) => Math.max(0, diffDays(k, seasonEnd(s)));
export const wkStart = (k) => weekStartOf(k, P().weekStart);
export const sprintNo = (s, k = today()) => s ? Math.floor(diffDays(wkStart(s.start), wkStart(k)) / 7) + 1 : 1;
export const ci = (k) => S().checkins[k];
export const ensureCi = (k) => (S().checkins[k] ||= { ticks: {}, miss: {}, hours: {} });

export function checkedIn(k) {
  const c = ci(k); if (!c) return false;
  return !!(c.at || c.energy || Object.values(c.ticks || {}).some(Boolean));
}
export const isRest = (k) => { const r = ci(k)?.rest; return r === true || (r !== false && dow(k) === Number(P().restDay)); };
export const habitOn = (h, k) => h.created <= k && (!h.ended || k < h.ended);
export const activeHabits = (k = today()) => S().habits.filter((h) => h.status === 'active' ? h.created <= k : habitOn(h, k));
export const ticked = (h, k) => !!ci(k)?.ticks?.[h.id];

export function weekTicks(h, k, includeDay = true) {
  const ws = wkStart(k); let n = 0;
  for (let d = ws; d <= k; d = addDays(d, 1)) { if (d === k && !includeDay) break; if (ticked(h, d)) n++; }
  return n;
}
export function dueOn(h, k) {
  if (!habitOn(h, k)) return false;
  if (h.mode === 'daily') return true;
  if (h.mode === 'days') return !!h.days?.[dow(k)];
  return weekTicks(h, k, false) < (h.target || 1) || ticked(h, k);
}
export const dueHabits = (k = today()) => S().habits.filter((h) => dueOn(h, k));
export const notDueHabits = (k = today()) => S().habits.filter((h) => habitOn(h, k) && !dueOn(h, k));

export function dayScore(k) {
  const due = dueHabits(k).filter((h) => h.mode !== 'weekly' || ticked(h, k) || h.pins?.[k]); // weekly habits are judged by the week, not each day
  const done = due.filter((h) => ticked(h, k)).length;
  let denom = due.length; if (isRest(k)) denom = done; // misses on the rest day don't count
  return { due: due.length, done, rate: denom ? done / denom : null };
}
export function rangeScore(a, b) {
  const end = b > today() ? today() : b; let due = 0, done = 0;
  for (const k of range(a, end)) { const s = dayScore(k); const denom = isRest(k) ? s.done : s.due; due += denom; done += s.done; }
  return { due, done, rate: due ? done / due : null };
}
export function habitRate(h, a, b) {
  const end = b > today() ? today() : b; let due = 0, done = 0;
  if (h.mode === 'weekly') {
    for (let ws = wkStart(a); ws <= end; ws = addDays(ws, 7)) {
      let n = 0; for (let d = ws; d <= addDays(ws, 6) && d <= end; d = addDays(d, 1)) if (d >= a && habitOn(h, d) && ticked(h, d)) n++;
      const span = diffDays(ws < a ? a : ws, addDays(ws, 6) > end ? end : addDays(ws, 6)) + 1; if (span <= 0) continue;
      const tgt = (h.target || 1) * Math.min(1, span / 7); due += tgt; done += Math.min(n, tgt);
    }
  } else for (const k of range(a, end)) { if (!dueOn(h, k)) continue; const t = ticked(h, k); if (isRest(k) && !t) continue; due++; if (t) done++; }
  return due ? done / due : null;
}
export function areaRate(areaId, a, b) {
  const rates = S().habits.filter((h) => h.areaId === areaId).map((h) => habitRate(h, a, b)).filter((r) => r != null);
  return rates.length ? avg(rates) : null;
}
export function areaHours(areaId, a, b) {
  let n = 0; for (const k of range(a, b)) n += Number(ci(k)?.hours?.[areaId] || 0); return n;
}

// first day we track misses from
export function trackingStart() {
  const keys = Object.keys(S().checkins).filter(checkedIn).sort();
  const seasons = S().seasons.map((s) => s.start).sort();
  if (seasons[0]) return seasons[0]; // misses only count from the first season's start
  return keys[0] || today();
}
export const missed = (k) => k < today() && k >= trackingStart() && !checkedIn(k) && !isRest(k);

export function uptimeInfo() {
  const start = trackingStart(); const t = today();
  let cur = 0, best = 0, comebacks = 0, run = 0, bestRun = 0, lastMiss = false, doubles = 0;
  for (let k = start; k <= t; k = addDays(k, 1)) {
    const m = missed(k);
    if (m && lastMiss) { cur = 0; doubles++; } else cur++;
    best = Math.max(best, cur);
    if (checkedIn(k)) { run++; if (lastMiss) comebacks++; } else if (!isRest(k) && k !== t) run = 0;
    bestRun = Math.max(bestRun, run);
    lastMiss = m;
  }
  const missedYesterday = missed(addDays(t, -1));
  return { uptime: cur, best, comebacks, run, bestRun, doubles, missedYesterday };
}
export function comebacksBetween(a, b) {
  let n = 0; for (const k of range(a, b > today() ? today() : b)) if (checkedIn(k) && missed(addDays(k, -1))) n++; return n;
}

// energy / sleep averages
export function avgOf(field, a, b) { return avg(range(a, b > today() ? today() : b).map((k) => ci(k)?.[field]).filter((x) => x != null && x !== '')); }

// Level up: 90%+ for 3 sprints in a row
export function readyToLevel(h) {
  if (h.status !== 'active' || h.level === 'harder-pending') return false;
  const ws = wkStart(today()); let ok = 0;
  for (let i = 1; i <= 3; i++) { const a = addDays(ws, -7 * i), b = addDays(a, 6); const r = habitRate(h, a, b); if (r != null && r >= 0.9 && h.created <= a) ok++; }
  return ok === 3 && h.levelAsked !== ws;
}

// greeting & labels per look
export function lbl(text) {
  const t = P().theme;
  if (t === 'original') return '&gt; ' + text.toLowerCase().replace(/[ ·]+/g, '_').replace(/_+/g, '_');
  if (t === 'hunter') return '[ ' + text + ' ]';
  return text;
}
export function greet(name) {
  const t = P().theme; const h = new Date().getHours(); const g = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  if (t === 'hunter') return 'Welcome back, Player';
  if (t === 'cosy') return `Hi ${name}, welcome home`;
  if (t === 'pink') return `Hi ${name}, welcome back ♡`;
  return `${g}, ${name}`;
}
export const seasonWord = () => ({ hunter: 'Current gate', cosy: 'this season', pink: 'this era' }[P().theme] || 'live season');
export const questWord = () => ({ hunter: 'Daily quest', cosy: "today's little quests", pink: "today's list" }[P().theme] || 'Daily standup');

// ---- Goals and tasks ----
export const seasonGoals = () => { const sea = liveSeason(); return S().goals.filter((g) => !sea || g.seasonId === sea.id || !g.seasonId); };
export const goalsIn = (areaId) => seasonGoals().filter((g) => g.areaId === areaId && g.status !== 'shipped');
export const goalById = (id) => S().goals.find((g) => g.id === id);
export const taskArea = (o) => (o.goalId ? goalById(o.goalId)?.areaId : o.areaId) || '';
// how far a goal has got: { value, target, pct, label }
export function goalProgress(g) {
  const st = S(); const from = g.created || '0000';
  let value;
  if ((g.count_by || 'manual') === 'ticks') {
    value = st.oneoffs.filter((o) => o.goalId === g.id && o.done).length;
    for (const [k, c] of Object.entries(st.checkins)) if (k >= from) for (const h of st.habits) if (h.goalId === g.id && c.ticks?.[h.id]) value++;
  } else if (g.count_by === 'done') value = g.status === 'shipped' ? 1 : 0;
  else value = Number(g.count || 0);
  const target = g.count_by === 'done' ? 1 : Number(g.target) || null;
  return { value, target, pct: target ? Math.min(1, value / target) : null, label: target ? `${value}/${target}${g.unit ? ' ' + g.unit : ''}` : g.count_by === 'done' ? (value ? 'done' : 'not done') : `${value}${g.unit ? ' ' + g.unit : ''}` };
}
// Unticked tasks from earlier days move to today (keeps where they came from).
export function rollForward() {
  const t = today(); let n = 0;
  for (const o of S().oneoffs) if (!o.done && o.date < t) { o.from ||= o.date; o.date = t; n++; }
  return n;
}
