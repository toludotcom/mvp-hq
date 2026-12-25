import { store, update, save, replaceState, supabaseConfig, saveSupabaseConfig, clearSupabaseConfig, signOut, setPassword, wipeLocal, client, AREA_COLORS, makeArea, push } from './store.js';
import { esc, download, DAY_SHORT, uid } from './util.js';
import { S, P, areas } from './logic.js';
import { on, onInput, card, head, visionLead, toast } from './ui.js';

const LOOKS = [
  ['original', 'Original', 'dark, grid, amber · the startup look', '#111110', '#1A1A18', '#FFA344', '#EDEDEA', "'JetBrains Mono', monospace"],
  ['hunter', 'System', 'glowing blue panels · level-up gamer', '#04060E', 'rgba(12,22,48,.9)', '#4FA3FF', '#E6F0FF', "'Orbitron', monospace"],
  ['cosy', 'Cosy', 'cosy gamer · warm browns, café feel', '#F2E6D6', '#FBF4EA', '#A0643C', '#4A3426', "'Fredoka', sans-serif"],
  ['soft', 'Soft', 'neutral stone, mocha and sage', '#F3F0EA', '#FBFAF7', '#8A7560', '#34312C', "'Instrument Serif', serif"],
  ['pink', 'Pink', 'bold pink, playful, round', '#FFE9F2', '#FFFFFF', '#FF3D8B', '#4A1630', "'Fraunces', serif"],
  ['purple', 'Purple', 'deep violet with lilac glow', '#130C22', 'rgba(32,22,56,.95)', '#A78BFA', '#F1ECFF', "'Space Grotesk', sans-serif"],
];
const ACCENTS = [['', 'Theme default', 'conic-gradient(#FFA344 0 20%, #4FA3FF 0 40%, #A0643C 0 60%, #8A7560 0 80%, #A78BFA 0)'], ['ocean', 'Ocean', '#4FA3FF'], ['rose', 'Rose', '#FF6F9C'], ['emerald', 'Emerald', '#34D399'], ['red', 'Red', '#EF4444']];
const prof = (f, num) => (el, v) => { P()[f] = num ? Number(v) : v; save({ render: false }); };

