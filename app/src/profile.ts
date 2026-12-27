import {displayName} from './session.js';

export function createProfile(trigger: HTMLButtonElement | null): (user: InlayUser | null) => void {
  const button = trigger;
  if (!button) return () => {};
  const original = button.innerHTML;
  const panel = document.createElement('section');
  panel.id = 'account-panel';
  panel.setAttribute('aria-label','Account');
  panel.hidden = true;
  panel.innerHTML = `
    <div class="account-head">
      <div class="menu-photo"></div><strong></strong><span></span>
    </div>
    <a href="/account/"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/></svg>Account settings</a>
    <button type="button"><svg viewBox="0 0 24 24"><path d="M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5"/></svg><span>Sign out</span></button>`;
  const saved = button.parentElement?.querySelector('#saved');
  if (saved) {
    saved.append('Saved components');
    panel.querySelector('a')!.before(saved);
  }
  panel.querySelectorAll('svg').forEach(icon=>icon.setAttribute('aria-hidden','true'));
  button.after(panel);
  const close = () => {
    panel.hidden = true;
    if(button.hasAttribute('aria-controls')) button.setAttribute('aria-expanded','false');
  }
  button.addEventListener('click',()=>{
    if (!button.classList.contains('profile-trigger')) return;
    if (!panel.hidden) return close();
    panel.hidden = false;
    button.setAttribute('aria-expanded','true');
  });
  document.addEventListener('pointerdown',e=>{
    if(e.target instanceof Node && !panel.contains(e.target) && !button.contains(e.target)) close();
  });
  document.addEventListener('focusin',e=>{
    if(e.target instanceof Node && !panel.contains(e.target) && e.target!==button) close();
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !panel.hidden){ close(); button.focus(); }
  });
  const exit = panel.querySelector('button')!;
  exit.onclick = async () => {
    exit.disabled = true;
    exit.querySelector('span')!.textContent='Signing out…';
    try { await window.Clerk!.signOut({redirectUrl:location.origin+'/components/'}); }
    catch { exit.disabled=false; exit.querySelector('span')!.textContent='Retry sign out'; }
  };
  return user=>{
    if(!user){
      close();
      button.classList.remove('profile-trigger');
      button.innerHTML = original;
      button.setAttribute('aria-label','Sign in');
      button.removeAttribute('aria-controls');
      button.removeAttribute('aria-expanded');
      panel.querySelectorAll('.account-head > *').forEach(el=>el.textContent='');
      return;
    }
    const email=user.primaryEmailAddress?.emailAddress || '';
    const name=displayName(user);
    panel.querySelector('strong')!.textContent=name;
    panel.querySelector('.account-head span')!.textContent=email;
    button.classList.add('profile-trigger');
    button.setAttribute('aria-label','Account options');
    button.setAttribute('aria-controls',panel.id);
    button.setAttribute('aria-expanded',String(!panel.hidden));
    button.innerHTML='<span></span><svg aria-hidden="true" viewBox="0 0 16 16"><path d="m4 6 4 4 4-4"/></svg>';
    const avatar=button.querySelector('span')!;
    avatar.textContent=name.split(/\s+/).slice(0,2).map(part=>part[0]).join('').toUpperCase();
    const menuPhoto=panel.querySelector('.menu-photo')!;
    menuPhoto.textContent=avatar.textContent;
    if(user.hasImage && user.imageUrl){
      const image=new Image(34,34);
      image.alt='';
      image.onload=()=>{
        if (!button.contains(avatar)) return;
        avatar.replaceChildren(image);
        menuPhoto.replaceChildren(image.cloneNode());
      };
      image.src=user.imageUrl;
    }
  };
}
