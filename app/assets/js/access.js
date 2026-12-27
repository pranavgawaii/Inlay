import {icon as supportIcon} from "./icons.js";
import {createProfile} from './profile.js?v=account5';
import {loadClerk, userId, currentUser, importBookmarks} from './session.js';
function enableStarCount(link) {
  const tip = link?.querySelector('.star-tip');
  if (!tip) return;
  const repo = new URL(link.href);
  if (repo.origin !== 'https://github.com' || !/^\/[\w.-]+\/[\w.-]+$/.test(repo.pathname)) return;
  const key = 'inlay-stars:' + repo.pathname;
  let nextCheck = 0;
  function show(count) {
    const value = count.toLocaleString('en-US');
    if (!count) {
      delete tip.dataset.stars;
      link.setAttribute('aria-label', 'Give Inlay a star on GitHub');
      return;
    }
    tip.dataset.stars = value;
    link.setAttribute('aria-label', 'Give Inlay a star on GitHub, ' + value + (count === 1 ? ' star' : ' stars'));
  }
  async function refresh() {
    if (Date.now() < nextCheck) return;
    nextCheck = Date.now() + 120000;
    try {
      const cached = JSON.parse(sessionStorage.getItem(key));
      if (cached?.until > Date.now() && Number.isSafeInteger(cached.count) && cached.count >= 0) {
        nextCheck = cached.until;
        return show(cached.count);
      }
    } catch { /* Storage is optional. */ }
    try {
      const res = await fetch('https://api.github.com/repos' + repo.pathname, {
        credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(5000)
      });
      if (!res.ok) return;
      const {stargazers_count: count} = await res.json();
      if (!Number.isSafeInteger(count) || count < 0) return;
      show(count);
      sessionStorage.setItem(key, JSON.stringify({count, until: nextCheck}));
    } catch { /* Keep the link usable before launch or when offline. */ }
  }
  let timer;
  function update() {
    clearTimeout(timer);
    if (document.hidden || !link.matches(':hover, :focus-visible')) return;
    refresh();
    timer = setTimeout(update, Math.max(1000, nextCheck - Date.now()));
  }
  for (const event of ['pointerenter', 'pointerleave', 'focus', 'blur']) {
    link.addEventListener(event, update);
  }
  document.addEventListener('visibilitychange', update);
}
enableStarCount(document.querySelector('.github-link'));

const dialog = document.createElement("dialog");
dialog.id = "access";
dialog.setAttribute("aria-labelledby", "access-title");
dialog.setAttribute("aria-describedby", "access-reason");
dialog.innerHTML = `
<button class="access-close" aria-label="Close sign-in">×</button>
<img src="/assets/mark.svg" width="38" height="38" alt="">
<h2 id="access-title">Sign in to Inlay</h2>
<p id="access-reason"></p>
<button data-provider="Google"><svg viewBox="0 0 24 24" aria-hidden="true" style="stroke:none"><path fill="#4285f4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.74 3.27-8.09Z"/><path fill="#34a853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"/><path fill="#fbbc05" d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9Z"/><path fill="#ea4335" d="M12 5.36c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.54 10.54 0 0 0 12 1a11 11 0 0 0-9.82 6.05l3.66 2.84A6.49 6.49 0 0 1 12 5.36Z"/></svg>Continue with Google</button>
<button data-provider="GitHub">Continue with GitHub</button>
<small role="status"></small>
<a href="/privacy/">Privacy policy</a>`;
dialog.querySelector('[data-provider="GitHub"]').prepend(document.querySelector('.github-link svg').cloneNode(true));
document.body.append(dialog);
const note = dialog.querySelector("small");
const signIn = document.querySelector('[data-sign-in]');
const renderProfile = createProfile(signIn);
const providers = dialog.querySelectorAll('[data-provider]');
let destination;
let busy = false;
function promptAccess(action, link) {
  destination = link || location.href;
  dialog.querySelector("#access-reason").textContent = action;
  note.textContent = "New here? Your first sign-in creates your account.";
  if (!dialog.open) dialog.showModal();
}
function syncAccount() {
  const id = userId();
  if (id) importBookmarks().catch(()=>syncWarning('Could not import previous saves. Reload to retry.'));
  renderProfile(id ? window.Clerk.user : null);
  if (id && dialog.open) dialog.close();
  window.dispatchEvent(new Event('inlay:account'));
}
function resetButtons() {
  busy = false;
  for (const button of providers) button.disabled = false;
}
dialog.querySelector(".access-close").onclick = () => dialog.close();
dialog.onclick = async (event) => {
  const provider = event.target.closest("[data-provider]")?.dataset.provider;
  if (!provider || busy) return;
  busy = true;
  for (const button of providers) button.disabled = true;
  note.textContent = 'Connecting to ' + provider + '…';
  try {
    const clerk = await loadClerk();
    if (userId()) return syncAccount();
    if (!dialog.open) return;
    const returnUrl = new URL(destination, location.origin);
    if (returnUrl.origin !== location.origin) throw new Error();
    try { sessionStorage.setItem('inlay-return',returnUrl.href); } catch { /* Redirect URL still works. */ }
    await clerk.client.signIn.authenticateWithRedirect({
      strategy: provider === 'Google' ? 'oauth_google' : 'oauth_github',
      redirectUrl: location.origin + '/auth/callback/',
      redirectUrlComplete: returnUrl.href,
    });
  } catch {
    note.textContent = 'Could not connect to ' + provider + '. Check your connection and try again.';
  } finally { resetButtons(); }
};
window.addEventListener('pageshow', event => {
  if (event.persisted) { resetButtons(); dialog.close(); syncAccount(); }
});
window.addEventListener('storage',e=>{
  if(e.key?.startsWith('inlay-saved:')) syncAccount();
});
const soundToggle = document.querySelector('#sound-toggle');
const effects = new Map();
let soundEnabled = true;
try {
  soundEnabled = localStorage.getItem('inlay-sound') !== 'off';
} catch {}

