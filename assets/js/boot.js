/* Démarrage : ouvre le coffre de données (data/vault.json) avec le code d'accès, puis charge les scripts dans l'ordre.
   En local, ?local lit directement data/private/ (jamais publié) et ?demo lit data/example/. */
(async()=>{
 const DATA=['poles','tools','dashboards','map','synonyms','themes','questions','i18n'];
 const SCRIPTS=['core/i18n','core/state','core/utils','core/catalog','search/engine','search/questions','views/guide','views/explorer','ui/searchbar','main'];
 const KEY='wfAccess',$=id=>document.getElementById(id);
 // langue : choix enregistré, sinon langue du navigateur, sinon français
 const CODES=['fr','nl','it','es','pt'];let lang='';try{lang=localStorage.getItem('wfLang')||''}catch(_){}
 if(!CODES.includes(lang))lang=(navigator.languages||[navigator.language||'']).map(x=>String(x).slice(0,2).toLowerCase()).find(x=>CODES.includes(x))||'fr';
 window.WF_LANG=lang;document.documentElement.lang=lang;
 const T={
  fr:['Guide analytics','Entrez le code d\'accès partagé par l\'équipe.','Code d\'accès','Se souvenir sur cet ordinateur','Entrer','Code incorrect. Demandez-le à l\'équipe Analytics.','Chargement…','Impossible de charger les données.','Données locales introuvables','Script introuvable','Trouver le bon dashboard'],
  nl:['Analytics-gids','Voer de toegangscode in die het team heeft gedeeld.','Toegangscode','Onthouden op deze computer','Openen','Onjuiste code. Vraag hem aan het Analytics-team.','Laden…','De gegevens kunnen niet worden geladen.','Lokale gegevens niet gevonden','Script niet gevonden','Het juiste dashboard vinden'],
  it:['Guida analytics','Inserisci il codice di accesso condiviso dal team.','Codice di accesso','Ricorda su questo computer','Entra','Codice errato. Chiedilo al team Analytics.','Caricamento…','Impossibile caricare i dati.','Dati locali non trovati','Script non trovato','Trovare la dashboard giusta'],
  es:['Guía de analytics','Introduce el código de acceso que ha compartido el equipo.','Código de acceso','Recordar en este ordenador','Entrar','Código incorrecto. Pídeselo al equipo de Analytics.','Cargando…','No se pueden cargar los datos.','Datos locales no encontrados','Script no encontrado','Encontrar el dashboard adecuado'],
  pt:['Guia de analytics','Introduza o código de acesso partilhado pela equipa.','Código de acesso','Lembrar neste computador','Entrar','Código incorreto. Peça-o à equipa de Analytics.','A carregar…','Não é possível carregar os dados.','Dados locais não encontrados','Script não encontrado','Encontrar o dashboard certo']}[lang];
 document.title=T[0];if($('brandT')){$('brandT').textContent=T[0];$('brandS').textContent=T[10]}if($('boot'))$('boot').textContent=T[6];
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
  for(const s of SCRIPTS)await new Promise((ok,ko)=>{const el=document.createElement('script');el.src=`assets/js/${s}.js`;el.onload=ok;el.onerror=()=>ko(s);document.body.append(el)}).catch(s=>fail(T[9]+' : '+s));
  $('boot')?.remove();
 }
 const qs=new URLSearchParams(location.search);
 try{
  if(qs.has('local'))return start(await plain('data/private'));
  if(qs.has('demo'))return start(await plain('data/example'));
 }catch(e){return fail(T[8]+' ('+e.message+').')}
 let vault;try{vault=await (await fetch('data/vault.json',{cache:'no-cache'})).json()}catch(_){return fail(T[7])}
 // le code reste aussi le temps de l'onglet, pour qu'un changement de langue ne le redemande pas
 let saved='';try{saved=localStorage.getItem(KEY)||sessionStorage.getItem(KEY)||''}catch(_){}
 if(saved){try{return start(await openVault(vault,saved))}catch(_){try{localStorage.removeItem(KEY);sessionStorage.removeItem(KEY)}catch(_){}}}
 $('lockT').textContent=T[0];$('lockP').textContent=T[1];$('lockIn').setAttribute('aria-label',T[2]);$('lockKeepL').textContent=T[3];$('lockBtn').textContent=T[4];
 $('lockLang').innerHTML=CODES.map(c=>`<button type="button" data-l="${c}" aria-pressed="${c===lang}" lang="${c}">${c.toUpperCase()}</button>`).join('');
 $('lockLang').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b||b.dataset.l===lang)return;try{localStorage.setItem('wfLang',b.dataset.l)}catch(_){}location.reload()});
 $('boot').hidden=true;$('lock').hidden=false;$('lockIn').focus();
 $('lockForm').addEventListener('submit',async e=>{
  e.preventDefault();const p=$('lockIn').value.trim().toUpperCase();if(!p)return;
  $('lockBtn').disabled=true;$('lockErr').textContent='';
  try{const b=await openVault(vault,p);try{sessionStorage.setItem(KEY,p);if($('lockKeep').checked)localStorage.setItem(KEY,p)}catch(_){}start(b)}
  catch(_){$('lockErr').textContent=T[5];$('lockBtn').disabled=false;$('lockIn').select()}
 });
})();
