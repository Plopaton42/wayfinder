/* Démarrage : ouvre le coffre de données (data/vault.json) avec le code d'accès, puis charge les scripts dans l'ordre.
   En local, ?local lit directement data/private/ (jamais publié) et ?demo lit data/example/. */
(async()=>{
 const DATA=['poles','tools','dashboards','map','synonyms','themes','questions'];
 const SCRIPTS=['core/state','core/utils','core/catalog','search/engine','search/questions','views/guide','views/explorer','ui/searchbar','main'];
 const KEY='wfAccess',$=id=>document.getElementById(id);
 const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 async function openVault(v,pass){
  const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);
  const k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(v.salt),iterations:v.iter,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(v.iv)},k,b64(v.data))));
 }
 const plain=dir=>Promise.all(DATA.map(f=>fetch(`${dir}/${f}.json`,{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(f);return r.json()}))).then(r=>Object.fromEntries(DATA.map((f,i)=>[f,r[i]])));
 const fail=m=>{$('boot').textContent=m};
 async function start(bundle){
  window.BIB=bundle;$('lock')?.remove();
  for(const s of SCRIPTS)await new Promise((ok,ko)=>{const el=document.createElement('script');el.src=`assets/js/${s}.js`;el.onload=ok;el.onerror=()=>ko(s);document.body.append(el)}).catch(s=>fail('Script introuvable : '+s));
  $('boot')?.remove();
 }
 const qs=new URLSearchParams(location.search);
 try{
  if(qs.has('local'))return start(await plain('data/private'));
  if(qs.has('demo'))return start(await plain('data/example'));
 }catch(e){return fail('Données locales introuvables ('+e.message+').')}
 let vault;try{vault=await (await fetch('data/vault.json',{cache:'no-cache'})).json()}catch(_){return fail('Impossible de charger les données.')}
 let saved='';try{saved=localStorage.getItem(KEY)||''}catch(_){}
 if(saved){try{return start(await openVault(vault,saved))}catch(_){try{localStorage.removeItem(KEY)}catch(_){}}}
 $('boot').hidden=true;$('lock').hidden=false;$('lockIn').focus();
 $('lockForm').addEventListener('submit',async e=>{
  e.preventDefault();const p=$('lockIn').value.trim().toUpperCase();if(!p)return;
  $('lockBtn').disabled=true;$('lockErr').textContent='';
  try{const b=await openVault(vault,p);if($('lockKeep').checked)try{localStorage.setItem(KEY,p)}catch(_){}start(b)}
  catch(_){$('lockErr').textContent='Code incorrect. Demandez-le à l\'équipe Analytics.';$('lockBtn').disabled=false;$('lockIn').select()}
 });
})();
