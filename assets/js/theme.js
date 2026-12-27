(() => {
  const requested = new URLSearchParams(location.search).get('theme');
  const fixed = ['light','dark'].includes(requested) ? requested : null;
  const root = document.documentElement;
  if (root.dataset.fixedTheme) return;
  function apply(theme) {
    root.dataset.theme = theme;
    document.querySelector('#theme')?.setAttribute('aria-pressed', String(theme === 'light'));
  }
  apply(fixed || localStorage.getItem('folio-theme') || 'light');
  window.addEventListener('DOMContentLoaded', () => {
    apply(root.dataset.theme);
    document.querySelector('#theme').onclick = () => {
      apply(root.dataset.theme === 'light' ? 'dark' : 'light');
      if (!fixed) localStorage.setItem('folio-theme', root.dataset.theme);
    };
  });
  window.addEventListener('storage', e => {
    if (!fixed && e.key === 'folio-theme') apply(e.newValue || 'light');
  });
  window.addEventListener('pageshow', () => apply(fixed || localStorage.getItem('folio-theme') || 'light'));
})();

document.addEventListener('keydown', event => {
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
  if (event.target.closest('input,textarea,select,[contenteditable]') || document.querySelector('dialog[open]')) return;
  const search = document.querySelector('#find');
  if (!search) return;
  event.preventDefault();
  search.click();
});

// Sandboxed previews cannot read the parent theme directly.
function syncPreviewTheme(frame) {
  frame.contentWindow?.postMessage({type:'inlay:theme',theme:document.documentElement.dataset.theme}, '*');
}
document.addEventListener('load',event=>{
  if(event.target.matches?.('#groups iframe,#detail-frame'))syncPreviewTheme(event.target);
},true);
new MutationObserver(()=>{
  document.querySelectorAll('#groups iframe[src],#detail-frame').forEach(syncPreviewTheme);
}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
