import { store, signIn, magicLink } from '../store.js';
import { on } from '../ui.js';
import { esc } from '../util.js';

let msg = '', busy = false;
const redraw = () => { document.getElementById('login-msg').innerHTML = msg; document.getElementById('login-btn').textContent = busy ? 'Signing in…' : 'Sign in'; };
on('login', async () => {
  const email = document.getElementById('li-email').value.trim(), pw = document.getElementById('li-pw').value;
  if (!email || !pw) { msg = 'Enter your email and password.'; return redraw(); }
  busy = true; msg = ''; redraw();
  const err = await signIn(email, pw); busy = false;
  msg = err ? `<span class="bad">${esc(err === 'Invalid login credentials' ? "That email and password don't match." : err)}</span>` : ''; redraw();
});
on('magic', async () => {
  const email = document.getElementById('li-email').value.trim(); if (!email) { msg = 'Enter your email first.'; return redraw(); }
  const err = await magicLink(email); msg = err ? `<span class="bad">${esc(err)}</span>` : '<span class="ok">Check your email for a sign-in link.</span>'; redraw();
});

export function render() {
  return `<div class="login">
    <div class="left"><div class="row" style="margin-bottom:28px"><div style="width:34px;height:34px;border-radius:9px;background:var(--accent);color:var(--on-accent);display:grid;place-items:center;font-weight:700">▲</div><b class="num">MVP HQ</b></div>
      <span class="lbl">// minimum viable person</span><h1 style="margin-top:10px">Run your life<br>like a <span class="accent">startup_</span></h1>
      <p class="muted" style="max-width:420px">Ship fast, review weekly, iterate. A few areas of life, one small habit each, reset every season.</p></div>
    <div class="right"><form class="card" style="width:100%;max-width:400px;padding:28px" onsubmit="return false">
      <span class="lbl accent">sign in</span><h2 style="font-size:24px;margin:6px 0 4px">Welcome back</h2><p class="small muted" style="margin:0 0 18px">Your tracker syncs across your phone and laptop.</p>
      <label class="field"><span class="lbl">email</span><input class="input" id="li-email" type="email" autocomplete="username" data-enter="login"></label>
      <label class="field" style="margin-top:12px"><span class="lbl">password</span><input class="input" id="li-pw" type="password" autocomplete="current-password" data-enter="login"></label>
      <button type="button" class="btn primary" id="login-btn" style="width:100%;margin-top:18px;height:46px" data-act="login">Sign in</button>
      <button type="button" class="btn ghost" style="width:100%;margin-top:10px" data-act="magic">Email me a sign-in link instead</button>
      <div id="login-msg" class="small" style="margin-top:12px;min-height:20px">${msg}</div>
      <div class="tiny faint" style="margin-top:8px"><span class="sync-dot"></span> Private by design. Only the owner can sign in; new sign-ups are switched off.</div>
      ${store.sync.error ? `<div class="tiny bad" style="margin-top:8px">${esc(store.sync.error)}</div>` : ''}
    </form></div></div>`;
}
