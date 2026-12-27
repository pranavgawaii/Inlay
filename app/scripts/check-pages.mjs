import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {JSDOM,VirtualConsole} from 'jsdom';
const root=new URL('../',import.meta.url);
const items=JSON.parse(await readFile(new URL('catalog.json',root)));
for(const item of items){
 const html=await readFile(new URL('site/components/'+item.id+'/index.html',root),'utf8');
 if(!html.includes('data-component="'+item.id+'"'))throw new Error('Wrong page identity '+item.id);
 if(!html.includes('id="detail-frame" sandbox="allow-scripts"')) throw new Error('Missing detail sandbox');
 if(!html.includes('src="/demos/react/'+item.id+'/?id='+item.id+'"'))throw new Error('Wrong demo source '+item.id);
}
const errors=[];const virtualConsole=new VirtualConsole();virtualConsole.on('jsdomError',e=>errors.push(e.message));
function environment(html,url){return new JSDOM(html,{url,runScripts:'outside-only',virtualConsole,beforeParse(w){w.ResizeObserver=class{observe(){} disconnect(){}};w.IntersectionObserver=class{observe(){}};w.matchMedia=()=>({matches:false,addEventListener(){}});w.Element.prototype.animate=()=>({});Object.defineProperty(w.navigator,'clipboard',{value:{writeText:async value=>w.copied=value}})}})}
// Run the real bookmark and profile helpers without loading the Clerk CDN in jsdom.
async function browserScript(name) {
  return (await readFile(new URL('assets/js/'+name+'.js',root),'utf8'))
    .replace(/^import .*;$/gm,'').replace(/^export /gm,'');
}
const session = await browserScript('session') + '\n' + await browserScript('search');
const gallery=environment(await readFile(new URL('site/components/index.html',root),'utf8'),'http://127.0.0.1:5204/components/');
const lib=(await readFile(new URL('assets/js/library.js',root),'utf8')).replace(/^import .*;\n/gm,'');
gallery.window.eval(session+'\nconst components='+JSON.stringify(items)+';const icon=()=>document.createElement("i");'+lib);
if(gallery.window.document.querySelectorAll('.grid article').length!==items.length)throw new Error('Gallery did not render all components');
const search=gallery.window.document.querySelector('input');search.value='halftone';search.dispatchEvent(new gallery.window.Event('input'));
const visible=gallery.window.document.querySelectorAll('article:not([hidden])');if(visible.length!==1||new URL(visible[0].querySelector('.title').href).pathname!=='/components/halftone/')throw new Error('Gallery search route failed');
if(new URL(gallery.window.location.href).searchParams.get('q')!=='halftone')throw new Error('Search was not preserved in URL');
const card=visible[0];
if(card.querySelector('iframe').getAttribute('sandbox')!=='allow-scripts')throw new Error('Missing tile sandbox');
if(card.querySelector('iframe').hasAttribute('inert')||card.querySelector('iframe').tabIndex!==-1||!card.querySelector('iframe').dataset.src.includes('?gallery')||!card.classList.contains('is-live'))throw new Error('Gallery hover preview is not configured');
if(!card.querySelector('iframe').dataset.src.includes('/demos/halftone/'))throw new Error('Preview source mismatch');
gallery.window.document.querySelector('#clear-search').click();if(new URL(gallery.window.location.href).searchParams.has('q')||gallery.window.document.querySelectorAll('article:not([hidden])').length!==items.length)throw new Error('Clear search failed');
for (const [query, slug] of [['login','sign-in'],['signin','sign-in'],['thoughtwave','thought-wave'],['loading dots','thought-wave'],['cine hub','folder']]) {
  search.value=query;
  search.dispatchEvent(new gallery.window.Event('input'));
  if (gallery.window.document.querySelector('[data-id="'+slug+'"]').hidden) throw Error('Missing result for '+query);
}
gallery.window.document.querySelector('#clear-search').click();
const doc=gallery.window.document;
doc.querySelector('[data-view=list]').click();
if(!doc.querySelector('#groups.as-list')||doc.querySelector('[data-view=list]').getAttribute('aria-pressed')!=='true')throw new Error('List mode failed');
doc.querySelector('[data-view=grid]').click();
if(doc.querySelector('#groups.as-list'))throw new Error('Grid mode failed');
gallery.window.close();
const filtered=environment(await readFile(new URL('site/components/index.html',root),'utf8'),'http://127.0.0.1:5204/components/?type=Buttons&q=halftone');
filtered.window.eval(session+'\nconst components='+JSON.stringify(items)+';const icon=()=>document.createElement("i");'+lib);
if(filtered.window.document.querySelector('input').value!=='halftone'||filtered.window.document.querySelectorAll('article:not([hidden])').length!==1)throw new Error('URL filters did not restore');
filtered.window.close();
if ((await readFile(new URL('site/components/halftone/index.html',root),'utf8')).includes('id="narrow-preview"')) throw new Error('Unexpected mobile button on fixed control');
const html=await readFile(new URL('site/components/folder/index.html',root),'utf8');
const detail=environment(html,'http://127.0.0.1:5204/components/folder/?q=folder&type=Buttons');
const tsx = await readFile(new URL('react/folder.tsx',root),'utf8');
detail.window.fetch=async path=>({ok:path==='/react/folder.tsx',text:async()=>tsx});
const code=(await readFile(new URL('assets/js/component.js',root),'utf8')).replace(/^import .*;\n/gm,'');
detail.window.Clerk={session:{status:'active'},user:{
  id:'fixture',unsafeMetadata:{},
  async updateMetadata({unsafeMetadata}){ Object.assign(this.unsafeMetadata,unsafeMetadata) }
}};
await detail.window.eval('(async()=>{'+session+'\nconst components='+JSON.stringify(items)+';'+code+'})()');
const d=detail.window.document;
if(d.querySelectorAll('.component-sidebar a[data-name]').length!==items.length)throw new Error('Sidebar does not contain the curated collection');
const sidebarSearch=d.querySelector('#sidebar-search');sidebarSearch.value='voice note';sidebarSearch.dispatchEvent(new detail.window.Event('input'));
const matchingLinks=d.querySelectorAll('.component-sidebar a[data-name]:not([hidden])');if(matchingLinks.length!==1||!matchingLinks[0].closest('details').open)throw new Error('Sidebar search did not unfold matching group');
sidebarSearch.value='';sidebarSearch.dispatchEvent(new detail.window.Event('input'));
if(!d.querySelector('.component-sidebar [aria-current=page]').closest('details').open)throw new Error('Sidebar did not restore current group');
d.querySelector('#browse-toggle').click();if(!d.querySelector('.component-sidebar').classList.contains('expanded'))throw new Error('Mobile component navigation did not expand');
if(!d.querySelector('.detail-breadcrumb a').href.includes('q=folder'))throw new Error('Return to results lost search');
d.querySelector('#narrow-preview').click();if(!d.querySelector('#detail-frame').classList.contains('narrow'))throw new Error('Narrow preview did not resize');
if(d.querySelector('#detail-code code').textContent!==tsx)throw new Error('Detail TSX source fetch failed');
d.querySelector('[data-view=code]').click();if(d.querySelector('#detail-code').hidden||!d.querySelector('#detail-frame').hidden)throw new Error('Code tab did not switch');
d.querySelector('#save-item').click();
await new Promise(resolve=>setImmediate(resolve));
if(!detail.window.Clerk.user.unsafeMetadata.inlaySaved?.['folder'] || detail.window.localStorage.getItem('inlay-saved:fixture'))throw new Error('Save did not persist');
await d.querySelector('#copy-source').onclick();
if(detail.window.copied!==tsx)throw new Error('Copy code differs from the downloadable source');
await d.querySelector('#copy-agent').onclick();
if(!detail.window.copied.includes('Usage example')||!detail.window.copied.includes('Component source')||!detail.window.copied.includes(tsx.trim()))throw new Error('Copy prompt is missing its example or source');
if(d.querySelector('#copy-usage,.usage-sample') || !detail.window.copied.includes(d.querySelector('#prompt-example').content.textContent)) throw Error('Example should be available only in the prompt');
await d.querySelector('#copy-command').onclick();if(!detail.window.copied.endsWith('/r/folder-react.json'))throw new Error('Install command copy failed');
if(d.querySelector('#source-format') ||
   d.querySelector('#detail-frame').getAttribute('src')!=='/demos/react/folder/?id=folder')
  throw new Error('Expected a single React format');
