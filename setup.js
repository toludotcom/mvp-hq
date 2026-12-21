import { store, blankState, replaceState, SUGGESTED_AREAS, AREA_COLORS, makeArea, makeHabit } from './store.js';
import { esc, today, DAY_SHORT, uid } from './util.js';
import { on, onInput, daysPicker } from './ui.js';

let d = null, step = 1;
function init() {
  d = { name: '', areas: SUGGESTED_AREAS.map((a) => ({ ...a, key: uid(), on: true, goals: [], habits: [{ key: uid(), name: a.habit, mode: a.mode, days: a.days, target: a.target, goalKey: '' }] })), restDay: 6, weekStart: 0, season: 'Foundation', length: 90, start: today(), theme: '', themeWhy: '', vision: '', voice: 'i', habits: {} };
}
const redraw = () => window.dispatchEvent(new HashChangeEvent('hashchange'));
on('su-step', (el) => { const n = Number(el.dataset.v); if (n > step && !valid()) return; step = n; redraw(); });
onInput('su-f', (el, v) => { d[el.dataset.f] = v; });
on('su-sel', (el) => { d[el.dataset.f] = Number(el.value); redraw(); });
on('su-len', (el) => { d.length = Number(el.dataset.v); redraw(); });
on('su-voice', (el) => { d.voice = el.dataset.v; redraw(); });
on('su-area', (el) => { const a = d.areas.find((x) => x.key === el.dataset.k); a.on = !a.on; redraw(); });
onInput('su-aname', (el, v) => { d.areas.find((x) => x.key === el.dataset.k).name = v; });
on('su-acolor', (el) => { const a = d.areas.find((x) => x.key === el.dataset.k); a.color = AREA_COLORS[(AREA_COLORS.indexOf(a.color) + 1) % AREA_COLORS.length]; redraw(); });
on('su-aadd', () => { d.areas.push({ key: uid(), name: '', desc: '', color: AREA_COLORS[d.areas.length % AREA_COLORS.length], on: true, goals: [], habits: [{ key: uid(), name: '', mode: 'daily', goalKey: '' }] }); redraw(); });
const A = (k) => d.areas.find((x) => x.key === k);
const HB = (el) => A(el.dataset.a).habits.find((h) => h.key === el.dataset.k);
const GL = (el) => A(el.dataset.a).goals.find((g) => g.key === el.dataset.k);
onInput('su-hname', (el, v) => { HB(el).name = v; });
on('su-hmode', (el) => { HB(el).mode = el.dataset.v; redraw(); });
on('su-hday', (el) => { const [a, k] = el.dataset.id.split('|'); const h = A(a).habits.find((x) => x.key === k); h.days = [...(h.days || [1, 1, 1, 1, 1, 0, 0])]; h.days[Number(el.dataset.i)] = h.days[Number(el.dataset.i)] ? 0 : 1; redraw(); });
on('su-htarget', (el) => { const h = HB(el); h.target = Math.max(1, Math.min(7, (h.target || 3) + Number(el.dataset.v))); redraw(); });
on('su-hgoal', (el) => { HB(el).goalKey = el.value; });
on('su-hadd', (el) => { A(el.dataset.a).habits.push({ key: uid(), name: '', mode: 'daily', goalKey: '' }); redraw(); });
on('su-hdel', (el) => { const a = A(el.dataset.a); a.habits = a.habits.filter((h) => h.key !== el.dataset.k); redraw(); });
onInput('su-gf', (el, v) => { GL(el)[el.dataset.f] = v; if (el.dataset.f === 'text') document.querySelectorAll(`option[value="${el.dataset.k}"]`).forEach((o) => (o.textContent = '◎ ' + (v || 'untitled goal'))); });
on('su-gadd', (el) => { A(el.dataset.a).goals.push({ key: uid(), text: '', target: '', unit: '' }); redraw(); });
on('su-gdel', (el) => { const a = A(el.dataset.a); a.goals = a.goals.filter((g) => g.key !== el.dataset.k); a.habits.forEach((h) => { if (h.goalKey === el.dataset.k) h.goalKey = ''; }); redraw(); });
onInput('su-lenin', (el, v) => { const n = Math.round(Number(v)); if (n >= 7 && n <= 365) d.length = n; });
on('su-finish', () => {
  const st = blankState(); const p = st.profile;
  Object.assign(p, { name: d.name.trim() || 'friend', vision: d.vision.trim(), visionVoice: d.voice, restDay: d.restDay, weekStart: d.weekStart, setupDone: true });
  const seasonId = uid();
  d.areas.filter((a) => a.on && a.name.trim()).forEach((a) => {
    const ar = makeArea({ name: a.name.trim(), desc: a.desc, color: a.color }); st.areas.push(ar); const gmap = {};
    (a.goals || []).filter((g) => g.text.trim()).forEach((g) => { const id = uid(); gmap[g.key] = id; const t = Number(g.target); st.goals.push({ id, text: g.text.trim(), areaId: ar.id, target: t > 0 ? t : null, unit: (g.unit || '').trim(), count: 0, count_by: 'manual', due: '', status: 'dev', seasonId, created: d.start < today() ? d.start : today() }); });
    (a.habits || []).filter((h) => (h.name || '').trim()).forEach((h) => st.habits.push({ ...makeHabit({ name: h.name.trim(), areaId: ar.id, mode: h.mode, days: h.days, target: h.target, seasons: [seasonId] }), goalId: gmap[h.goalKey] || '' }));
  });
  st.seasons.push({ id: seasonId, version: 'v1.0', name: d.season.trim() || 'Foundation', start: d.start, length: d.length, theme: d.theme.trim(), themeWhy: d.themeWhy.trim(), premortem: [{ reason: '', guard: '' }], notShipping: '', status: 'live', checks: {}, post: {} });
  d = null; step = 1; location.hash = '#/hq'; replaceState(st);
});
function valid() {
  if (step === 1 && !d.name.trim()) { alert('What should we call you?'); return false; }
  if (step === 2) { const n = d.areas.filter((a) => a.on && a.name.trim()).length; if (n < 3 || n > 8) { alert('Pick between 3 and 8 areas.'); return false; } }
  return true;
}

