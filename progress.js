import { update } from '../store.js';
import { esc, today, addDays, fmtShort, fmtLong, range, DAY_SHORT, DAY_LETTER, dow, MONTHS, MONTHS_LONG, avg, parseKey, keyOf } from '../util.js';
import { S, P, areas, liveSeason, pastSeasons, seasonEnd, seasonDay, wkStart, dayScore, rangeScore, avgOf, areaRate, areaHours, ci, checkedIn, isRest, missed, ticked, activeHabits, dueOn } from '../logic.js';
import { on, card, head, bar, tabs, PROGRESS_TABS, empty } from '../ui.js';

let selDay = null;
on('pg-day', (el) => { selDay = el.dataset.k; update(() => {}); });
const level = (k) => { if (k > today()) return 'f'; const s = dayScore(k); if (!checkedIn(k) && !s.done) return ''; const r = s.rate ?? 0; return r >= 0.8 ? 'l3' : r >= 0.5 ? 'l2' : 'l1'; };
const FIX = { tired: 'protect your sleep the night before', 'no time': 'shrink the habit, or move it to a lighter day', forgot: 'add a set-up so it starts itself', "didn't want to": 'pivot it into something you want at the next season', other: 'look at your notes from those days' };

export function insights() {
  const st = S(), sea = liveSeason(), t = today();
  const from = sea ? sea.start : addDays(wkStart(t), -7 * 11); const to = sea ? seasonEnd(sea) : addDays(wkStart(t), 6);
  const weeks = []; for (let w = wkStart(from); w <= to; w = addDays(w, 7)) weeks.push(w);
  const sel = selDay && selDay >= from && selDay <= t ? selDay : t;
  const months = weeks.map((w, i) => { const d = parseKey(w); return i === 0 || d.getDate() <= 7 ? MONTHS[d.getMonth()] : ''; });
  const grid = `<div class="row" style="align-items:flex-start;gap:6px;overflow-x:auto"><div style="display:grid;grid-template-rows:14px repeat(7,14px);gap:4px">${['', ...DAY_SHORT.map((d, i) => (i % 2 === 0 ? d : ''))].map((d) => `<span class="lbl" style="font-size:9px;line-height:14px">${d}</span>`).join('')}</div>
    <div><div style="display:grid;grid-auto-flow:column;grid-auto-columns:14px;gap:4px;height:18px">${months.map((m) => `<span class="lbl" style="font-size:9px">${m}</span>`).join('')}</div>
    <div class="grid-commit">${weeks.flatMap((w) => range(w, addDays(w, 6))).map((k, i) => `<i class="${level(k)} ${k === sel ? 'sel' : ''}" style="animation-delay:${Math.min(i * 6, 900)}ms" data-act="pg-day" data-k="${k}" title="${fmtShort(k)}${k <= t ? ' · ' + Math.round((dayScore(k).rate || 0) * 100) + '%' : ''}"></i>`).join('')}</div></div></div>`;
  const ss = dayScore(sel);
  const misses = {}; let total = 0; const missDays = {};
  for (const [k, c] of Object.entries(st.checkins)) { if (k < from) continue; for (const r of Object.values(c.miss || {})) if (r) { misses[r] = (misses[r] || 0) + 1; total++; (missDays[r] ||= []).push(dow(k)); } }
  const reasons = Object.entries(misses).sort((a, b) => b[1] - a[1]);
  const topDay = (r) => { const c = {}; (missDays[r] || []).forEach((d) => (c[d] = (c[d] || 0) + 1)); const best = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return best ? 'mostly ' + DAY_SHORT[best[0]].toLowerCase() : ''; };
  const forgotHabit = st.habits.find((h) => h.status === 'active' && !h.setup && Object.values(st.checkins).filter((c) => c.miss?.[h.id] === 'forgot').length >= 3);
  const pastWeeks = weeks.filter((w) => w <= t);
  const rates = pastWeeks.map((w) => rangeScore(w, addDays(w, 6)).rate);
  const W = 520, Hh = 140; const pts = rates.map((r, i) => [20 + (i * (W - 40)) / Math.max(1, rates.length - 1), Hh - 20 - (r ?? 0) * (Hh - 40)]);
  const line = `<svg class="svgchart" viewBox="0 0 ${W} ${Hh}" style="width:100%;height:auto">${[0, 0.5, 1].map((v) => `<line x1="20" x2="${W - 20}" y1="${Hh - 20 - v * (Hh - 40)}" y2="${Hh - 20 - v * (Hh - 40)}" stroke="var(--divider)"/><text x="0" y="${Hh - 16 - v * (Hh - 40)}">${v * 100}</text>`).join('')}
    ${pts.length > 1 ? `<polyline fill="none" stroke="var(--accent)" stroke-width="2.5" points="${pts.map((p) => p.join(',')).join(' ')}"/>` : ''}${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="var(--accent)"><title>sprint ${i + 1}: ${Math.round((rates[i] || 0) * 100)}%</title></circle><text x="${p[0] - 4}" y="${Hh - 4}">${i + 1}</text>`).join('')}</svg>`;
  const byDow = DAY_SHORT.map((_, d) => { const ks = range(from, t).filter((k) => dow(k) === d); return [avg(ks.map((k) => ci(k)?.energy).filter(Boolean)), avg(ks.map((k) => ci(k)?.sleep).filter((x) => x != null && x !== ''))]; });
  const low = byDow.map((x, i) => [x[0], i]).filter((x) => x[0] != null).sort((a, b) => a[0] - b[0])[0];
  const ar = areas();
  const seasonsAll = [...pastSeasons().slice(0, 3).reverse(), ...(sea ? [sea] : [])];
  return `${tabs(PROGRESS_TABS, 'insights')}
  <div class="page-head"><div><span class="lbl">insights</span><h1 style="margin-top:6px">How it's really going</h1><p>fills itself in from your check-ins · no setup</p></div></div>
  ${card(`${head('Commit history', `every day of ${esc(sea?.version || 'the last 12 weeks')} · each column is a week · tap a day`, '<span class="row tiny faint" style="gap:4px">less <i style="width:10px;height:10px;border-radius:2px;background:var(--track)"></i><i style="width:10px;height:10px;border-radius:2px;background:color-mix(in srgb, var(--accent) 30%, var(--track))"></i><i style="width:10px;height:10px;border-radius:2px;background:color-mix(in srgb, var(--accent) 65%, var(--track))"></i><i style="width:10px;height:10px;border-radius:2px;background:var(--accent)"></i> more</span>')}
    ${grid}<div class="row wrap between small" style="margin-top:14px"><span><b class="accent">${fmtLong(sel)}</b> · ${sel > t ? 'still to come' : ss.due ? Math.round((ss.rate || 0) * 100) + '% of habits' : checkedIn(sel) ? 'checked in' : isRest(sel) ? 'rest day' : 'no check-in'}</span><span class="faint">${sea ? `day ${Math.max(1, seasonDay(sea))} of ${sea.length} · ` : ''}${Object.keys(st.checkins).filter((k) => k >= from && checkedIn(k)).length} check-ins · <a class="link" href="#/progress/history?d=${sel}">open in history →</a></span></div>`)}
  <div class="grid2" style="margin-top:16px">
    ${card(`${head('Sprint over sprint', 'habit score per week')}${rates.length ? line : empty('Shows after your first week.')}`)}
    ${card(`${head('Energy and sleep by day', 'which days drain you')}<div class="row" style="align-items:flex-end;height:130px;gap:6px">${byDow.map(([e, s], i) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end"><div class="row" style="align-items:flex-end;gap:2px;height:100%;width:100%;justify-content:center"><div title="energy ${e ? e.toFixed(1) : '—'}/7" style="width:40%;height:${e ? (e / 7) * 100 : 2}%;background:var(--accent);border-radius:2px;transform-origin:bottom;animation:grow .8s both"></div><div title="sleep ${s ? s.toFixed(1) : '—'}h" style="width:40%;height:${s ? (s / 10) * 100 : 2}%;background:#7CB4FF;border-radius:2px;transform-origin:bottom;animation:grow .8s both"></div></div><span class="lbl">${DAY_LETTER[i]}</span></div>`).join('')}</div>
      <div class="tiny faint" style="margin-top:8px"><span class="accent">■</span> energy /7 · <span style="color:#7CB4FF">■</span> sleep${low ? ` · ${DAY_SHORT[low[1]].toLowerCase()} is your low day` : ''}</div>`)}
  </div>
  ${card(`${head('Why habits get missed', `from the reasons you tagged · ${total} misses this season`, reasons.length ? `<span class="small muted">top fix: <span style="color:var(--text)">${FIX[reasons[0][0]]}</span></span>` : '')}
    ${reasons.map(([r, n]) => `<div class="row small" style="margin-top:10px"><span style="width:110px">${esc(r)}</span><div class="grow">${bar(n / total, r === 'tired' ? '#FF7B72' : r === 'no time' ? '#FFA344' : r === 'forgot' ? '#7CB4FF' : '#C4A1FF')}</div><span class="faint" style="width:40px;text-align:right">${Math.round((n / total) * 100)}%</span><span class="faint tiny hide-sm" style="width:120px">${topDay(r)}</span></div>`).join('') || empty('Tag why a habit was missed in your full check-in and patterns show up here.')}
    ${forgotHabit ? `<div class="tiny accent" style="margin-top:10px">↳ "${esc(forgotHabit.name)}" keeps getting forgotten and has no set-up yet · <a class="link" href="#/plan/habits">add one</a></div>` : ''}`, '" style="margin-top:16px')}
  ${card(`${head('Product lines', 'habit hit rate and hours this season · is everything growing at once?')}<div class="grid2" style="gap:8px 24px">${ar.map((x) => { const r = areaRate(x.id, from, t); return `<div class="row small"><span style="width:110px">${esc(x.name)}</span><div class="grow">${bar(r, x.color)}</div><span class="faint tiny" style="width:80px;text-align:right">${r == null ? '—' : Math.round(r * 100) + '%'} · ${Math.round(areaHours(x.id, from, t))}h</span></div>`; }).join('')}</div>`, '" style="margin-top:16px')}
  ${card(`${head('Release vs release', 'this season against the last ones')}<div style="overflow-x:auto"><table class="table"><thead><tr><th>season</th><th>habits</th><th>energy</th><th>sleep</th><th>goals shipped</th></tr></thead><tbody>${seasonsAll.map((s) => { const e = s.status === 'live' ? t : seasonEnd(s); const sc = rangeScore(s.start, e); const gs = st.goals.filter((g) => g.seasonId === s.id); const en = avgOf('energy', s.start, e), sl = avgOf('sleep', s.start, e); return `<tr><td class="${s.status === 'live' ? 'accent' : ''}">${esc(s.version)} · ${esc(s.name)}${s.status === 'live' ? ' <span class="tiny">live</span>' : ''}</td><td>${sc.rate == null ? '—' : Math.round(sc.rate * 100) + '%'}</td><td>${en == null ? '—' : en.toFixed(1) + '/7'}</td><td>${sl == null ? '—' : sl.toFixed(1) + 'h'}</td><td>${gs.filter((g) => g.status === 'shipped').length}/${gs.length}</td></tr>`; }).join('') || '<tr><td colspan="5" class="faint">Launch a season to compare.</td></tr>'}</tbody></table></div>`, '" style="margin-top:16px')}`;
}