detail.window.close();if(errors.length)throw new Error(errors.join('\n'));
console.log('Verified all detail routes, gallery search links, code tabs, saved state and command copy.');

for (const page of ['', 'account/', 'privacy/', 'fonts/', 'community/', 'docs/', 'components/', ...items.map(item => 'components/' + item.id + '/')]) {
  const dom = new JSDOM(await readFile(new URL('site/'+page+'index.html',root),'utf8'));
  const doc = dom.window.document;
  if (doc.querySelectorAll('footer.inlay-footer').length !== 1 || !doc.getElementById('top')) throw new Error('Missing or repeated footer on /'+page);
  const coffee = 'a[href="https://buymeacoffee.com/pranavgawai"][target="_blank"][rel~="noopener"][rel~="noreferrer"]';
  if (!doc.querySelector('#sound-toggle')) throw Error('Missing sound control on '+page);
  const supportLinks = doc.querySelectorAll('footer .end-grid '+coffee);
  if (supportLinks.length !== 1 || supportLinks[0].parentElement.querySelector('h2')?.textContent !== 'Developers' || !doc.querySelector('#support-panel '+coffee) ||
      doc.querySelectorAll('#support-toggle').length !== 1) throw Error('Missing support controls on '+page);
  if (!doc.querySelector('footer a[href="/privacy/"]')) throw new Error('Missing privacy link on /'+page);
  if (!doc.querySelector('header nav a[href="/fonts/"]') || !doc.querySelector('footer a[href="/docs/#agent"]') || doc.querySelector('header nav a[href="/docs/"]')) throw new Error("Incorrect library navigation on /"+page);
  const navOrder = [...doc.querySelectorAll('header nav > *')].map(item=>item.textContent.trim());
  if (navOrder.join('|') !== 'Components|Fonts|Motion Soon') throw new Error("Navigation order on /"+page);
  const tools=doc.querySelector('.corner-tools');
  if(!tools?.firstElementChild.matches('.github-link') ||
     !tools.children[1]?.matches('#saved[href="/components/?saved"]') ||
     !tools.children[2]?.matches(page ? '[data-sign-in]' : '#find'))
    throw new Error('Unexpected header order on /'+page);
  {
    for (const link of doc.querySelectorAll('a[href^="/"]')) {
      const {pathname,hash} = new URL(link.href,'https://localhost/');
      const file = pathname.slice(1)+(pathname.endsWith('/')?'index.html':'');
      const content = await readFile(new URL(file.endsWith('index.html') && !file.startsWith('demos/') ? 'site/'+file : file, ['CONTRIBUTING.md','CODE_OF_CONDUCT.md','SECURITY.md','LICENSE','docs/media/banner.svg'].includes(file) ? new URL('../',root) : root),'utf8');
      if (hash && !content.includes('id="'+hash.slice(1)+'"')) throw new Error('Broken fragment '+link.href);
    }
  }
  dom.window.close();
}
console.log('Verified footer placement, privacy links and community resources.');

