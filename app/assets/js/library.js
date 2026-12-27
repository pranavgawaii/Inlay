import { matchesComponent } from './search.js';
import { bookmarks } from './session.js';
import {icon} from './icons.js';
import {components} from './catalog.js?v=inlay-21';
const $=s=>document.querySelector(s);
const params=new URLSearchParams(location.search);
const requested=components.find(x=>x.id===params.get('item'));
if(requested) location.replace('/components/'+requested.id+'/');
for(const el of document.querySelectorAll('[data-icon]'))el.prepend(icon(el.dataset.icon));
let category=components.find(x=>x.type===params.get('type'))?.type||'All';
let savedOnly=params.has('saved');
$('input').value=params.get('q')||'';
const groups=new Map(), cards=new Map();
const group=$('#groups > section');
groups.set('All',group);
for(const item of components){
 const card=group.querySelector('[data-id="'+item.id+'"]');
 const frame=document.createElement('iframe');frame.setAttribute('sandbox','allow-scripts');
 frame.referrerPolicy='no-referrer';
 frame.dataset.src='/demos/'+item.id+'/?gallery';frame.title=item.name+' interactive preview';card.querySelector('.preview').append(frame);
 frame.tabIndex=-1;frame.setAttribute('aria-hidden','true');
 const link=card.querySelector('.title');link.textContent=item.name;
 card.classList.add('is-live');
 card.querySelector('.card-detail').textContent=item.detail;
 cards.set(item,card);
}
// Route a trusted click to the matching local detail page.
window.addEventListener('message',event=>{
 if(event.origin!=='null' || event.data?.type!=='inlay-open' || !navigator.userActivation?.isActive)return;
 for(const card of cards.values()){
   if(!card.hidden && card.querySelector('iframe').contentWindow===event.source){
     card.querySelector('.title').click();
     break;
   }
 }
});
const compact = $('.compact-filter select');
compact.onchange=()=>{category=compact.value;render()};
for(const name of new Set(['All',...components.map(x=>x.type)])){
 const option=document.createElement('option');
 option.value=name;option.textContent=name==='All'?'All categories':name;
 compact.append(option);
 const button=document.createElement('button');button.textContent=name;button.dataset.category=name;const count=name==='All'?components.length:components.filter(x=>x.type===name).length;
 button.setAttribute('aria-label',name+' · '+count+(count===1?' component':' components'));
 button.onclick=()=>{category=name;render()};$('.filters').append(button);
}
let view=localStorage.getItem('inlay-view')==='list'?'list':'grid';
for(const b of document.querySelectorAll('[data-view]')){
 b.onclick=()=>{view=b.dataset.view;localStorage.setItem('inlay-view',view);render()};
}
function render(){
 const saved=bookmarks();
 $('#groups').classList.toggle('as-list',view==='list');
 for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',b.dataset.view===view);
 const shortcut = $('#saved');
 if (savedOnly) shortcut.setAttribute('aria-current','page');
 else shortcut.removeAttribute('aria-current');
 $('#all').setAttribute('aria-pressed',!savedOnly);$('#collection').textContent=savedOnly?'Saved':'Components';
 compact.value=category;
 for(const button of $('.filters').children)button.setAttribute('aria-pressed',button.dataset.category===category);
 const query=$('input').value.trim().toLowerCase();
 const matches=components.filter(x=>(!savedOnly||saved.has(x.id))&&(category==='All'||x.type===category)&&matchesComponent(x, query));
 for(const [item,card] of cards){
   const position=matches.indexOf(item);
   card.hidden=position<0;
   card.style.setProperty('--enter-delay', position>=0 && position<4 ? position*45+'ms' : '0ms');
 }
 for(const group of groups.values())group.hidden=!group.querySelector('article:not([hidden])');
 groups.get('All').querySelector('h2').textContent=category==='All'?(savedOnly?'Your saved collection':'Explore the collection'):category;
 $('#results').textContent=matches.length+(matches.length===1?' component':' components');
 $('.empty').hidden=matches.length>0;$('.empty h2').textContent=savedOnly && !saved.size?'No saved components yet':'No matching components';
 const url=new URL(location.href);url.search='';
 if(params.has('theme'))url.searchParams.set('theme',params.get('theme'));if(category!=='All')url.searchParams.set('type',category);if(savedOnly)url.searchParams.set('saved','');if(query)url.searchParams.set('q',$('input').value.trim());history.replaceState(null,'',url);
 for(const [item,card] of cards){const href='/components/'+item.id+'/'+url.search;card.querySelector('.title').href=href;}
 $('#clear-search').hidden=!query;

}
function browse(only){savedOnly=only;category='All';$('input').value='';render()}
$('#all').onclick=$('#reset').onclick=()=>browse(false);$('input').oninput=render;
$('#clear-search').onclick=()=>{$('input').value='';render();$('input').focus()};
$('#find').onclick=()=>$('input').focus();
// Load only nearby previews. Pause offscreen motion without losing local demo state.
const observer=new IntersectionObserver(entries=>{
 for(const {target:frame,isIntersecting} of entries){
  if(isIntersecting&&!frame.hasAttribute('src'))frame.src=frame.dataset.src;
  if(frame.hasAttribute('src'))frame.contentWindow?.postMessage({type:'inlay-preview',active:isIntersecting},'*');
 }
},{rootMargin:'160px'});
for(const frame of document.querySelectorAll('.grid iframe'))observer.observe(frame);
render();if(params.has('search'))$('input').focus();

window.addEventListener('inlay:account',()=>{if(savedOnly)render()});
