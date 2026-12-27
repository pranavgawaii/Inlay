import {loadClerk, userId} from './session.js';
const fallback = new URL('/components/', location.origin);
try {
  let target = fallback;
  try {
    const saved = sessionStorage.getItem('inlay-return');
    sessionStorage.removeItem('inlay-return');
    if (saved) target = new URL(saved, location.origin);
  } catch { /* Continue to the gallery when storage is blocked. */ }
  if (target.origin === location.origin && /^\/(?:$|(?:account|components|fonts|docs|community|privacy)(?:\/|$))/.test(target.pathname)) {
    fallback.pathname = target.pathname;
    fallback.search = target.search;
    fallback.hash = target.hash;
  }
  const clerk = await loadClerk();
  if (userId()) location.replace(fallback.href);
  else await clerk.handleRedirectCallback({
    signInForceRedirectUrl: fallback.href,
    signUpForceRedirectUrl: fallback.href,
    signInFallbackRedirectUrl: fallback.href,
    signUpFallbackRedirectUrl: fallback.href,
  });
} catch {
  document.querySelector('[role=status]')!.textContent = 'Sign-in could not finish. Please return to Inlay and try again.';
  document.querySelector('a')!.href = fallback.href;
}