const license = (await readFile(new URL("../LICENSE",root),"utf8")).trim();
for (const item of items) {
  const payload = JSON.parse(await readFile(new URL("r/"+item.id+".json",root),"utf8"));
  if (!payload.files[0].content.includes(license)) throw new Error("Missing Inlay license for "+item.id);
}


for (const path of ['','docs/','fonts/','components/','components/halftone/']) {
  const page = environment(await readFile(new URL('site/'+path+'index.html',root),'utf8'),'http://127.0.0.1:5204/'+path);
  const {window}=page;
  const doc=window.document;
  window.HTMLDialogElement.prototype.showModal = function(){this.open=true};
  window.HTMLDialogElement.prototype.close = function(){this.open=false};
  window.eval([session,'const components='+JSON.stringify(items)+';',await browserScript('profile'),
    'loadClerk = async () => ({addListener() {}});',await browserScript('access')].join('\n'));
  await new Promise(resolve=>setImmediate(resolve));
  if (path === 'components/halftone/') {
    const played = [];
    Object.defineProperty(doc, 'hidden', {value:false});
    window.Audio = class {
      constructor(src) { this.src = src; }
      play() { played.push(this.src); return Promise.resolve(); }
      pause() {}
    };
    const toggle = doc.querySelector('#sound-toggle');
    const frame = doc.querySelector('#detail-frame');
    const send = (type, source = frame.contentWindow) => window.dispatchEvent(
      new window.MessageEvent('message', {origin:'null', source, data:{type}})
    );
    send('inlay-click');
    if (played.at(-1) !== '/assets/audio/click.wav') throw new Error('Sound should start enabled');
    played.length = 0;
    send('inlay-click', window);
    if (played.length) throw new Error('Accepted unrelated sound message');
    send('inlay-click');
    for (const [slug, sound] of Object.entries({
      'sign-in':'roll', 'particle-wordmark':'dots', 'potterhead':'hat',
      'snowdrift':'snow', 'poppy-vale':'poppy', 'folder':'folder', 'pool':'pool'
    })) {
      const tile = doc.createElement('iframe');
      tile.src = '/demos/' + slug + '/?gallery';
      const group = doc.createElement('div');
      group.id = 'groups';
      doc.body.append(group);
      group.append(tile);
      send('inlay-hover', tile.contentWindow);
      if (played.at(-1) !== '/assets/audio/' + sound + '.wav') throw new Error('Missing cue for ' + slug);
      group.remove();
    }
    toggle.click();
    send('inlay-click');
    if (played.length !== 8 || played[0] !== '/assets/audio/click.wav') throw new Error('Preview click or mute failed');
    const starts = [];
    window.fetch = async url => ({arrayBuffer:async () => url});
    window.AudioContext = class {
      state = 'running';
      currentTime = 1;
      async decodeAudioData(url) { return url; }
      createGain() {
        return {connect(){}, gain:{setValueAtTime(){}, linearRampToValueAtTime(){}, exponentialRampToValueAtTime(){}}};
      }
      createBufferSource() {
        return {connect(node){return node}, start(){starts.push(this.buffer)}, stop(){}};
      }
      createOscillator() {return {...this.createBufferSource(), frequency:{}, buffer:'tick'};}
    };
    toggle.click();
    await new Promise(resolve=>setImmediate(resolve));
    frame.src = '/demos/react/?id=tool-stack';
    window.dispatchEvent(new window.MessageEvent('message', {
      origin:'null', source:frame.contentWindow, data:{type:'inlay-hover', index:1}
    }));
    toggle.click();
    if (starts.join(',') !== '/assets/audio/click.wav,tick') throw new Error('Web Audio or tool tick failed');
    console.log('Verified preview click, gallery cues, Tool Stack, message filtering and mute.');
  }
  const dialog=doc.querySelector('#access');
  if(dialog.open || doc.querySelector('#detail-frame:not([src])')) throw new Error('Blocked public route '+path);
  for(const selector of ['[data-sign-in]','.cover .primary','#find','#saved','#save-item','[data-copy]','#copy-command','#copy-agent','#copy-example','#copy-source','[data-source]','#share-component','[data-download]']){
    const button=doc.querySelector(selector);
    if(!button)continue;
    dialog.close();
    if(button.disabled) button.disabled=false; // Simulate a loaded source file.
    button.addEventListener('click', e=>e.preventDefault(), {once:true});
    button.click();
    const needsLogin=button.matches('[data-sign-in],#saved,#save-item,[data-copy],[id^=copy-],[data-source],#share-component,[data-download]');
    if(dialog.open!==needsLogin || dialog.querySelectorAll('[data-provider]').length!==2)throw new Error('Missing sign-in preview '+selector);
  }
  const downloads = [...doc.querySelectorAll('[data-download]')];
  if (path === 'fonts/' || path === 'components/halftone/') {
    if (!downloads.length || doc.querySelector('a[download]')) throw new Error('Missing download protection');
    const started = [];
    window.HTMLAnchorElement.prototype.click = function () { started.push(this.pathname); };
    for (const button of downloads) {
      const target = button.dataset.download;
      await readFile(new URL(target.slice(1), root));
      for (const status of ['ended', 'active']) {
        window.Clerk = {session:{status},user:{id:'fixture'}};
        dialog.close();
        button.click();
        if (status === 'active' ? dialog.open || started.pop() !== target : !dialog.open || started.length)
          throw new Error('Download session check failed for '+target);
      }
    }
  }
  window.close();
}
console.log('Verified public previews, gated actions and active and expired download sessions.');

