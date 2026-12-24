// Starts the app, draws the sidebar and phone bar, and switches between screens.
import { store, initStore, subscribe, save, update } from './store.js';
import { actions, inputs, on, toast } from './ui.js';
import { checkUnlocks } from './milestones.js';
import { esc } from './util.js';
import { P, liveSeason, seasonDay, rollForward } from './logic.js';
import * as hq from './hq.js';
import * as todayV from './today.js';
import * as review from './review.js';
import * as word from './word.js';
import * as plan from './plan.js';
import * as progress from './progress.js';
import * as ms from './milestones-page.js';
import * as icebox from './icebox.js';
import * as settings from './settings.js';
import * as start from './start.js';
import * as setup from './setup.js';
import * as login from './login.js';
import * as install from './install.js';

const ROUTES = {
  hq: [hq.render, 'hq'], today: [todayV.render, 'today'], review: [review.render, 'review'], word: [word.render, 'word'],
  plan: [plan.roadmap, 'plan'], 'plan/week': [plan.planner, 'plan'], 'plan/seasons': [plan.seasons, 'plan'], 'plan/habits': [plan.habits, 'plan'], 'plan/new-season': [plan.newSeason, 'plan'],
  progress: [progress.insights, 'progress'], 'progress/history': [progress.history, 'progress'],
  milestones: [ms.render, 'milestones'], icebox: [icebox.render, 'icebox'], settings: [settings.render, 'settings'], start: [start.render, 'start'], install: [install.render, 'install'],
};
const NAV = [
  ['hq', '▲', 'HQ', '#/hq'], ['today', '✓', 'Today', '#/today'], ['review', '↻', 'Review', '#/review'], ['word', '✦', 'Word', '#/word'],
  ['plan', '▦', 'Plan', '#/plan', 'goals · week · habits · seasons'], ['progress', '▤', 'Progress', '#/progress', 'insights · history'],
  ['milestones', '★', 'Milestones', '#/milestones'], ['icebox', '❄', 'Icebox', '#/icebox'], ['settings', '⚙', 'Settings', '#/settings'],
];
const TAB_IDS = ['hq', 'today', 'review', 'word'];
let moreOpen = false;

export function route() {
  const h = (location.hash || '#/hq').slice(2); const [path, qs] = h.split('?');
  return { path: path || 'hq', q: Object.fromEntries(new URLSearchParams(qs || '')) };
}

function syncLabel() {
  const s = store.sync;
  if (s.mode !== 'cloud') return ['off', 'this browser only'];
  if (!navigator.onLine) return ['warn', 'offline · saved here'];
  if (s.status === 'error') return ['warn', 'sync problem'];
  if (s.status === 'saving' || s.status === 'syncing') return ['', 'syncing…'];
  return ['', 'synced' + (s.user?.email ? ' · ' + s.user.email.split('@')[0] : '')];
}

function shell(active, body) {
  const p = P(); const c = p.collapsed; const sea = liveSeason(); const [dot, sl] = syncLabel();
  const nav = NAV.map(([id, g, label, href, sub]) => `<a href="${href}" class="${id === active ? 'on' : ''}" title="${label}"><span class="g">${g}</span><span class="nav-text">${label}${sub ? `<span class="sub">${sub}</span>` : ''}</span></a>`).join('');
  const bottom = [...NAV.filter(([id]) => TAB_IDS.includes(id)).map(([id, g, label, href]) => `<a href="${href}" class="${id === active ? 'on' : ''}"><span class="g">${g}</span>${label}</a>`),
    `<button type="button" data-act="more" class="${!TAB_IDS.includes(active) ? 'on' : ''}"><span class="g">☰</span>More</button>`].join('');
  const sheet = moreOpen ? `<div class="sheet-back" data-act="more"></div><div class="sheet">${NAV.filter(([id]) => !TAB_IDS.includes(id)).map(([id, g, label, href, sub]) => `<a href="${href}" data-act="more-go"><span class="accent">${g}</span>${label}${sub ? `<span class="faint small">· ${sub}</span>` : ''}</a>`).join('')}
    <a href="#/start" data-act="more-go"><span class="accent">?</span>Start here · how it works</a>
    <button type="button" class="item" data-act="filming"><span class="accent">●</span>Filming mode <span class="faint small">${p.filming ? 'on' : 'off'}</span></button></div>` : '';
  return `${navigator.onLine ? '' : '<div class="offline">You\'re offline. Check-ins save on this device and sync when you\'re back.</div>'}
  <div class="shell">
    <aside class="side ${c ? 'collapsed' : ''}">
      <div class="brand"><div class="logo">▲</div><div class="brand-text"><b>MVP HQ</b><span>minimum viable person</span></div><button type="button" class="collapse" data-act="collapse" aria-label="${c ? 'Expand' : 'Collapse'} sidebar">${c ? '»' : '«'}</button></div>
      <nav class="nav">${nav}</nav>
      <div class="side-foot">
        <a href="#/start" class="${active === 'start' ? 'accent' : ''}" title="Start here"><span>?</span><span class="side-foot-text">Start here · how it works</span></a>
        <button type="button" class="linkish" data-act="filming" title="Filming mode"><span class="switch ${p.filming ? 'on' : ''}"></span><span class="side-foot-text">Filming mode ${p.filming ? 'on' : 'off'}</span></button>
        <div class="side-foot-text" style="padding:0 6px">${sea ? (seasonDay(sea) < 1 ? `${esc(sea.version)} · starts ${esc(sea.start.slice(8))}/${esc(sea.start.slice(5, 7))}` : `${esc(sea.version)} · ${esc(sea.name)} · day ${seasonDay(sea)}/${sea.length}`) : 'no live season'}</div>
        <div class="side-foot-text" style="padding:0 6px"><span class="sync-dot ${dot}"></span> ${sl}</div>
      </div>
    </aside>
    <main class="main"><div class="page">${body}</div></main>
  </div>
  <nav class="bottom">${bottom}</nav>${sheet}`;
}

