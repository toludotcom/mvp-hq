import { update, save } from '../store.js';
import { esc, today, addDays, fmtLong, range, MOODS, MISS, ENERGY, uid, DAY_SHORT, dow } from '../util.js';
import { S, P, areas, dueHabits, notDueHabits, ticked, ensureCi, ci, wkStart, missed, dayScore, checkedIn, isRest } from '../logic.js';
import { on, onInput, card, head, areaTag, scheduleText, energyPicker, empty } from '../ui.js';

let showHours = false, shippedFlash = '';
const K = (el) => el.dataset.k;
on('ci-mode', (el) => update(() => { ensureCi(K(el)).mode = el.dataset.v; }));
on('ci-rest', (el) => update(() => { const c = ensureCi(K(el)); c.rest = !isRest(K(el)); }));
on('ci-miss', (el) => update(() => { const c = ensureCi(K(el)); c.miss ||= {}; c.miss[el.dataset.id] = c.miss[el.dataset.id] === el.dataset.v ? undefined : el.dataset.v; }));
on('ci-energy', (el) => update(() => { ensureCi(K(el)).energy = Number(el.dataset.v); }));
on('ci-mood', (el) => update(() => { const c = ensureCi(K(el)); c.mood = c.mood === el.dataset.v ? '' : el.dataset.v; }));
on('ci-sleep', (el) => update(() => { const c = ensureCi(K(el)); c.sleep = Math.max(0, Math.min(14, (Number(c.sleep) || 7) + Number(el.dataset.v))); }));
on('ci-hours', () => { showHours = !showHours; update(() => {}); });
on('ci-ship', (el) => update(() => { const c = ensureCi(K(el)); const first = !c.at; c.at = new Date().toISOString(); if (first && c.start && K(el) === today()) c.dur = Math.round((Date.now() - c.start) / 1000); c.mode ||= P().defaultMode; shippedFlash = K(el); }));
onInput('ci-text', (el, v) => { ensureCi(el.dataset.k)[el.dataset.f] = v; save({ render: false }); });
onInput('ci-hour', (el, v) => { const c = ensureCi(el.dataset.k); c.hours ||= {}; c.hours[el.dataset.id] = v === '' ? '' : Number(v); save({ render: false }); });

