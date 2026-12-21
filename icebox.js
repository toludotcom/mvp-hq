import { update } from '../store.js';
import { esc, today, diffDays, uid } from '../util.js';
import { S, areas, liveSeason } from '../logic.js';
import { on, card, areaTag, areaOptions, empty } from '../ui.js';
import { lbl } from '../logic.js';

let pull = 2;
on('ice-pull', () => { pull = pull % 3 + 1; update(() => {}); });
on('ice-add', () => { const t = document.getElementById('ice-text')?.value.trim(); if (!t) return; const a = document.getElementById('ice-area')?.value || ''; update((s) => s.ideas.push({ id: uid(), text: t, note: document.getElementById('ice-note')?.value.trim() || '', areaId: a, pull, next: false, status: 'ice', created: today() })); });
on('ice-next', (el) => update((s) => { const i = s.ideas.find((x) => x.id === el.dataset.id); i.next = !i.next; }));
on('ice-melt', (el) => { if (!confirm('Melt this idea? It leaves the icebox.')) return; update((s) => { s.ideas.find((x) => x.id === el.dataset.id).status = 'melted'; }); });
on('ice-pullset', (el) => update((s) => { const i = s.ideas.find((x) => x.id === el.dataset.id); i.pull = i.pull % 3 + 1; }));

export function render() {
  const st = S(); const ice = st.ideas.filter((i) => i.status === 'ice').sort((a, b) => b.pull - a.pull || (a.created < b.created ? 1 : -1));
  const sea = liveSeason();
  return `
  <div class="page-head"><div><span class="lbl">${lbl('icebox')}</span><h1 style="margin-top:6px">Icebox</h1><p>new ideas wait here · decide at the next season launch, not mid-season</p></div></div>
  ${card(`<div class="row wrap"><input class="input" id="ice-text" style="flex:2 1 240px" placeholder="Got an idea? Park it here…" data-enter="ice-add"><input class="input" id="ice-note" style="flex:1 1 160px" placeholder="note (optional)"><select class="input" id="ice-area" style="width:140px"><option value="">area</option>${areaOptions(areas())}</select>
    <button type="button" class="btn" data-act="ice-pull" title="How much it pulls at you">pull <span class="accent">${'●'.repeat(pull)}${'○'.repeat(3 - pull)}</span></button><button type="button" class="btn primary" data-act="ice-add">Put on ice</button></div>`)}
  <div class="row between" style="margin:22px 0 10px"><h2>${ice.length} idea${ice.length === 1 ? '' : 's'} on ice</h2><span class="lbl">pull = how much it keeps tugging at you · strongest first</span></div>
  <div class="col">${ice.map((i) => `<div class="card" style="padding:14px 18px"><div class="row wrap"><div class="grow" style="flex:1 1 240px"><div class="row">${i.areaId ? `<span class="dot" style="background:${areas().find((x) => x.id === i.areaId)?.color || '#888'}"></span>` : ''}<b>${esc(i.text)}</b></div><div class="small muted" style="margin-top:2px">${esc(i.note || 'no notes')}${i.areaId ? ' · ' + areaTag(i.areaId) : ''}</div></div>
    <button type="button" class="link" data-act="ice-pullset" data-id="${i.id}" title="Change pull"><span class="accent" style="letter-spacing:2px">${'●'.repeat(i.pull)}${'○'.repeat(3 - i.pull)}</span></button><span class="tiny faint">on ice ${Math.max(1, Math.round(diffDays(i.created, today()) / 7))} wk${Math.round(diffDays(i.created, today()) / 7) > 1 ? 's' : ''}</span>
    <button type="button" class="chip ${i.next ? 'on' : ''}" data-act="ice-next" data-id="${i.id}">${i.next ? '✓ next season' : 'pick for next season'}</button><button type="button" class="link faint" data-act="ice-melt" data-id="${i.id}" title="Melt" aria-label="Melt idea">×</button></div></div>`).join('') || empty('Nothing on ice. When a shiny new idea shows up mid-season, park it here so it doesn\u2019t derail you.')}</div>
  <p class="tiny faint" style="margin-top:14px">"next season" ideas show up as suggestions when you launch ${sea ? 'the season after ' + esc(sea.version) : 'your next season'}.</p>`;
}
