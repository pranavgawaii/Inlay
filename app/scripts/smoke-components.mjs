import {fileURLToPath} from 'node:url';
import {JSDOM,VirtualConsole} from 'jsdom';
import {readFile} from 'node:fs/promises';
import {registryItemSchema} from 'shadcn/schema';
const root=fileURLToPath(new URL('../',import.meta.url));
const items=JSON.parse(await readFile(root+'catalog.json'));
const assert=(condition,message)=>{if(!condition)throw new Error(message)};
function checkCastle(w,d) {
 const layers=d.querySelectorAll('canvas');
 assert(layers.length===3 && !d.querySelector('.scenery'),'Expected standalone castle artwork');
 const [stone,lights,snowfield]=layers;
 assert(stone.width*lights.height===lights.width*stone.height,'Castle layers have different proportions');
 assert(stone.pixels>6400 && lights.pixels>0,'Expected stonework and illuminated windows');
 const control=d.querySelector('.castle-weather');
 const tree=control.querySelector('path').getAttribute('d');
 const bare=lights.pixels;
 control.click();
 assert(control.getAttribute('aria-pressed')==='true','Snow did not turn on');
 if(w.matchMedia().matches)assert(snowfield.pixels>0,'Reduced-motion snow snapshot missing');
 if(w.matchMedia().matches)assert(lights.pixels>bare,'Roof snow missing');
 assert(control.querySelector('path').getAttribute('d')===tree,'The tree icon must stay in place');
 control.click();
 assert(control.getAttribute('aria-pressed')==='false' && snowfield.pixels===0,'Snow did not clear');
 assert(lights.pixels===bare,'Roof snow did not clear');
}
const scenarios={
 'sign-in'(w,d){
   const button=d.querySelector('[data-inlay="sign-in"] button');
   assert(button.type==='button' && button.getAttribute('aria-label')==='Sign in','Missing sign-in action');
   assert([...button.querySelectorAll('[data-glyph]')].map(el=>el.dataset.glyph).join('')==='Sign in','Incorrect rolling label');
   button.focus();
   assert(d.activeElement===button,'Button must accept focus');
 },
 'voice-note'(w,d){
   const player=d.querySelector('[data-inlay="voice-note"]');
   player.querySelector('.vn-speed').click();
   assert(player.querySelector('.vn-speed .vn-roll').dataset.value==='1.5×','Speed did not change');
   player.querySelector('.vn-speed').click();
   assert(player.querySelector('.vn-speed .vn-roll').dataset.value==='2×','Second speed did not change');
   const audio=player.querySelector('audio');
   assert(audio.src.startsWith('data:audio/mpeg') && audio.paused,'Expected a playable, paused memo');
   assert(audio.playbackRate===2,'Media speed was not updated');
   const range=player.querySelector('input');
   range.value='6';
   range.dispatchEvent(new w.Event('input'));
   assert(player.querySelector('.vn-time .vn-digit:last-child > span').style.transform==='translateY(-60%)','Timer reel did not update');
   assert(audio.currentTime===6,'The waveform did not seek the audio');
   assert(player.querySelector('.vn-wave').querySelectorAll('i').length===266,'Unexpected waveform size');
 },
 'social-links'(_window,document){
   const links=[...document.querySelectorAll('nav a')];
   assert(links.map(link=>link.textContent.trim()).join(',')==='Email,GitHub,LinkedIn,X','Expected Email, GitHub, LinkedIn, and X');
   assert(links[0].href.startsWith('mailto:'),'Expected an email destination');
   assert(links.slice(1).every(link=>link.target==='_blank' && link.rel.includes('noopener')),'Expected secure external links');
   assert(links.every(link=>link.querySelector('.inlay-social-arrow')),'Missing arrow');
 },
 'lake-castle':checkCastle,
 'owl-404'(w,d){
   const scene=d.querySelector('[data-inlay="owl-404"]');
   assert(!scene.querySelector('button') && scene.dataset.appearance==='light','Expected the light meadow without playback controls');
   assert(!scene.querySelector('a'),'Sleeping Meadow should not include a built-in route');
   assert(scene.querySelector('img').src.startsWith('data:image/webp;base64,'),'The artwork must be bundled');
   assert(scene.dataset.paused===String(w.matchMedia().matches),'Wrong default motion state');
 },
 'back-to-home'(_w,d){const a=d.querySelector('[data-inlay=back-to-home]');assert(a?.getAttribute('href')==='/'&&a.textContent.includes('Back to Home'),'Expected a usable home link')},
 'halftone'(w,d){
   const button=d.querySelector('.halftone-button');
   const surface=button.querySelector('.label-surface');
   const badge=button.querySelector('.arrow-badge');
   const arrow=badge.querySelector('path');
   assert(arrow.getAttribute('d')==='M5 12h14m-6-6 6 6-6 6','Forward arrow missing');
   surface.getBoundingClientRect=()=>({left:0,top:0,width:100,height:40});
   surface.dispatchEvent(new w.MouseEvent('pointermove',{clientX:30,clientY:20,bubbles:true}));
   assert(surface.style.getPropertyValue('--glow-x')==='30%'&&!badge.style.getPropertyValue('--glow-x'),'Glow should track within the label surface');
   button.click();
   assert(button.classList.contains('confirmed')&&arrow.getAttribute('d')==='M5 12l4 4L19 6','Confirmation checkmark missing');
 },
 'gradient-editor'(w,d){const input=d.querySelector('input');input.value='240';input.dispatchEvent(new w.Event('input'));assert(d.querySelector('output').textContent.includes('240'),'Gradient angle did not update')},
 'tool-stack'(_w,d){
   const key=d.querySelector('.tools button');
   key.click(); assert(key.hasAttribute('data-active')&&key.getAttribute('aria-pressed')==='true','Pin failed');
   key.click(); assert(key.getAttribute('aria-pressed')==='false','Unpin failed');
 },
 'stack-marquee'(_w,d){
   const key=d.querySelector('.run button');key.click();
   assert(d.querySelectorAll('.run [aria-pressed=true]').length===4,'Duplicate tag states diverged');
   key.click();assert(!d.querySelector('.run [aria-pressed=true]'),'Tag did not release');
 },
 'paper-quote'(w,d){
   const field=d.querySelector('blockquote');assert(field.getAttribute('contenteditable')==='plaintext-only','Quote must be editable');
   field.focus();field.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
   assert(d.activeElement!==field,'Escape should finish editing');
 },
 'thought-wave'(_w,d){
   const status=d.querySelector('[role="status"]');
   assert(status.lastChild.textContent==='Thinking' && status.querySelectorAll('svg[aria-hidden="true"] circle').length===26,'Missing thinking indicator');
 },
 'web-lens'(_w,d){
   const button=d.querySelector('[data-inlay="web-lens"] button');
   button.click();assert(button.getAttribute('aria-pressed')==='true','Web should be visible');
   button.click();assert(button.getAttribute('aria-pressed')==='false','Web should close');
 },
 pool(w,d){
   const surface=d.querySelector('canvas[data-inlay="pool"]');
   assert(surface?.tabIndex===0 && surface.hasAttribute('data-gallery-interactive'),'Pool is not interactive');
   surface.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter'}));
 },
 'poppy-vale'(_w,d){
   const scene=d.querySelector('[data-inlay="poppy-vale"]');
   scene.click();assert(scene.getAttribute('aria-pressed')==='true','Dusk should be enabled');
   scene.click();assert(scene.getAttribute('aria-pressed')==='false','Daylight should return');
 },
 'snowdrift'(_w,d){
   const button=d.querySelector('.weather');
   assert(button.getAttribute('aria-pressed')==='true','Snow should start enabled');
   button.click();
   assert(button.getAttribute('aria-pressed')==='false','Snow did not turn off');
   button.click();
   assert(button.getAttribute('aria-pressed')==='true','Snow did not restart');
 },
 'potterhead'(w,d){
   const word=d.querySelector('button');
   word.click();
   assert(word.hasAttribute('data-tipping'),'Hat did not tip');
   word.dispatchEvent(new w.Event('animationend'));
   assert(!word.hasAttribute('data-tipping'),'Hat did not reset');
 },
 'particle-footer'(w,d){
   const footer=d.querySelector('footer');
   assert(footer.querySelector('canvas')&&footer.querySelector('nav a'),'Missing skyline or navigation');
   footer.querySelector('.particle-scene').click();
   assert(footer.hasAttribute(w.matchMedia('').matches?'data-rooftop':'data-swinging'),'Swing action failed');
 },
 'highland-footer'(w,d){
   const footer=d.querySelector('footer');
   assert(footer.querySelectorAll('.hl-coach').length===4&&footer.querySelector('nav a'),'Missing train or navigation');
   assert(!footer.querySelector('button'),'Unexpected toolbar');
   footer.querySelector('.hl-castle').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
   assert(footer.hasAttribute('data-lanterns'),'Castle did not light up');
 },
 'particle-wordmark'(_w,d){const mark=d.querySelector('[data-inlay="particle-wordmark"]');assert(mark?.querySelector('canvas')&&mark.getAttribute('aria-label')==='inlay','Missing accessible Inlay wordmark')},
 'like'(w,d){const b=d.querySelector('button');b.click();assert(b.getAttribute('aria-pressed')==='true','Like state failed');b.click();assert(b.getAttribute('aria-pressed')==='false','Unlike state failed')},
 'hold'(w,d){assert(d.querySelector('button').textContent.includes('Hold'),'Hold control missing');assert(typeof d.querySelector('button').onkeydown==='function','Keyboard hold missing')},
 'magnetic-grid'(w,d){const main=d.querySelector('main');main.dispatchEvent(new w.MouseEvent('pointermove',{clientX:120,clientY:120}));assert(d.querySelectorAll('main i').length>50,'Grid points missing');if(!w.matchMedia().matches)assert(d.querySelector('main i').style.transform.includes('translate'),'Cursor response missing')},
 'spotlight-panel'(w,d){const panel=d.querySelector('.panel');panel.dispatchEvent(new w.MouseEvent('pointermove',{clientX:30,clientY:40}));assert(panel.style.getPropertyValue('--x'),'Spotlight pointer tracking missing')},

 'contribution-heatmap'(w,d){const range=d.querySelector('select');range.value='36';range.dispatchEvent(new w.Event('change'));const cells=d.querySelectorAll('.cell');assert(cells.length>=246&&cells.length<=252,'Expected 36 calendar weeks');const first=cells[0];first.click();assert(first.tabIndex===0&&first.getAttribute('aria-pressed')==='true','Day selection not accessible');first.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));assert(d.activeElement===cells[7],'Arrow navigation did not move one week');assert(d.querySelector('output').textContent===cells[7].getAttribute('aria-label'),'Day details missing')},
 'tech-stack'(w,d){[...d.querySelectorAll('.filters button')].find(b=>b.textContent==='Frontend').click();assert(d.querySelectorAll('.tool').length===3,'Filter failed');[...d.querySelectorAll('.tool')].find(b=>b.textContent.includes('TypeScript')).click();assert(d.querySelector('output').textContent.includes('Typed application code'),'Technology role missing')},
 'token-usage'(w,d){assert(d.querySelectorAll('.bar i').length===40,'Usage instrument missing segments');d.querySelector('.details-button').click();assert(!d.querySelector('.breakdown').hidden&&d.querySelector('.details-button').getAttribute('aria-expanded')==='true','Breakdown did not expand');d.querySelector('.details-button').click();assert(d.querySelector('.breakdown').hidden,'Breakdown did not collapse')},
 'model-selector'(w,d){d.querySelector('[data-name=Fast]').click();assert(d.querySelector('#trigger strong').textContent==='Fast'&&d.querySelector('.models').hidden,'Selection not committed');d.querySelector('#trigger').click();assert(d.activeElement===d.querySelector('[data-name=Fast]'),'Menu did not focus the selected option');d.activeElement.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));assert(d.querySelector('.models').hidden&&d.activeElement===d.querySelector('#trigger'),'Escape did not restore trigger focus')},
 'prompt-composer'(w,d){const input=d.querySelector('textarea'),send=d.querySelector('#send');assert(send.disabled,'Empty submission enabled');input.value='Create an onboarding flow';input.dispatchEvent(new w.Event('input'));let event;d.addEventListener('prompt-submit',e=>event=e.detail);send.click();assert(event?.text===input.value&&event.mode==='Write','Prompt event payload incorrect');assert(d.querySelector('output').textContent.includes('prompt ready'),'Submission feedback missing');input.value=' ';input.dispatchEvent(new w.Event('input'));assert(send.disabled,'Whitespace submission enabled')},
 'team-activity'(w,d){const filter=d.querySelector('select');filter.value='Engineering';filter.dispatchEvent(new w.Event('change'));assert(d.querySelectorAll('.event').length===1,'Activity filter failed');d.querySelector('.event button').click();assert(!d.querySelector('.detail').hidden,'Event context did not expand')},
 async 'api-key-panel'(w,d){d.querySelector('#reveal').click();assert(d.querySelector('#key').type==='text','Reveal failed');d.querySelector('#reveal').click();assert(d.querySelector('#key').type==='password','Hide failed');await d.querySelector('#copy').onclick();assert(w.copied==='demo_key_not_a_real_secret','Clipboard contains wrong credential')},
 'project-showcase'(w,d){const overview=d.querySelector('.summary').textContent;d.querySelectorAll('.tabs button')[1].click();assert(d.querySelector('.summary').textContent!==overview&&d.querySelectorAll('.tabs button')[1].getAttribute('aria-pressed')==='true','Project tab did not update content')},
 'experience-timeline'(w,d){const b=d.querySelector('.role button');b.click();assert(!d.querySelector('#role-one').hidden&&b.getAttribute('aria-expanded')==='true','Role did not expand');b.click();assert(d.querySelector('#role-one').hidden,'Role did not close')},
 async 'availability-card'(w,d){await d.querySelector('button').onclick();assert(w.copied==='hello@example.com'&&d.querySelector('output').textContent.includes('copied'),'Email copy failed')},
 'integration-hub'(w,d){assert(d.querySelectorAll('.app').length===3,'Missing connections');const b=d.querySelector('.app button');b.click();assert(b.getAttribute('aria-pressed')==='true'&&d.querySelector('output').textContent.includes('connected'),'Connect state failed');b.click();assert(b.getAttribute('aria-pressed')==='false','Disconnect state failed')},
 'billing-invoices'(w,d){d.querySelectorAll('.invoice')[1].click();assert(d.querySelector('#invoice-name').textContent==='INV-025','Invoice selection failed');assert(d.querySelector('#receipt').href.startsWith('blob:sample')&&d.querySelector('#receipt').hasAttribute('download'),'Receipt download missing')},
 'testimonial-carousel'(w,d){const first=d.querySelector('blockquote').textContent;d.querySelectorAll('.nav button')[1].click();assert(d.querySelector('blockquote').textContent!==first,'Quote did not change');d.querySelectorAll('.nav button')[0].click();assert(d.querySelector('blockquote').textContent===first,'Previous quote did not restore')},
 'changelog-feed'(w,d){d.querySelectorAll('.filters button')[1].click();assert(d.querySelectorAll('.update').length===1,'Release filter failed');d.querySelector('.update button').click();assert(!d.querySelector('.update p').hidden,'Release detail did not expand')},
 'folder'(_w,d){const folder=d.querySelector('details');folder.querySelector('summary').click();assert(folder.open&&d.querySelectorAll('.files button').length===3,'Folder did not reveal files');const file=d.querySelectorAll('.files button')[1];file.click();assert(file.getAttribute('aria-pressed')==='true'&&d.querySelector('output').textContent.includes('Harry Potter'),'File selection failed');file.dispatchEvent(new _w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert(!folder.open,'Escape should close Folder Component')},
 'command-menu'(w,d){const input=d.querySelector('input');input.value='library';input.dispatchEvent(new w.Event('input'));assert(d.querySelectorAll('.commands button').length===1,'Command filter failed');input.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}));assert(d.querySelector('output').textContent.includes('Open library selected'),'Keyboard command selection failed');input.value='no-such-command';input.dispatchEvent(new w.Event('input'));assert(d.querySelector('.empty'),'No-results guidance missing')},
 'upload-zone'(w,d){const input=d.querySelector('input');Object.defineProperty(input,'files',{value:[new w.File(['sample'],'brief.txt',{type:'text/plain'})]});input.dispatchEvent(new w.Event('change'));assert(d.querySelector('.file span').textContent==='brief.txt','Selected file not shown');d.querySelector('.file button').click();assert(!d.querySelector('.file')&&d.querySelector('output').textContent.includes('no upload'),'Remove file failed')},
 'notification-stack'(w,d){d.querySelector('#toggle').click();assert(!d.querySelector('.messages').hidden,'Inbox did not expand');d.querySelector('.message button').click();assert(d.querySelector('#toggle b').textContent==='1','Unread counter incorrect');d.querySelector('#read').click();assert(d.querySelector('#toggle b').textContent==='0'&&d.querySelector('#read').disabled,'Mark all read failed')},
 'metric-card'(w,d){d.querySelectorAll('.ranges button')[1].click();assert(d.querySelector('.value').textContent==='10,624','Reporting period not updated');const chart=d.querySelector('.chart');chart.dispatchEvent(new w.KeyboardEvent('keydown',{key:'End'}));assert(!d.querySelector('.dot').hasAttribute('hidden')&&d.querySelector('#inspection').textContent.includes('Day 14'),'Chart keyboard inspection failed')},
 'sortable-list'(w,d){const first=d.querySelector('.task .title').textContent;d.querySelector('.task [data-action=down]').click();assert(d.querySelectorAll('.task .title')[1].textContent===first,'Priority reorder failed');d.querySelector('.task .check').click();assert(d.querySelector('#task-count').textContent==='1 of 3 complete','Task completion failed')}
};
const failures=[];
for(const reducedMotion of [true,false])for(const item of items){
 const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!e.message.includes('Could not parse CSS'))errors.push(e.message)});
 let blobCount=0,animations=0;
 const dom=new JSDOM(await readFile(root+'demos/'+item.id+'/index.html','utf8'),{url:'http://127.0.0.1:5204/demos/'+item.id+'/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.ResizeObserver=class{observe(){} disconnect(){}};w.IntersectionObserver=class{observe(){}};w.HTMLCanvasElement.prototype.getContext=function(){const canvas=this;if(canvas.closest('[data-inlay="particle-wordmark"]'))return null;return {canvas,drawImage(source){if(!source.width || !source.height) throw new Error("Empty canvas source");canvas.pixels++},clearRect(){canvas.pixels=0},createRadialGradient(){return {addColorStop(){}}},createLinearGradient(){return {addColorStop(){}}},fillRect(){canvas.pixels++},save(){},restore(){},scale(){},setTransform(){},moveTo(){},lineTo(){},ellipse(){},quadraticCurveTo(){},rotate(){},stroke(){},translate(){},beginPath(){},closePath(){},arc(){},fill(){canvas.pixels++}}};w.URL.createObjectURL=()=> 'blob:sample-'+(++blobCount);w.URL.revokeObjectURL=()=>{};w.matchMedia=()=>({matches:reducedMotion,addEventListener(){}});w.Element.prototype.animate=()=>{animations++;return {}};Object.defineProperty(w.navigator,'clipboard',{value:{writeText:async value=>{w.copied=value}}})}});
 try{assert(scenarios[item.id],'Missing scenario');await scenarios[item.id](dom.window,dom.window.document);const tour=dom.window.document.querySelector('#motion-tour');if(tour){tour.click();if(!reducedMotion){assert(tour.getAttribute('aria-pressed')==='true','Motion demo did not start');tour.click();assert(tour.getAttribute('aria-pressed')==='false','Motion demo did not stop')}}if(reducedMotion)assert(!animations,'Reduced motion triggered an animation');registryItemSchema.parse(JSON.parse(await readFile(root+'r/'+item.id+'.json')))}catch(e){errors.push(e.message)}
 dom.window.close();if(errors.length)failures.push({id:item.id,reducedMotion,errors});
}
registryItemSchema.parse(JSON.parse(await readFile(root+'r/inlay-skill.json')));
if(failures.length){console.log(JSON.stringify(failures,null,2));process.exitCode=1}else console.log('All '+items.length+' component interactions passed with motion enabled and reduced. All registry schemas passed.');
