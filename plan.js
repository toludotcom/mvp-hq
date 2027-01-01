import { update, save, makeHabit } from './store.js';
import { esc, today, addDays, fmtShort, fmtDow, parseKey, range, DAY_SHORT, uid, diffDays } from './util.js';
import { S, P, areas, areaById, liveSeason, pastSeasons, seasonEnd, seasonDay, daysLeft, habitRate, rangeScore, avgOf, readyToLevel, wkStart, dueOn, ci, lbl, seasonGoals, goalProgress, taskArea, isRest } from './logic.js';
import { goalOptions } from './daylist.js';
import { on, onInput, card, head, bar, areaTag, areaDot, empty, tabs, PLAN_TABS, scheduleText, daysPicker, areaOptions, confetti, tip } from './ui.js';

/* ---------------- Goals (Roadmap) ---------------- */
let filter = 'all', showForm = false, editId = null, showShipped = false, showAllHabits = false;
on('rm-allhabits', () => { showAllHabits = !showAllHabits; update(() => {}); });
const blankDraft = () => ({ text: '', areaId: '', target: '', unit: '', due: '', count_by: 'manual', habitIds: [] });
let draft = blankDraft();
on('rm-filter', (el) => { filter = el.dataset.v; update(() => {}); });
on('rm-form', () => { showForm = !showForm; editId = null; draft = blankDraft(); update(() => {}); });
on('rm-edit', (el) => { const g = S().goals.find((x) => x.id === el.dataset.id); editId = g.id; showForm = true; draft = { text: g.text, areaId: g.areaId, target: g.target ?? '', unit: g.unit || '', due: g.due || '', count_by: g.count_by || 'manual', habitIds: S().habits.filter((h) => h.goalId === g.id).map((h) => h.id) }; update(() => {}); window.scrollTo(0, 0); });
onInput('rm-draft', (el, v) => { draft[el.dataset.f] = v; });
on('rm-draft-sel', (el) => { draft[el.dataset.f] = el.value; update(() => {}); });
on('rm-countby', (el) => { draft.count_by = el.dataset.v; update(() => {}); });
on('rm-link', (el) => { const i = draft.habitIds.indexOf(el.dataset.id); i >= 0 ? draft.habitIds.splice(i, 1) : draft.habitIds.push(el.dataset.id); update(() => {}); });
on('rm-save', () => {
  if (!draft.text.trim()) return alert('Give the goal a name.');
  const sea = liveSeason(); const target = draft.target === '' ? null : Number(draft.target);
  update((s) => {
    let g = editId && s.goals.find((x) => x.id === editId);
    if (!g) { g = { id: uid(), status: 'backlog', count: 0, seasonId: sea?.id || '', created: today() }; s.goals.push(g); }
    Object.assign(g, { text: draft.text.trim(), areaId: draft.areaId || areas()[0]?.id || '', target: target && target > 0 ? target : null, unit: draft.unit.trim(), due: draft.due, count_by: draft.count_by });
    s.habits.forEach((h) => { if (draft.habitIds.includes(h.id)) h.goalId = g.id; else if (h.goalId === g.id) h.goalId = ''; });
  });
  draft = blankDraft(); showForm = false; editId = null; update(() => {});
});
on('rm-move', (el) => update((s) => { const g = s.goals.find((x) => x.id === el.dataset.id); if (!g) return; g.status = el.dataset.v; if (g.status === 'shipped') g.shippedAt = new Date().toISOString(); else delete g.shippedAt; }));
on('rm-plus', (el) => update((s) => { const g = s.goals.find((x) => x.id === el.dataset.id); g.count = Math.max(0, Number(g.count || 0) + Number(el.dataset.v)); }));
on('rm-del', (el) => { if (!confirm('Delete this goal? Its habits and tasks stay, just unlinked.')) return; update((s) => { s.goals = s.goals.filter((x) => x.id !== el.dataset.id); s.habits.forEach((h) => { if (h.goalId === el.dataset.id) h.goalId = ''; }); s.oneoffs.forEach((o) => { if (o.goalId === el.dataset.id) { o.areaId = o.areaId || ''; o.goalId = ''; } }); }); });
on('rm-shipped', () => { showShipped = !showShipped; update(() => {}); });

export function goalCard(g) {
  const st = S(); const ar = areaById(g.areaId); const pr = goalProgress(g); const hs = st.habits.filter((h) => h.goalId === g.id && h.status === 'active');
  const next = st.oneoffs.filter((o) => o.goalId === g.id && !o.done && o.date >= today()).sort((a, b) => (a.date < b.date ? -1 : 1)).slice(0, 3);
  const statusLbl = { backlog: 'not started', dev: 'in progress', shipped: 'done ✓' }[g.status];
  return `<div class="card" style="padding:16px 18px;${g.status === 'shipped' ? 'opacity:.75' : ''}"><div class="row"><span class="tag" style="color:${ar.color}">${esc(ar.name)}</span><span class="grow"></span><span class="tiny ${g.status === 'shipped' ? 'ok' : g.status === 'dev' ? 'accent' : 'faint'}">${statusLbl}</span><button type="button" class="link faint" data-act="rm-edit" data-id="${g.id}" title="Edit goal">✎</button><button type="button" class="link faint" data-act="rm-del" data-id="${g.id}" aria-label="Delete goal">×</button></div>
    <h3 style="margin:8px 0 8px;font-size:16px">${esc(g.text)}</h3>
    <div class="row">${pr.target ? bar(pr.pct, ar.color) : '<span class="grow"></span>'}<span class="num small" style="white-space:nowrap">${esc(pr.label)}</span>${(g.count_by || 'manual') === 'manual' ? `<button type="button" class="btn sm" style="height:28px;padding:0 10px;border-color:${ar.color};color:${ar.color}" data-act="rm-plus" data-id="${g.id}" data-v="1" title="Add one to your progress">+1</button>` : ''}</div>
    ${g.due ? `<div class="tiny faint" style="margin-top:6px">by ${fmtShort(g.due)}</div>` : ''}
    <div class="small muted" style="margin-top:10px">${hs.map((h) => `<div style="margin-top:3px">↻ ${esc(h.name)} <span class="faint tiny">· ${scheduleText(h)}</span></div>`).join('')}${next.map((o) => `<div style="margin-top:3px" class="private">◇ ${esc(o.text)} <span class="faint tiny">· ${o.date === today() ? 'today' : fmtShort(o.date).toLowerCase()}</span></div>`).join('')}${!hs.length && !next.length && g.status !== 'shipped' ? '<div class="tiny accent">nothing planned yet · <a class="link" href="#/plan/week">plan a task</a></div>' : ''}</div>
    <div class="row" style="margin-top:12px;gap:12px">${g.status !== 'backlog' ? `<button type="button" class="link faint" data-act="rm-move" data-id="${g.id}" data-v="${g.status === 'shipped' ? 'dev' : 'backlog'}">← back</button>` : ''}<span class="grow"></span>${g.status === 'backlog' ? `<button type="button" class="link" data-act="rm-move" data-id="${g.id}" data-v="dev">start →</button>` : g.status === 'dev' ? `<button type="button" class="link" data-act="rm-move" data-id="${g.id}" data-v="shipped">mark done ✓</button>` : ''}</div></div>`;
}

