import { on, card } from '../ui.js';
import { update } from '../store.js';

let device = /android/i.test(navigator.userAgent) ? 'android' : 'iphone';
let deferred = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; });
on('inst-dev', (el) => { device = el.dataset.v; update(() => {}); });
on('inst-go', async () => { if (deferred) { deferred.prompt(); await deferred.userChoice; deferred = null; update((s) => (s.stats.installed = 1)); } else alert('Use the steps on this page: your browser will do it from its menu.'); });

export function render() {
  const steps = device === 'iphone'
    ? ['Open this page in <b>Safari</b>', 'Tap <b>Share</b> (the square with an arrow) at the bottom of the screen', 'Tap <b>Add to Home Screen</b>, then <b>Add</b>']
    : ['Open this page in <b>Chrome</b>', 'Tap the <b>⋮</b> menu at the top right', 'Tap <b>Install app</b> or <b>Add to Home screen</b>'];
  const installed = matchMedia('(display-mode: standalone)').matches;
  return `
  <div class="page-head"><div><span class="lbl">install</span><h1 style="margin-top:6px">Put MVP HQ on your home screen</h1><p>It opens full screen like an app, works offline, and syncs when you're online.</p></div></div>
  ${installed ? '<div class="notice" style="margin-bottom:16px">✓ You\'re using the installed app.</div>' : ''}
  ${card(`<div class="seg" style="margin-bottom:16px"><button type="button" class="${device === 'iphone' ? 'on' : ''}" data-act="inst-dev" data-v="iphone">iPhone</button><button type="button" class="${device === 'android' ? 'on' : ''}" data-act="inst-dev" data-v="android">Android</button></div>
    ${steps.map((s, i) => `<div class="list-row"><span class="num accent" style="width:26px">${i + 1}</span><span>${s}</span></div>`).join('')}
    ${device === 'android' ? '<button type="button" class="btn primary" style="margin-top:16px" data-act="inst-go">Install now</button>' : ''}`)}
  <p class="small muted" style="margin-top:16px">Offline: check-ins save on your phone and sync the next time you're online. You'll see a banner at the top while you're offline.</p>`;
}