export function history(r) {
  const t = today(); const m = r.q.m || (r.q.d || t).slice(0, 7); const [y, mo] = m.split('-').map(Number);
  const first = `${m}-01`; const last = keyOf(new Date(y, mo, 0)); const sel = r.q.d || selDay || t;
  const lead = dow(first); const cells = [...Array(lead).fill(null), ...range(first, last)];
  const prevM = keyOf(new Date(y, mo - 2, 1)).slice(0, 7), nextM = keyOf(new Date(y, mo, 1)).slice(0, 7);
  const cls = (k) => { if (k > t) return ''; const s = dayScore(k); if (!checkedIn(k)) return missed(k) ? 'miss' : ''; const rr = s.rate ?? 1; return rr >= 0.8 ? 'hi' : rr >= 0.5 ? 'mid' : 'lo'; };
  const c = ci(sel) || {}; const s = dayScore(sel); const hs = activeHabits(sel).filter((h) => dueOn(h, sel) || ticked(h, sel));
  return `${tabs(PROGRESS_TABS, 'history')}
  <div class="page-head"><div><span class="lbl">history</span><h1 style="margin-top:6px">History</h1><p>every check-in, by date · tap a day to open it</p></div></div>
  <div class="main-side">
    ${card(`<div class="row between" style="margin-bottom:14px"><a class="btn sm" href="#/progress/history?m=${prevM}">‹</a><b class="num">${MONTHS_LONG[mo - 1]} ${y}</b><a class="btn sm" href="#/progress/history?m=${nextM}">›</a></div>
      <div class="cal">${DAY_LETTER.map((d) => `<span class="lbl" style="text-align:center">${d}</span>`).join('')}${cells.map((k) => k ? `<a class="d ${cls(k)} ${k === sel ? 'sel' : ''} ${k === t ? 'today' : ''}" href="#/progress/history?m=${m}&d=${k}"><span>${parseKey(k).getDate()}</span><span class="tiny">${k > t ? '' : isRest(k) && !checkedIn(k) ? 'R' : checkedIn(k) ? (dayScore(k).due ? Math.round((dayScore(k).rate || 0) * 100) + '%' : '✓') + (missed(addDays(k, -1)) ? ' ↺' : '') : missed(k) ? '–' : ''}</span></a>` : '<span class="d blank"></span>').join('')}</div>
      <div class="row wrap tiny faint" style="margin-top:14px;gap:12px"><span><span class="accent">■</span> 80%+</span><span>■ 50–79%</span><span>■ under 50%</span><span>⬚ no check-in</span><span>R rest</span><span>↺ comeback</span></div>`)}
    ${card(`<h2>${fmtLong(sel)}</h2><div class="small muted" style="margin-top:2px">${sel > t ? 'still to come' : checkedIn(sel) ? (s.due ? `${s.done}/${s.due} habits · ${Math.round((s.rate || 0) * 100)}%` : 'checked in') : isRest(sel) ? 'rest day' : 'no check-in'}</div>
      <div style="margin-top:10px">${hs.map((h) => `<div class="row small" style="margin-top:6px"><span class="${ticked(h, sel) ? 'accent' : 'faint'}">${ticked(h, sel) ? '✓' : '○'}</span><span class="${ticked(h, sel) ? '' : 'faint'}">${esc(h.name)}</span></div>`).join('')}</div>
      <div class="grid2" style="margin-top:14px;gap:8px"><div class="card" style="padding:10px"><span class="lbl">energy</span><div class="num">${c.energy ? c.energy + '/7' : '—'}</div></div><div class="card" style="padding:10px"><span class="lbl">sleep</span><div class="num">${c.sleep != null && c.sleep !== '' ? c.sleep + 'h' : '—'}</div></div></div>
      <div class="private">${c.win ? `<div class="lbl accent" style="margin-top:12px">// win</div><div class="small">${esc(c.win)}</div>` : ''}${c.til ? `<div class="lbl accent" style="margin-top:10px">// today I learned</div><div class="small">${esc(c.til)}</div>` : ''}</div>
      ${sel <= t ? `<a class="btn sm" style="margin-top:14px" href="#/today?d=${sel}">${checkedIn(sel) ? 'edit this day' : 'add a late check-in'}</a>` : ''}`)}
  </div>`;
}
