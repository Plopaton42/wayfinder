/* ---------- Textes fixes de la page, dans la langue choisie ---------- */
document.title=tr('appName');
$('brandT').textContent=tr('appName');$('brandS').textContent=tr('tagline');
$('nav').setAttribute('aria-label',tr('views'));$('vGuide').setAttribute('aria-label',tr('guideAria'));$('vExplorer').setAttribute('aria-label',tr('explorerAria'));
$('sugg').setAttribute('aria-label',tr('suggestions'));document.querySelector('.rph-l').textContent=tr('askLabel');
$('q').setAttribute('aria-label',tr('askAria'));$('clr').setAttribute('aria-label',tr('clear'));

/* ---------- Choix de la langue : la page se recharge dans la langue choisie ---------- */
const langB=$('lang'),langM=$('langm');
langB.textContent=LANG.toUpperCase();langB.setAttribute('aria-label',tr('language')+tr('colon')+LANGS.find(l=>l[0]===LANG)[1]);langB.title=tr('language');
langM.innerHTML=LANGS.map(([k,n])=>`<button type="button" role="menuitemradio" aria-checked="${k===LANG}" data-lang="${k}" lang="${k}"><b>${k.toUpperCase()}</b><span>${n}</span></button>`).join('');
const langOpen=o=>{langM.hidden=!o;langB.setAttribute('aria-expanded',o);if(o)langM.querySelector('[aria-checked="true"]')?.focus()};
langB.addEventListener('click',e=>{e.stopPropagation();langOpen(langM.hidden)});
langM.addEventListener('click',e=>{const b=e.target.closest('[data-lang]');if(!b)return;langOpen(false);if(b.dataset.lang!==LANG){store('wfLang',b.dataset.lang);location.reload()}});
langM.addEventListener('keydown',e=>{const bs=[...langM.querySelectorAll('button')],i=bs.indexOf(document.activeElement);
 if(e.key==='Escape'){e.preventDefault();langOpen(false);langB.focus()}
 else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();bs[(i+(e.key==='ArrowDown'?1:-1)+bs.length)%bs.length].focus()}});
document.addEventListener('click',e=>{if(!langM.hidden&&!e.target.closest('.langw'))langOpen(false)});

/* ---------- Mode clair / sombre, coque ---------- */
const isDark=()=>{const r=document.documentElement;const m=r.dataset.mode||r.dataset.theme;return m?m==='dark':matchMedia('(prefers-color-scheme: dark)').matches};
const setMode=t=>{const r=document.documentElement;r.dataset.mode=t;r.style.setProperty('color-scheme',t,'important');document.body.style.setProperty('color-scheme',t,'important')};
if(document.documentElement.dataset.mode)setMode(document.documentElement.dataset.mode);
const paintMode=()=>{const d=isDark();$('mode').innerHTML=d?ico.sun:ico.moon;$('mode').setAttribute('aria-label',d?tr('toLight'):tr('toDark'));$('mode').title=d?tr('light'):tr('dark')};
function paintNav(){
 const nav=$('nav');
 if(!nav.querySelector('button'))nav.insertAdjacentHTML('beforeend',VIEWS.map(([k,l,p])=>`<button type="button" role="tab" data-view="${k}" aria-label="${l}" title="${l}">${sv(p)}<span>${l}</span></button>`).join(''));
 nav.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-selected',b.dataset.view===st.view));
 const b=nav.querySelector(`[data-view="${st.view}"]`);
 if(b){$('pill').style.width=b.offsetWidth+'px';$('pill').style.transform=`translateX(${b.offsetLeft}px)`}
}
let recent=[];try{recent=JSON.parse(localStorage.getItem('bibAnalyticsRecent')||'[]')}catch(_){}
const remember=u=>{recent=[u,...recent.filter(x=>x!==u)].slice(0,4);store('bibAnalyticsRecent',JSON.stringify(recent))};

/* ---------- Rendu ---------- */
function render(){
 const f=focusOf();
 $('clr').hidden=!st.q;$('qwrap').classList.toggle('has',!!st.q);
 const ans=qaAnswer(),ns=f.ids.size-f.dashCount;
 $('cnt').textContent=ans?tr('answerReady'):f.active?(f.ids.size?(f.dashCount?tr('nDash',f.dashCount):'')+(f.dashCount&&ns?' · ':'')+(ns?tr('nEmpty',ns):''):tr('noResult')):tr('nDash',D.length);
 paintNav();paintMode();
 $('vGuide').hidden=st.view!=='guide';$('vExplorer').hidden=st.view!=='explorer';
 if(st.view==='guide')viewGuide(f);else viewExplorer(f);
 paintSugg(f);paintGhost();
 if(st.view==='guide')runTyping();
}
const setView=v=>{if(v===st.view)return;st.view=v;store('bibGuideView',v);render()};