const settings=environment(await readFile(new URL('site/account/index.html',root),'utf8'),'http://localhost:5204/account/');
const w=settings.window;
const profileDoc=w.document;
let deleted=false;
w.Clerk={session:{status:'active'},user:{
  id:'test',fullName:'Test User',unsafeMetadata:{},externalAccounts:[],
  async updateMetadata({unsafeMetadata}){Object.assign(this.unsafeMetadata,unsafeMetadata)},
  async delete(){deleted=true}
}};
w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
w.HTMLDialogElement.prototype.close=function(){this.open=false};
w.eval([session,'const components='+JSON.stringify(items)+';','loadClerk=async()=>window.Clerk;',await browserScript('account')].join('\n'));
await new Promise(resolve=>setImmediate(resolve));
profileDoc.querySelector('#display-name').value='New name';
profileDoc.querySelector('#profile-form button[type=submit]').click();
await new Promise(resolve=>setImmediate(resolve));
if(profileDoc.querySelector('#account-name').textContent!=='New name') throw new Error('Display name not updated');
profileDoc.querySelector('#delete-account').click();
if(!profileDoc.querySelector('dialog[open] button[type=submit]').disabled)throw new Error('Delete was not guarded');
profileDoc.querySelector('dialog button[type=button]').click();
if(deleted || profileDoc.querySelector('dialog[open]'))throw new Error('Deletion cancellation failed');
w.close();
console.log('Verified display name updates and account deletion guard with a test user.');