export function roadmap() {
  const st = S(), sea = liveSeason(); const ar = areas();
  const goals = seasonGoals().filter((g) => filter === 'all' || g.areaId === filter);
  const open = goals.filter((g) => g.status !== 'shipped').sort((a, b) => (a.status === 'dev' ? -1 : 1) - (b.status === 'dev' ? -1 : 1));
  const done = goals.filter((g) => g.status === 'shipped');
  const inArea = draft.areaId ? seasonGoals().filter((g) => g.areaId === draft.areaId && g.status !== 'shipped' && g.id !== editId).length : 0;
  const tipSeen = P().tips?.goals;
  return `${tabs(PLAN_TABS, 'roadmap')}
  <div class="page-head"><div><span class="lbl">${lbl('goals')} · ${sea ? esc(sea.version) + ' ' + esc(sea.name.toLowerCase()) : 'no live season'}</span><h1 style="margin-top:6px">Goals</h1><p>what you're working towards this season · focus on 1–2 per area</p></div><button type="button" class="btn primary" data-act="rm-form">${showForm ? 'Close' : '+ New goal'}</button></div>
  ${tipSeen ? '' : tip('goals', 'How goals work', ['A <b>goal</b> is something you\u2019re working towards this season, like "Read 6 novels". A target number is optional.', '<b>Habits</b> (↻) repeat on a schedule. <b>Tasks</b> (◇) are one-off steps you put on a day in <a class="link" href="#/plan/week">Plan your week</a>. Link either to a goal and it shows under that goal on Today.', 'You choose how each goal is tracked: count it yourself with a <b>+1</b> button, let your ticks count for you, or just mark it done.'])}
  ${showForm ? card(`<div class="row between"><h2>${editId ? 'Edit goal' : 'New goal'}</h2><button type="button" class="link faint" data-act="rm-form">cancel</button></div>
    <div class="gsec"><div class="gsec-h"><span class="num accent">1</span><b>What's the goal?</b></div>
      <div class="grid2"><label class="field"><span class="lbl">goal</span><input class="input" data-in="rm-draft" data-f="text" value="${esc(draft.text)}" placeholder="e.g. Read novels" data-autofocus></label>
      <label class="field"><span class="lbl">area</span><select class="input" data-ch="rm-draft-sel" data-f="areaId"><option value="">choose…</option>${areaOptions(ar, draft.areaId)}</select></label></div>
      ${inArea >= 2 ? `<div class="notice" style="margin-top:10px">${esc(areaById(draft.areaId).name)} already has ${inArea} goals. That's fine, but 1–2 per area keeps it doable.</div>` : ''}</div>
    <div class="gsec"><div class="gsec-h"><span class="num accent">2</span><b>How will you track it?</b></div>
      <div class="col" style="gap:8px">${[['manual', 'I\u2019ll count it myself', 'You get a +1 button. Press it each time you get closer, like finishing a book or signing a stylist.'], ['ticks', 'Count my ticks for me', 'Every time you tick a habit or task linked to this goal, it adds one.'], ['done', 'Just done or not done', 'No numbers. You mark it done when it\u2019s finished.']].map(([v, l, d]) => `<button type="button" class="gopt ${draft.count_by === v ? 'on' : ''}" data-act="rm-countby" data-v="${v}"><span class="gdot"></span><span><b>${l}</b><span class="small muted" style="display:block">${d}</span></span></button>`).join('')}</div>
      ${draft.count_by !== 'done' ? `<div class="row wrap" style="margin-top:12px;gap:10px;align-items:flex-end"><label class="field" style="width:110px"><span class="lbl">target</span><input class="input" type="number" min="1" data-in="rm-draft" data-f="target" value="${esc(draft.target)}" placeholder="e.g. 6"></label><label class="field" style="width:150px"><span class="lbl">of what</span><input class="input" data-in="rm-draft" data-f="unit" value="${esc(draft.unit)}" placeholder="e.g. books"></label><label class="field" style="width:170px"><span class="lbl">by</span><input class="input" type="date" data-in="rm-draft" data-f="due" value="${draft.due}"></label></div><div class="tiny faint" style="margin-top:6px">All optional. Leave the target empty if there's no number to hit.</div>` : `<label class="field" style="width:170px;margin-top:12px"><span class="lbl">by · optional</span><input class="input" type="date" data-in="rm-draft" data-f="due" value="${draft.due}"></label>`}</div>
    <div class="gsec"><div class="gsec-h"><span class="num accent">3</span><b>Which habits help? <span class="faint small" style="font-weight:400">optional</span></b></div>
      ${(() => { const all = st.habits.filter((h) => h.status === 'active'); const mine = draft.areaId ? all.filter((h) => h.areaId === draft.areaId || draft.habitIds.includes(h.id)) : []; const list = showAllHabits || !draft.areaId ? all : mine;
        return `${!draft.areaId ? '<div class="small muted">Pick an area first to see its habits.</div>' : `<div class="row wrap" style="gap:6px">${list.map((h) => `<button type="button" class="chip ${draft.habitIds.includes(h.id) ? 'on' : ''}" data-act="rm-link" data-id="${h.id}">${draft.habitIds.includes(h.id) ? '✓ ' : ''}${esc(h.name)}</button>`).join('') || '<span class="small muted">No habits in this area yet. Add them in Plan → Habits.</span>'}</div>
          ${all.length > mine.length ? `<button type="button" class="link tiny" style="margin-top:8px" data-act="rm-allhabits">${showAllHabits ? 'only show ' + esc(areaById(draft.areaId).name) + ' habits' : 'show habits from other areas'}</button>` : ''}`}<div class="tiny faint" style="margin-top:8px">One-off tasks for this goal go in Plan your week.</div>`; })()}</div>
    <div class="row" style="margin-top:16px"><button type="button" class="btn primary" data-act="rm-save">${editId ? 'Save goal' : 'Add goal'}</button></div>`, '" style="margin-bottom:16px') : ''}
  <div class="row wrap" style="gap:6px;margin-bottom:14px"><button type="button" class="chip ${filter === 'all' ? 'on' : ''}" data-act="rm-filter" data-v="all">All</button>${ar.map((x) => `<button type="button" class="chip ${filter === x.id ? 'on' : ''}" data-act="rm-filter" data-v="${x.id}"><span class="dot" style="background:${x.color}"></span>${esc(x.name)}</button>`).join('')}</div>
  ${open.length ? `<div class="grid3">${open.map(goalCard).join('')}</div>` : card(empty('No goals yet. A goal is something you\u2019re working towards this season.', '<button type="button" class="btn primary" data-act="rm-form">+ New goal</button>'))}
  ${done.length ? `<div style="margin-top:20px"><button type="button" class="link" data-act="rm-shipped">${showShipped ? '− hide' : '+ show'} ${done.length} done</button></div>${showShipped ? `<div class="grid3" style="margin-top:10px">${done.map(goalCard).join('')}</div>` : ''}` : ''}`;
}