/* ---------- Événements ---------- */
document.addEventListener('click',e=>{
 const si=e.target.closest('[data-si]');if(si){actOn(sg.list[+si.dataset.si]);return}
 const ak=e.target.closest('[data-ask]');if(ak){ask(ak.dataset.ask);return}
 const kw=e.target.closest('[data-kw]');if(kw){const v=kw.dataset.kw;st.q=v;$('q').value=v;sg.open=false;render();return}
 const v=e.target.closest('[data-view]');if(v){setView(v.dataset.view);return}
 const gp=e.target.closest('[data-gp]');if(gp){guide.p=gp.dataset.gp;guide.z='';render();$('vGuide').scrollTo({top:0});return}
 const gz=e.target.closest('[data-gz]');if(gz){guide.z=gz.dataset.gz;render();$('vGuide').scrollTo({top:0});return}
 if(e.target.closest('[data-gq]')){st.q='';$('q').value='';guide.p='';guide.z='';render();return}
 if(e.target.closest('[data-focusq]')){$('q').focus();return}
 const xp=e.target.closest('[data-xp]');if(xp){ex.p=xp.dataset.xp;ex.z='';ex.id='';render();return}
 const xz=e.target.closest('[data-xz]');if(xz){ex.z=xz.dataset.xz;ex.id='';render();return}
 const xi=e.target.closest('[data-xi]');if(xi){ex.id=xi.dataset.xi;render();return}
 if(e.target.closest('[data-xback]')){if(ex.id)ex.id='';else if(ex.z)ex.z='';else ex.p='';render();return}
 const sl=e.target.closest('[data-slot]');if(sl){const o=ITEMS.find(x=>x.id===sl.dataset.slot);if(o)slotInfo(o);return}
 const a=e.target.closest('a[href]');if(a&&safeUrl(a.href)){remember(a.href);return}
});
$('mode').addEventListener('click',()=>{const t=isDark()?'light':'dark';setMode(t);store('bibAnalyticsMode',t);paintMode()});
new MutationObserver(()=>{const m=document.documentElement.dataset.mode;if(m&&document.documentElement.style.getPropertyValue('color-scheme')!==m)setMode(m);paintMode()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','style','class']});
$('q').addEventListener('input',e=>{st.q=e.target.value;sg.open=true;sg.sel=-1;render()});
$('q').addEventListener('focus',openSugg);
$('q').addEventListener('click',()=>{openSugg();paintGhost()});
$('q').addEventListener('blur',()=>setTimeout(()=>{if(!$('sugg').contains(document.activeElement)&&document.activeElement!==$('q'))closeSugg()},120));
$('sugg').addEventListener('pointerdown',e=>{if(e.target.closest('button'))e.preventDefault()});
$('q').addEventListener('keydown',e=>{
 if(e.key==='Tab'&&!e.shiftKey&&!st.q&&rot.cur){e.preventDefault();setQ(rot.cur);return}
 const c=$('ghost').dataset.c||'';
 if((e.key==='Tab'&&!e.shiftKey||e.key==='ArrowRight'&&e.target.selectionStart===e.target.value.length)&&c){e.preventDefault();const full=$('ghost').dataset.full;setQ(full||st.q+c);return}
 if(e.key==='ArrowDown'){e.preventDefault();if(!sg.open)openSugg();moveSel(1);return}
 if(e.key==='ArrowUp'){e.preventDefault();moveSel(-1);return}
 if(e.key==='Escape'){e.preventDefault();if(sg.open&&st.q){closeSugg();return}if(st.q){setQ('');return}closeSugg();e.target.blur();return}
 if(e.key==='Enter'){e.preventDefault();if(sg.sel>=0){actOn(sg.list[sg.sel]);return}
  const ans=qaAnswer();if(ans){ask(ans.q);return}
  const qm=qaMatches()[0];if(qm&&isQuestion(st.q)){ask(qm.x.q);return}
  const f=focusOf(),d=f.ranked[0];if(d&&f.ranked.length===1&&d.kind==='dash'){actOn(d);return}
  st.view==='guide'||setView('guide');closeSugg();$('q').blur()}
});
$('q').addEventListener('keyup',e=>{if(/^Arrow(Left|Right)$|^Home$|^End$/.test(e.key))paintGhost()});
$('clr').addEventListener('click',e=>{e.preventDefault();st.q='';$('q').value='';render();$('q').focus()});
document.addEventListener('keydown',e=>{
 if(sg.open&&e.key==='Escape'&&e.target!==$('q')){closeSugg();return}
 if(((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')||(e.key==='/'&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName))){e.preventDefault();$('q').focus();$('q').select()}
});
document.addEventListener('keydown',exKey);
addEventListener('resize',paintNav);
document.fonts?.ready?.then(paintNav);
/* barre de recherche : des questions défilent tant que le champ est vide ; Tab reprend celle affichée */
const rot={i:0,order:[],cur:''};
function rotNext(first){
 if(!QA.length)return;if(!rot.order.length)rot.order=QA.map((_,i)=>i).sort(()=>Math.random()-.5);
 const x=QA[rot.order[rot.i++%rot.order.length]],el=$('rphq'),t=x.q.charAt(0).toLowerCase()+x.q.slice(1);rot.cur=x.q;
 if(first||matchMedia('(prefers-reduced-motion: reduce)').matches){el.textContent=t;return}
 el.classList.remove('in');el.classList.add('out');setTimeout(()=>{el.textContent=t;el.classList.remove('out');el.classList.add('in')},280);
}
rotNext(true);setInterval(()=>{if(!st.q&&!document.hidden)rotNext()},3600);
render();
