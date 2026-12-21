import { store, update } from '../store.js';
import { esc, today, fmtShort, addDays, range, DAY_LETTER, uid, ENERGY, parseKey } from '../util.js';
import { S, P, areas, liveSeason, daysLeft, seasonDay, seasonEnd, sprintNo, wkStart, dueHabits, ticked, ensureCi, ci, rangeScore, dayScore, avgOf, uptimeInfo, areaRate, areaHours, areaById, greet, lbl, seasonWord, questWord } from '../logic.js';
import { on, onInput, card, head, bar, stat, areaTag, scheduleText, empty, visionLead } from '../ui.js';

on('tick', (el) => update((s) => { const c = ensureCi(el.dataset.k || today()); c.ticks[el.dataset.id] = !c.ticks[el.dataset.id]; if (c.ticks[el.dataset.id] && c.miss) delete c.miss[el.dataset.id]; }));
on('oneoff-tick', (el) => update((s) => { const o = s.oneoffs.find((x) => x.id === el.dataset.id); if (o) o.done = !o.done; }));
on('oneoff-add', (el) => { const box = document.getElementById(el.dataset.box || 'hq-task'); const area = document.getElementById((el.dataset.box || 'hq-task') + '-area'); const t = box?.value.trim(); if (!t) return; update((s) => s.oneoffs.push({ id: uid(), text: t, areaId: area?.value || '', date: el.dataset.k || today(), done: false, created: today() })); });
on('hq-energy', (el) => update(() => { ensureCi(today()).energy = Number(el.dataset.v); }));
on('word-note', () => { const box = document.getElementById('hq-note'); const t = box?.value.trim(); if (!t) return; update((s) => { const w = (s.words[wkStart(today())] ||= { ref: '', text: '', version: P().bible, notes: [] }); w.notes.push({ date: today(), text: t }); }); });
let count = 0;