/* ---------------- Plan your week ---------------- */
let planWeek = null;
on('pw-week', (el) => { planWeek = el.dataset.w; update(() => {}); });
on('pw-add', (el) => {
  const t = document.getElementById('pw-text')?.value.trim(); if (!t) return;
  const v = document.getElementById('pw-goal')?.value || ''; const d = document.getElementById('pw-day')?.value || today();
  const goalId = v.startsWith('g:') ? v.slice(2) : ''; const areaId = v.startsWith('a:') ? v.slice(2) : goalId ? S().goals.find((g) => g.id === goalId)?.areaId : '';
  update((s) => s.oneoffs.push({ id: uid(), text: t, goalId, areaId: areaId || '', date: d, done: false, created: today() }));
  setTimeout(() => document.getElementById('pw-text')?.focus(), 30);
});
on('pw-shift', (el) => update((s) => { const o = s.oneoffs.find((x) => x.id === el.dataset.id); o.date = addDays(o.date, Number(el.dataset.v)); delete o.from; }));
on('task-edit', (el) => { const o = S().oneoffs.find((x) => x.id === el.dataset.id); const t = prompt('Edit task', o?.text || ''); if (t && t.trim()) update(() => (o.text = t.trim())); });
on('pw-pin', (el) => update((s) => { const h = s.habits.find((x) => x.id === el.dataset.id); h.pins ||= {}; if (h.pins[el.dataset.k]) delete h.pins[el.dataset.k]; else h.pins[el.dataset.k] = true; }));
on('pw-dayadd', (el) => { const sel = document.getElementById('pw-day'); if (sel) sel.value = el.dataset.k; document.getElementById('pw-text')?.focus(); });

export function planner() {
  const st = S(); const cur = wkStart(today()); const w = planWeek || cur; const days = range(w, addDays(w, 6));
  const goals = seasonGoals().filter((g) => g.status !== 'shipped');
  const tipSeen = P().tips?.planner;
  const cols = days.map((k) => { const ts = st.oneoffs.filter((o) => o.date === k); const isT = k === today(); const past = k < today();
    return `<div class="col-box" style="padding:10px;min-height:220px;${isT ? 'border-color:var(--accent)' : ''}${past ? ';opacity:.6' : ''}"><div class="row between"><b class="small ${isT ? 'accent' : ''}">${fmtDow(k)} ${parseKey(k).getDate()}</b><span class="tiny faint">${isRest(k) ? 'rest' : ts.length ? ts.length : ''}</span></div>
      ${ts.map((o) => { const ar = areaById(taskArea(o)); const g = o.goalId && st.goals.find((x) => x.id === o.goalId); return `<div class="private" style="margin-top:8px;padding:8px 9px;border-radius:8px;background:var(--surface);border-left:3px solid ${ar.color};font-size:13px;line-height:1.35"><div class="row" style="align-items:flex-start;gap:6px"><button type="button" class="tick ${o.done ? 'on' : ''}" style="width:16px;height:16px;font-size:10px" data-act="task-tick" data-id="${o.id}">${o.done ? '✓' : ''}</button><span class="grow" style="${o.done ? 'text-decoration:line-through;color:var(--muted)' : ''}">${esc(o.text)}</span></div>${g ? `<div class="tiny faint" style="margin-top:3px">◎ ${esc(g.text)}</div>` : ''}<div class="row tiny" style="margin-top:4px;gap:8px"><button type="button" class="link faint" data-act="pw-shift" data-id="${o.id}" data-v="-1" title="Move a day earlier">←</button><button type="button" class="link faint" data-act="pw-shift" data-id="${o.id}" data-v="1" title="Move a day later">→</button><span class="grow"></span><button type="button" class="link faint" data-act="task-edit" data-id="${o.id}" title="Edit">✎</button><button type="button" class="link faint" data-act="task-del" data-id="${o.id}">×</button></div></div>`; }).join('')}
      ${past ? '' : `<button type="button" class="link tiny" style="margin-top:8px" data-act="pw-dayadd" data-k="${k}">+ task</button>`}</div>`; }).join('');
  const side = areas().map((ar) => { const gs = goals.filter((g) => g.areaId === ar.id); if (!gs.length) return ''; return gs.map((g) => { const nT = st.oneoffs.filter((o) => o.goalId === g.id && o.date >= w && o.date <= addDays(w, 6)).length; const nH = st.habits.filter((h) => h.goalId === g.id && h.status === 'active').length; const pr = goalProgress(g);
    return `<div style="padding:9px 0;border-top:1px solid var(--divider)"><div class="row"><span class="dot" style="background:${ar.color}"></span><b class="small grow">${esc(g.text)}</b><span class="tiny faint">${esc(pr.label)}</span></div><div class="tiny ${!nT && !nH ? 'accent' : 'faint'}" style="margin:3px 0 0 16px">${!nT && !nH ? '⚠ nothing planned this week' : [nT ? nT + ' task' + (nT > 1 ? 's' : '') : '', nH ? nH + ' habit' + (nH > 1 ? 's' : '') : ''].filter(Boolean).join(' · ')}</div></div>`; }).join(''); }).join('');
  return `${tabs(PLAN_TABS, 'week')}
  <div class="page-head"><div><span class="lbl">plan · your days</span><h1 style="margin-top:6px">Plan your week</h1><p>break each goal into small tasks and put them on a day · habits show up on their own</p></div>
    <div class="row"><button type="button" class="btn sm" data-act="pw-week" data-w="${addDays(w, -7)}">←</button><span class="chip on">${fmtShort(w)} – ${fmtShort(addDays(w, 6))}</span><button type="button" class="btn sm" data-act="pw-week" data-w="${addDays(w, 7)}">→</button>${w !== cur ? `<button type="button" class="link" data-act="pw-week" data-w="${cur}">this week</button>` : ''}</div></div>
  ${tipSeen ? '' : tip('planner', 'How planning works', ['On Sunday (or any day), add the small steps for each goal and drop them on a day.', 'They show up on that day\u2019s Today list, under their goal, ready to tick.', 'Didn\u2019t get to one? It moves to the next day by itself, so nothing gets lost.'])}
  <div class="plan-grid">
    ${card(`<div class="row wrap" style="gap:8px;margin-bottom:12px"><input class="input" id="pw-text" placeholder="New task, e.g. Learn bars 1–8" data-enter="pw-add" style="flex:2 1 200px"><select class="input" id="pw-goal" style="flex:1 1 160px">${goalOptions()}</select><select class="input" id="pw-day" style="width:130px">${days.filter((k) => k >= today()).map((k) => `<option value="${k}">${fmtDow(k)} ${parseKey(k).getDate()}</option>`).join('') || `<option value="${today()}">today</option>`}</select><button type="button" class="btn primary sm" data-act="pw-add">Add</button></div>
      <div class="week-cols">${cols}</div>
      <p class="tiny faint" style="margin:10px 0 0">← → moves a task a day · unticked tasks move to today by themselves</p>
      ${(() => { const wk = st.habits.filter((h) => h.status === 'active' && h.mode === 'weekly'); if (!wk.length) return ''; return `<div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--divider)"><b>Weekly habits</b> <span class="small muted">· pick days if you want them on Today. Leave blank to do them whenever.</span>
        ${wk.map((h) => { const n = days.filter((k) => h.pins?.[k]).length; return `<div class="row wrap" style="margin-top:10px;gap:6px"><span class="dot" style="background:${areaById(h.areaId).color}"></span><span class="small" style="flex:1 1 200px">${esc(h.name)} <span class="faint tiny">· ${h.target}× a week${n ? ' · ' + n + ' planned' : ''}</span></span>${days.map((k) => `<button type="button" class="chip ${h.pins?.[k] ? 'on' : ''}" style="width:38px;justify-content:center;padding:0" data-act="pw-pin" data-id="${h.id}" data-k="${k}" ${k < today() ? 'disabled' : ''}>${fmtDow(k).slice(0, 2)}</button>`).join('')}</div>`; }).join('')}</div>`; })()}`)}
    ${card(`<h2>Your goals</h2><p class="tiny faint" style="margin:4px 0 6px">⚠ means nothing is planned for it this week. That can be fine.</p>${side || `<div class="small muted">No goals yet. <a class="link" href="#/plan">Add a goal</a></div>`}`)}
  </div>`;
}

