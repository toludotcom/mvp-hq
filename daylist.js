// Today's checklist: habits due + tasks planned, grouped by area and goal.
import { update } from './store.js';
import { esc, today, fmtShort, uid } from './util.js';
import { S, P, areas, areaById, dueHabits, notDueHabits, ticked, goalById, goalProgress, taskArea, seasonGoals } from './logic.js';
import { on, bar, scheduleText, empty } from './ui.js';

let view = 'goal';
on('dl-view', (el) => { view = el.dataset.v; update(() => {}); });
on('task-tick', (el) => update((s) => { const o = s.oneoffs.find((x) => x.id === el.dataset.id); if (o) o.done = !o.done; }));
on('task-del', (el) => update((s) => { s.oneoffs = s.oneoffs.filter((x) => x.id !== el.dataset.id); }));
on('task-add', (el) => {
  const box = document.getElementById(el.dataset.box); const sel = document.getElementById(el.dataset.box + '-goal');
  const t = box?.value.trim(); if (!t) return; const v = sel?.value || '';
  const goalId = v.startsWith('g:') ? v.slice(2) : ''; const areaId = v.startsWith('a:') ? v.slice(2) : goalId ? goalById(goalId)?.areaId : '';
  update((s) => s.oneoffs.push({ id: uid(), text: t, goalId, areaId: areaId || '', date: el.dataset.k || today(), done: false, created: today() }));
});

export function goalOptions(sel = '') {
  return `<option value="">goal or area…</option>${areas().map((a) => { const gs = seasonGoals().filter((g) => g.areaId === a.id && g.status !== 'shipped'); return `<optgroup label="${esc(a.name)}">${gs.map((g) => `<option value="g:${g.id}" ${sel === 'g:' + g.id ? 'selected' : ''}>◎ ${esc(g.text)}</option>`).join('')}<option value="a:${a.id}" ${sel === 'a:' + a.id ? 'selected' : ''}>${esc(a.name)} · no goal</option></optgroup>`; }).join('')}`;
}
const tick = (on, act, id, k) => `<button type="button" class="tick ${on ? 'on' : ''}" data-act="${act}" data-id="${id}" ${k ? `data-k="${k}"` : ''}>${on ? '✓' : ''}</button>`;

export function dayCounts(k) {
  const hs = dueHabits(k); const ts = S().oneoffs.filter((o) => o.date === k);
  return { done: hs.filter((h) => ticked(h, k)).length + ts.filter((o) => o.done).length, total: hs.length + ts.length };
}

export function dayList(k, { compact = false } = {}) {
  const st = S(); const hs = dueHabits(k); const ts = st.oneoffs.filter((o) => o.date === k);
  const habitRow = (h, indent) => `<div class="list-row" style="padding-left:${indent}px">${tick(ticked(h, k), 'tick', h.id, k)}<div class="grow"><div style="${ticked(h, k) ? 'color:var(--muted)' : ''}">${esc(h.name)}</div><div class="tiny faint">${scheduleText(h, k)}${h.setup ? ' · ⌂ ' + esc(h.setup) : ''}</div></div><span class="tiny faint" title="habit: repeats on a schedule">↻</span></div>`;
  const taskRow = (o, indent) => `<div class="list-row private" style="padding-left:${indent}px">${tick(o.done, 'task-tick', o.id)}<div class="grow"><div style="${o.done ? 'text-decoration:line-through;color:var(--muted)' : ''}">${esc(o.text)}</div>${o.from && o.from !== k ? `<div class="tiny accent">↪ moved from ${fmtShort(o.from).toLowerCase()}</div>` : ''}</div><span class="tiny faint" title="task: just for this day">◇</span><button type="button" class="link faint" data-act="task-del" data-id="${o.id}" aria-label="Delete task">×</button></div>`;
  let body = '';
  if (!hs.length && !ts.length) body = empty('Nothing on today. Add a task below, or plan your week in <a class="link" href="#/plan/week">Plan your week</a>.');
  else if (view === 'list') body = hs.map((h) => habitRow(h, 0)).join('') + ts.map((o) => taskRow(o, 0)).join('');
  else {
    for (const ar of areas()) {
      const aH = hs.filter((h) => h.areaId === ar.id), aT = ts.filter((o) => taskArea(o) === ar.id);
      if (!aH.length && !aT.length) continue;
      const goalIds = [...new Set([...aH.map((h) => h.goalId), ...aT.map((o) => o.goalId)].filter((id) => id && goalById(id)))];
      let inner = '';
      for (const gid of goalIds) {
        const g = goalById(gid); const pr = goalProgress(g);
        inner += `<div class="row" style="margin:10px 0 2px"><span class="tiny" style="color:${ar.color}">◎</span><b class="small grow">${esc(g.text)}</b>${pr.target ? `<div class="row hide-sm" style="width:150px;gap:6px">${bar(pr.pct, ar.color)}<span class="tiny faint" style="white-space:nowrap">${esc(pr.label)}</span></div>` : `<span class="tiny faint">${esc(pr.label)}</span>`}</div>`;
        inner += aH.filter((h) => h.goalId === gid).map((h) => habitRow(h, 20)).join('') + aT.filter((o) => o.goalId === gid).map((o) => taskRow(o, 20)).join('');
      }
      inner += aH.filter((h) => !goalIds.includes(h.goalId)).map((h) => habitRow(h, 0)).join('') + aT.filter((o) => !goalIds.includes(o.goalId)).map((o) => taskRow(o, 0)).join('');
      body += `<div style="padding:10px 0;border-top:1px solid var(--divider)"><div class="row"><span class="area-bar" style="background:${ar.color};height:14px"></span><span class="tag" style="color:${ar.color}">${esc(ar.name)}</span></div>${inner}</div>`;
    }
    const orphan = ts.filter((o) => !taskArea(o)); if (orphan.length) body += `<div style="padding:10px 0;border-top:1px solid var(--divider)"><span class="tag faint">other</span>${orphan.map((o) => taskRow(o, 0)).join('')}</div>`;
  }
  const notDue = notDueHabits(k);
  const box = 'add-' + k;
  return `<div class="row between wrap" style="margin-bottom:6px"><div class="seg"><button type="button" class="${view === 'goal' ? 'on' : ''}" data-act="dl-view" data-v="goal">by goal</button><button type="button" class="${view === 'list' ? 'on' : ''}" data-act="dl-view" data-v="list">list</button></div><span class="tiny faint">↻ habit · ◇ task</span></div>
    ${body}
    <div class="row wrap" style="margin-top:12px;gap:8px"><input class="input" id="${box}" placeholder="+ add a task for ${k === today() ? 'today' : 'this day'}…" data-enter="task-add" data-box="${box}" data-k="${k}" style="flex:2 1 200px"><select class="input" id="${box}-goal" style="flex:1 1 150px">${goalOptions()}</select><button type="button" class="btn sm" data-act="task-add" data-box="${box}" data-k="${k}">Add</button></div>
    ${!compact && notDue.length ? `<div class="tiny faint" style="margin-top:10px">not due today: ${notDue.map((h) => esc(h.name) + ' (' + scheduleText(h, k) + ')').join(' · ')}</div>` : ''}`;
}
