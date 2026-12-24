// Shared building blocks for the screens.
import { esc, DAY_LETTER, ENERGY } from './util.js';
import { areaById, P, weekTicks } from './logic.js';

export const actions = {};   // data-act="name"  → actions[name](el, event)
export const inputs = {};    // data-in="name"   → inputs[name](el, value) on typing (no redraw)
export const on = (name, fn) => (actions[name] = fn);
export const onInput = (name, fn) => (inputs[name] = fn);

export const a = (attrs) => Object.entries(attrs).filter(([, v]) => v != null && v !== false).map(([k, v]) => (v === true ? k : `${k}="${esc(v)}"`)).join(' ');
export const btn = (label, act, opts = {}) => `<button type="button" class="btn ${opts.cls || ''}" data-act="${act}" ${a(opts.attrs || {})}>${label}</button>`;
export const card = (body, cls = '') => `<section class="card ${cls}">${body}</section>`;
export const head = (title, sub = '', right = '') => `<div class="card-head"><div><h2>${title}</h2>${sub ? `<span class="lbl">${sub}</span>` : ''}</div>${right}</div>`;
export const bar = (v, color) => `<div class="bar"><i style="width:${Math.round(Math.max(0, Math.min(1, v || 0)) * 100)}%;${color ? `background:${color}` : ''}"></i></div>`;
export const stat = (label, value, unit = '', foot = '', cls = '') => `<div class="card stat"><span class="lbl">${label}</span><span class="num ${cls}">${value}<span class="unit">${unit}</span></span>${foot ? `<div class="small" style="margin-top:2px">${foot}</div>` : ''}</div>`;
export const areaTag = (id) => { const ar = areaById(id); return `<span class="tag" style="color:${ar.color}">${esc(ar.name)}</span>`; };
export const areaDot = (id) => `<span class="dot" style="background:${areaById(id).color}"></span>`;
export const empty = (text, action = '') => `<div class="empty">${text}${action ? `<div>${action}</div>` : ''}</div>`;
export function scheduleText(h, k) {
  if (h.mode === 'daily') return 'every day';
  if (h.mode === 'days') return (h.days || []).map((on, i) => (on ? ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'][i] : null)).filter(Boolean).join(' · ') || 'no days picked';
  const done = k ? weekTicks(h, k) : 0; return `${h.target}× a week${k ? ` · ${done} of ${h.target} done` : ''}`;
}
export function energyPicker(value, act, withWords = true) {
  return `<div class="energy">${[1, 2, 3, 4, 5, 6, 7].map((n) => `<button type="button" class="${value === n ? 'on' : ''}" data-act="${act}" data-v="${n}" aria-label="Energy ${n} of 7, ${ENERGY[n]}">${n}${withWords ? `<small>${ENERGY[n][0].toUpperCase() + ENERGY[n].slice(1)}</small>` : ''}</button>`).join('')}</div>`;
}
export const tabs = (items, cur) => `<nav class="tabs"><span class="lbl" style="margin-right:4px">${items.label}</span>${items.list.map(([id, label, href]) => `<a href="${href}" class="${id === cur ? 'on' : ''}">${label}</a>`).join('')}</nav>`;
export const PLAN_TABS = { label: 'plan', list: [['roadmap', '◎ Goals', '#/plan'], ['week', '▦ Plan your week', '#/plan/week'], ['habits', '↻ Habits', '#/plan/habits'], ['seasons', '◆ Seasons', '#/plan/seasons']] };
export const PROGRESS_TABS = { label: 'progress', list: [['insights', '▤ Insights', '#/progress'], ['history', '▣ History', '#/progress/history']] };
export const daysPicker = (days, act, id) => `<div class="row wrap" style="gap:6px">${DAY_LETTER.map((l, i) => `<button type="button" class="chip ${days?.[i] ? 'on' : ''}" style="width:34px;justify-content:center" data-act="${act}" data-id="${id}" data-i="${i}">${l}</button>`).join('')}</div>`;
export const areaOptions = (list, sel) => list.map((ar) => `<option value="${ar.id}" ${ar.id === sel ? 'selected' : ''}>${esc(ar.name)}</option>`).join('');
export const visionLead = () => (P().visionVoice === 'you' ? 'You are becoming' : 'I am becoming');
export function toast(icon, title, body) {
  const root = document.getElementById('toast-root'); const el = document.createElement('div'); el.className = 'toast';
  el.innerHTML = `<div class="ic">${icon}</div><div><div class="lbl accent">${title}</div><div style="font-weight:600">${body}</div></div>`;
  root.appendChild(el); setTimeout(() => el.remove(), 6200);
}
export function confetti() {
  const box = document.createElement('div'); box.className = 'confetti';
  const colors = ['#FFA344', '#5EDB8F', '#7CB4FF', '#C4A1FF', '#F5D04C', '#FF8FC8', '#5CD6D6'];
  for (let i = 0; i < 90; i++) { const c = document.createElement('i'); c.style.left = Math.random() * 100 + '%'; c.style.background = colors[i % colors.length]; c.style.animationDelay = Math.random() * 0.6 + 's'; c.style.animationDuration = 1.8 + Math.random() * 1.4 + 's'; box.appendChild(c); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 3800);
}

// A short explainer card shown until the person closes it.
on('tip-close', (el) => { import('./store.js').then(({ update }) => update((s) => { s.profile.tips ||= {}; s.profile.tips[el.dataset.k] = true; })); });
export const tip = (key, title, lines) => `<div class="card" style="margin-bottom:16px;border-color:color-mix(in srgb, var(--accent) 45%, transparent);background:color-mix(in srgb, var(--accent) 7%, var(--surface))"><div class="row between"><b>💡 ${title}</b><button type="button" class="link faint" data-act="tip-close" data-k="${key}">got it ×</button></div><ul style="margin:8px 0 0;padding-left:18px" class="small muted">${lines.map((l) => `<li style="margin-top:4px">${l}</li>`).join('')}</ul><div class="tiny faint" style="margin-top:8px">More in <a class="link" href="#/start">Start here</a>.</div></div>`;