const previewEffects = new Map([
  ['poppy-vale', ['poppy', .95]], ['snowdrift', ['snow', .95]],
  ['potterhead', ['hat', .55]], ['particle-wordmark', ['dots', .52]],
  ['sign-in', ['roll', .16]], ['pool', ['pool', .52]], ['folder', ['folder', .43]]
]);
const playing = new Set();
let tickContext;
function prepareAudio() {
  const Engine = window.AudioContext || window.webkitAudioContext;
  if (!soundEnabled || !Engine || document.hidden) return;
  try {
    tickContext ??= new Engine();
    if (tickContext.state !== 'running' && navigator.userActivation?.isActive !== false)
      void tickContext.resume().catch(() => {});
  } catch { return; }
  const names = ['click'];
  const current = previewEffects.get(document.body.dataset.component);
  if (current) names.push(current[0]);
  if (document.querySelector('#groups'))
    for (const [name] of previewEffects.values()) names.push(name);
  for (const name of names) {
    if (effects.has(name)) continue;
    effects.set(name, fetch('/assets/audio/' + name + '.wav')
      .then(response => response.arrayBuffer())
      .then(bytes => tickContext.decodeAudioData(bytes))
      .catch(() => { effects.delete(name); return null; }));
  }
}
function silence() {
  for (const source of playing) {
    if (source.pause) source.pause();
    else source.stop();
  }
  playing.clear();
}
function playEffect(name, volume) {
  if (!soundEnabled || document.hidden) return;
  prepareAudio();
  const audio = tickContext;
  const pending = effects.get(name);
  if (pending && audio?.state !== 'closed') {
    const start = performance.now();
    pending.then(buffer => {
      if (!soundEnabled || document.hidden || performance.now() - start > 350) return;
      if (!buffer || audio.state !== 'running') return playClip(name, volume);
      const source = audio.createBufferSource();
      const gain = audio.createGain();
      source.buffer = buffer;
      gain.gain.value = volume;
      source.connect(gain).connect(audio.destination);
      playing.add(source);
      source.onended = () => playing.delete(source);
      source.start();
    });
  } else playClip(name, volume);
}
function playClip(name, volume) {
  const clip = new Audio('/assets/audio/' + name + '.wav');
  clip.volume = volume;
  playing.add(clip);
  clip.onended = () => playing.delete(clip);
  clip.play().catch(() => playing.delete(clip));
}
for (const type of ['pointerdown', 'keydown', 'touchend'])
  document.addEventListener(type, prepareAudio, {capture:true, passive:true});

// Clipboard controls play their cue only after a successful write.
document.addEventListener('click', event => {
  const control = event.target.closest?.('button, summary');
  if (!event.isTrusted || !control || control.matches(
    '#sound-toggle, [data-source], [data-copy], [data-prompt], [id^="copy-"], :disabled, [aria-disabled="true"]'
  )) return;
  playEffect('click', .22);

}, true);
document.addEventListener('change', event => {
  if (event.isTrusted && event.target.matches('select')) playEffect('click', .22);
});

