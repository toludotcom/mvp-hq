import { update } from '../store.js';
import { esc, fmtShort } from '../util.js';
import { catalogue, totalCount, unlockedCount } from '../milestones.js';
import { on, card, bar } from '../ui.js';

let filter = 'all'; const expanded = new Set();
on('ms-filter', (el) => { filter = el.dataset.v; update(() => {}); });
on('ms-more', (el) => { expanded.has(el.dataset.g) ? expanded.delete(el.dataset.g) : expanded.add(el.dataset.g); update(() => {}); });

const pips = (c) => (c.kind === 'S' ? `<span class="pips">${['b', 's', 'g'].map((t, i) => `<i class="${i < c.got ? t : ''}"></i>`).join('')}</span>` : '');
function cardHtml(c) {
  const hidden = c.kind === 'X' && !c.got;
  const prog = c.next ? Math.min(1, c.value / c.next) : 1;
  return `<div class="ms-card ${c.got ? 'got' : ''} ${hidden ? 'secret' : ''}"><div class="ms-icon" style="${c.got ? `border-color:${c.color};color:${c.color}` : ''}">${hidden ? '?' : c.icon}</div>
    <div class="grow"><div class="row between"><b class="small">${hidden ? 'Secret milestone' : esc(c.name)}</b>${pips(c)}</div>
    <div class="tiny muted" style="margin-top:2px">${hidden ? 'keep going' : esc(c.desc)}</div>
    ${!hidden && c.next ? `<div class="row" style="margin-top:8px">${bar(prog, c.color)}<span class="tiny faint" style="width:70px;text-align:right">${Math.min(c.value, c.next)}/${c.next}</span></div>` : ''}
    ${c.got && c.dates.length ? `<div class="tiny" style="margin-top:6px;color:${c.color}">${c.kind === 'S' ? ['bronze', 'silver', 'gold'][c.got - 1] + ' · ' : ''}unlocked ${fmtShort(c.dates[c.dates.length - 1].slice(0, 10)).toLowerCase()}</div>` : ''}</div></div>`;
}

export function render() {
  const all = catalogue(); const total = totalCount(all), got = unlockedCount(all);
  const tiers = [0, 1, 2].map((i) => all.filter((c) => c.kind === 'S' && c.got > i).length);
  const latest = all.filter((c) => c.got && c.dates.length).sort((a, b) => (a.dates.slice(-1)[0] < b.dates.slice(-1)[0] ? 1 : -1))[0];
  const closest = all.filter((c) => c.next && c.kind !== 'X' && c.value > 0).sort((a, b) => b.value / b.next - a.value / a.next).slice(0, 3);
  const pass = (c) => filter === 'all' || (filter === 'unlocked' && c.got) || (filter === 'progress' && c.next && c.value > 0) || (filter === 'secret' && c.kind === 'X');
  const groups = []; all.forEach((c) => { let g = groups.find((x) => x.id === c.group); if (!g) groups.push((g = { id: c.group, name: c.groupName, items: [] })); if (pass(c)) g.items.push(c); });
  return `
  <div class="page-head"><div><span class="lbl">milestones</span><h1 style="margin-top:6px">Milestones</h1><p>proof you're building · unlocked by showing up, not by being perfect</p></div>
    <div style="text-align:right"><span class="num accent" style="font-size:34px">${got}</span> <span class="muted">of ${total} unlocked</span><div style="width:220px;margin:6px 0 4px">${bar(got / total)}</div><span class="tiny faint">● ${tiers[0]} bronze · ● ${tiers[1]} silver · ● ${tiers[2]} gold</span></div></div>
  <div class="grid2">
    ${card(latest ? `<span class="lbl accent">latest · unlocked ${fmtShort(latest.dates.slice(-1)[0].slice(0, 10)).toLowerCase()}${latest.kind === 'S' ? ' · ' + ['bronze', 'silver', 'gold'][latest.got - 1] : ''}</span><div class="row" style="margin-top:10px"><div class="ms-icon" style="width:52px;height:52px;font-size:24px;border-color:${latest.color};color:${latest.color}">${latest.icon}</div><div><h2>${esc(latest.name)}</h2><div class="small muted">${esc(latest.desc)}</div></div></div>` : '<span class="lbl">latest</span><div class="muted small" style="margin-top:10px">Your first one unlocks with your first check-in.</div>')}
    ${card(`<span class="lbl">closest next</span>${closest.map((c) => `<div style="margin-top:10px"><div class="row between small"><span>${esc(c.name)}${c.kind === 'S' ? ' · ' + ['bronze', 'silver', 'gold'][c.got] : ''}</span><span class="faint tiny">${c.value}/${c.next}</span></div>${bar(c.value / c.next, c.color)}</div>`).join('') || '<div class="muted small" style="margin-top:10px">Check in to get things moving.</div>'}`)}
  </div>
  <div class="row wrap" style="gap:6px;margin:18px 0 4px">${[['all', 'All'], ['unlocked', 'Unlocked'], ['progress', 'In progress'], ['secret', 'Secret']].map(([v, l]) => `<button type="button" class="chip ${filter === v ? 'on' : ''}" data-act="ms-filter" data-v="${v}">${l}</button>`).join('')}</div>
  ${groups.filter((g) => g.items.length).map((g) => { const open = expanded.has(g.id); const shown = open ? g.items : g.items.slice(0, 6); const gGot = g.items.reduce((n, c) => n + c.got, 0), gTot = g.items.reduce((n, c) => n + (c.kind === 'S' ? 3 : 1), 0);
    return `<div class="row between" style="margin-top:22px"><div><h2>${esc(g.name)}</h2><span class="lbl">${gGot} of ${gTot}</span></div>${g.items.length > 6 ? `<button type="button" class="link" data-act="ms-more" data-g="${g.id}">${open ? 'show less' : 'show all ' + g.items.length + ' →'}</button>` : ''}</div>
    <div class="grid3" style="margin-top:10px">${shown.map(cardHtml).join('')}</div>`; }).join('') || '<div class="empty">Nothing here yet.</div>'}`;
}
