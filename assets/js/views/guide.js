/* ---------- Icônes, rendu commun ---------- */
const icon=d=>d.kind==='slot'?`<span class="ic slotic">${sv('<rect x="4" y="4" width="16" height="16" rx="3" stroke-dasharray="3 3"/>')}</span>`:`<span class="ic" style="background:color-mix(in srgb,${TOOL[d.tool].c} 14%,transparent);color:${TOOL[d.tool].c}">${TOOL[d.tool].l}</span>`;
const repBtn=()=>'';
const SPARK='<path d="M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>';

/* ---------- La réponse rédigée, avec effet de frappe ---------- */
let typedKey='',typeTimer=0;
function answerBlock(x,f){
 const src=qaTargets(x),sim=QA.filter(y=>y!==x&&y.t.some(t=>x.t.includes(t)||qaTargets(y).some(o=>o.p===src[0]?.p))).slice(0,4);
 return `<div class="aians" style="--i:0"><div class="aih"><span class="aisp">${sv(SPARK)}</span><b>Réponse</b><span class="aiq">${esc(x.q)}</span></div>
  <p class="aitext" data-full="${esc(x.a)}" data-key="${esc(x.id)}"></p>
  <div class="aisrc"><span>${src.length>1?'Où cliquer':'Où cliquer'}</span>${src.map(o=>prow(o,{...f,searching:false,on:()=>true})).join('')}</div>
  ${sim.length?`<div class="aisim"><span>Questions proches</span>${sim.map(y=>`<button type="button" class="kw" data-ask="${esc(y.q)}">${esc(y.q)}</button>`).join('')}</div>`:''}
  <p class="ainote">Réponse rédigée par l'équipe Analytics à partir de la bibliothèque.</p></div>`;
}
function runTyping(){
 const el=document.querySelector('.aitext');if(!el)return;const full=el.dataset.full,key=el.dataset.key;
 clearInterval(typeTimer);
 if(key===typedKey||matchMedia('(prefers-reduced-motion: reduce)').matches){el.textContent=full;typedKey=key;return}
 typedKey=key;let i=0;el.textContent='';el.classList.add('typing');
 typeTimer=setInterval(()=>{i=Math.min(full.length,i+3+Math.floor(Math.random()*3));el.textContent=full.slice(0,i);if(i>=full.length){clearInterval(typeTimer);el.classList.remove('typing')}},22);
}

/* ---------- Le guide : page de résultat quand on cherche ---------- */
function resultsPage(f){
 const ans=qaAnswer(),qs=qaMatches().filter(m=>!ans||m.x!==ans).slice(0,4);
 let h=`<div class="ghead"><button type="button" class="gback" data-gq>← Revenir aux thèmes</button></div>`;
 if(ans){h+=answerBlock(ans,f);const others=f.ranked.filter(o=>!qaTargets(ans).some(t=>t.id===o.id)).slice(0,6);if(others.length)h+=`<details class="amore"><summary>Voir aussi ${plural(others.length,'autre résultat')}</summary><div class="glist">${others.map(o=>prow(o,f,true)).join('')}</div></details>`}
 else{
  const res=f.ranked.slice(0,12);
  h+=`<div class="ghead"><h1>${res.length?(f.full?'Voici ce qui correspond':'Le plus proche de votre recherche'):'Rien ne correspond'}</h1><p>${res.length?`Pour « ${esc(st.q.trim())} »`:'Essayez un mot plus simple, posez une question, ou choisissez un thème.'}</p></div>`;
  if(qs.length)h+=`<div class="aisim lead"><span>${sv(SPARK)} Une question toute prête</span>${qs.map(m=>`<button type="button" class="kw" data-ask="${esc(m.x.q)}">${esc(m.x.q)}</button>`).join('')}</div>`;
  h+=`<div class="glist">${res.map(o=>prow(o,f,true)).join('')}</div>`;
 }
 return h;
}


