// Clerk's browser publishable key identifies the selected development instance.
const publishableKey = 'pk_test_bWludC1za3Vuay0zODY5LmNsZXJrLmFjY291bnRzLmRldiQ';
const domain = atob(publishableKey.slice(8)).replace(/\$$/, '');
let loading: Promise<ClerkClient> | null = null;
export function loadClerk() {
  if (!loading) loading = new Promise<ClerkClient>((resolve, reject) => {
    const script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.dataset.clerkPublishableKey = publishableKey;
    script.src = 'https://' + domain + '/npm/@clerk/clerk-js@6/dist/clerk.browser.js';
    script.onerror = () => reject(new Error('Clerk unavailable'));
    script.onload = async () => {
      try {
        if (!window.Clerk) throw new Error("Clerk unavailable");
        await window.Clerk.load({standardBrowser: true, ui: false});
        resolve(window.Clerk);
      } catch (error) { reject(error); }
    };
    document.head.append(script);
  }).catch(error => { loading = null; throw error; });
  return loading;
}

export function userId() {
  const clerk = window.Clerk;
  return clerk?.session?.status === 'active' ? clerk.user?.id : null;
}
export function currentUser() {
  return userId() ? window.Clerk?.user : null;
}
export function displayName(user: InlayUser) {
  const custom = user.unsafeMetadata?.inlayName;
  return (typeof custom === 'string' && custom.trim().slice(0,60)) ||
    user.fullName || user.username || user.primaryEmailAddress?.emailAddress?.split('@')[0] || 'Account';
}
export function catalogBookmarkCount(components: ReadonlyArray<{id: string}>) {
  const saved = bookmarks();
  return components.filter(({ id }) => saved.has(id)).length;
}

export function bookmarks() {
  const saved = currentUser()?.unsafeMetadata?.inlaySaved;
  return new Set(Object.keys(saved || {}).filter(key => saved?.[key] === true));
}

// Clerk merges individual keys, so edits on different devices do not replace the collection.
export async function patchAccount(user: InlayUser, patch: AccountMetadata) {
  if (!user || user !== currentUser()) throw new Error('Session changed');
  await user.updateMetadata({unsafeMetadata:patch});
  window.dispatchEvent(new Event('inlay:account'));
}
export async function toggleBookmark(item: string) {
  const user = currentUser();
  if (!user) return;
  const removing = bookmarks().has(item);
  await patchAccount(user,{inlaySaved:{[item]:removing ? null : true}});
  if (userId() === user.id && bookmarks().has(item) === removing) throw new Error('Save not confirmed');
}

let importing = false;
export async function importBookmarks() {
  const user = currentUser();
  if (!user || importing) return;
  importing = true;
  try {
    const key = 'inlay-saved:' + user.id;
    const raw = localStorage.getItem(key);
    if (!raw) return;
    const legacy = JSON.parse(raw);
    if (!Array.isArray(legacy)) return;
    const {components} = await import('./catalog.js');
    const entries = components.filter(c=>legacy.includes(c.id)).map(c=>[c.id,true] as const);
    if(entries.length) await patchAccount(user,{inlaySaved:Object.fromEntries(entries)});
    if (userId() === user.id && entries.every(([id])=>bookmarks().has(id))) localStorage.removeItem(key);
  } finally { importing=false; }
}
