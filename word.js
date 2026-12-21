import { update, save } from '../store.js';
import { esc, today, addDays, fmtShort } from '../util.js';
import { S, P, wkStart, liveSeason, seasonEnd, sprintNo } from '../logic.js';
import { on, onInput, card, head, stat, toast } from '../ui.js';

const open = new Set(); let query = ''; let fetching = false;
const wd = (w) => (S().words[w] ||= { ref: '', text: '', version: P().bible || 'ESV', notes: [] });
onInput('w-field', (el, v) => { wd(el.dataset.w)[el.dataset.f] = v; save({ render: false }); });
on('w-version', (el) => update(() => { wd(el.dataset.w).version = el.value; }));
on('w-note', (el) => { const box = document.getElementById('w-note'); const t = box?.value.trim(); if (!t) return; update(() => wd(el.dataset.w).notes.push({ date: today(), text: t })); });
on('w-del-note', (el) => update(() => wd(el.dataset.w).notes.splice(Number(el.dataset.i), 1)));
on('w-toggle', (el) => { open.has(el.dataset.w) ? open.delete(el.dataset.w) : open.add(el.dataset.w); update(() => {}); });
onInput('w-search', (el, v) => { query = v.toLowerCase(); clearTimeout(window.__ws); window.__ws = setTimeout(() => update(() => {}), 250); });
on('w-fetch', async (el) => {
  const w = el.dataset.w; const word = wd(w); const ref = word.ref.trim(); if (!ref) return toast('✦', 'word of the week', 'Type a reference first, like Ephesians 2:10');
  fetching = true; update(() => {});
  const text = await fetchVerse(ref, word.version || 'ESV');
  fetching = false;
  if (text) update(() => (word.text = text)); else { update(() => {}); toast('!', 'couldn\u2019t fill it in', word.version === 'ESV' && !P().esvKey ? 'Add your free ESV key in Settings, or paste the verse.' : 'Paste the verse text instead.'); }
});

export async function fetchVerse(ref, version) {
  try {
    if (version === 'ESV') {
      if (!P().esvKey) return '';
      const u = 'https://api.esv.org/v3/passage/text/?' + new URLSearchParams({ q: ref, 'include-passage-references': 'false', 'include-verse-numbers': 'false', 'include-footnotes': 'false', 'include-headings': 'false', 'include-short-copyright': 'false' });
      const r = await fetch(u, { headers: { Authorization: 'Token ' + P().esvKey } }); if (!r.ok) return '';
      const j = await r.json(); return (j.passages || []).join(' ').replace(/\s+/g, ' ').trim();
    }
    if (version === 'KJV' || version === 'WEB') {
      const r = await fetch(`https://bible-api.com/${encodeURIComponent(ref)}?translation=${version.toLowerCase()}`); if (!r.ok) return '';
      const j = await r.json(); return (j.text || '').replace(/\s+/g, ' ').trim();
    }
  } catch { /* offline or blocked */ }
  return '';
}