/* ---------------- Seasons ---------------- */
const seaField = (f) => (el, v) => { const s = liveSeason(); if (s) { s[f] = v; save({ render: false }); } };
on('se-start', (el) => { if (/^\d{4}-\d{2}-\d{2}$/.test(el.value)) update(() => (liveSeason().start = el.value)); });
on('se-len', (el) => { const n = Math.round(Number(el.value)); if (n >= 7 && n <= 365) update(() => (liveSeason().length = n)); });
onInput('se-theme', seaField('theme')); onInput('se-why', seaField('themeWhy')); onInput('se-not', seaField('notShipping'));
onInput('se-pm', (el, v) => { const s = liveSeason(); s.premortem[Number(el.dataset.i)][el.dataset.f] = v; save({ render: false }); });
on('se-pm-add', () => update(() => liveSeason().premortem.push({ reason: '', guard: '' })));
on('se-pm-del', (el) => update(() => liveSeason().premortem.splice(Number(el.dataset.i), 1)));
on('se-check', (el) => update(() => { const s = liveSeason(); s.checks ||= {}; s.checks[el.dataset.id] = !s.checks[el.dataset.id]; }));
on('se-lived', (el) => update(() => { const s = liveSeason(); s.post ||= {}; s.post.lived = el.dataset.v; }));
onInput('se-post', (el, v) => { const s = liveSeason(); s.post ||= {}; s.post[el.dataset.f] = v; save({ render: false }); });