function showSoundPreference() {
  if (!soundEnabled) silence();
  else prepareAudio();
  if (!soundToggle) return;
  soundToggle.setAttribute('aria-pressed', String(soundEnabled));
  soundToggle.title = soundEnabled ? 'Mute sounds' : 'Enable sounds';
}
if (soundToggle) document.body.append(soundToggle);
showSoundPreference();
soundToggle?.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  try { localStorage.setItem('inlay-sound', soundEnabled ? 'on' : 'off'); } catch {}
  showSoundPreference();
  if (soundEnabled) playEffect('click', .22);
});
window.addEventListener('storage', event => {
  if (event.key !== 'inlay-sound') return;
  soundEnabled = event.newValue === 'on';
  showSoundPreference();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) silence();
  else prepareAudio();
});
function playToolTick(index) {
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!AudioEngine || !Number.isSafeInteger(index) || index < 0) return;
  const audio = tickContext ??= new AudioEngine();
  if (audio.state === 'suspended') {
    if (!navigator.userActivation?.hasBeenActive) return;
    void audio.resume().catch(() => {});
  }
  const now = audio.currentTime;
  const tone = audio.createOscillator();
  const gain = audio.createGain();
  tone.frequency.value = 520 * 2 ** ((index % 5) / 12);
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(.045, now + .003);
  gain.gain.exponentialRampToValueAtTime(.0001, now + .075);
  tone.connect(gain).connect(audio.destination);
  playing.add(tone);
  tone.onended = () => playing.delete(tone);
  tone.start(now);
  tone.stop(now + .075);
}

const lastPreviewSound = new WeakMap();
window.addEventListener('message', event => {
  if (!soundEnabled || document.hidden || event.origin !== 'null' ||
      !['inlay-hover', 'inlay-click'].includes(event.data?.type)) return;
  const frame = [...document.querySelectorAll('#groups iframe, #detail-frame')]
    .find(frame => frame.contentWindow === event.source);
  if (!frame || frame.closest('[hidden]')) return;
  if (event.data.type === 'inlay-click') return playEffect('click', .22);
  const url = new URL(frame.src);
  const component = url.searchParams.get('id') || url.pathname.split('/')[2];
  const now = performance.now();
  if (now - (lastPreviewSound.get(frame) ?? -Infinity) < (component === 'tool-stack' ? 32 : 90)) return;
  lastPreviewSound.set(frame, now);
  const effect = previewEffects.get(component);
  if (effect) playEffect(...effect);
  if (component === 'tool-stack') playToolTick(event.data.index);
});

const actions = [
  ['[data-download^="/assets/fonts/"]', 'download this font kit'],
  ['[data-download]', 'download this component'],
  ['#saved, a[href^="/components/?saved"]', 'open your saved collection'],
  ['#save-item, .favorite', 'save this component'],
  ['#copy-source, [data-source]', 'copy component code'],
  ['#copy-agent, #copy-example', 'copy this prompt'],
  ['#copy-command, [data-copy="demo-command"], [data-copy="skill-command"]', 'copy this install command'],
  ['[data-copy]', 'copy font CSS'],
  ['#share-component', 'copy this link'],
  ['[data-sign-in]', 'copy and save components']
];
document.addEventListener('click', e => {
  const button = e.target.closest('a,button');
  const action = button && actions.find(([selector]) => button.matches(selector));
  if (!action) return;
  if (userId()) {
    const path = button.dataset.download;
    if (path && /^\/(?:react\/[a-z0-9-]+\.tsx|assets\/fonts\/[a-z0-9-]+\.zip)$/.test(path)) {
      const link = document.createElement('a');
      link.href = path;
      link.download = path.split('/').pop();
      link.click();
      document.dispatchEvent(new Event("inlay-download"));
    }
    return;
  }
  e.preventDefault();
  e.stopImmediatePropagation();
  promptAccess('Sign in to ' + action[1] + '.',button.matches('a[href^="/components/?saved"]') ? button.href : null);
}, true);
const savedPage = location.pathname === '/components/' && new URLSearchParams(location.search).has('saved');
loadClerk().then(clerk => {
  clerk.addListener(syncAccount);
  syncAccount();
}).catch(() => {
  if (dialog.open) note.textContent = 'Sign-in is unavailable. Choose a provider to retry.';
}).finally(() => {
  if (signIn) signIn.hidden = false;
  if (savedPage && !userId()) promptAccess('Sign in to open your saved collection.');
});
const copyNotice = document.createElement('output');
copyNotice.id = 'copy-notice';
copyNotice.setAttribute('role', 'status');
document.body.append(copyNotice);
const copyTimers = new WeakMap();
document.addEventListener('inlay-copied', event => {
  playEffect('click', .22);
  const button = event.target;
  copyNotice.textContent = event.detail;
  clearTimeout(copyTimers.get(button));
  button.dataset.copied = '✓ Copied';
  copyTimers.set(button, setTimeout(() => {
    delete button.dataset.copied;
    if (copyNotice.textContent === event.detail) copyNotice.textContent = '';
  }, 1500));
});

