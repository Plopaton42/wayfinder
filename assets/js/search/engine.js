/* Moteur de recherche : synonymes, préfixes, fautes de frappe, classement par couverture des mots */
const GEN=new Set('kpi kpis indicateur indicateurs report reporting rapport rapports suivi stats statistiques analyse analyses data chiffres metrique metriques dashboard dashboards'.split(' '));
const words=()=>{const all=toks(norm(st.q));const w=all.filter(x=>!STOP.has(x));return w.length?w:all};
const varCache=new Map();
const variants=w=>{if(varCache.has(w))return varCache.get(w);const s=new Set([w]);for(const [k,g] of SYN)if(k===w||(w.length>=4&&k.startsWith(w)))g.forEach(x=>s.add(x));const out=[...s];varCache.set(w,out);return out};
const tokHit=(arr,w)=>w.length<3?arr.includes(w):arr.some(t=>t===w||t.startsWith(w)||(w.length>=5&&Math.abs(t.length-w.length)<=1&&lev(t,w)<=1));
function wordScore(o,w){let best=0;for(const v of variants(w)){const s=tokHit(o.tt,v)?3:tokHit(o.zt,v)?2:tokHit(o.pt,v)?1.2:tokHit(o.tok,v)?1:0;if(s>best)best=s;if(best===3)break}return best}
const hlWords=()=>{const out=new Set();for(const w of words())for(const v of variants(w))if(v.length>=2)out.add(v);return [...out]};
const hl=txt=>{const ws=hlWords();txt=String(txt??'');if(!ws.length)return esc(txt);const n=norm(txt),mk=new Array(txt.length).fill(0);ws.forEach(w=>{let i=n.indexOf(w);while(i>-1){if((i===0||!/[a-z0-9]/.test(n[i-1]))&&(w.length>=3||!/[a-z0-9]/.test(n[i+w.length]||'')))mk.fill(1,i,i+w.length);i=n.indexOf(w,i+1)}});let o='',on=0;for(let i=0;i<txt.length;i++){if(mk[i]&&!on){o+='<mark>';on=1}if(!mk[i]&&on){o+='</mark>';on=0}o+=esc(txt[i])}return o+(on?'</mark>':'')};
function focusOf(){
 const ws=words(),searching=ws.length>0;
 const pool=ITEMS.filter(o=>(!st.tool||(o.kind==='dash'&&o.tool===st.tool))&&(!st.pole||o.p===st.pole));
 let set=pool.slice(),max=0;const cover=new Map(),score=new Map();
 if(searching){
  const allGen=ws.every(w=>GEN.has(w));
  for(const o of pool){let c=0,s=0;for(const w of ws){const x=wordScore(o,w);if(x){c++;s+=x}else if(!allGen&&GEN.has(w))c++}cover.set(o.id,c);score.set(o.id,s);if(c>max)max=c}
  if(!allGen&&max===ws.filter(w=>GEN.has(w)).length)max=0;
  set=max?pool.filter(o=>cover.get(o.id)===max).sort((a,b)=>score.get(b.id)-score.get(a.id)||(a.kind===b.kind?0:a.kind==='dash'?-1:1)):[];
 }
 const ids=new Set(set.map(o=>o.id));
 const active=searching||!!st.tool||!!st.pole;
 return {searching,active,ids,ranked:set,full:searching&&max===ws.length,max,on:o=>!active||ids.has(o.id),dashCount:set.filter(o=>o.kind==='dash').length};
}
// mots-clés liés à l'intention : synonymes, catégorie, pôle, voisins
function related(o){const out=[];const push=s=>{s=String(s);if(s.length>2&&!out.some(x=>norm(x)===norm(s))&&norm(s)!==o.ht)out.push(s)};
 for(const t of o.tt)for(const v of SYN.get(t)||[])if(v!==t&&!v.startsWith(t)&&!t.startsWith(v))push(v);
 push(o.z);push(SHORT[o.p]);
 ITEMS.filter(x=>x.p===o.p&&x.z===o.z&&x.id!==o.id).slice(0,5).forEach(x=>push(x.t));
 for(const t of o.zt)for(const v of SYN.get(t)||[])if(v!==t&&!v.startsWith(t)&&!t.startsWith(v))push(v);
 return out.slice(0,12)}