export function render() {
  if (!d) { init(); if (store.state?.profile?.name) d.name = store.state.profile.name; }
  const chosen = d.areas.filter((a) => a.on && a.name.trim());
  const nav = (back, next, label = 'Next →') => `<div class="row between" style="margin-top:22px">${back ? `<button type="button" class="btn ghost" data-act="su-step" data-v="${back}">← Back</button>` : '<span></span>'}<button type="button" class="btn primary" data-act="${next === 'finish' ? 'su-finish' : 'su-step'}" data-v="${next}">${label}</button></div>`;
  let body = '';
  if (step === 1) body = `<span class="lbl accent">01 · you</span><h1 style="margin:6px 0">Welcome, founder</h1><p class="muted">Run your life like a startup: seasons, sprints and small daily habits. First, what should we call you?</p>
    <label class="field" style="margin-top:14px"><span class="lbl">your name</span><input class="input" value="${esc(d.name)}" data-in="su-f" data-f="name" data-enter="su-step" data-v="2" data-autofocus></label><p class="small faint">You'll see "Good evening, ${esc(d.name || 'you')}" on HQ.</p>${nav(0, 2)}`;
  if (step === 2) body = `<span class="lbl accent">02 · areas of life</span><h1 style="margin:6px 0">Your product lines</h1><p class="muted">Pick 3 to 8 areas to grow at once. Rename or recolour any of them.</p>
    ${d.areas.map((a) => `<div class="list-row"><button type="button" class="tick ${a.on ? 'on' : ''}" data-act="su-area" data-k="${a.key}">${a.on ? '✓' : ''}</button><button type="button" title="Change colour" data-act="su-acolor" data-k="${a.key}" style="width:22px;height:22px;border-radius:6px;border:0;background:${a.color}"></button><input class="input" style="padding:6px 10px" value="${esc(a.name)}" placeholder="Area name" data-in="su-aname" data-k="${a.key}"></div>`).join('')}
    <button type="button" class="link" style="margin-top:10px" data-act="su-aadd">+ add your own</button><p class="small faint">${chosen.length} picked</p>${nav(1, 3)}`;
  if (step === 3) body = `<span class="lbl accent">03 · rhythm</span><h1 style="margin:6px 0">Your week</h1><p class="muted">Pick a rest day: misses on it never count. Sprints run one week at a time.</p>
    <div class="grid2" style="margin-top:14px"><label class="field"><span class="lbl">rest day</span><select class="input" data-ch="su-sel" data-f="restDay">${DAY_SHORT.map((x, i) => `<option value="${i}" ${d.restDay === i ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
    <label class="field"><span class="lbl">week starts on</span><select class="input" data-ch="su-sel" data-f="weekStart"><option value="0" ${d.weekStart === 0 ? 'selected' : ''}>Monday</option><option value="6" ${d.weekStart === 6 ? 'selected' : ''}>Sunday</option></select></label></div>${nav(2, 4)}`;
  if (step === 4) body = `<span class="lbl accent">04 · first season</span><h1 style="margin:6px 0">Launch v1.0</h1><p class="muted">A season is a chapter of 60–90 days with one theme.</p>
    <div class="grid2" style="margin-top:14px"><label class="field"><span class="lbl">season name</span><input class="input" value="${esc(d.season)}" data-in="su-f" data-f="season"></label><label class="field"><span class="lbl">start date</span><input class="input" type="date" value="${d.start}" data-in="su-f" data-f="start"></label></div>
    <div class="field" style="margin-top:12px"><span class="lbl">length</span><div class="row wrap"><div class="seg">${[60, 75, 90].map((n) => `<button type="button" class="${d.length === n ? 'on' : ''}" data-act="su-len" data-v="${n}">${n} days</button>`).join('')}</div><span class="small muted">or</span><input class="input" type="number" min="7" max="365" style="width:90px" value="${[60, 75, 90].includes(d.length) ? '' : d.length}" placeholder="e.g. 100" data-in="su-lenin"><span class="small muted">days</span></div><span class="tiny faint">60–90 days works best, but pick what fits your life.</span></div>
    <label class="field" style="margin-top:12px"><span class="lbl">season theme · one phrase for this chapter</span><input class="input" value="${esc(d.theme)}" placeholder="e.g. Many, not one" data-in="su-f" data-f="theme"></label>
    <label class="field" style="margin-top:10px"><span class="lbl">and why (optional)</span><textarea class="input" rows="2" data-in="su-f" data-f="themeWhy" placeholder="e.g. I don't have to pick one thing.">${esc(d.themeWhy)}</textarea></label>
    <div class="field" style="margin-top:12px"><span class="lbl">vision · who you're becoming (optional, stays across seasons)</span><div class="seg" style="margin-bottom:6px">${[['i', 'I am becoming'], ['you', 'You are becoming']].map(([v, l]) => `<button type="button" class="${d.voice === v ? 'on' : ''}" data-act="su-voice" data-v="${v}">${l}</button>`).join('')}</div><input class="input" value="${esc(d.vision)}" placeholder="someone who builds, creates and serves, and keeps showing up." data-in="su-f" data-f="vision"></div>${nav(3, 5)}`;
  if (step === 5) body = `<span class="lbl accent">05 · goals and habits</span><h1 style="margin:6px 0">What are you working towards?</h1>
    <p class="muted" style="margin-bottom:4px">For each area, add <b>goals</b> if you have them, and <b>habits</b>. Both are optional, and you can change everything later.</p>
    <div class="notice small" style="margin:10px 0"><b>◎ goal</b> something you're working towards this season, like "Read 6 novels". Target optional.<br><b>↻ habit</b> repeats on a schedule, like "Read 15 min, every day". Link it to a goal if it moves one.<br><b>◇ tasks</b> one-off steps for a goal. You add those later in Plan your week, so skip them here.<br><span class="faint">Tip: 1–2 goals per area is plenty. Keep habits small enough for a bad day.</span></div>
    ${chosen.map((a) => `<div style="padding:16px 0;border-top:1px solid var(--divider)"><div class="row"><span class="area-bar" style="background:${a.color};height:20px"></span><span class="tag" style="color:${a.color}">${esc(a.name)}</span></div>
      ${(a.goals || []).map((g) => `<div class="row wrap" style="margin-top:10px;gap:8px;padding-left:14px"><span class="tiny" style="color:${a.color};width:52px">◎ goal</span><input class="input" style="flex:2 1 200px;padding:7px 10px" value="${esc(g.text)}" placeholder="e.g. Read novels" data-in="su-gf" data-a="${a.key}" data-k="${g.key}" data-f="text"><input class="input" type="number" min="1" style="width:84px;padding:7px 10px" value="${esc(g.target)}" placeholder="target" title="optional" data-in="su-gf" data-a="${a.key}" data-k="${g.key}" data-f="target"><input class="input" style="width:110px;padding:7px 10px" value="${esc(g.unit)}" placeholder="unit" title="optional, e.g. books" data-in="su-gf" data-a="${a.key}" data-k="${g.key}" data-f="unit"><button type="button" class="link faint" data-act="su-gdel" data-a="${a.key}" data-k="${g.key}">×</button></div>`).join('')}
      ${(a.habits || []).map((h) => `<div style="margin-top:10px;padding-left:14px"><div class="row wrap" style="gap:8px"><span class="tiny faint" style="width:52px">↻ habit</span><input class="input" style="flex:2 1 200px;padding:7px 10px" value="${esc(h.name || '')}" placeholder="e.g. 15 minutes of…" data-in="su-hname" data-a="${a.key}" data-k="${h.key}">${(a.goals || []).length ? `<select class="input small" style="width:150px;padding:6px 8px" data-ch="su-hgoal" data-a="${a.key}" data-k="${h.key}"><option value="">no goal</option>${a.goals.map((g) => `<option value="${g.key}" ${h.goalKey === g.key ? 'selected' : ''}>◎ ${esc(g.text || 'untitled goal')}</option>`).join('')}</select>` : ''}<button type="button" class="link faint" data-act="su-hdel" data-a="${a.key}" data-k="${h.key}">×</button></div>
        <div class="row wrap" style="gap:8px;margin:6px 0 0 60px"><div class="seg">${[['daily', 'every day'], ['days', 'set days'], ['weekly', '× a week']].map(([m, l]) => `<button type="button" class="${(h.mode || 'daily') === m ? 'on' : ''}" data-act="su-hmode" data-a="${a.key}" data-k="${h.key}" data-v="${m}">${l}</button>`).join('')}</div>
        ${h.mode === 'days' ? daysPicker(h.days || [1, 1, 1, 1, 1, 0, 0], 'su-hday', a.key + '|' + h.key) : ''}${h.mode === 'weekly' ? `<button type="button" class="btn sm" data-act="su-htarget" data-a="${a.key}" data-k="${h.key}" data-v="-1">−</button><span class="num small">${h.target || 3}× / week</span><button type="button" class="btn sm" data-act="su-htarget" data-a="${a.key}" data-k="${h.key}" data-v="1">+</button>` : ''}</div></div>`).join('')}
      <div class="row" style="gap:14px;margin:10px 0 0 14px"><button type="button" class="link" data-act="su-gadd" data-a="${a.key}">+ add a goal</button><button type="button" class="link" data-act="su-hadd" data-a="${a.key}">+ add a habit</button>${(a.goals || []).length >= 3 ? '<span class="tiny accent">3+ goals here · 1–2 is usually plenty</span>' : ''}</div></div>`).join('')}${nav(4, 6)}`;
  if (step === 6) { const s = store.sync; body = `<span class="lbl accent">06 · your data</span><h1 style="margin:6px 0">Where it lives</h1>
    ${s.user ? `<div class="notice">✓ Synced to your account (${esc(s.user.email)}). Your data lives in your own Supabase project, and only you can sign in.</div>` : `<div class="notice">Saved in this browser for now. To sync between your phone and laptop, connect Supabase later in Settings → Sync.</div>`}
    <p class="small muted" style="margin-top:14px">Everything can be changed later in Settings.</p>${nav(5, 'finish', 'Launch v1.0 🚀')}`; }
  return `<div class="center-page"><div style="width:100%;max-width:640px"><div class="row between"><span class="num accent">&gt; setup_</span><span class="lbl">step ${step} of 6</span></div><div class="steps">${[1, 2, 3, 4, 5, 6].map((i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div><section class="card" style="padding:26px">${body}</section><p class="tiny faint" style="text-align:center;margin-top:14px">about 5 minutes · everything can be changed later in Settings</p></div></div>`;
}
