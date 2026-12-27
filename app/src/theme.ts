type Theme = 'light' | 'dark';
(() => {
  const requested = new URLSearchParams(location.search).get('theme');
  const fixed = requested === 'light' || requested === 'dark' ? requested : null;
  const root = document.documentElement;
  if (root.dataset.fixedTheme) return;
  function apply(theme: Theme) {
    root.dataset.theme = theme;
    document.querySelector('#theme')?.setAttribute('aria-pressed', String(theme === 'light'));
  }
  function initialTheme(): Theme {
    if (fixed) return fixed;
    try {
      return sessionStorage.getItem('inlay-theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  }
  apply(initialTheme());
  window.addEventListener('DOMContentLoaded', () => {
    apply(initialTheme());
    document.querySelector('#theme')?.addEventListener('click', () => {
      apply(root.dataset.theme === 'light' ? 'dark' : 'light');
      if (!fixed) {
        try { sessionStorage.setItem('inlay-theme', root.dataset.theme ?? 'dark'); }
        catch { /* The toggle still works when storage is blocked. */ }
      }
    });
  });
  window.addEventListener('pageshow', e => {
    if (e.persisted) apply(initialTheme());
  });
})();

document.addEventListener('keydown', event => {
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
  if (!(event.target instanceof Element) || event.target.closest('input,textarea,select,[contenteditable]') || document.querySelector('dialog[open]')) return;
  const field = document.querySelector<HTMLInputElement>('#library input[type=search]');
  event.preventDefault();
  if (field) field.focus();
  else location.assign('/components/?search');
});

// Sandboxed previews cannot read the parent theme directly.
function syncPreviewTheme(frame: HTMLIFrameElement) {
  frame.contentWindow?.postMessage({type:'inlay:theme',theme:document.documentElement.dataset.theme}, '*');
}
document.addEventListener('load',event=>{
  if(event.target instanceof HTMLIFrameElement && event.target.matches('#groups iframe,#detail-frame'))syncPreviewTheme(event.target);
},true);
new MutationObserver(()=>{
  document.querySelectorAll<HTMLIFrameElement>('#groups iframe[src],#detail-frame').forEach(syncPreviewTheme);
}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
