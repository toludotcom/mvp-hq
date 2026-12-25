// Holds all your data. Saves to this device straight away, and to Supabase when sync is on.
import { uid, today } from './util.js';

const LOCAL_KEY = 'mvp-hq-data-v1';
const SYNC_KEY = 'mvp-hq-supabase';
const listeners = new Set();
export const store = { state: null, sync: { mode: 'local', status: 'off', user: null, error: '' } };

export const AREA_COLORS = ['#FFA344', '#C4A1FF', '#7CB4FF', '#5EDB8F', '#F5D04C', '#FF8FC8', '#5CD6D6', '#FF7B72', '#B8F28C', '#D9D9D2'];

// Suggestions shown in first-time setup (all editable).
export const SUGGESTED_AREAS = [
  { name: 'Ventures', desc: 'BLYSS, apps, content. Ship in public.', color: '#FFA344', habit: '1 focused hour on BLYSS or content', mode: 'daily' },
  { name: 'Creativity', desc: 'Harp or piano, drawing, newsletter or book writing.', color: '#C4A1FF', habit: '20 min harp, piano or drawing', mode: 'weekly', target: 3 },
  { name: 'Curiosity', desc: 'Reading (mostly fiction, for joy), research, languages.', color: '#7CB4FF', habit: '15 min reading or German', mode: 'daily' },
  { name: 'Health', desc: 'Gym, movement, sleep, food.', color: '#5EDB8F', habit: 'Gym session', mode: 'days', days: [1, 0, 1, 0, 1, 0, 0] },
  { name: 'Soul', desc: 'Word, prayer, fellowship.', color: '#F5D04C', habit: 'Bible + prayer', mode: 'daily' },
  { name: 'Relationships', desc: 'Family, friends, community.', color: '#FF8FC8', habit: 'Reach out to one person', mode: 'weekly', target: 2 },
  { name: 'Service', desc: 'Serving, giving, helping.', color: '#5CD6D6', habit: 'One act of service', mode: 'weekly', target: 2 },
];

export function blankState() {
  return {
    v: 1,
    profile: { name: '', vision: '', visionVoice: 'i', weekStart: 0, restDay: 6, bible: 'ESV', esvKey: '', defaultMode: 'full', theme: 'original', accent: '', filming: false, birthday: '', reminders: { checkin: false, review: false, word: false, checkinTime: '20:00' }, setupDone: false, collapsed: false },
    areas: [], seasons: [], habits: [], checkins: {}, oneoffs: [], goals: [], ideas: [], reviews: {}, words: {},
    unlocks: {}, stats: { backups: 0, themesTried: ['original'], themeChanged: 0, areasAdded: 0, areasEdited: 0, filmingUsed: 0, installed: 0, remindersSet: 0, habitsAdded: 0, habitsCarried: 0, habitsKilled: 0, habitsPivoted: 0 },
    createdAt: Date.now(), updatedAt: Date.now(),
  };
}

export function makeArea(a) { return { id: uid(), name: a.name, desc: a.desc || '', color: a.color, archived: false }; }
export function makeHabit(h) { return { id: uid(), name: h.name, areaId: h.areaId, mode: h.mode || 'daily', days: h.days || [1, 1, 1, 1, 1, 0, 0], target: h.target || 3, goalId: h.goalId || '', setup: h.setup || '', status: 'active', level: 'active', created: today(), seasons: h.seasons || [] }; }

// ---- local save ----
function readLocal() { try { const raw = localStorage.getItem(LOCAL_KEY); return raw ? JSON.parse(raw) : null; } catch { return null; } }
function writeLocal() { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(store.state)); } catch (e) { console.warn('Could not save on this device', e); } }

export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
const emit = () => listeners.forEach((fn) => fn());

let pushTimer = null;
export function save({ render = true } = {}) {
  if (!store.state) return;
  store.state.updatedAt = Date.now();
  writeLocal();
  if (store.sync.mode === 'cloud' && store.sync.user) { clearTimeout(pushTimer); store.sync.status = 'saving'; pushTimer = setTimeout(push, 1200); }
  if (render) emit();
}
export function update(fn, opts) { fn(store.state); save(opts); }
export function replaceState(next) { store.state = next; save(); }

// ---- Supabase ----
let sb = null;
export function supabaseConfig() {
  const c = window.MVP_CONFIG || {};
  let saved = null; try { saved = JSON.parse(localStorage.getItem(SYNC_KEY) || 'null'); } catch {}
  const url = (c.supabaseUrl || saved?.url || '').trim(), key = (c.supabaseKey || saved?.key || '').trim();
  return url && key ? { url, key, fromFile: !!c.supabaseUrl } : null;
}
export function saveSupabaseConfig(url, key) { localStorage.setItem(SYNC_KEY, JSON.stringify({ url: url.trim(), key: key.trim() })); }
export function clearSupabaseConfig() { localStorage.removeItem(SYNC_KEY); }
export const client = () => sb;

export async function initStore() {
  store.state = readLocal();
  const cfg = supabaseConfig();
  if (cfg && window.supabase?.createClient) {
    try {
      sb = window.supabase.createClient(cfg.url, cfg.key, { auth: { persistSession: true, autoRefreshToken: true } });
      store.sync.mode = 'cloud';
      const { data } = await sb.auth.getSession();
      store.sync.user = data.session?.user || null;
      sb.auth.onAuthStateChange((_e, session) => { const was = store.sync.user?.id; store.sync.user = session?.user || null; if (store.sync.user && store.sync.user.id !== was) pull().then(emit); else emit(); });
      if (store.sync.user) await pull();
    } catch (e) { store.sync.error = String(e.message || e); store.sync.status = 'error'; }
  } else if (cfg) { store.sync.mode = 'cloud'; store.sync.status = 'error'; store.sync.error = 'Could not load the sync library. Check your internet connection.'; }
  window.addEventListener('online', () => { if (store.sync.user) push(); emit(); });
  window.addEventListener('offline', emit);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && store.sync.user) pull().then(emit); });
}

export async function pull() {
  if (!sb || !store.sync.user || !navigator.onLine) return;
  store.sync.status = 'syncing';
  const { data, error } = await sb.from('mvp_data').select('data, updated_at').eq('user_id', store.sync.user.id).maybeSingle();
  if (error) { store.sync.status = 'error'; store.sync.error = error.message; return; }
  const remote = data?.data;
  if (remote && (!store.state || (remote.updatedAt || 0) > (store.state.updatedAt || 0))) { store.state = remote; writeLocal(); }
  else if (store.state && (!remote || (store.state.updatedAt || 0) > (remote.updatedAt || 0))) { await push(); return; }
  store.sync.status = 'synced'; store.sync.error = '';
}
export async function push() {
  if (!sb || !store.sync.user || !store.state) return;
  if (!navigator.onLine) { store.sync.status = 'offline'; emit(); return; }
  const { error } = await sb.from('mvp_data').upsert({ user_id: store.sync.user.id, data: store.state, updated_at: new Date().toISOString() });
  store.sync.status = error ? 'error' : 'synced'; store.sync.error = error ? error.message : '';
  emit();
}
export async function signIn(email, password) { const { error } = await sb.auth.signInWithPassword({ email, password }); return error?.message || ''; }
export async function magicLink(email) { const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.href.split('#')[0], shouldCreateUser: false } }); return error?.message || ''; }
export async function setPassword(password) { const { error } = await sb.auth.updateUser({ password }); return error?.message || ''; }
export async function signOut() { await sb?.auth.signOut(); store.sync.user = null; emit(); }
export function wipeLocal() { localStorage.removeItem(LOCAL_KEY); }