export function seasons() {
  const st = S(), sea = liveSeason(); const t = today();
  if (!sea) return `${tabs(PLAN_TABS, 'seasons')}<div class="page-head"><div><h1>Seasons</h1><p>each season is a new release of you · 60–90 days</p></div></div>${card(empty('No live season right now.', '<a class="btn primary" href="#/plan/new-season">Launch a season</a>'))}${history()}`;
  const checks = [['dates', 'Pick your dates', true], ['theme', 'Choose your theme', !!sea.theme], ['pm', 'Run a pre-mortem', sea.premortem.some((p) => p.reason)], ['goals', 'Set 1–2 goals per area', st.goals.some((g) => g.seasonId === sea.id)], ['habits', 'Choose your habit stack', st.habits.some((h) => h.status === 'active')], ['rest', 'Pick your rest day', true], ['ice', 'Review the icebox · promote max 1', !!sea.checks?.ice], ['not', "Write what you're not shipping", !!(sea.notShipping || '').trim()]];
  const hs = st.habits.filter((h) => h.status === 'active');
  return `${tabs(PLAN_TABS, 'seasons')}
  <div class="page-head"><div><span class="lbl">${lbl('seasons')}</span><h1 style="margin-top:6px">Your current chapter</h1><p>each season is a new release of you · length chosen each time</p></div><a class="btn" href="#/plan/new-season">↻ Close season, launch next</a></div>
  ${card(`<div class="row wrap between" style="gap:24px"><div><span class="lbl">// release</span><div class="num accent" style="font-size:54px;line-height:1.05">${esc(sea.version)}</div><div class="num" style="font-size:18px">${esc(sea.name.toLowerCase())}_</div></div>
    <div class="kv" style="min-width:260px"><span class="lbl">status</span><span><span class="chip on" style="height:22px">● Live</span></span><span class="lbl">dates</span><span class="row wrap" style="gap:6px"><input class="input" type="date" style="width:150px;padding:4px 8px" value="${sea.start}" data-ch="se-start" title="Change the start date"> → ${fmtShort(seasonEnd(sea))} · <input class="input" type="number" min="7" max="365" style="width:74px;padding:4px 8px" value="${sea.length}" data-ch="se-len" title="Change the season length"> days</span><span class="lbl">progress</span><span class="row">${bar(seasonDay(sea) / sea.length)}<span class="small">${Math.round((Math.max(0, seasonDay(sea)) / sea.length) * 100)}%</span></span><span class="lbl">rest day</span><span>${DAY_SHORT[Number(P().restDay)]}</span></div></div>`)}
  <div class="main-side" style="margin-top:16px">
    ${card(`${head('Launch', 'fill in on day 1')}${checks.map(([id, label, done]) => `<div class="list-row"><button type="button" class="tick ${done ? 'on' : ''}" ${id === 'ice' ? `data-act="se-check" data-id="ice"` : 'disabled'}>${done ? '✓' : ''}</button><span class="small ${done ? 'muted' : ''}">${label}</span></div>`).join('')}`)}
    <div class="col" style="gap:16px">
      ${card(`<span class="lbl">// theme · one phrase for this season</span><input class="input" style="margin-top:8px;font-size:16px" value="${esc(sea.theme)}" data-in="se-theme" placeholder="e.g. Many, not one"><textarea class="input" style="margin-top:8px" rows="2" data-in="se-why" placeholder="Why it matters (optional)">${esc(sea.themeWhy || '')}</textarea>
        <div class="lbl" style="margin-top:16px">// pre-mortem · it's ${fmtShort(seasonEnd(sea)).toLowerCase()} and ${esc(sea.version)} flopped. why?</div>
        <div class="private">${sea.premortem.map((p, i) => `<div class="row wrap" style="margin-top:8px;gap:6px"><input class="input" style="flex:1 1 180px" value="${esc(p.reason)}" placeholder="What went wrong" data-in="se-pm" data-i="${i}" data-f="reason"><span class="faint">→</span><input class="input" style="flex:1 1 180px" value="${esc(p.guard)}" placeholder="Guard: what I'll do" data-in="se-pm" data-i="${i}" data-f="guard"><button type="button" class="link faint" data-act="se-pm-del" data-i="${i}">×</button></div>`).join('')}</div>
        <button type="button" class="link" style="margin-top:8px" data-act="se-pm-add">+ add a reason</button>
        <div class="lbl" style="margin-top:16px">// not shipping this season</div><textarea class="input" style="margin-top:8px" rows="2" data-in="se-not" placeholder="Parked on purpose…">${esc(sea.notShipping || '')}</textarea>`)}
    </div>
  </div>
  ${card(`${head('Habit stack', 'small habits per area · daily, set days or × a week', '<a class="link" href="#/plan/habits">edit habits →</a>')}
    <div style="overflow-x:auto"><table class="table"><thead><tr><th>area</th><th>habit</th><th class="hide-sm">schedule</th><th style="width:30%">hit rate</th></tr></thead><tbody>
    ${hs.map((h) => { const r = habitRate(h, sea.start, t); return `<tr><td>${areaTag(h.areaId)}</td><td>${esc(h.name)} ${readyToLevel(h) ? '<span class="chip on" style="height:20px;font-size:11px">↑ ready to level up</span>' : ''}</td><td class="hide-sm small muted">${scheduleText(h)}</td><td><div class="row">${bar(r, areaById(h.areaId).color)}<span class="small" style="width:40px">${r == null ? '—' : Math.round(r * 100) + '%'}</span></div></td></tr>`; }).join('') || '<tr><td colspan="4" class="faint">No habits yet.</td></tr>'}
    </tbody></table></div>`, '" style="margin-top:16px')}
  ${card(`${head('Post-mortem', 'fill in on the last day · then archive and ship the next season')}
    <div class="grid3">${[['keep', 'Keep', 'what worked, carry it over'], ['kill', 'Kill', "what you're dropping, no guilt"], ['pivot', 'Pivot', 'what stays but changes shape']].map(([f, n, ph]) => `<label class="field"><span class="lbl">${n}</span><textarea class="input private" rows="3" data-in="se-post" data-f="${f}" placeholder="${ph}">${esc(sea.post?.[f] || '')}</textarea></label>`).join('')}</div>
    <div class="row wrap" style="margin-top:14px"><span class="small">Did I live the theme?</span><div class="seg">${['yes', 'partly', 'no'].map((v) => `<button type="button" class="${sea.post?.lived === v ? 'on' : ''}" data-act="se-lived" data-v="${v}">${v[0].toUpperCase() + v.slice(1)}</button>`).join('')}</div></div>`, '" style="margin-top:16px')}
  ${history()}`;
}
function history() {
  const past = pastSeasons();
  return `<div style="margin-top:22px"><h2>Release history</h2><span class="lbl">past seasons, archived</span></div><div class="grid3" style="margin-top:12px">${past.map((s) => { const sc = rangeScore(s.start, seasonEnd(s)); const en = avgOf('energy', s.start, seasonEnd(s)); const gs = S().goals.filter((g) => g.seasonId === s.id); return card(`<span class="lbl">// release</span><div class="num accent" style="font-size:28px">${esc(s.version)} <span style="font-size:14px;color:var(--text)">${esc(s.name.toLowerCase())}</span></div><div class="tiny muted" style="margin-top:8px">${fmtShort(s.start)} → ${fmtShort(seasonEnd(s))} · archived</div><div class="small" style="margin-top:6px">habits ${sc.rate == null ? '—' : Math.round(sc.rate * 100) + '%'} · energy ${en == null ? '—' : en.toFixed(1)}/7 · ${gs.filter((g) => g.status === 'shipped').length}/${gs.length} goals</div><div class="tiny accent" style="margin-top:4px">${s.theme ? 'theme: ' + esc(s.theme) : ''}${s.post?.lived ? ' · lived it: ' + s.post.lived : ''}</div>`); }).join('') || '<div class="tiny faint">Next releases land here.</div>'}</div>`;
}

/* ---------------- Habit setup ---------------- */
const H = (id) => S().habits.find((h) => h.id === id);
onInput('hb-name', (el, v) => { H(el.dataset.id).name = v; save({ render: false }); });
onInput('hb-setup', (el, v) => { H(el.dataset.id).setup = v; save({ render: false }); });
on('hb-area', (el) => update(() => (H(el.dataset.id).areaId = el.value)));
on('hb-goal', (el) => update(() => (H(el.dataset.id).goalId = el.value)));
on('hb-tod', (el) => update(() => (H(el.dataset.id).tod = el.value)));
on('hb-mode', (el) => update(() => (H(el.dataset.id).mode = el.dataset.v)));
on('hb-day', (el) => update(() => { const h = H(el.dataset.id); h.days = [...(h.days || [0, 0, 0, 0, 0, 0, 0])]; h.days[Number(el.dataset.i)] = h.days[Number(el.dataset.i)] ? 0 : 1; }));
on('hb-target', (el) => update(() => { const h = H(el.dataset.id); h.target = Math.max(1, Math.min(7, (h.target || 3) + Number(el.dataset.v))); }));
on('hb-add', () => update((s) => { const sea = liveSeason(); s.habits.push(makeHabit({ name: 'New habit', areaId: areas()[0]?.id, seasons: sea ? [sea.id] : [] })); if (sea && seasonDay(sea) > 1) s.stats.habitsAdded = (s.stats.habitsAdded || 0) + 1; }));
on('hb-del', (el) => { if (!confirm('Remove this habit? Its past ticks stay in your history.')) return; update((s) => { const h = H(el.dataset.id); h.status = 'killed'; h.ended = today(); s.stats.habitsKilled = (s.stats.habitsKilled || 0) + 1; }); });
on('hb-harder', (el) => update(() => { const h = H(el.dataset.id); h.levelAsked = wkStart(today()); h.level = 'harder'; setTimeout(() => document.querySelector(`[data-in="hb-name"][data-id="${h.id}"]`)?.focus(), 50); }));
on('hb-ship', (el) => update(() => { const h = H(el.dataset.id); h.status = 'shipped'; h.ended = today(); }));
on('hb-notyet', (el) => update(() => (H(el.dataset.id).levelAsked = wkStart(today()))));
on('hb-oneoff', () => { const t = document.getElementById('hb-oo')?.value.trim(), d = document.getElementById('hb-oo-date')?.value, a = document.getElementById('hb-oo-area')?.value; if (!t || !d) return; update((s) => s.oneoffs.push({ id: uid(), text: t, date: d, areaId: a || '', done: false, created: today() })); });
on('oo-del', (el) => update((s) => { s.oneoffs = s.oneoffs.filter((o) => o.id !== el.dataset.id); }));

export function habits() {
  const st = S(); const hs = st.habits.filter((h) => h.status === 'active'); const ar = areas(); const sea = liveSeason();
  const ws = wkStart(today()); const week = range(ws, addDays(ws, 6));
  const goals = st.goals.filter((g) => g.status !== 'shipped');
  const upcoming = st.oneoffs.filter((o) => o.date >= today()).sort((a, b) => (a.date < b.date ? -1 : 1)).slice(0, 12);
  return `${tabs(PLAN_TABS, 'habits')}
  <div class="page-head"><div><span class="lbl">${sea ? esc(sea.version) + ' ' + esc(sea.name.toLowerCase()) + ' / ' : ''}habits</span><h1 style="margin-top:6px">Your habits</h1><p>rename, reschedule, link to a goal or remove · changes save as you type · to merge two, rename one and remove the other</p></div><button type="button" class="btn primary" data-act="hb-add">+ Add a habit</button></div>
  <div class="main-side">
    <section class="card flat"><div class="row between" style="padding:18px 20px 8px"><h2>Habit stack</h2><span class="lbl">saves as you go</span></div>
    ${hs.map((h) => { const ready = readyToLevel(h); const goal = st.goals.find((g) => g.id === h.goalId); return `<div style="padding:16px 20px;border-top:1px solid var(--divider)" class="col">
      <div class="row wrap" style="gap:10px"><span class="area-bar" style="background:${areaById(h.areaId).color};height:30px"></span>
        <div class="grow" style="flex:1 1 200px"><input class="input" style="font-weight:600;padding:6px 10px" value="${esc(h.name)}" data-in="hb-name" data-id="${h.id}"><div class="tiny faint" style="margin-top:4px">${areaTag(h.areaId)}${goal ? ' · moves: ' + esc(goal.text) : ''}</div></div>
        <div class="seg">${[['daily', 'every day'], ['days', 'set days'], ['weekly', '× a week']].map(([m, l]) => `<button type="button" class="${h.mode === m ? 'on' : ''}" data-act="hb-mode" data-id="${h.id}" data-v="${m}">${l}</button>`).join('')}</div></div>
      ${h.mode === 'days' ? `<div class="row wrap" style="padding-left:14px"><span class="lbl hide-sm" style="width:60px">days</span>${daysPicker(h.days, 'hb-day', h.id)}</div>` : ''}
      ${h.mode === 'weekly' ? `<div class="row wrap" style="padding-left:14px"><span class="lbl hide-sm" style="width:60px">target</span><button type="button" class="btn sm" data-act="hb-target" data-id="${h.id}" data-v="-1">−</button><span class="num">${h.target}× / week</span><button type="button" class="btn sm" data-act="hb-target" data-id="${h.id}" data-v="1">+</button><span class="small muted">any days · drops off once you hit it</span></div>` : ''}
      ${h.mode === 'daily' ? `<div class="small muted" style="padding-left:14px">shows every day · on your rest day, misses don't count</div>` : ''}
      <div class="row wrap" style="padding-left:14px;gap:8px"><span class="lbl hide-sm" style="width:60px">set-up</span><input class="input small" style="flex:1 1 220px;padding:6px 10px" value="${esc(h.setup || '')}" placeholder="+ add set-up · optional · e.g. gym bag packed by the door" data-in="hb-setup" data-id="${h.id}">${missForgot(h) >= 3 && !h.setup ? '<span class="tiny accent">↳ missed 3× as "forgot" · a set-up might help</span>' : ''}</div>
      <div class="row wrap" style="padding-left:14px;gap:8px"><span class="lbl hide-sm" style="width:60px">area</span><select class="input small" style="width:150px;padding:6px 8px" data-ch="hb-area" data-id="${h.id}">${areaOptions(ar, h.areaId)}</select><span class="lbl">goal</span><select class="input small" style="flex:1 1 160px;padding:6px 8px" data-ch="hb-goal" data-id="${h.id}"><option value="">no goal</option>${goals.filter((g) => g.areaId === h.areaId || !g.areaId).map((g) => `<option value="${g.id}" ${g.id === h.goalId ? 'selected' : ''}>${esc(g.text)}</option>`).join('')}</select><select class="input small" style="width:130px;padding:6px 8px" data-ch="hb-tod" data-id="${h.id}" title="When in the day (optional)"><option value="">any time</option>${[["morning", "morning"], ["midday", "midday"], ["evening", "evening"]].map(([v, l]) => `<option value="${v}" ${h.tod === v ? "selected" : ""}>${l}</option>`).join("")}</select><button type="button" class="link faint" data-act="hb-del" data-id="${h.id}">remove</button></div>
      ${ready ? `<div class="row wrap" style="margin-left:14px;padding:10px 12px;border-radius:10px;background:color-mix(in srgb, var(--ok) 12%, transparent);border:1px solid var(--ok)"><span class="ok small">↑ level up?</span><span class="small grow">90%+ for 3 sprints in a row. Make it harder, or mark it shipped if it feels automatic.</span><button type="button" class="btn sm" data-act="hb-harder" data-id="${h.id}">make it harder</button><button type="button" class="btn sm ghost" data-act="hb-ship" data-id="${h.id}">mark as shipped</button><button type="button" class="link faint" data-act="hb-notyet" data-id="${h.id}">not yet</button></div>` : ''}
    </div>`; }).join('')}
    <div style="padding:14px 20px;border-top:1px solid var(--divider)"><button type="button" class="link" data-act="hb-add">+ add a habit</button> <span class="tiny faint">· keep it to 1–2 per area</span></div></section>
    <div class="col" style="gap:16px">
      ${card(`${head('Your week at a glance', 'what shows on each day')}${week.map((k, i) => { const d = hs.filter((h) => h.mode !== 'weekly' && dueOn(h, k)); return `<div class="row small" style="margin-top:6px"><span class="lbl" style="width:34px">${DAY_SHORT[i].toLowerCase()}</span><span class="row grow" style="gap:4px">${d.map((h) => `<span style="width:14px;height:8px;border-radius:2px;background:${areaById(h.areaId).color}" title="${esc(h.name)}"></span>`).join('')}</span><span class="faint tiny">${d.length}${i === Number(P().restDay) ? ' · rest day' : ''}</span></div>`; }).join('')}
        <div class="tiny faint" style="margin-top:10px">"× a week" habits show every day until done, so they aren't counted here.</div>`)}
      ${card(`${head('Planned one-offs', 'tasks for a specific day · add from here or the check-in')}<div class="private">${upcoming.map((o) => `<div class="list-row small"><span class="lbl" style="width:56px">${o.date === today() ? 'today' : fmtShort(o.date).toLowerCase()}</span><span class="grow">${esc(o.text)}</span>${o.areaId ? areaDot(o.areaId) : ''}<button type="button" class="link faint" data-act="oo-del" data-id="${o.id}">×</button></div>`).join('') || '<div class="tiny faint">Nothing planned.</div>'}</div>
        <div class="col" style="margin-top:10px;gap:6px"><input class="input" id="hb-oo" placeholder="New task…"><div class="row"><input class="input" type="date" id="hb-oo-date" value="${addDays(today(), 1)}"><select class="input" id="hb-oo-area"><option value="">area</option>${areaOptions(ar)}</select><button type="button" class="btn sm" data-act="hb-oneoff">Add</button></div></div>`)}
    </div>
  </div>`;
}
function missForgot(h) { let n = 0; for (const c of Object.values(S().checkins)) if (c.miss?.[h.id] === 'forgot') n++; return n; }

/* ---------------- Close season, launch next ---------------- */
let ns = null;
function nextVersion() { const v = liveSeason()?.version || pastSeasons()[0]?.version; if (!v) return 'v1.0'; const m = v.match(/v?(\d+)\.(\d+)/); return m ? `v${m[1]}.${Number(m[2]) + 1}` : v + '.1'; }
function initNs() {
  const sea = liveSeason();
  ns = { step: sea ? 1 : 4, lived: sea?.post?.lived || '', lesson: sea?.post?.lesson || '', decide: {}, pivotName: {}, ideas: Object.fromEntries(S().ideas.filter((i) => i.status === 'ice').map((i) => [i.id, !!i.next])), carry: Object.fromEntries(S().goals.filter((g) => sea && g.seasonId === sea.id && g.status !== 'shipped').map((g) => [g.id, true])),
    name: '', version: nextVersion(), start: today(), length: 90, theme: '', themeWhy: '', pm: [{ reason: '', guard: '' }, { reason: '', guard: '' }] };
  S().habits.filter((h) => h.status === 'active').forEach((h) => (ns.decide[h.id] = 'keep'));
}
on('ns-step', (el) => { ns.step = Number(el.dataset.v); update(() => {}); });
on('ns-lived', (el) => { ns.lived = el.dataset.v; update(() => {}); });
onInput('ns-field', (el, v) => { ns[el.dataset.f] = v; });
onInput('ns-pivot', (el, v) => { ns.pivotName[el.dataset.id] = v; });
onInput('ns-pm', (el, v) => { ns.pm[Number(el.dataset.i)][el.dataset.f] = v; });
on('ns-decide', (el) => { ns.decide[el.dataset.id] = el.dataset.v; update(() => {}); });
on('ns-idea', (el) => { ns.ideas[el.dataset.id] = !ns.ideas[el.dataset.id]; update(() => {}); });
on('ns-carry', (el) => { ns.carry[el.dataset.id] = !ns.carry[el.dataset.id]; update(() => {}); });
on('ns-len', (el) => { ns.length = Number(el.dataset.v); update(() => {}); });
onInput('ns-lenin', (el, v) => { const n = Math.round(Number(v)); if (n >= 7 && n <= 365) ns.length = n; });
on('ns-cancel', () => { ns = null; location.hash = '#/plan/seasons'; });
on('ns-launch', () => {
  if (!ns.name.trim()) { alert('Give the new season a name.'); return; }
  const old = liveSeason(); const id = uid(); const v = ns.version;
  update((s) => {
    if (old) { old.status = 'shipped'; old.post = { ...(old.post || {}), lived: ns.lived, lesson: ns.lesson }; }
    s.habits.filter((h) => h.status === 'active').forEach((h) => {
      const d = ns.decide[h.id] || 'keep';
      if (d === 'keep') { h.seasons = [...(h.seasons || []), id]; if (old) s.stats.habitsCarried = (s.stats.habitsCarried || 0) + 1; }
      if (d === 'kill') { h.status = 'killed'; h.ended = ns.start; s.stats.habitsKilled = (s.stats.habitsKilled || 0) + 1; }
      if (d === 'pivot') { h.status = 'pivoted'; h.ended = ns.start; s.stats.habitsPivoted = (s.stats.habitsPivoted || 0) + 1; s.habits.push(makeHabit({ name: ns.pivotName[h.id] || h.name, areaId: h.areaId, mode: h.mode, days: h.days, target: h.target, seasons: [id] })); }
    });
    s.goals.forEach((g) => { if (ns.carry[g.id]) g.seasonId = id; });
    s.ideas.forEach((i) => { if (ns.ideas[i.id]) { i.status = 'promoted'; s.goals.push({ id: uid(), text: i.text, areaId: i.areaId || areas()[0]?.id, due: '', shippedWhen: '', status: 'backlog', seasonId: id, created: today(), fromIdea: i.id }); } });
    s.seasons.push({ id, version: v, name: ns.name.trim(), start: ns.start, length: ns.length, theme: ns.theme, themeWhy: ns.themeWhy, premortem: ns.pm.filter((p) => p.reason || p.guard), notShipping: '', status: 'live', checks: {}, post: {} });
  });
  ns = null; confetti();
  const pop = document.createElement('div'); pop.className = 'launch-pop'; pop.innerHTML = `<div class="card" style="text-align:center;padding:30px 40px"><div class="num accent" style="font-size:48px">${esc(v)}</div><h2 style="margin-top:6px">is live</h2><p class="muted">New season, new release of you.</p></div>`;
  document.body.appendChild(pop); setTimeout(() => pop.remove(), 2600); pop.onclick = () => pop.remove();
  location.hash = '#/hq';
});

export function newSeason() {
  if (!ns) initNs();
  const st = S(), sea = liveSeason(); const t = today();
  const steps = sea ? ['Post-mortem', 'Habits', 'Icebox', 'Launch'] : ['Launch'];
  const stepNav = `<div class="grid4" style="margin-bottom:16px">${(sea ? steps : []).map((n, i) => `<button type="button" class="card" style="padding:10px 14px;text-align:left;${ns.step === i + 1 ? 'border-color:var(--accent)' : ''}" data-act="ns-step" data-v="${i + 1}"><span class="lbl ${ns.step === i + 1 ? 'accent' : ''}">0${i + 1}</span><div class="small" style="font-weight:600">${n}</div></button>`).join('')}</div>`;
  let body = '';
  if (ns.step === 1 && sea) {
    const sc = rangeScore(sea.start, seasonEnd(sea)); const en = avgOf('energy', sea.start, seasonEnd(sea)); const gs = st.goals.filter((g) => g.seasonId === sea.id);
    const words = Object.entries(st.words).filter(([k, w]) => w.ref && k >= sea.start && k <= seasonEnd(sea)).length;
    body = card(`<h2>How ${esc(sea.version)} went</h2><div class="grid4" style="margin-top:14px">${[['habits', sc.rate == null ? '—' : Math.round(sc.rate * 100) + '%'], ['goals shipped', gs.filter((g) => g.status === 'shipped').length + '/' + gs.length], ['avg energy', en == null ? '—' : en.toFixed(1) + '/7'], ['words kept', words]].map(([l, v]) => `<div class="card" style="padding:12px"><span class="lbl">${l}</span><div class="num" style="font-size:24px">${v}</div></div>`).join('')}</div>
      <div class="row wrap" style="margin-top:16px"><span class="small">Did I live the theme? <span class="muted">"${esc(sea.theme || '—')}"</span></span><div class="seg">${['yes', 'partly', 'no'].map((v) => `<button type="button" class="${ns.lived === v ? 'on' : ''}" data-act="ns-lived" data-v="${v}">${v[0].toUpperCase() + v.slice(1)}</button>`).join('')}</div></div>
      <label class="field" style="margin-top:14px"><span class="lbl">biggest lesson</span><textarea class="input private" data-in="ns-field" data-f="lesson" placeholder="The one thing you'd tell yourself at the start of ${esc(sea.version)}…">${esc(ns.lesson)}</textarea></label>
      <div class="row" style="margin-top:16px;justify-content:flex-end"><button type="button" class="btn primary" data-act="ns-step" data-v="2">Next: habits →</button></div>`);
  } else if (ns.step === 2) {
    body = card(`<h2>Keep, kill or pivot</h2><p class="muted small">Keep what worked. Kill what didn't, with no guilt. Pivot what stays but changes shape.</p>${st.habits.filter((h) => h.status === 'active').map((h) => { const r = sea ? habitRate(h, sea.start, t) : null; return `<div class="list-row wrap">${areaDot(h.areaId)}<span class="grow">${esc(h.name)} <span class="tiny faint">${r == null ? '' : Math.round(r * 100) + '%'}</span></span><div class="seg">${['keep', 'kill', 'pivot'].map((v) => `<button type="button" class="${ns.decide[h.id] === v ? 'on' : ''}" data-act="ns-decide" data-id="${h.id}" data-v="${v}">${v}</button>`).join('')}</div>${ns.decide[h.id] === 'pivot' ? `<input class="input" style="flex:1 1 100%" placeholder="New version of this habit" value="${esc(ns.pivotName[h.id] || h.name)}" data-in="ns-pivot" data-id="${h.id}">` : ''}</div>`; }).join('')}
      <div class="row" style="margin-top:16px;justify-content:space-between"><button type="button" class="btn ghost" data-act="ns-step" data-v="1">← Back</button><button type="button" class="btn primary" data-act="ns-step" data-v="3">Next: icebox →</button></div>`);
  } else if (ns.step === 3) {
    const ice = st.ideas.filter((i) => i.status === 'ice').sort((a, b) => b.pull - a.pull); const open = st.goals.filter((g) => sea && g.seasonId === sea.id && g.status !== 'shipped');
    body = card(`<h2>Bring in from the icebox</h2><p class="muted small">Picked ideas become backlog goals in the new season. Promote max 1 or 2.</p>${ice.map((i) => `<div class="list-row"><button type="button" class="tick ${ns.ideas[i.id] ? 'on' : ''}" data-act="ns-idea" data-id="${i.id}">${ns.ideas[i.id] ? '✓' : ''}</button><span class="grow">${esc(i.text)}</span><span class="accent">${'●'.repeat(i.pull)}${'○'.repeat(3 - i.pull)}</span></div>`).join('') || '<div class="faint small">The icebox is empty.</div>'}
      <h2 style="margin-top:20px">Unfinished goals</h2><p class="muted small">Ticked goals carry over. Unticked ones stay in ${esc(sea?.version || '')}'s history.</p>${open.map((g) => `<div class="list-row"><button type="button" class="tick ${ns.carry[g.id] ? 'on' : ''}" data-act="ns-carry" data-id="${g.id}">${ns.carry[g.id] ? '✓' : ''}</button><span class="grow">${esc(g.text)}</span>${areaTag(g.areaId)}</div>`).join('') || '<div class="faint small">Everything shipped. Nice.</div>'}
      <div class="row" style="margin-top:16px;justify-content:space-between"><button type="button" class="btn ghost" data-act="ns-step" data-v="2">← Back</button><button type="button" class="btn primary" data-act="ns-step" data-v="4">Next: launch →</button></div>`);
  } else {
    body = card(`<h2>Launch ${esc(ns.version)}</h2><div class="grid2" style="margin-top:14px">
      <label class="field"><span class="lbl">season name</span><input class="input" data-in="ns-field" data-f="name" value="${esc(ns.name)}" placeholder="e.g. Foundation" data-autofocus></label>
      <label class="field"><span class="lbl">version</span><input class="input" data-in="ns-field" data-f="version" value="${esc(ns.version)}"></label>
      <label class="field"><span class="lbl">start date</span><input class="input" type="date" data-in="ns-field" data-f="start" value="${ns.start}"></label>
      <div class="field"><span class="lbl">length</span><div class="row wrap"><div class="seg">${[60, 75, 90].map((n) => `<button type="button" class="${ns.length === n ? 'on' : ''}" data-act="ns-len" data-v="${n}">${n}</button>`).join('')}</div><input class="input" type="number" min="7" max="365" style="width:80px" value="${[60, 75, 90].includes(ns.length) ? '' : ns.length}" placeholder="other" data-in="ns-lenin"><span class="small muted">days</span></div></div></div>
      <label class="field" style="margin-top:14px"><span class="lbl">new theme · one phrase for this chapter</span><input class="input" data-in="ns-field" data-f="theme" value="${esc(ns.theme)}" placeholder="e.g. Many, not one"></label>
      <label class="field" style="margin-top:10px"><span class="lbl">why it matters (optional)</span><textarea class="input" rows="2" data-in="ns-field" data-f="themeWhy">${esc(ns.themeWhy)}</textarea></label>
      <div class="lbl" style="margin-top:14px">pre-mortem · it's the last day and this season flopped. why?</div>
      ${ns.pm.map((p, i) => `<div class="row wrap" style="margin-top:8px;gap:6px"><input class="input" style="flex:1 1 180px" placeholder="What went wrong" value="${esc(p.reason)}" data-in="ns-pm" data-i="${i}" data-f="reason"><span class="faint">→</span><input class="input" style="flex:1 1 180px" placeholder="Guard: what I'll do" value="${esc(p.guard)}" data-in="ns-pm" data-i="${i}" data-f="guard"></div>`).join('')}
      <div class="row" style="margin-top:18px;justify-content:space-between">${sea ? '<button type="button" class="btn ghost" data-act="ns-step" data-v="3">← Back</button>' : '<button type="button" class="btn ghost" data-act="ns-cancel">Cancel</button>'}<button type="button" class="btn primary" data-act="ns-launch">${sea ? `Archive ${esc(sea.version)} and launch` : 'Launch'} 🚀</button></div>`);
  }
  return `${tabs(PLAN_TABS, 'seasons')}<div class="page-head"><div><span class="lbl">release · ${esc(sea?.version || '—')} → ${esc(ns.version)}</span><h1 style="margin-top:6px">${sea ? 'Close this season, launch the next' : 'Launch a season'}</h1><p>${sea ? `about 45 minutes · ${esc(sea.version)} is archived with all its data when you launch` : '60–90 days, one theme, a few small habits'}</p></div><button type="button" class="btn ghost" data-act="ns-cancel">Cancel</button></div>${stepNav}${body}`;
}
