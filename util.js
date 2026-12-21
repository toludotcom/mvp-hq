// Small helpers shared by every screen.
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
export const pad = (n) => String(n).padStart(2, '0');
export const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const today = () => keyOf(new Date());
export const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); };
export const diffDays = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 86400000); // b - a
export const dow = (k) => (parseKey(k).getDay() + 6) % 7; // 0 = Monday … 6 = Sunday
export const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const DAY_LETTER = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const fmtShort = (k) => { const d = parseKey(k); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; };
export const fmtLong = (k) => { const d = parseKey(k); return `${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d.getDay()]} ${d.getDate()} ${MONTHS_LONG[d.getMonth()]}`; };
export const fmtDow = (k) => DAY_SHORT[dow(k)];
export function weekStartOf(k, weekStart = 0) { // weekStart: 0 = Monday, 6 = Sunday
  const off = (dow(k) - weekStart + 7) % 7; return addDays(k, -off);
}
export const range = (a, b) => { const out = []; for (let k = a; k <= b; k = addDays(k, 1)) out.push(k); return out; };
export const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
export const pct = (x) => `${Math.round((x || 0) * 100)}%`;
export const sum = (arr) => arr.reduce((a, b) => a + (Number(b) || 0), 0);
export const avg = (arr) => { const v = arr.filter((x) => x != null && !Number.isNaN(Number(x))).map(Number); return v.length ? sum(v) / v.length : null; };
export const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
export const plural = (n, w, p) => `${n} ${n === 1 ? w : (p || w + 's')}`;
export function download(name, text) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export const ENERGY = ['', 'drained', 'low', 'meh', 'okay', 'good', 'strong', 'great'];
export const MOODS = ['Focused', 'Calm', 'Happy', 'Proud', 'Tired', 'Anxious', 'Overwhelmed'];
export const MISS = ['tired', 'no time', 'forgot', "didn't want to", 'other'];
