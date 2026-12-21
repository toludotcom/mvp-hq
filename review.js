import { update, save } from './store.js';
import { esc, today, addDays, fmtShort, range, DAY_SHORT, dow, uid } from './util.js';
import { S, P, areas, wkStart, ci, rangeScore, avgOf, uptimeInfo, areaHours, liveSeason, sprintNo, comebacksBetween } from './logic.js';
import { on, onInput, card, head, bar, stat } from './ui.js';

const rv = (w) => (S().reviews[w] ||= { bugs: '', fixes: '', top3: ['', '', ''], top3Done: [false, false, false], content: '', lastBugFixed: false });
onInput('rv-text', (el, v) => { rv(el.dataset.w)[el.dataset.f] = v; save({ render: false }); });
onInput('rv-top', (el, v) => { rv(el.dataset.w).top3[Number(el.dataset.i)] = v; save({ render: false }); });
on('rv-done-top', (el) => update(() => { const r = rv(el.dataset.w); r.top3Done ||= [false, false, false]; r.top3Done[Number(el.dataset.i)] = !r.top3Done[Number(el.dataset.i)]; }));
on('rv-bugfixed', (el) => update(() => { const r = rv(el.dataset.w); r.lastBugFixed = !r.lastBugFixed; }));
on('rv-idea', (el) => { const box = document.getElementById('rv-idea'); const t = box?.value.trim(); if (!t) return; update((s) => s.ideas.push({ id: uid(), text: t, note: 'from sprint review', areaId: '', pull: 2, next: false, status: 'ice', created: today() })); });
on('rv-ship', (el) => update(() => { rv(el.dataset.w).at = new Date().toISOString(); }));

