/* ---------- Barre de recherche augmentée : questions, complétion, résultats ---------- */
const sg={open:false,sel:-1,list:[]};
let compFull='';
function completion(){
 compFull='';const q=st.q,el=$('q');if(!q||el.selectionStart!==q.length)return '';
 const nq=norm(q);if(nq.trim().length<2)return '';
 if(nq.length>=4){for(const x of QA)for(const [n,s] of [[x.nq,x.q],...x.nalt.map((a,i)=>[a,x.alt[i]])])if(n.startsWith(nq)&&n.length>nq.length&&n===norm(s)){compFull=s;return s.slice(nq.length)}}
 if(/\s$/.test(q))return '';
 const m=nq.match(/([a-z0-9€']+)$/);if(!m||m[1].length<2)return '';const t=m[1];let best=null;
 for(const v of VOCAB){let sfx='';if(nq.length>t.length&&v.k.startsWith(nq)&&v.k.length>nq.length)sfx=v.s.slice(nq.length);else if(v.k.startsWith(t)&&v.k.length>t.length)sfx=v.s.slice(t.length);if(!sfx)continue;const sc=v.w*10-v.k.length*.15+(v.k.startsWith(nq)?20:0);if(!best||sc>best.sc)best={sfx,sc}}
 return best?best.sfx:'';
}
function paintGhost(){const c=sg.open?completion():'';$('ghost').innerHTML=c?`<i>${esc(st.q)}</i>${esc(c)}<kbd>tab</kbd>`:'';$('ghost').dataset.c=c;$('ghost').dataset.full=c&&compFull?compFull:''}
const pathOf=o=>`${SHORT[o.p]} › ${o.z}`;
function slotInfo(o){toast(o.link?`${o.t} : un lien existe dans la map, il reste à l'ajouter ici`:`${o.t} : pas encore de dashboard pour cette catégorie`)}
function actOn(o){
 if(!o)return;
 if(o.qa){ask(o.qa.q);return}
 if(o.kind==='dash'){const u=safeUrl(o.u);if(u){openUrl(u);remember(u)}else toast('Lien manquant pour ce dashboard');return}
 st.q=o.t;$('q').value=o.t;closeSugg();render();slotInfo(o);
}
function ask(q){st.q=q;$('q').value=q;sg.open=false;sg.sel=-1;st.view='guide';render();$('vGuide').scrollTo({top:0,behavior:'smooth'});$('q').blur()}
function qrow(x,i,ans){return `<button type="button" class="sres sq${ans?' best':''}" role="option" id="sr${i}" data-si="${i}" aria-selected="${sg.sel===i}" style="--i:${i}"><span class="qi">${ans?sv(SPARK):'?'}</span><span><b>${hl(x.q)}</b><small>${ans?'Réponse toute prête, appuyez sur Entrée':'Question fréquente'}</small></span><span class="act">${ans?'Voir la réponse':'Demander'} →</span></button>`}
function sres(o,i){const dash=o.kind==='dash',u=dash&&safeUrl(o.u);
 return `<button type="button" class="sres" role="option" style="--i:${i+2}" id="sr${i}" data-si="${i}" aria-selected="${sg.sel===i}">${icon(o)}<span><b>${hl(o.t)}</b><small>${hl(pathOf(o))}${dash?' · '+TOOL[o.tool].n:''}</small></span><span class="act${dash?'':' e'}">${dash?(u?'Ouvrir ↗':'Lien manquant'):(o.link?'Lien à ajouter':'Vide')}</span></button>`}
function paintSugg(f){
 const box=$('sugg');
 if(!sg.open){box.classList.remove('on');box.innerHTML='';sg.list=[];return}
 let h='';sg.list=[];
 if(!f.searching){
  h+=`<div class="sg-h">On vous pose souvent ces questions</div>`;QA.slice(0,6).forEach(x=>{sg.list.push({qa:x});h+=qrow(x,sg.list.length-1)});
  const rs=recent.map(u=>D.find(d=>d.u===u)).filter(Boolean).slice(0,3);if(rs.length){h+=`<div class="sg-h">Ouverts récemment</div>`;rs.forEach(o=>{sg.list.push(o);h+=sres(o,sg.list.length-1)})}
 }else{
  const ans=qaAnswer(),qs=qaMatches().slice(0,4);
  if(qs.length){h+=`<div class="sg-h">${ans?'Votre question':'Questions toutes prêtes'}</div>`;qs.forEach((m,k)=>{sg.list.push({qa:m.x});h+=qrow(m.x,sg.list.length-1,ans&&k===0&&m.x===ans)})}
  const res=qs.length&&words().every(w=>w.length<3)?[]:f.ranked.slice(0,qs.length?5:7);
  if(res.length){h+=`<div class="sg-h">${f.full?'Dashboards':'Les plus proches'} · ${f.ranked.length}</div>`;res.forEach(o=>{sg.list.push(o);h+=sres(o,sg.list.length-1)})}
  if(!qs.length&&!res.length)h+=`<div class="sg-h">Rien pour « ${esc(st.q.trim())} ». Essayez un mot plus simple, ou posez une question : « où trouver… »</div>`;
 }
 h+=`<div class="sfoot"><span><kbd>↑↓</kbd>choisir</span><span><kbd>↵</kbd>valider</span><span><kbd>tab</kbd>compléter</span><span><kbd>esc</kbd>fermer</span></div>`;
 if(sg.sel>=sg.list.length)sg.sel=sg.list.length-1;
 box.innerHTML=h;box.classList.add('on');
}
const openSugg=()=>{if(sg.open)return;sg.open=true;sg.sel=-1;render()};
const closeSugg=()=>{if(!sg.open)return;sg.open=false;sg.sel=-1;paintSugg(focusOf());paintGhost()};
function moveSel(k){const n=sg.list.length;if(!n)return;sg.sel=k>0?(sg.sel+1>n-1?-1:sg.sel+1):(sg.sel-1<-1?n-1:sg.sel-1);$('sugg').querySelectorAll('.sres').forEach(b=>b.setAttribute('aria-selected',+b.dataset.si===sg.sel));$('sr'+sg.sel)?.scrollIntoView({block:'nearest'});$('q').setAttribute('aria-activedescendant',sg.sel>=0?'sr'+sg.sel:'')}
const setQ=v=>{st.q=v;$('q').value=v;sg.sel=-1;render();$('q').focus()};
