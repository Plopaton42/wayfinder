/* L'explorateur : pôles, zones, dashboards et fiche, en colonnes, navigable au clavier */
const ex={p:'',z:'',id:'',lastQ:''};
function viewExplorer(f){
 const q=f.searching?norm(st.q):'';
 if(q&&q!==ex.lastQ&&f.ranked[0]){const t=f.ranked[0];ex.p=t.p;ex.z=t.z;ex.id=t.id}
 ex.lastQ=q;
 const cnt=arr=>f.searching?arr.filter(f.on).length:0;
 const col=(title,rows,empty)=>`<div class="xcol"><div class="xh">${title}</div><div class="xrows" role="listbox">${rows||`<p class="xempty">${empty}</p>`}</div></div>`;
 const c1=P.map(p=>{const its=ITEMS.filter(o=>o.p===p.id),h=cnt(its),nd=its.filter(o=>o.kind==='dash').length;return `<button type="button" class="xr${ex.p===p.id?' sel':''}${f.searching&&!h?' dim':''}" data-xp="${p.id}" role="option" aria-selected="${ex.p===p.id}"><i style="background:${p.c}"></i><span>${hl(p.n)}</span><em>${h?`<b>${h}</b>`:nd}</em>${sv('<path d="m9 6 6 6-6 6"/>')}</button>`}).join('');
 let c2='',c3='',det='';
 if(ex.p){const its=ITEMS.filter(o=>o.p===ex.p);c2=zonesOf(ex.p).map(z=>({z,items:its.filter(o=>o.z===z)})).filter(x=>x.items.length).map(zn=>{const h=cnt(zn.items);return `<button type="button" class="xr${ex.z===zn.z?' sel':''}${f.searching&&!h?' dim':''}" data-xz="${esc(zn.z)}" role="option" aria-selected="${ex.z===zn.z}">${sv('<path d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/>')}<span>${hl(zn.z)}</span><em>${h?`<b>${h}</b>`:zn.items.length}</em>${sv('<path d="m9 6 6 6-6 6"/>')}</button>`}).join('')}
 if(ex.p&&ex.z){c3=ITEMS.filter(o=>o.p===ex.p&&o.z===ex.z).sort((a,b)=>(a.kind===b.kind?0:a.kind==='dash'?-1:1)).map(o=>`<button type="button" class="xr${ex.id===o.id?' sel':''}${o.kind==='slot'?' xslot':''}${f.searching&&!f.on(o)?' dim':''}${f.searching&&f.on(o)?' hit':''}" data-xi="${esc(o.id)}" data-id="${esc(o.id)}" role="option" aria-selected="${ex.id===o.id}">${o.kind==='dash'?`<span class="xt" style="color:${TOOL[o.tool].c}">${TOOL[o.tool].l}</span>`:'<span class="xt e">○</span>'}<span>${hl(o.t)}</span></button>`).join('')}
 const o=ex.id&&ITEMS.find(x=>x.id===ex.id);
 if(o){const dash=o.kind==='dash',u=dash&&safeUrl(o.u),p=PB[o.p];det=`<div class="xdet"><div class="apath"><i style="background:${p.c}"></i>${esc(p.n)} › ${esc(o.z)}</div>${icon(o)}<h2>${hl(o.t)}</h2><p>${dash?hl(o.d):(o.link?'Un lien existe dans la map, il reste à l\'ajouter ici.':'Pas encore de dashboard pour cette catégorie.')}</p><dl>${dash?`<dt>Outil</dt><dd>${esc(TOOL[o.tool].n)}</dd>`:''}<dt>Propriétaire</dt><dd>${esc(o.owner||'Équipe Analytics')}</dd><dt>Accès</dt><dd>${esc(o.access||'À demander à l\'équipe Analytics')}</dd>${o.f?`<dt>Note</dt><dd>${esc(o.f)}</dd>`:''}</dl>${u?`<a class="abtn" href="${esc(u)}" target="_blank" rel="noopener">Ouvrir ↗</a>`:`<span class="abtn ghost">${dash?'Lien manquant':'Bureau vide'}</span>`}</div>`}
 const lvl=o?3:ex.z?2:ex.p?1:0;
 $('explorer').dataset.level=lvl;
 $('explorer').innerHTML=`<div class="xbar">${lvl?`<button type="button" class="gback" data-xback>← Retour</button>`:''}<span>${ex.p?esc(PB[ex.p].n):'Tous les pôles'}${ex.z?' › '+esc(ex.z):''}</span><em>Flèches du clavier pour naviguer</em></div><div class="xcols">${col('Pôles',c1,'')}${col('Zones',c2,'Choisissez un pôle')}${col('Dashboards',c3,'Choisissez une zone')}<div class="xcol xdetc"><div class="xh">Fiche</div>${det||'<p class="xempty">Choisissez un dashboard pour voir sa fiche</p>'}</div></div>`;
}
function exKey(e){
 if(st.view!=='explorer'||e.target===$('q')||e.metaKey||e.ctrlKey)return;
 const k=e.key;if(!/^Arrow(Up|Down|Left|Right)$|^Enter$/.test(k))return;
 const lists=[P.map(p=>p.id),ex.p?zonesOf(ex.p).filter(z=>ITEMS.some(o=>o.p===ex.p&&o.z===z)):[],ex.p&&ex.z?ITEMS.filter(o=>o.p===ex.p&&o.z===ex.z).sort((a,b)=>(a.kind===b.kind?0:a.kind==='dash'?-1:1)).map(o=>o.id):[]];
 const lvl=ex.id?2:ex.z?1:0,cur=[ex.p,ex.z,ex.id][lvl],L=lists[lvl];e.preventDefault();
 if(k==='ArrowDown'||k==='ArrowUp'){const i=L.indexOf(cur),n=L[(i+(k==='ArrowDown'?1:-1)+L.length)%L.length]??L[0];if(lvl===0){ex.p=n;ex.z='';ex.id=''}else if(lvl===1){ex.z=n;ex.id=''}else ex.id=n}
 else if(k==='ArrowRight'){if(lvl===0&&ex.p&&lists[1][0]){ex.z=lists[1][0]}else if(lvl===1&&ex.z){const l3=ITEMS.filter(o=>o.p===ex.p&&o.z===ex.z).sort((a,b)=>(a.kind===b.kind?0:a.kind==='dash'?-1:1));ex.id=l3[0]?.id||''}else if(!ex.p)ex.p=P[0].id}
 else if(k==='ArrowLeft'){if(ex.id)ex.id='';else if(ex.z)ex.z='';else ex.p=''}
 else if(k==='Enter'&&ex.id){const o=ITEMS.find(x=>x.id===ex.id);if(o)actOn(o);return}
 render();requestAnimationFrame(()=>document.querySelector('#explorer .xr.sel:last-of-type, #explorer .xcol:nth-child(3) .xr.sel')?.scrollIntoView({block:'nearest'}));
}