export function render(r) {
  const cur = wkStart(today()); const w = r.q.w || cur; const we = addDays(w, 6); const st = S(); const rev = rv(w); const prev = st.reviews[addDays(w, -7)];
  const sea = liveSeason(); const sc = rangeScore(w, we); const en = avgOf('energy', w, we), sl = avgOf('sleep', w, we);
  const hrs = areas().map((x) => [x, areaHours(x.id, w, we)]); const total = hrs.reduce((n, [, h]) => n + h, 0); const top = [...hrs].sort((a, b) => b[1] - a[1])[0];
  const days = range(w, we > today() ? today() : we);
  const wins = days.map((k) => [k, ci(k)?.win]).filter(([, x]) => x?.trim()); const tils = days.map((k) => ci(k)?.til).filter((x) => x?.trim());
  const word = st.words[w]; const up = uptimeInfo();
  const t = (f, label, ph) => `<label class="field" style="margin-top:12px"><span class="lbl">${label}</span><textarea class="input private" rows="2" data-in="rv-text" data-w="${w}" data-f="${f}" placeholder="${ph}">${esc(rev[f] || '')}</textarea></label>`;
  return `
  <div class="page-head"><div><span class="lbl">sprint review</span><h1 style="margin-top:6px">Sprint ${sprintNo(sea, w)} · ${fmtShort(w)}–${fmtShort(we)}</h1><p>looking back on the week · about 20 minutes</p></div>
    <div class="row"><a class="btn sm" href="#/review?w=${addDays(w, -7)}">← sprint ${sprintNo(sea, addDays(w, -7))}</a>${w < cur ? `<a class="btn sm" href="#/review?w=${addDays(w, 7)}">sprint ${sprintNo(sea, addDays(w, 7))} →</a>` : ''}</div></div>
  <div class="grid4" style="grid-template-columns:repeat(auto-fill,minmax(170px,1fr))">
    ${stat('habits', sc.rate == null ? '—' : Math.round(sc.rate * 100), '%')}
    ${stat('energy', en == null ? '—' : en.toFixed(1), '/7', en ? '<span class="faint">1 drained · 7 great</span>' : '')}
    ${stat('sleep', sl == null ? '—' : sl.toFixed(1), 'h', '<span class="faint">avg per night</span>')}
    ${stat('hours', Math.round(total), '', top && top[1] ? `<span class="faint">${esc(top[0].name.toLowerCase())} took ${Math.round((top[1] / total) * 100)}%</span>` : '')}
    ${stat('uptime', up.uptime, ' days', `<span class="ok">without missing twice · ${comebacksBetween(w, we)} comeback${comebacksBetween(w, we) === 1 ? '' : 's'}</span>`)}
  </div>
  <div class="main-side" style="margin-top:16px">
    <div class="col" style="gap:16px">
      ${card(`${head('Wins', 'auto · from check-ins')}<div class="private">${wins.map(([k, x]) => `<div class="list-row"><span class="lbl" style="width:40px">${DAY_SHORT[dow(k)].toLowerCase()}</span><span>${esc(x)}</span></div>`).join('') || '<div class="faint small">No wins logged this week yet.</div>'}</div>`)}
      ${card(`${head('Learnings', 'auto · from "today I learned"')}<div class="private">${tils.map((x) => `<div class="small" style="margin-top:6px">→ ${esc(x)}</div>`).join('') || '<div class="faint small">Nothing logged yet.</div>'}</div>`)}
      ${card(`${head('Where the hours went')}${hrs.map(([x, h]) => `<div class="row small" style="margin-top:8px"><span style="width:110px">${esc(x.name)}</span><div class="grow">${bar(total ? h / Math.max(...hrs.map((y) => y[1])) : 0, x.color)}</div><span class="faint" style="width:34px;text-align:right">${Math.round(h)}h</span></div>`).join('')}`)}
      ${prev?.top3?.some((x) => x) ? card(`${head("Last sprint's top 3", 'tick what got done')}${prev.top3.map((x, i) => x ? `<div class="list-row"><button type="button" class="tick ${rev.top3Done?.[i] ? 'on' : ''}" data-act="rv-done-top" data-w="${w}" data-i="${i}">${rev.top3Done?.[i] ? '✓' : ''}</button><span class="private">${esc(x)}</span></div>` : '').join('')}
        ${prev.bugs ? `<div class="list-row"><button type="button" class="tick ${rev.lastBugFixed ? 'on' : ''}" data-act="rv-bugfixed" data-w="${w}">${rev.lastBugFixed ? '✓' : ''}</button><span class="small">Last sprint's bug is fixed: <span class="muted private">${esc(prev.bugs.split('\n')[0])}</span></span></div>` : ''}`) : ''}
    </div>
    <div class="col" style="gap:16px">
      ${card(`${t('bugs', '// bugs · what broke', 'What went wrong this week?')}${t('fixes', "// fixes · what I'll change", 'One change for next week')}
        <div class="lbl" style="margin-top:14px">// new ideas → icebox</div><div class="row" style="margin-top:6px"><input class="input" id="rv-idea" placeholder="Park an idea…" data-enter="rv-idea"><button type="button" class="btn sm" data-act="rv-idea">Park</button></div>`)}
      ${card(`${head('Next sprint', 'your top 3 for next week', '<a class="link" href="#/plan/week">plan your week →</a>')}${[0, 1, 2].map((i) => `<div class="row" style="margin-top:8px"><span class="num accent">0${i + 1}</span><input class="input private" data-in="rv-top" data-w="${w}" data-i="${i}" value="${esc(rev.top3?.[i] || '')}" placeholder="Priority ${i + 1}"></div>`).join('')}`)}
      ${card(`<span class="lbl accent">word of the week</span><div class="small muted" style="margin-top:2px">the scripture I'm praying and meditating on this week, and what I receive</div>
        ${word?.ref ? `<div class="quote" style="margin-top:10px;font-size:15px">“${esc(word.text || word.ref)}”</div><div class="lbl" style="margin-top:4px">${esc(word.ref)}</div><div class="small private" style="margin-top:8px">${(word.notes || []).map((n) => '· ' + esc(n.text)).join('<br>') || '<span class="faint">No notes yet.</span>'}</div>` : '<div class="small faint" style="margin-top:10px">No Word this week.</div>'}
        <a class="link" href="#/word" style="display:inline-block;margin-top:10px">open Word →</a>`)}
      ${card(`${t('content', '// content idea from this week (optional)', 'MVP series episode idea?')}
        <button type="button" class="btn ${rev.at ? 'ok' : 'primary'}" style="width:100%;margin-top:14px" data-act="rv-ship" data-w="${w}">${rev.at ? '✓ Review done · update' : 'Finish review'}</button>`)}
    </div>
  </div>`;
}