function syncWarning(text) {
  let notice = document.querySelector('#sync-warning');
  if (!notice) {
    notice = document.createElement('p');
    notice.id='sync-warning';
    notice.setAttribute('role','status');
    document.querySelector('main')?.prepend(notice);
  }
  notice.textContent=text;
}
async function refreshAccount() {
  const user=currentUser();
  if (!user) return;
  try {
    await user.reload();
    syncAccount();
  } catch {
    syncWarning('Could not refresh your account. Check your connection and reload.');
  }
}
document.addEventListener('visibilitychange',()=>{if (!document.hidden) refreshAccount()});
window.addEventListener('pageshow',e=>{if(e.persisted) refreshAccount()});

// A single optional invitation after one minute of visible browsing.
function setupSupport(panel) {
  if (!panel?.showPopover) return;
  for (const el of document.querySelectorAll("[data-support-icon]")) el.prepend(supportIcon(el.dataset.supportIcon));
  const cup = document.querySelector('#support-toggle');
  const footerLink = document.querySelector('footer a[href^="https://buymeacoffee.com/"]:not(#support-link)');
  const seen = 'inlay-support-seen';
  const time = 'inlay-support-seconds';
  let interval;
  let lastInput = Date.now();
  const active = () => { lastInput = Date.now(); };
  function remember() {
    clearInterval(interval);
    try { localStorage.setItem(seen, '1'); sessionStorage.removeItem(time); } catch {}
  }
  panel.addEventListener('beforetoggle', event => {
    if (event.newState === 'open') remember();
  });
  footerLink?.addEventListener('click', remember);
  document.body.append(cup, panel);
  if (/^\/(account|privacy|auth)(\/|$)/.test(location.pathname)) return;
  try {
    if (localStorage.getItem(seen)) return;
    for (const event of ["pointerdown","keydown","scroll","visibilitychange","inlay-copied"])
      document.addEventListener(event, active, {passive:true});
    let seconds = Number(sessionStorage.getItem(time)) || 0;
    interval = setInterval(() => {
      if (document.hidden) return;
      try {
        if (localStorage.getItem(seen)) return clearInterval(interval);
        if (seconds < 60) sessionStorage.setItem(time, String(++seconds));
        if (seconds < 60 || Date.now() - lastInput < 6000 ||
            document.fullscreenElement || document.querySelector('.expanded-stage, iframe:hover') ||
            document.querySelector('dialog[open], [aria-expanded=true].profile-trigger') ||
            document.activeElement?.matches('input,textarea,select,iframe,[contenteditable=true]')) return;
        // Wait until the invitation can open without covering a primary action.
        const blocked = [...document.querySelectorAll('.detail-actions, .detail-toolbar, .installation, .cover .actions, [data-download], #copy-command, .collection-tools')].some(el => {
          const box = el.getBoundingClientRect();
          return box.width && box.right > innerWidth - 380 && box.top < innerHeight && box.bottom > innerHeight - 275;
        });
        if (blocked) return;
        panel.showPopover();
        remember();
      } catch { clearInterval(interval); }
    }, 1000);
  } catch { /* Manual support still works without storage. */ }
}
setupSupport(document.querySelector('#support-panel'));

// Keep full search titles in the HTML. Use compact, contextual labels in the tab.
(() => {
  if (window !== window.top || !window.matchMedia) return;
  const path = location.pathname.replace(/index\.html$/, "");
  const labels = {
    "/": "Inlay · Interactive React components",
    "/fonts/": "Fonts · Inlay",
    "/docs/": "Installation & docs · Inlay",
    "/community/": "Contribute · Inlay",
    "/account/": "Account · Inlay",
    "/privacy/": "Privacy · Inlay",
  };
  const component = document.querySelector("[data-view=code]") && document.title.split(" · ")[0];
  const collection = document.querySelector("#collection");
  function refresh() {
    let title = labels[path];
    if (collection) title = (collection.textContent.trim() || "Components") + " · Inlay";
    if (component) {
      const code = document.querySelector('[data-view="code"][aria-pressed="true"]');
      title = component + (code ? " · Code" : " · Preview") + " · Inlay";
    }
    if (title && document.title !== title) document.title = title;
  }
  refresh();
  if (collection) new MutationObserver(refresh).observe(collection, {childList:true});
  if (component) for (const tab of document.querySelectorAll("[data-view]"))
    new MutationObserver(refresh).observe(tab, {attributeFilter:["aria-pressed"]});
})();

const motionTeaser = document.querySelector('.motion-teaser');
motionTeaser?.addEventListener('pointerenter', event => {
  if (event.pointerType === 'touch' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ring = motionTeaser.querySelector('.motion-name path');
  if (!ring || ring.getAnimations().length) return;
  ring.classList.add('redrawn');
  ring.animate([{strokeDashoffset:'1'}, {strokeDashoffset:'0'}], {duration:560,easing:'ease-out'});
});