export function render() {
  const st = S(); const w = wkStart(today()); const word = wd(w);
  const all = Object.entries(st.words).filter(([k, x]) => x.ref && k !== w).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  const books = new Set(Object.values(st.words).filter((x) => x.ref).map((x) => x.ref.toLowerCase().replace(/^[0-9]\s*/, '').split(/\s+/)[0]));
  const notes = Object.values(st.words).reduce((n, x) => n + (x.notes || []).length, 0);
  const filtered = all.filter(([, x]) => !query || (x.ref + ' ' + x.text + ' ' + (x.notes || []).map((n) => n.text).join(' ')).toLowerCase().includes(query));
  const groups = {}; filtered.forEach(([k, x]) => { const s = st.seasons.find((z) => k >= z.start && k <= seasonEnd(z)); const g = s ? `${s.version} · ${s.name}` : 'before seasons'; (groups[g] ||= []).push([k, x, s]); });
  const versions = ['ESV', 'KJV', 'WEB', 'NKJV', 'NIV', 'NLT', 'Other'];
  return `
  <div class="page-head"><div><span class="lbl">word journal</span><h1 style="margin-top:6px">Word of the week</h1><p>every scripture you've prayed and meditated on, and what you received</p></div>
    <input class="input" style="max-width:260px" placeholder="Search notes or verses…" data-in="w-search" value="${esc(query)}"></div>
  <div class="grid3">${stat('weeks kept', Object.values(st.words).filter((x) => x.ref).length)}${stat('notes written', notes)}${stat('books visited', books.size)}</div>
  ${card(`<div class="row between wrap"><span class="lbl">this week · sprint ${sprintNo(liveSeason(), w)} · ${fmtShort(w).toLowerCase()}–${fmtShort(addDays(w, 6)).toLowerCase()}</span><span class="chip on">current</span></div>
    <div class="row wrap" style="margin-top:12px"><input class="input" style="flex:1 1 220px" placeholder="Reference, e.g. Ephesians 2:10" value="${esc(word.ref)}" data-in="w-field" data-w="${w}" data-f="ref">
      <select class="input" style="width:110px" data-ch="w-version" data-w="${w}">${versions.map((v) => `<option ${word.version === v ? 'selected' : ''}>${v}</option>`).join('')}</select>
      <button type="button" class="btn" data-act="w-fetch" data-w="${w}">${fetching ? 'Filling in…' : 'Fill in verse'}</button></div>
    <textarea class="input quote" style="margin-top:10px;min-height:80px" placeholder="The verse text appears here, or paste it yourself" data-in="w-field" data-w="${w}" data-f="text">${esc(word.text)}</textarea>
    <div class="lbl" style="margin-top:16px">what I received · through the week</div>
    <div class="private">${(word.notes || []).map((n, i) => `<div class="list-row"><span class="lbl" style="width:56px">${fmtShort(n.date).toLowerCase()}</span><span class="grow small">${esc(n.text)}</span><button type="button" class="link faint" data-act="w-del-note" data-w="${w}" data-i="${i}" aria-label="Delete note">×</button></div>`).join('')}</div>
    <div class="row" style="margin-top:10px"><input class="input" id="w-note" placeholder="Write what you're receiving today…" data-enter="w-note" data-w="${w}"><button type="button" class="btn primary sm" data-act="w-note" data-w="${w}">Add note</button></div>`, '" style="margin-top:16px')}
  <div class="row between" style="margin-top:24px"><h2>Previous weeks</h2><span class="lbl">tap a week to open its notes</span></div>
  ${Object.entries(groups).map(([g, list]) => `<div class="lbl accent" style="margin:16px 0 8px">${esc(g)}</div>${list.map(([k, x]) => `<div class="card" style="padding:12px 16px;margin-top:8px"><button type="button" class="row" style="width:100%;background:none;border:0;text-align:left;padding:0" data-act="w-toggle" data-w="${k}"><span class="lbl" style="width:90px">${fmtShort(k).toLowerCase()}</span><span class="grow"><span class="quote" style="font-size:14px">“${esc((x.text || x.ref).slice(0, 110))}${(x.text || '').length > 110 ? '…' : ''}”</span><br><span class="lbl">${esc(x.ref)} · ${esc((x.version || '').toLowerCase())}</span></span><span class="faint small">${(x.notes || []).length} notes ${open.has(k) ? '−' : '+'}</span></button>
    ${open.has(k) ? `<div class="private" style="margin-top:8px;padding-left:90px">${(x.notes || []).map((n) => `<div class="small" style="margin-top:4px"><span class="lbl">${fmtShort(n.date).toLowerCase()}</span> ${esc(n.text)}</div>`).join('') || '<span class="faint small">No notes.</span>'}</div>` : ''}</div>`).join('')}`).join('') || '<div class="empty">Past weeks show up here.</div>'}`;
}