const app = document.getElementById('app');
let lastPath = '';
export function render() {
  const st = store.state; const r = route();
  document.body.dataset.theme = st?.profile.theme || 'original';
  document.body.dataset.accent = st?.profile.accent || '';
  document.body.classList.toggle('filming', !!st?.profile.filming);
  if (store.sync.mode === 'cloud' && !store.sync.user) { app.innerHTML = login.render(); return; }
  if (!st || !st.profile.setupDone) { app.innerHTML = setup.render(r); return; }
  if (rollForward()) save({ render: false });
  const [fn, active] = ROUTES[r.path] || ROUTES.hq;
  const keepScroll = r.path === lastPath ? window.scrollY : 0;
  const ae = document.activeElement; let sig = null, sel = null;
  if (ae && ae !== document.body && /INPUT|TEXTAREA|SELECT/.test(ae.tagName)) { sig = ae.id ? '#' + CSS.escape(ae.id) : ae.dataset.in ? `[data-in="${ae.dataset.in}"]` + Object.entries(ae.dataset).filter(([k]) => k !== 'in').map(([k, v]) => `[data-${k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}="${CSS.escape(v)}"]`).join('') : null; try { sel = [ae.selectionStart, ae.selectionEnd]; } catch {} }
  app.innerHTML = shell(active, fn(r));
  if (sig && r.path === lastPath) { const el = document.querySelector(sig); if (el) { el.focus(); try { if (sel && sel[0] != null) el.setSelectionRange(sel[0], sel[1]); } catch {} } }
  if (r.path !== lastPath) { window.scrollTo(0, 0); moreOpen = false; } else window.scrollTo(0, keepScroll);
  lastPath = r.path;
  document.querySelectorAll('[data-autofocus]').forEach((el) => el.focus());
}

// global actions
on('collapse', () => update((s) => (s.profile.collapsed = !s.profile.collapsed)));
on('filming', () => update((s) => { s.profile.filming = !s.profile.filming; if (s.profile.filming) s.stats.filmingUsed = (s.stats.filmingUsed || 0) + 1; }));
on('more', () => { moreOpen = !moreOpen; render(); });
on('more-go', () => { moreOpen = false; });

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const fn = actions[el.dataset.act]; if (!fn) return;
  if (el.tagName === 'BUTTON' || el.dataset.prevent) e.preventDefault();
  fn(el, e);
});
document.addEventListener('input', (e) => { const el = e.target.closest('[data-in]'); if (el && inputs[el.dataset.in]) inputs[el.dataset.in](el, el.type === 'checkbox' ? el.checked : el.value); });
document.addEventListener('change', (e) => { const el = e.target.closest('[data-ch]'); if (el && actions[el.dataset.ch]) actions[el.dataset.ch](el, e); });
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && e.target.dataset?.enter) { e.preventDefault(); actions[e.target.dataset.enter]?.(e.target, e); } });
window.addEventListener('hashchange', render);

// milestone check after changes (debounced)
let msTimer = null;
subscribe(() => {
  render();
  clearTimeout(msTimer);
  msTimer = setTimeout(() => {
    if (!store.state?.profile.setupDone) return;
    const fresh = checkUnlocks();
    if (fresh.length) { save({ render: false }); fresh.forEach((f) => toast(f.icon, 'milestone unlocked', `${esc(f.name)}${f.tier >= 0 ? ' · ' + ['bronze', 'silver', 'gold'][f.tier] : ''}`)); }
  }, 600);
});

// Reminders (opt-in): notify on this device while the app is open or installed.
function remind() {
  const st = store.state; if (!st?.profile.setupDone || !('Notification' in window) || Notification.permission !== 'granted') return;
  const r = st.profile.reminders || {}; const now = new Date(); const k = now.toISOString().slice(0, 10); const sent = JSON.parse(localStorage.getItem('mvp-hq-reminded') || '{}');
  const fire = (id, title, body) => { if (sent[id] === k) return; sent[id] = k; localStorage.setItem('mvp-hq-reminded', JSON.stringify(sent)); try { new Notification(title, { body, icon: 'icon-192.png' }); } catch {} };
  const [hh, mm] = (r.checkinTime || '20:00').split(':').map(Number);
  if (r.checkin && (now.getHours() > hh || (now.getHours() === hh && now.getMinutes() >= mm)) && !st.checkins[todayKey()]?.at) fire('checkin', 'MVP HQ', "Time for today's check-in. One minute is enough.");
  const d = (now.getDay() + 6) % 7;
  if (r.review && d === Number(st.profile.restDay) && now.getHours() >= 17) fire('review', 'MVP HQ', 'Sprint review time. Look back on the week.');
  if (r.word && d === st.profile.weekStart && now.getHours() >= 8) fire('word', 'MVP HQ', "Pick this week's Word.");
}
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
setInterval(remind, 60000);

(async function boot() {
  await initStore();
  render(); remind();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  if (matchMedia('(display-mode: standalone)').matches && store.state && !store.state.stats.installed) update((s) => (s.stats.installed = 1), { render: false });
})();