export function render(r) {
  const k = r.q.d && r.q.d <= today() ? r.q.d : today(); const st = S(); const c = ensureCi(k);
  if (!c.start && k === today()) c.start = Date.now();
  const mode = c.mode || P().defaultMode || 'full'; const full = mode === 'full';
  const due = dueHabits(k), notDue = notDueHabits(k); const s = dayScore(k);
  const comeback = missed(addDays(k, -1)) && !isRest(k);
  const todays = st.oneoffs.filter((o) => o.date === k);
  const ws = wkStart(k); const shipped = shippedFlash === k; if (shipped) setTimeout(() => (shippedFlash = ''), 50);
  const text = (f, label, ph) => `<label class="field" style="margin-top:12px"><span class="lbl">${label}</span><textarea class="input private" rows="2" data-in="ci-text" data-k="${k}" data-f="${f}" placeholder="${ph}">${esc(c[f] || '')}</textarea></label>`;
  const notDone = due.filter((h) => !ticked(h, k));
  return `
  <div class="page-head">
    <div><span class="lbl">daily standup${k !== today() ? ' · editing a past day' : ''}</span><h1 style="margin-top:6px">${fmtLong(k)}</h1><p>today's check-in · ${full ? 'about 5 minutes' : 'about 1 minute'}</p></div>
    <div class="row"><a class="btn sm" href="#/today?d=${addDays(k, -1)}" aria-label="Previous day">←</a>${k < today() ? `<a class="btn sm" href="#/today?d=${addDays(k, 1)}" aria-label="Next day">→</a>` : ''}</div>
  </div>
  <div class="row wrap" style="margin-bottom:14px">
    <div class="seg"><button type="button" class="${!full ? 'on' : ''}" data-act="ci-mode" data-k="${k}" data-v="quick">Quick · 1 min</button><button type="button" class="${full ? 'on' : ''}" data-act="ci-mode" data-k="${k}" data-v="full">Full · 5 min</button></div>
    <span class="small muted">${full ? 'Everything: miss reasons, mood, sleep, hours and all four notes.' : 'Habits, energy and one win. Still counts as a full check-in, so your uptime is safe.'}</span>
  </div>
  <div class="row wrap" style="margin-bottom:16px">
    <button type="button" class="chip ${isRest(k) ? 'on' : ''}" data-act="ci-rest" data-k="${k}">${isRest(k) ? '✓ ' : ''}Rest day</button>
    ${comeback ? `<span class="chip on">↺ Comeback day</span><span class="small muted">You missed yesterday, so do the smallest version of each habit today.</span>` : ''}
  </div>
  ${shipped ? `<div class="card" style="border-color:var(--ok);margin-bottom:16px;animation:popin .5s both"><div class="row"><span style="width:38px;height:38px;border-radius:50%;background:var(--ok);display:grid;place-items:center;color:#0B1A10;font-weight:700;animation:pop .5s both">✓</span><div><b>Shipped.</b> <span class="muted">${s.done}/${s.due} habits${c.energy ? ' · energy ' + c.energy + '/7' : ''}. See you tomorrow.</span></div><a class="link" style="margin-left:auto" href="#/hq">back to HQ →</a></div></div>` : ''}
  <div class="main-side">
    <div class="col" style="gap:16px">
      ${card(`${head(full ? 'Habits due today' : 'Habits', "only what's scheduled for today shows here", `<span class="num accent small">${s.done}/${s.due}</span>`)}
        ${due.map((h) => `<div class="list-row"><button type="button" class="tick ${ticked(h, k) ? 'on' : ''}" data-act="tick" data-k="${k}" data-id="${h.id}">${ticked(h, k) ? '✓' : ''}</button><div class="grow"><div>${esc(h.name)}</div><div class="tiny faint">${scheduleText(h, k)}</div></div>${areaTag(h.areaId)}</div>`).join('') || empty('Nothing scheduled today.')}
        ${full && notDone.length ? `<div style="margin-top:14px;padding:12px;border-radius:10px;background:var(--surface2)"><span class="lbl">not done yet? tag why · optional, no judgement</span><div class="tiny faint">helps Insights spot patterns</div>
          ${notDone.map((h) => `<div class="row wrap" style="margin-top:10px;gap:6px"><span class="small" style="width:150px">${esc(h.name)}</span>${MISS.map((m) => `<button type="button" class="chip ${c.miss?.[h.id] === m ? 'on' : ''}" data-act="ci-miss" data-k="${k}" data-id="${h.id}" data-v="${m}">${m}</button>`).join('')}</div>`).join('')}</div>` : ''}
        ${notDue.length ? `<div class="tiny faint" style="margin-top:12px">not due today: ${notDue.map((h) => esc(h.name) + ' (' + scheduleText(h) + ')').join(' · ')}</div>` : ''}`)}
      ${full ? card(`${head('One-offs today', 'tasks just for this day · ticked ones count as wins')}
        ${todays.map((o) => `<div class="list-row private"><button type="button" class="tick ${o.done ? 'on' : ''}" data-act="oneoff-tick" data-id="${o.id}">${o.done ? '✓' : ''}</button><div class="grow" style="${o.done ? 'text-decoration:line-through;color:var(--muted)' : ''}">${esc(o.text)}</div>${o.areaId ? areaTag(o.areaId) : ''}</div>`).join('')}
        <div class="row" style="margin-top:10px"><input class="input" id="ci-task" placeholder="+ Add a task for today…" data-enter="oneoff-add" data-box="ci-task" data-k="${k}"><select class="input" id="ci-task-area" style="width:130px"><option value="">area</option>${areas().map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select><button type="button" class="btn sm" data-act="oneoff-add" data-box="ci-task" data-k="${k}">Add</button></div>`) : ''}
      ${card(`<div class="row between wrap"><span class="lbl">energy</span><span class="lbl">1 = drained · 7 = great</span></div><div style="margin-top:10px">${energyPicker(c.energy, 'ci-energy" data-k="' + k)}</div>
        ${full ? `<div class="lbl" style="margin-top:16px">mood</div><div class="row wrap" style="margin-top:8px;gap:6px">${MOODS.map((m) => `<button type="button" class="chip ${c.mood === m ? 'on' : ''}" data-act="ci-mood" data-k="${k}" data-v="${m}">${m}</button>`).join('')}</div>
        <div class="row wrap between" style="margin-top:16px"><div><span class="lbl">sleep</span><div class="row" style="margin-top:6px"><button type="button" class="btn sm" data-act="ci-sleep" data-k="${k}" data-v="-0.5">−</button><span class="num" style="min-width:50px;text-align:center">${c.sleep ?? '—'}h</span><button type="button" class="btn sm" data-act="ci-sleep" data-k="${k}" data-v="0.5">+</button></div></div>
          <div><span class="lbl">hours today · optional</span> <button type="button" class="link" data-act="ci-hours">${showHours ? '− hide' : '+ log hours'}</button></div></div>
        ${showHours ? `<div class="grid3" style="margin-top:12px;gap:8px">${areas().map((x) => `<label class="row small" style="gap:8px"><span class="dot" style="background:${x.color}"></span><span class="grow">${esc(x.name)}</span><input class="input" type="number" min="0" max="24" step="0.5" style="width:70px;padding:6px 8px" value="${c.hours?.[x.id] ?? ''}" data-in="ci-hour" data-k="${k}" data-id="${x.id}"></label>`).join('')}</div>` : ''}` : ''}`)}
    </div>
    <div class="col" style="gap:16px">
      ${card(`<h2>${full ? 'Four lines, then done' : 'One line, then done'}</h2>
        ${text('win', '// win', 'What went well today?')}
        ${full ? text('blocker', '// blocker', "What's in the way?") + text('priority', "// tomorrow's top priority", 'The one thing for tomorrow') + text('til', '// today I learned', 'Something you learned') : ''}
        <button type="button" class="btn ${c.at ? 'ok' : 'primary'}" style="width:100%;margin-top:16px;height:46px" data-act="ci-ship" data-k="${k}">${c.at ? '✓ Shipped · update' : "Ship today's check-in"}</button>
        <div class="tiny faint" style="text-align:center;margin-top:8px">saves as you type</div>`)}
      ${card(`<span class="lbl">this week</span><div class="grid4" style="grid-template-columns:repeat(7,1fr);gap:6px;margin-top:10px">${range(ws, addDays(ws, 6)).map((d) => { const sc = dayScore(d); const isT = d === k; return `<a href="#/today?d=${d}" style="text-align:center;padding:8px 2px;border-radius:9px;border:1px solid ${isT ? 'var(--accent)' : 'var(--divider)'};${d > today() ? 'opacity:.4;pointer-events:none' : ''}"><div class="lbl">${DAY_SHORT[dow(d)].toLowerCase()}</div><div class="tiny ${checkedIn(d) ? 'accent' : 'faint'}">${d > today() ? '·' : sc.due ? '●'.repeat(Math.min(5, sc.done)) + '○'.repeat(Math.max(0, Math.min(5, sc.due) - Math.min(5, sc.done))) : '–'}</div></a>`; }).join('')}</div>`)}
    </div>
  </div>`;
}