/* Le guide : thème, puis précision, puis dashboard. Quand on cherche, page de résultat ou réponse rédigée. */
const PLAIN=Object.fromEntries(Object.entries(BIB.themes).map(([k,v])=>[k,[v.title,v.examples,v.icon]]));
const guide={p:'',z:''};
function prow(o,f,big){const dash=o.kind==='dash',u=dash&&safeUrl(o.u),p=PB[o.p],on=f.on(o),cls=`prow${dash?'':' empty'}${f.searching&&on?' hit':''}${f.searching&&!on?' dim':''}${big?' big':''}`;
 const meta=`<i style="background:${p.c}"></i>${hl(SHORT[o.p])} › ${hl(o.z)}${dash?' · '+esc(TOOL[o.tool].n):''}${o.access?' · Accès : '+esc(o.access):''}`;
 const inner=`${icon(o)}<span class="pt"><b>${hl(o.t)}</b><p>${dash?hl(o.d):(o.link?'Un lien existe dans la map, il reste à l\'ajouter. Demandez à l\'équipe Analytics.':'Pas encore de dashboard pour cette catégorie. Demandez à l\'équipe Analytics.')}</p><small>${meta}</small></span><span class="pbtn">${dash?(u?'Ouvrir ↗':'Lien manquant'):(o.link?'Lien à ajouter':'Vide')}</span>`;
 return u?`<a class="${cls}" href="${esc(u)}" target="_blank" rel="noopener" data-id="${esc(o.id)}">${inner}${repBtn(o)}</a>`:`<button type="button" class="${cls}" data-slot="${esc(o.id)}" data-id="${esc(o.id)}">${inner}</button>`}
function viewGuide(f){
 const step=f.searching?3:guide.z?3:guide.p?2:1;
 const steps=['Thème','Précision','Dashboard'].map((s,i)=>`<li class="${i+1<step?'done':i+1===step?'cur':''}"><span>${i+1<step?'✓':i+1}</span>${s}</li>`).join('');
 let h=`<ol class="gsteps">${steps}</ol>`;
 if(f.searching){h+=resultsPage(f);
 }else if(!guide.p){
  h+=`<div class="ghead"><h1>Que voulez-vous suivre ?</h1><p>Choisissez ce qui ressemble le plus à votre question. Pas besoin de connaître le nom du dashboard.</p></div>
  <div class="gcards">${P.map((p,i)=>{const [t,sub,ic]=PLAIN[p.id]||[p.n,'',''];const nd=D.filter(d=>d.p===p.id).length;return `<button type="button" class="gcard" data-gp="${p.id}" style="--pc:${p.c};--i:${i}"><span class="gic">${sv(ic)}</span><b>${esc(t)}</b><small>${esc(sub)}</small><em>${nd?plural(nd,'dashboard'):'bientôt'}</em></button>`}).join('')}</div>
  <div class="gfaq"><span>Ou posez directement une question</span>${QA.slice(0,8).map(x=>`<button type="button" class="kw" data-ask="${esc(x.q)}">${esc(x.q)}</button>`).join('')}</div>`;
 }else if(!guide.z){
  const p=PB[guide.p],items=ITEMS.filter(o=>o.p===p.id),zones=zonesOf(p.id).map(z=>({z,items:items.filter(o=>o.z===z)})).filter(x=>x.items.length);
  h+=`<div class="ghead"><button type="button" class="gback" data-gp="">← Changer de thème</button><h1>${esc((PLAIN[p.id]||[p.n])[0])} : plus précisément ?</h1><p>${esc(p.n)}</p></div>
  <div class="gzones">${zones.map((zn,i)=>{const nd=zn.items.filter(o=>o.kind==='dash').length;return `<button type="button" class="gzone" data-gz="${esc(zn.z)}" style="--pc:${p.c};--i:${i}"><b>${esc(zn.z)}</b><small>${esc(zn.items.slice(0,3).map(o=>o.t).join(', '))}${zn.items.length>3?'…':''}</small><em>${nd?plural(nd,'dashboard'):'pas encore de dashboard'}</em></button>`}).join('')}<button type="button" class="gzone all" data-gz="*" style="--pc:${p.c}"><b>Tout voir</b><small>Les ${items.length} éléments de ce thème</small></button></div>`;
 }else{
  const p=PB[guide.p],its=ITEMS.filter(o=>o.p===p.id&&(guide.z==='*'||o.z===guide.z)).sort((a,b)=>(a.kind===b.kind?0:a.kind==='dash'?-1:1));
  h+=`<div class="ghead"><button type="button" class="gback" data-gz="">← ${esc(p.n)}</button><h1>${guide.z==='*'?esc(p.n):esc(guide.z)}</h1><p>${plural(its.filter(o=>o.kind==='dash').length,'dashboard')} à ouvrir${its.some(o=>o.kind==='slot')?', et les catégories encore vides pour savoir quoi demander':''}.</p></div><div class="glist">${its.map(o=>prow(o,f,true)).join('')}</div>`;
 }
 h+=`<p class="ghelp">Toujours perdu ? Posez votre question dans la barre en bas, comme à un collègue${QA.length?' : '+QA.slice(0,2).map(x=>'« '+esc(x.q.charAt(0).toLowerCase()+x.q.slice(1))+' »').join(', ')+'…':'.'}</p>`;
 $('guide').innerHTML=h;
}
