import { store, blankState, replaceState, SUGGESTED_AREAS, AREA_COLORS, makeArea, makeHabit } from '../store.js';
import { esc, today, DAY_SHORT, uid } from '../util.js';
import { on, onInput, daysPicker } from '../ui.js';

let d = null, step = 1;
function init() {
  d = { name: '', areas: SUGGESTED_AREAS.map((a) => ({ ...a, key: uid(), on: true })), restDay: 6, weekStart: 0, season: 'Foundation', length: 90, start: today(), theme: '', themeWhy: '', vision: '', voice: 'i', habits: {} };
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
on('su-aadd', () => { d.areas.push({ key: uid(), name: '', desc: '', color: AREA_COLORS[d.areas.length % AREA_COLORS.length], habit: '', mode: 'daily', on: true }); redraw(); });
onInput('su-hname', (el, v) => { d.areas.find((x) => x.key === el.dataset.k).habit = v; });
on('su-hmode', (el) => { d.areas.find((x) => x.key === el.dataset.k).mode = el.dataset.v; redraw(); });
on('su-hday', (el) => { const a = d.areas.find((x) => x.key === el.dataset.id); a.days = [...(a.days || [1, 1, 1, 1, 1, 0, 0])]; a.days[Number(el.dataset.i)] = a.days[Number(el.dataset.i)] ? 0 : 1; redraw(); });
on('su-htarget', (el) => { const a = d.areas.find((x) => x.key === el.dataset.k); a.target = Math.max(1, Math.min(7, (a.target || 3) + Number(el.dataset.v))); redraw(); });
on('su-finish', () => {
  const st = blankState(); const p = st.profile;
  Object.assign(p, { name: d.name.trim() || 'friend', vision: d.vision.trim(), visionVoice: d.voice, restDay: d.restDay, weekStart: d.weekStart, setupDone: true });
  const seasonId = uid();
  d.areas.filter((a) => a.on && a.name.trim()).forEach((a) => { const ar = makeArea({ name: a.name.trim(), desc: a.desc, color: a.color }); st.areas.push(ar); if ((a.habit || '').trim()) st.habits.push(makeHabit({ name: a.habit.trim(), areaId: ar.id, mode: a.mode, days: a.days, target: a.target, seasons: [seasonId] })); });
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
    <div class="field" style="margin-top:12px"><span class="lbl">length</span><div class="seg">${[60, 75, 90].map((n) => `<button type="button" class="${d.length === n ? 'on' : ''}" data-act="su-len" data-v="${n}">${n} days</button>`).join('')}</div></div>
    <label class="field" style="margin-top:12px"><span class="lbl">season theme · one phrase for this chapter</span><input class="input" value="${esc(d.theme)}" placeholder="e.g. Many, not one" data-in="su-f" data-f="theme"></label>
    <label class="field" style="margin-top:10px"><span class="lbl">and why (optional)</span><textarea class="input" rows="2" data-in="su-f" data-f="themeWhy" placeholder="e.g. I don't have to pick one thing.">${esc(d.themeWhy)}</textarea></label>
    <div class="field" style="margin-top:12px"><span class="lbl">vision · who you're becoming (optional, stays across seasons)</span><div class="seg" style="margin-bottom:6px">${[['i', 'I am becoming'], ['you', 'You are becoming']].map(([v, l]) => `<button type="button" class="${d.voice === v ? 'on' : ''}" data-act="su-voice" data-v="${v}">${l}</button>`).join('')}</div><input class="input" value="${esc(d.vision)}" placeholder="someone who builds, creates and serves, and keeps showing up." data-in="su-f" data-f="vision"></div>${nav(3, 5)}`;
  if (step === 5) body = `<span class="lbl accent">05 · habits</span><h1 style="margin:6px 0">One small habit per area</h1><p class="muted">Small enough to do on a bad day. Pick how often each shows up.</p>
    ${chosen.map((a) => `<div style="padding:12px 0;border-top:1px solid var(--divider)"><div class="row wrap"><span class="area-bar" style="background:${a.color};height:28px"></span><span class="tag" style="color:${a.color};width:100px">${esc(a.name)}</span><input class="input" style="flex:1 1 200px;padding:6px 10px" value="${esc(a.habit || '')}" placeholder="e.g. 15 minutes of…" data-in="su-hname" data-k="${a.key}">
      <div class="seg">${[['daily', 'every day'], ['days', 'set days'], ['weekly', '× a week']].map(([m, l]) => `<button type="button" class="${(a.mode || 'daily') === m ? 'on' : ''}" data-act="su-hmode" data-k="${a.key}" data-v="${m}">${l}</button>`).join('')}</div></div>
      ${a.mode === 'days' ? `<div style="margin:8px 0 0 112px">${daysPicker(a.days || [1, 1, 1, 1, 1, 0, 0], 'su-hday', a.key)}</div>` : ''}${a.mode === 'weekly' ? `<div class="row" style="margin:8px 0 0 112px"><button type="button" class="btn sm" data-act="su-htarget" data-k="${a.key}" data-v="-1">−</button><span class="num">${a.target || 3}× / week</span><button type="button" class="btn sm" data-act="su-htarget" data-k="${a.key}" data-v="1">+</button></div>` : ''}</div>`).join('')}${nav(4, 6)}`;
  if (step === 6) { const s = store.sync; body = `<span class="lbl accent">06 · your data</span><h1 style="margin:6px 0">Where it lives</h1>
    ${s.user ? `<div class="notice">✓ Synced to your account (${esc(s.user.email)}). Your data lives in your own Supabase project, and only you can sign in.</div>` : `<div class="notice">Saved in this browser for now. To sync between your phone and laptop, connect Supabase later in Settings → Sync.</div>`}
    <p class="small muted" style="margin-top:14px">Everything can be changed later in Settings.</p>${nav(5, 'finish', 'Launch v1.0 🚀')}`; }
  return `<div class="center-page"><div style="width:100%;max-width:640px"><div class="row between"><span class="num accent">&gt; setup_</span><span class="lbl">step ${step} of 6</span></div><div class="steps">${[1, 2, 3, 4, 5, 6].map((i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div><section class="card" style="padding:26px">${body}</section><p class="tiny faint" style="text-align:center;margin-top:14px">about 5 minutes · everything can be changed later in Settings</p></div></div>`;
}