on('set-theme', (el) => update((s) => { s.profile.theme = el.dataset.v; s.stats.themeChanged = (s.stats.themeChanged || 0) + 1; s.stats.themesTried = [...new Set([...(s.stats.themesTried || []), el.dataset.v])]; }));
on('set-accent', (el) => update((s) => { s.profile.accent = el.dataset.v; }));
on('set-voice', (el) => update((s) => { s.profile.visionVoice = el.dataset.v; }));
onInput('set-name', prof('name')); onInput('set-vision', prof('vision')); onInput('set-esv', prof('esvKey')); onInput('set-birthday', prof('birthday'));
on('set-sel', (el) => update((s) => { const f = el.dataset.f; s.profile[f] = el.dataset.num ? Number(el.value) : el.value; }));
on('set-rem', (el) => update((s) => { s.profile.reminders[el.dataset.f] = !s.profile.reminders[el.dataset.f]; if (s.profile.reminders[el.dataset.f] && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission(); }));
onInput('set-remtime', (el, v) => { P().reminders.checkinTime = v; save({ render: false }); });
on('tips-reset', () => update((s) => { s.profile.tips = {}; }));
on('set-filming', () => update((s) => { s.profile.filming = !s.profile.filming; if (s.profile.filming) s.stats.filmingUsed = (s.stats.filmingUsed || 0) + 1; }));
onInput('area-name', (el, v) => { const a = S().areas.find((x) => x.id === el.dataset.id); a.name = v; S().stats.areasEdited = 1; save({ render: false }); });
onInput('area-desc', (el, v) => { S().areas.find((x) => x.id === el.dataset.id).desc = v; save({ render: false }); });
on('area-color', (el) => update((s) => { const a = s.areas.find((x) => x.id === el.dataset.id); a.color = AREA_COLORS[(AREA_COLORS.indexOf(a.color) + 1) % AREA_COLORS.length]; s.stats.areasEdited = 1; }));
on('area-move', (el) => update((s) => { const i = s.areas.findIndex((x) => x.id === el.dataset.id), j = i + Number(el.dataset.v); if (j < 0 || j >= s.areas.length) return; [s.areas[i], s.areas[j]] = [s.areas[j], s.areas[i]]; }));
on('area-archive', (el) => { if (!confirm('Archive this area? Its history stays; it just stops showing.')) return; update((s) => { s.areas.find((x) => x.id === el.dataset.id).archived = true; }); });
on('area-restore', (el) => update((s) => { s.areas.find((x) => x.id === el.dataset.id).archived = false; }));
on('area-add', () => { if (areas().length >= 8) return toast('!', 'areas', 'Max 8 areas. Archive one first.'); update((s) => { s.areas.push(makeArea({ name: 'New area', color: AREA_COLORS[s.areas.length % AREA_COLORS.length] })); s.stats.areasAdded = (s.stats.areasAdded || 0) + 1; }); });
on('backup', () => { update((s) => (s.stats.backups = (s.stats.backups || 0) + 1), { render: false }); download(`mvp-hq-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(S(), null, 2)); });
on('restore', () => document.getElementById('restore-file').click());
on('restore-file', async (el) => { const f = el.files?.[0]; if (!f) return; try { const data = JSON.parse(await f.text()); if (!data.profile || !data.checkins) throw new Error('not a backup'); if (!confirm('Replace everything here with this backup?')) return; data.updatedAt = Date.now(); replaceState(data); toast('⤒', 'restored', 'Your backup is back in place.'); } catch { alert("That file doesn't look like an MVP HQ backup."); } });
on('sync-save', () => { const u = document.getElementById('sb-url').value, k = document.getElementById('sb-key').value; if (!u || !k) return; if (/service_role|sb_secret_/.test(k)) return alert("That's the secret key. Use the publishable (anon) key instead."); saveSupabaseConfig(u, k); location.reload(); });
on('sync-forget', () => { if (!confirm('Stop syncing on this device? Your data stays here and in Supabase.')) return; clearSupabaseConfig(); location.reload(); });
on('sync-now', () => push());
on('signout', async () => { await signOut(); });
on('set-pw', async () => {
  const a = document.getElementById('pw-new'), b = document.getElementById('pw-again'), m = document.getElementById('pw-msg');
  const say = (t, bad) => { m.innerHTML = bad ? `<span class="bad">${t}</span>` : t; };
  if (!a.value || a.value.length < 8) return say('Use at least 8 characters.', true);
  if (a.value !== b.value) return say("Those two don't match.", true);
  say('Saving…'); const err = await setPassword(a.value);
  if (err) return say(esc(err), true);
  a.value = b.value = ''; say('Password saved. Use it with your email to sign in on any device.');
});
on('wipe', async () => {
  const typed = prompt('This deletes all your data on this device' + (store.sync.user ? ' and in your Supabase account' : '') + '. Type DELETE to confirm.');
  if (typed !== 'DELETE') return;
  if (store.sync.user) await client().from('mvp_data').delete().eq('user_id', store.sync.user.id);
  wipeLocal(); location.reload();
});

function mini([id, name, , bg, surf, acc, text, font]) {
  return `<div class="mini" style="background:${bg};color:${text};font-family:${font}"><div style="font-size:11px;font-weight:700">${id === 'hunter' ? 'Welcome back, Player' : id === 'cosy' ? 'Hi, welcome home' : id === 'pink' ? 'Hi, welcome back ♡' : 'Good evening'}</div>
    <div style="background:${id === 'pink' ? acc : surf};border-radius:6px;padding:6px;display:flex;justify-content:space-between;align-items:center;${id === 'hunter' ? 'border:1px solid ' + acc + ';box-shadow:0 0 8px ' + acc + '55' : ''}"><span style="font-size:10px;${id === 'pink' ? 'color:#fff' : ''}">v1.0 · Foundation</span><b style="color:${id === 'pink' ? '#fff' : acc};font-size:14px">70</b></div>
    <div style="display:flex;gap:3px;align-items:flex-end;height:22px">${[60, 30, 80, 70, 90, 75, 40].map((h) => `<i style="flex:1;height:${h}%;background:${acc};border-radius:2px;opacity:.85"></i>`).join('')}</div></div>`;
}

export function render() {
  const p = P(); const cfg = supabaseConfig(); const s = store.sync; const all = S().areas;
  const row = (title, sub, right) => `<div class="list-row wrap" style="padding:14px 0"><div class="grow" style="flex:1 1 240px"><b>${title}</b><div class="small muted">${sub}</div></div>${right}</div>`;
  const sw = (on, act, f) => `<button type="button" class="switch ${on ? 'on' : ''}" data-act="${act}" ${f ? `data-f="${f}"` : ''} aria-pressed="${on}"></button>`;
  return `
  <div class="page-head"><div><span class="lbl">settings</span><h1 style="margin-top:6px">Settings</h1><p>your account, look, sync and backups</p></div></div>
  <div class="col" style="gap:16px">
  ${card(`${head('Account')}${row('Signed in', s.user ? `${esc(s.user.email)} · only you can sign in` : 'Not signed in · this copy saves in this browser only', s.user ? '<button type="button" class="btn sm" data-act="signout">Sign out</button>' : '')}${s.user ? row('Password', 'set or change it · signed in with a link? set one here so you can use email + password', `<div class="row wrap" style="gap:8px"><input class="input" style="width:180px" id="pw-new" type="password" autocomplete="new-password" placeholder="new password"><input class="input" style="width:180px" id="pw-again" type="password" autocomplete="new-password" placeholder="type it again"><button type="button" class="btn sm primary" data-act="set-pw">Save password</button></div><div class="small muted" id="pw-msg" style="margin-top:6px"></div>`) : ''}
    ${row('Your name', 'Used in "Good evening, ___"', `<input class="input" style="width:200px" value="${esc(p.name)}" data-in="set-name">`)}`)}
  ${card(`${head('Appearance', 'pick a look and an accent colour · changes the whole app, phone included', '<span class="small ok">✓ Saved automatically · follows you to every device</span>')}
    <div class="grid3">${LOOKS.map((l) => `<button type="button" class="theme-card ${p.theme === l[0] ? 'on' : ''}" data-act="set-theme" data-v="${l[0]}">${mini(l)}<div class="row between" style="margin-top:8px"><b class="small">${l[1]}</b>${p.theme === l[0] ? '<span class="accent">✓</span>' : ''}</div><div class="tiny muted">${l[2]}</div></button>`).join('')}</div>
    <div class="row wrap" style="margin-top:16px;gap:8px"><span class="lbl">accent colour</span>${ACCENTS.map(([id, n, c]) => `<button type="button" class="chip ${p.accent === id ? 'on' : ''}" data-act="set-accent" data-v="${id}"><span class="dot" style="background:${c}"></span>${n}</button>`).join('')}</div>`)}
  ${card(`${head('Vision', "who you're becoming · one line, shown under the greeting on HQ · stays across seasons")}
    <div class="row wrap"><span class="lbl">show it as</span><div class="seg">${[['i', 'I am becoming'], ['you', 'You are becoming']].map(([v, l]) => `<button type="button" class="${(p.visionVoice || 'i') === v ? 'on' : ''}" data-act="set-voice" data-v="${v}">${l}</button>`).join('')}</div></div>
    <div class="row" style="margin-top:10px"><span class="faint small" style="white-space:nowrap">${visionLead()}</span><input class="input" value="${esc(p.vision)}" placeholder="someone who builds, creates and serves, and keeps showing up." data-in="set-vision"></div>`)}
  ${card(`${head('Sync', s.mode === 'cloud' ? (s.user ? 'on · your data lives in your own Supabase project' : 'set up · sign in to sync') : 'off · data is saved in this browser only')}
    ${cfg ? `<div class="kv small"><span class="lbl">project</span><span style="overflow-wrap:anywhere">${esc(cfg.url)}</span><span class="lbl">status</span><span>${esc(s.status)}${s.error ? ' · ' + esc(s.error) : ''}</span><span class="lbl">who can see it</span><span>only your login · row-level security</span></div>
      <div class="row" style="margin-top:12px"><button type="button" class="btn sm" data-act="sync-now">Sync now</button>${cfg.fromFile ? '' : '<button type="button" class="btn sm ghost" data-act="sync-forget">Stop syncing on this device</button>'}</div>`
    : `<p class="small muted" style="margin-top:0">Connect your own free Supabase project to get a login and sync between your phone and laptop. The setup guide in the README walks you through it.</p>
      <div class="grid2"><input class="input" id="sb-url" placeholder="Project URL · https://xxxx.supabase.co"><input class="input" id="sb-key" placeholder="Publishable (anon) key"></div><button type="button" class="btn sm" style="margin-top:10px" data-act="sync-save">Connect</button>`}`)}
  ${card(`${head('Areas of life', 'rename, recolour, reorder · past data stays linked · 3 to 8 areas', '<button type="button" class="link" data-act="area-add">+ add area</button>')}
    ${all.filter((x) => !x.archived).map((x, i, arr) => `<div class="list-row wrap"><button type="button" title="Change colour" data-act="area-color" data-id="${x.id}" style="width:24px;height:24px;border-radius:7px;border:0;background:${x.color}"></button><input class="input" style="width:160px;padding:6px 10px" value="${esc(x.name)}" data-in="area-name" data-id="${x.id}"><input class="input small" style="flex:1 1 200px;padding:6px 10px" value="${esc(x.desc)}" placeholder="what this area covers" data-in="area-desc" data-id="${x.id}">
      <span class="row" style="gap:4px"><button type="button" class="btn sm ghost" data-act="area-move" data-id="${x.id}" data-v="-1" ${i === 0 ? 'disabled' : ''}>↑</button><button type="button" class="btn sm ghost" data-act="area-move" data-id="${x.id}" data-v="1" ${i === arr.length - 1 ? 'disabled' : ''}>↓</button><button type="button" class="link faint" data-act="area-archive" data-id="${x.id}">archive</button></span></div>`).join('')}
    ${all.some((x) => x.archived) ? `<div class="tiny faint" style="margin-top:10px">archived: ${all.filter((x) => x.archived).map((x) => `${esc(x.name)} <button type="button" class="link" data-act="area-restore" data-id="${x.id}">restore</button>`).join(' · ')}</div>` : ''}`)}
  ${card(`${head('Reminders', 'all off until you switch them on')}
    <p class="tiny faint" style="margin-top:-6px">Reminders show as a nudge on HQ, and as a notification on this device while the app is open or installed. Phone push when the app is closed comes in a later version.</p>
    ${row('Daily check-in', `around <input class="input" type="time" style="width:110px;display:inline-block;padding:4px 8px" value="${p.reminders.checkinTime || '20:00'}" data-in="set-remtime">`, sw(p.reminders.checkin, 'set-rem', 'checkin'))}
    ${row('Sunday review', 'on your review day', sw(p.reminders.review, 'set-rem', 'review'))}
    ${row('Monday Word', 'pick this week’s scripture', sw(p.reminders.word, 'set-rem', 'word'))}`)}
  ${card(`${row('Bible version', 'fills in the verse when you type a reference · or paste any version yourself', `<select class="input" style="width:120px" data-ch="set-sel" data-f="bible">${['ESV', 'KJV', 'WEB', 'NKJV', 'NIV', 'NLT', 'Other'].map((v) => `<option ${p.bible === v ? 'selected' : ''}>${v}</option>`).join('')}</select>`)}
    ${p.bible === 'ESV' ? row('ESV key', 'free from api.esv.org · personal, non-commercial use', `<input class="input" style="width:260px" type="password" autocomplete="off" value="${esc(p.esvKey)}" placeholder="paste your ESV API key" data-in="set-esv">`) : ''}
    ${row('Filming mode', 'blurs wins, notes and one-offs so you can record your screen', sw(p.filming, 'set-filming'))}
    ${row('Install on your phone', 'opens full screen like an app, works offline', '<a class="btn sm" href="#/install">Show me how</a>')}
    ${row('Tips', 'the short explainer cards on Goals, Plan your week and Today', '<button type="button" class="btn sm" data-act="tips-reset">Show tips again</button>')}
    ${row('Default check-in', 'Quick (1 min) or Full (5 min)', `<select class="input" style="width:120px" data-ch="set-sel" data-f="defaultMode"><option value="full" ${p.defaultMode === 'full' ? 'selected' : ''}>Full</option><option value="quick" ${p.defaultMode === 'quick' ? 'selected' : ''}>Quick</option></select>`)}
    ${row('Week starts on', 'sprints run from this day', `<select class="input" style="width:120px" data-ch="set-sel" data-f="weekStart" data-num="1"><option value="0" ${p.weekStart === 0 ? 'selected' : ''}>Monday</option><option value="6" ${p.weekStart === 6 ? 'selected' : ''}>Sunday</option></select>`)}
    ${row('Rest day', "misses on this day never count", `<select class="input" style="width:120px" data-ch="set-sel" data-f="restDay" data-num="1">${DAY_SHORT.map((d, i) => `<option value="${i}" ${Number(p.restDay) === i ? 'selected' : ''}>${d}</option>`).join('')}</select>`)}
    ${row('Birthday', 'optional · only used for a secret milestone', `<input class="input" type="date" style="width:170px" value="${esc(p.birthday)}" data-in="set-birthday">`)}`)}
  ${card(`${row('Back up your data', 'downloads everything as one file. Keep it somewhere safe.', '<button type="button" class="btn sm" data-act="backup">Download backup</button>')}
    ${row('Restore from a backup', 'replaces what is here with the file you pick', '<button type="button" class="btn sm" data-act="restore">Choose file</button><input type="file" id="restore-file" accept="application/json,.json" class="hidden" data-ch="restore-file">')}
    ${row('Delete all data', 'cannot be undone · download a backup first', '<button type="button" class="btn sm danger" data-act="wipe">Delete everything</button>')}`)}
  </div>`;
}