// Exercise the hosted preview bridge with a simulated pointer and clock.
{
  const {runInNewContext} = await import('node:vm');
  const preview = environment('<button data-inlay="poppy-vale"></button>', 'https://inlay.lol/demos/poppy-vale/');
  const {document, location} = preview.window;
  const field = document.querySelector('button');
  field.getBoundingClientRect = () => ({left:0,top:0,width:320,height:180});
  let now = 0, cues = 0;
  const listeners = {};
  document.addEventListener = (type, handler) => { listeners[type] = handler; };
  runInNewContext(await readFile(new URL('scripts/preview-bridge.js',root),'utf8'), {
    document, location, URLSearchParams, window:{addEventListener(){}},
    performance:{now:()=>now}, parent:{postMessage(message){if(message.type==='inlay-hover') cues++;}}
  });
  function move(x,y) {
    now += 250;
    listeners.pointermove({target:field,clientX:x,clientY:y,isTrusted:true});
  }
  move(87,76);
  if(cues) throw Error('Farmhouse should stay quiet');
  move(90,135);
  move(120,135);
  move(120,135);
  if(cues!==2) throw Error('Grass must rustle on repeated movement and stop at rest');
  move(90,30);
  move(120,135);
  if(cues!==3) throw Error('Grass did not restart after re-entry');
  preview.window.close();
  console.log('Verified Poppy Vale grass movement, pause and re-entry.');
}
