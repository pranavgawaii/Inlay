import { components } from "./catalog.js";
import {loadClerk,currentUser,displayName,catalogBookmarkCount,patchAccount} from './session.js';
const $ = selector => document.querySelector(selector);
const content = $('#account-content');
const form = $('#profile-form');
const name = $('#display-name');
const photo = $('#new-photo');
const result = $('#edit-result');
const dialog = $('#confirm-deletion');
const confirmWord = $('#confirm-word');
const remove = $('#delete-account');
const submit = dialog.querySelector('[type=submit]');
let owner;
let preview;
function clearPreview(){
  if(preview) URL.revokeObjectURL(preview);
  preview=null;
  photo.value='';
}
function portrait(user){
  const target = $('#portrait');
  target.textContent=displayName(user)[0].toUpperCase();
  if (!preview && !user.hasImage) return;
  const img = new Image(72,72);
  img.alt='';
  img.src=preview || user.imageUrl;
  img.onerror=()=>img.remove();
  target.replaceChildren(img);
}
function render(){
  const user=currentUser();
  if(owner!==user?.id){
    dialog.close();
    form.reset();
    clearPreview();
    result.textContent='';
    name.value=user ? displayName(user) : '';
    owner=user?.id;
  }
  content.hidden=!user;
  $('#login-account').hidden=!!user;
  $('#account-state').textContent=user?'':'Sign in to manage your account.';
  $('#account-name').textContent=user ? displayName(user) : '';
  $('#account-email').textContent=user?.primaryEmailAddress?.emailAddress || '';
  if(!user){$('#portrait').replaceChildren();return}
  portrait(user);
  $('#saved-total').textContent=catalogBookmarkCount(components);
  $('#connections').textContent=user.externalAccounts.map(a=>({google:'Google',github:'GitHub'})[a.provider.replace(/^oauth_/,'')]).filter(Boolean).join(', ') || 'Email';
  remove.disabled=user.deleteSelfEnabled===false;
  $('#deletion-note').textContent=remove.disabled?'Self-service deletion is disabled for this application.':'';
}
window.addEventListener('inlay:account',render);
loadClerk().then(render).catch(()=>{$('#account-state').textContent='Could not load your account. Reload to retry.'});
$('#login-account').onclick=()=>$('[data-sign-in]').click();
$('#logout-account').onclick=async()=>{
  try{await window.Clerk.signOut({redirectUrl:location.origin+'/components/'})}
  catch{$('#account-state').textContent='Sign out failed. Try again.'}
};
$('#choose-image').onclick=()=>photo.click();
photo.onchange=()=>{
  const file=photo.files[0];
  if(!file) return;
  if(file.size>5*1024*1024 || !['image/jpeg','image/png','image/webp'].includes(file.type)){
    clearPreview();portrait(currentUser());result.textContent='Choose a JPG, PNG or WebP under 5 MB.';return;
  }
  if(preview)URL.revokeObjectURL(preview);
  preview=URL.createObjectURL(file);
  portrait(currentUser());
  result.textContent='Save changes to apply your new photo.';
};
form.onsubmit=async e=>{
  e.preventDefault();
  const user=currentUser();
  if(!user || user.id!==owner)return;
  const value=name.value.trim();
  if(!value){result.textContent='Enter a display name.';return}
  const file=photo.files[0];
  result.textContent='Saving…';
  for(const el of form.elements)el.disabled=true;
  try{
    if(value!==displayName(user))await patchAccount(user,{inlayName:value});
    if(file && currentUser()?.id===user.id){
      await currentUser().setProfileImage({file});
      clearPreview();
      await user.reload();
    }
    name.value=value;
    result.textContent='Profile saved.';
    render();
  }catch{result.textContent='Could not save all changes. Check your connection and try again.'}
  finally{for(const el of form.elements)el.disabled=false}
};
remove.onclick=()=>{
  confirmWord.value='';
  submit.disabled=true;
  dialog.querySelector('p[role]').textContent='';
  dialog.showModal();
};
confirmWord.oninput=()=>submit.disabled=confirmWord.value!=='DELETE';
dialog.querySelector('[type=button]').onclick=()=>dialog.close();
dialog.querySelector('form').onsubmit=async e=>{
  e.preventDefault();
  const user=currentUser();
  if(!user || user.id!==owner || user.deleteSelfEnabled===false || confirmWord.value!=='DELETE' || submit.disabled)return;
  submit.disabled=confirmWord.disabled=true;
  try{
    await user.delete();
    try{localStorage.removeItem('inlay-saved:'+user.id)}catch{}
    location.replace('/components/');
  }catch(error){
    dialog.querySelector('p[role]').textContent=error.errors?.[0]?.longMessage || 'Could not delete your account. Sign in again and retry.';
    confirmWord.disabled=false;
    confirmWord.value='';
  }
};

// A folded halftone ribbon in Inlay's accent, decorative only.
const dots=[];
for(let x=0;x<50;x++){
  for(let y=0;y<20;y++){
    const center=10+4*Math.sin(x/6);
    const width=2+5*Math.cos(x/10)**2;
    const r=1.9*Math.min(1,x/17)*Math.max(0,1-Math.abs(y-center)/width);
    if(r>.25) dots.push('<circle cx="'+(x*5+2)+'" cy="'+(y*5+2)+'" r="'+r.toFixed(2)+'"/>');
  }
}
$('.signal').innerHTML='<svg viewBox="0 0 250 100">'+dots.join('')+'</svg>';
