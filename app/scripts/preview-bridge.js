// Inserted only into hosted previews, never into registry or download files.
(() => {
  if (window === parent) return;
  // An explicit tap or keyboard action is stronger evidence than incidental hover.
  function interact(event) {
    if (!event.isTrusted || (event.type === 'keydown' && !['Enter',' ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))) return;
    parent.postMessage({type:'inlay-interacted'}, location.origin);
    document.removeEventListener('pointerdown', interact, true);
    document.removeEventListener('keydown', interact, true);
  }
  document.addEventListener('pointerdown', interact, true);
  document.addEventListener('keydown', interact, true);
  const roll = '[data-inlay="sign-in"] button';
  const soundTargets = [
    roll,
    '[data-inlay="potterhead"] button',
    '[data-inlay="pool"]',
    '.document-folder:not([open]) summary',
    '.document-folder .files button',
    '[data-inlay="tool-stack"] button',
  ].join(',');
  function cue(target) {
    const index = target.matches('[data-inlay="tool-stack"] button')
      ? [...target.parentElement.children].indexOf(target)
      : undefined;
    parent.postMessage({type: 'inlay-hover', index}, location.origin);
  }
  document.addEventListener('pointerenter', event => {
    if (event.isTrusted && event.pointerType !== 'touch' && !event.buttons &&
        event.target.matches?.(soundTargets)) cue(event.target);
  }, true);
  document.addEventListener('focusin', event => {
    if (event.isTrusted && event.target.matches(':focus-visible') &&
        event.target.matches(soundTargets)) cue(event.target);
  });
  document.addEventListener('click', event => {
    if (!event.isTrusted) return;
    const control = event.target.closest('button, summary, [role="button"]');
    if (!control || control.closest('[data-inlay="voice-note"],[data-inlay="owl-404"]')) return;
    if (control.matches(soundTargets)) {
      if (event.pointerType === 'touch' || event.detail === 0) cue(control);
      return;
    }
    parent.postMessage({type:'inlay-click'}, location.origin);
  }, true);
  let activeSurface = null;
  let lastBrush = -Infinity;
  let brushX = 0, brushY = 0;
  function trackSurface(event) {
    if (!event.isTrusted) return;
    const field = event.target.closest('[data-inlay="poppy-vale"]');
    const ledge = event.target.closest('[data-inlay="snowdrift"] .sweep');
    let surface = null;
    const dots = event.target.closest('[data-inlay="particle-wordmark"]');
    if (dots) {
      const bounds = dots.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      if (x > .12 && x < .88 && y > .32 && y < .68) surface = dots;
    }
    if (field) {
      const bounds = field.getBoundingClientRect();
      // The canvas uses a 960 × 540 landscape. Follow its ridge, including on mobile.
      const x = (event.clientX - bounds.left) * 960 / bounds.width;
      const y = (event.clientY - bounds.top) * 540 / bounds.height;
      const ridge = 253 + 26 * Math.sin(x * .007 - 1.75) + 10 * Math.sin(.012 * x);
      if (y > ridge + 8 && y <= 540 && x >= 0 && x <= 960) {
        const now = performance.now();
        const distance = Math.hypot(event.clientX - brushX, event.clientY - brushY);
        if (activeSurface !== field || (now - lastBrush >= 225 && distance >= 9)) {
          lastBrush = now;
          brushX = event.clientX;
          brushY = event.clientY;
          cue(field);
        }
        activeSurface = field;
        return;
      }
    }
    if (ledge && document.querySelector('.weather[aria-pressed="true"]')) surface = ledge;
    if (surface && activeSurface !== surface) {
      parent.postMessage({type: 'inlay-hover'}, location.origin);
    }
    activeSurface = surface;
  }
  document.addEventListener('pointermove', trackSurface);
  document.addEventListener('pointerdown', trackSurface);
  document.addEventListener('pointercancel', () => { activeSurface = null; });
  document.addEventListener('pointerleave', () => { activeSurface = null; });
  // Let the containing preview provide the canvas in both themes.
  // The installed components and their internal visual styles stay independent.
  const surface = document.createElement('style');
  surface.textContent = `
    html, body, body > main, main > [data-inlay]:not([data-inlay="halftone"], [data-inlay="snowdrift"], [data-inlay="voice-note"], [data-inlay="particle-footer"], [data-inlay="highland-footer"], [data-inlay="web-lens"]) {
      background: transparent !important;
    }
    html, body {
      color-scheme:var(--inlay-theme, light dark) !important;
    }
  `;
  // Sandboxed frames can get an opaque white canvas in a dark parent.
  surface.textContent += `
    html { background: light-dark(#f4f4f4,#1b1b1b) !important; }
    html:has([data-inlay="thought-wave"]) { background:#101013 !important; color:#f5f4fa; }
    html:has(.castle-art, [data-inlay="lake-castle"]) { background:#0b0c14 !important; color-scheme:dark !important; }
  `;
  document.head.append(surface);
  window.addEventListener("message", event => {
    if (event.source !== parent || event.data?.type !== "inlay:theme") return;
    const {theme} = event.data;
    if (theme === "dark" || theme === "light")
      document.documentElement.style.setProperty("--inlay-theme", theme);
  });
  if (new URLSearchParams(location.search).has('gallery')) {
    const pointer = document.createElement('style');
    pointer.textContent = 'html, body, body * {cursor:pointer !important}';
    document.head.append(pointer);
    // Give the whole preview a small entrance gesture without activating controls.
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    function preview(event) {
      if (!motion.matches || event.pointerType === 'touch') return;
      const wave = (selector, keyframes, delay = 40) => {
        document.querySelectorAll(selector).forEach((node, index) => {
          node.animate(keyframes, {
            duration: 560, delay: index * delay, easing: 'ease-in-out'
          });
        });
      };
      const hat = document.querySelector('[data-inlay="potterhead"] button');
      if (hat) hat.setAttribute('data-tipping', '');
      document.querySelector('[data-inlay="particle-footer"]')?.setAttribute('data-swinging', '');
      wave('.paper-stack i,.paper-stack em', { translate: ['0 0', '0 -12px', '0 0'] });
      wave('.vn-wave > span', { scale: ['1 1', '1 1.45', '1 1'] }, 13);
      wave('.heatmap-legend i', { scale: [1, 1.4, 1] }, 60);
      wave('.inlay-social-icon,.arrow-badge', { translate: ['0 0', '3px -3px', '0 0'] }, 80);
      wave('.castle-weather svg', { rotate: ['0deg','-10deg','7deg','0deg'] });
      wave('.hl-castle .hl-lit', { opacity: [0.4,1,0.8], fill: ['#98724c','#ffdf87','#98724c'] }, 7);
      wave('.owl-dream', { translate: ['0 0','5px -5px','0 0'] });
    }
    document.documentElement.addEventListener('pointerenter', preview);
    if (document.documentElement.matches(':hover')) preview({});
    document.addEventListener('click', event => {
      if (!event.isTrusted) return;
      if (event.target.closest('[data-inlay="contribution-heatmap"] :is(button,input,select,label)')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      parent.postMessage({type: 'inlay-open'}, location.origin);
    }, true);
  }
})();
if (["folder","thought-wave","contribution-heatmap"].includes(new URLSearchParams(location.search).get("id"))) {
  window.addEventListener("message", event => {
    if (event.source !== parent || event.data?.type !== "inlay:preview-color") return;
    const {color} = event.data;
    const preview = document.querySelector('[data-inlay="folder"],[data-inlay="thought-wave"],[data-inlay="contribution-heatmap"]');
    if (preview && ["Blue","Purple","Red","Orange","Green"].includes(color)) preview.dataset.color = color;
  });
}