export function render() {
  const st = S(), p = P(), t = today(), sea = liveSeason(), ws = wkStart(t), we = addDays(ws, 6);
  const up = uptimeInfo(); const wk = rangeScore(ws, we); const lastWk = rangeScore(addDays(ws, -7), addDays(ws, -1));
  const from = sea ? sea.start : ws; const en = avgOf('energy', from, t), sl = avgOf('sleep', from, t);
  const due = dueHabits(t); const c = ci(t) || {};
  const todays = st.oneoffs.filter((o) => o.date === t);
  const word = st.words[ws]; const lastNote = word?.notes?.slice(-1)[0];
  const review = st.reviews[ws];
  const nudges = [];
  if (up.missedYesterday && !c.at) nudges.push(`You missed yesterday, so today's a <b>comeback day</b>. Do the smallest version of each habit. <a class="link" href="#/today">check in →</a>`);
  if (Number(P().restDay) === (parseKey(t).getDay() + 6) % 7 && !review?.at) nudges.push(`It's your review day. Twenty minutes to look back on the week. <a class="link" href="#/review">open review →</a>`);
  if (!word?.ref) nudges.push(`No Word for this week yet. <a class="link" href="#/word">choose a scripture →</a>`);
  count++;
  const roll = (n, d = 0) => `<span class="countup" data-to="${n}" data-d="${d}">${n == null ? '—' : Number(n).toFixed(d)}</span>`;
  const days = range(ws, we);
  const wins = days.map((k) => [k, ci(k)?.win]).filter(([, w]) => w && w.trim());
  const ar = areas();
  const sprintGoals = st.goals.filter((g) => !sea || g.seasonId === sea.id);
  if (count === 1) setTimeout(countUp, 0);
  return `
  <div class="page-head">
    <div><span class="lbl">${esc(fmtShort(t).toLowerCase())} · sprint ${sprintNo(sea, t)}</span><h1 style="margin-top:6px">${esc(greet(p.name))}</h1>
      ${p.vision ? `<p style="margin:6px 0 0;max-width:620px"><span class="faint">${visionLead()}</span> ${esc(p.vision.charAt(0).toLowerCase() + p.vision.slice(1))}</p>` : `<a class="link tiny" href="#/settings">+ add your vision · who you're becoming (optional)</a>`}</div>
    <div class="row"><a class="btn" href="#/icebox">+ Idea</a><a class="btn primary" href="#/today">${c.at ? 'Edit check-in' : 'Start check-in'}</a></div>
  </div>
  ${nudges.length ? `<div class="col" style="margin-bottom:16px">${nudges.map((n) => `<div class="notice">${n}</div>`).join('')}</div>` : ''}
  ${sea ? `<section class="hero row wrap between" style="align-items:flex-end;gap:24px">
    <div style="flex:1 1 380px"><span class="lbl">${lbl(seasonWord())}</span><div class="num" style="font-size:34px;margin:8px 0">${esc(sea.version)} · ${esc(sea.name)}</div>
      ${sea.theme ? `<p class="muted" style="margin:0;max-width:560px">Theme: ${esc(sea.theme)}${sea.themeWhy ? '. ' + esc(sea.themeWhy) : ''}</p>` : '<a class="link tiny" href="#/plan/seasons">+ choose a theme for this season</a>'}</div>
    <div style="flex:0 1 300px;min-width:220px"><div class="row" style="align-items:baseline"><span class="num" style="font-size:52px;color:var(--hero-accent);line-height:1">${daysLeft(sea, t)}</span><span class="muted">days left</span></div>
      <div class="bar" style="margin:12px 0 8px;background:var(--hero-track)"><i style="width:${Math.min(100, (seasonDay(sea, t) / sea.length) * 100)}%;background:var(--hero-accent)"></i></div>
      <span class="lbl">${fmtShort(sea.start).toLowerCase()} → ${fmtShort(seasonEnd(sea)).toLowerCase()} · day ${Math.max(1, seasonDay(sea, t))} of ${sea.length}</span></div>
  </section>` : card(`<div class="row between wrap"><div><h2>No live season</h2><span class="muted small">A season is 60–90 days with a theme and a few small habits.</span></div><a class="btn primary" href="#/plan/new-season">Launch a season</a></div>`)}
  <section class="word row wrap" style="gap:20px;margin-top:16px">
    <div class="grow" style="flex:1 1 360px"><span class="lbl accent">${lbl('word of the week')}</span>
      ${word?.ref ? `<div class="quote" style="margin-top:8px">“${esc(word.text || word.ref)}”</div><div class="lbl" style="margin-top:6px">${esc(word.ref)} · ${esc((word.version || '').toLowerCase())} · praying and meditating on it all week</div>`
        : `<div style="margin-top:8px" class="muted">Pick a scripture to pray and meditate on for the next 7 days. <a class="link" href="#/word">choose →</a></div>`}</div>
    <div style="flex:0 1 320px;min-width:240px;border-left:1px solid var(--divider);padding-left:18px"><span class="lbl">latest I received</span>
      <div class="small private" style="margin:6px 0">${lastNote ? esc(lastNote.text) : '<span class="faint">Nothing yet this week.</span>'}</div>
      <div class="row"><input class="input" id="hq-note" placeholder="+ add what I received" data-enter="word-note" style="height:34px;padding:6px 10px"><a class="link" style="white-space:nowrap" href="#/word">all weeks →</a></div></div>
  </section>
  <div class="grid4" style="margin-top:16px">
    ${stat('habits · this sprint', roll(wk.rate == null ? null : Math.round(wk.rate * 100)), '%', lastWk.rate != null && wk.rate != null ? `<span class="${wk.rate >= lastWk.rate ? 'ok' : 'bad'}">${wk.rate >= lastWk.rate ? '▲' : '▼'} ${Math.abs(Math.round((wk.rate - lastWk.rate) * 100))} vs last sprint</span>` : '<span class="faint">first sprint</span>')}
    ${stat('avg energy', roll(en, 1), '/7', en ? '<span class="faint">this season · 1 drained · 7 great</span>' : '<span class="faint">needs check-ins</span>')}
    ${stat('avg sleep', roll(sl, 1), 'h', '<span class="faint">this season</span>')}
    ${stat('uptime', roll(up.uptime), ' days', `<span class="ok">without missing twice · ${up.comebacks} comeback${up.comebacks === 1 ? '' : 's'}</span>`)}
  </div>
  <div class="main-side" style="margin-top:16px">
    ${card(`${head(questWord(), 'habits due today + one-offs · tap to tick', `<span class="num accent small">${dayScore(t).done}/${due.length}</span>`)}
      ${due.length ? due.map((h) => `<div class="list-row"><button type="button" class="tick ${ticked(h, t) ? 'on' : ''}" data-act="tick" data-id="${h.id}" aria-label="Tick ${esc(h.name)}">${ticked(h, t) ? '✓' : ''}</button><div class="grow"><div style="${ticked(h, t) ? 'color:var(--muted)' : ''}">${esc(h.name)}</div><div class="tiny faint">${scheduleText(h, t)}</div></div>${areaTag(h.areaId)}</div>`).join('') : empty('Nothing due today. Add habits in <a class="link" href="#/plan/habits">Habit setup</a>.')}
      <div class="lbl" style="margin:14px 0 4px">one-offs today</div>
      ${todays.map((o) => `<div class="list-row private"><button type="button" class="tick ${o.done ? 'on' : ''}" data-act="oneoff-tick" data-id="${o.id}">${o.done ? '✓' : ''}</button><div class="grow" style="${o.done ? 'text-decoration:line-through;color:var(--muted)' : ''}">${esc(o.text)}</div>${o.areaId ? areaTag(o.areaId) : ''}</div>`).join('')}
      <div class="row" style="margin-top:8px"><input class="input" id="hq-task" placeholder="+ a task just for today" data-enter="oneoff-add" style="height:36px"><select class="input" id="hq-task-area" style="width:130px;height:36px;padding:4px 8px"><option value="">area</option>${ar.map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select><button type="button" class="btn sm" data-act="oneoff-add">Add</button></div>
      <div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--divider)" class="row between wrap"><b class="small">How's your energy today?</b><span class="lbl">1 = drained · 7 = great</span></div>
      <div class="row wrap" style="margin-top:10px">${[1, 2, 3, 4, 5, 6, 7].map((n) => `<button type="button" class="btn sm ${c.energy === n ? 'primary' : ''}" style="min-width:38px" data-act="hq-energy" data-v="${n}">${n}</button>`).join('')}
        <span class="small muted">${c.energy ? `energy <b class="accent num">${c.energy}/7 · ${ENERGY[c.energy]}</b>` : ''}</span></div>`)}
    ${card(`${head('This sprint', 'habits done per day')}
      <div class="row" style="align-items:flex-end;height:120px;gap:8px">${days.map((k) => { const s = dayScore(k); const r = k > t ? 0 : (s.rate || 0); return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end"><div style="width:100%;height:${Math.max(4, r * 100)}%;background:${k > t ? 'var(--track)' : r >= 0.8 ? 'var(--accent)' : 'color-mix(in srgb, var(--accent) 45%, var(--track))'};border-radius:var(--box-r) var(--box-r) 2px 2px;transform-origin:bottom;animation:grow .8s both"></div><span class="lbl">${DAY_LETTER[(parseKey(k).getDay() + 6) % 7]}</span></div>`; }).join('')}</div>
      <div class="lbl" style="margin-top:16px">wins · from your check-ins</div>
      <div class="private">${wins.length ? wins.map(([k, w]) => `<div class="small" style="margin-top:6px">→ ${esc(w)}</div>`).join('') : '<div class="small faint" style="margin-top:6px">Your wins land here as you check in.</div>'}</div>`)}
  </div>
  <div style="margin-top:22px" class="row between"><div><h2>Product lines</h2><span class="lbl">the ${ar.length} areas of life you're building · this season</span></div></div>
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;margin-top:12px">
    ${ar.map((x) => { const r = areaRate(x.id, from, t); const hrs = areaHours(x.id, from, t); return `<div class="card" style="padding:14px;border-top:3px solid ${x.color}"><b>${esc(x.name)}</b><div class="tiny muted" style="min-height:34px;margin-top:2px">${esc(x.desc)}</div>${bar(r, x.color)}<div class="row between tiny faint" style="margin-top:6px"><span>${r == null ? '—' : Math.round(r * 100) + '%'} habit</span><span>${Math.round(hrs)}h</span></div></div>`; }).join('')}
  </div>
  <div style="margin-top:22px" class="row between"><div><h2>Roadmap</h2><span class="lbl">your goals this season · max 2 per area</span></div><a class="link" href="#/plan">all goals →</a></div>
  <div class="kanban" style="margin-top:12px">${[['backlog', 'backlog'], ['dev', 'in dev'], ['shipped', 'shipped']].map(([sid, name]) => { const gs = sprintGoals.filter((g) => g.status === sid); return `<div class="col-box"><span class="lbl">${name} · ${gs.length}</span>${gs.slice(0, 4).map((g) => `<div class="goal"><div class="small" style="font-weight:600">${esc(g.text)}</div><div class="row between" style="margin-top:4px">${areaTag(g.areaId)}<span class="tiny faint">${g.due ? fmtShort(g.due) : ''}</span></div></div>`).join('') || '<div class="tiny faint" style="margin-top:10px">—</div>'}</div>`; }).join('')}</div>
  ${card(`${head('Icebox', 'new ideas, parked for later', `<a class="link" href="#/icebox">${st.ideas.filter((i) => i.status === 'ice').length} on ice →</a>`)}
    ${st.ideas.filter((i) => i.status === 'ice').sort((a, b) => b.pull - a.pull).slice(0, 3).map((i) => `<div class="list-row"><span class="grow">${esc(i.text)}</span><span class="accent">${'●'.repeat(i.pull)}${'○'.repeat(3 - i.pull)}</span></div>`).join('') || empty('Nothing on ice. When a shiny new idea shows up mid-season, park it here.')}`, 'flat-top')}
  `.replace('flat-top"', '" style="margin-top:22px"');
}

function countUp() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.countup').forEach((el) => {
    const to = Number(el.dataset.to), d = Number(el.dataset.d); if (Number.isNaN(to) || el.dataset.to === '' || el.dataset.to === 'null') return;
    if (el.dataset.done) return; el.dataset.done = 1; const t0 = performance.now();
    const step = (now) => { const k = Math.min(1, (now - t0) / 900); const e = 1 - Math.pow(1 - k, 3); el.textContent = (to * e).toFixed(d); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
