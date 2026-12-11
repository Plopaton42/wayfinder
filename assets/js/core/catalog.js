/* Le catalogue : les données JSON adaptées, plus toutes les catégories de la map sans dashboard (« catégories vides ») */
const BIB=window.BIB;
const P=BIB.poles.map(p=>({id:p.id,n:tc(p.name),n0:p.name,m:p.mapName,d:tc(p.description),c:p.color}));
const PB=Object.fromEntries(P.map(p=>[p.id,p]));
const SHORT=Object.fromEntries(BIB.poles.map(p=>[p.id,tc(p.short)]));
const TOOL=Object.fromEntries(Object.entries(BIB.tools).map(([k,t])=>[k,{n:t.name,l:t.letter,c:t.color}]));
const LOCAL=BIB.dashboards.map(d=>({id:d.id,t:d.title,p:d.pole,s:d.zone,tool:d.tool,u:d.url,d:tc(d.description),d0:d.description,k:d.keywords,owner:d.owner,access:d.access,verified:d.verified,f:tc(d.note)}));
const ZONEMAP=BIB.map.zoneAliases;
const MAPTREE=Object.fromEntries(Object.entries(BIB.map.tree).map(([k,zs])=>[k,zs.map(z=>[z.zone,z.items.map(i=>[i.title,i.linkInMap?1:0])])]));
// synonymes multilingues : une recherche trouve la catégorie quelle que soit la langue employée
const SYNG=BIB.synonyms;
const SYN=new Map();for(const g of SYNG)for(const w of g){const s=SYN.get(w)||new Set();g.forEach(x=>s.add(x));SYN.set(w,s)}
const rawZone=d=>ZONEMAP[d.s]||d.s||'Divers';
const zoneOf=d=>tc(rawZone(d));
function indexItem(o){const p=PB[o.p];if(o.kind==='dash'){o.rz=rawZone(o);o.z=zoneOf(o);o.rt=o.t}o.ht=norm(o.t);o.tt=toks(o.ht);o.nz=norm(o.z);o.zt=toks(o.nz);o.pt=toks(norm([p.n,p.m,SHORT[o.p]].join(' ')));o.hay=norm([o.t,o.z,o.d,p.n,p.m,SHORT[o.p],...(LANG==='fr'?[]:[o.rt,o.rz,o.d0||'',p.n0]),o.tool?TOOL[o.tool].n:'',o.k||'',o.owner||''].join(' '));o.tok=toks(o.hay);return o}
const index=d=>{d.p=PB[d.p]?d.p:'kpi';d.tool=TOOL[d.tool]?d.tool:'tab';d.kind='dash';return indexItem(d)};
const STOP=new Set('le la les l de des du d un une et ou a au aux en dans sur pour par avec mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs ce cet cette ces qui que quoi quel quelle quels quelles comment combien pourquoi est sont ai as avons avez ont il elle on je tu nous vous ils elles y ne pas plus moins se s qu c j n m t me te voir trouver dashboard dashboards tableau bord the of for on in and to cherche chercher veux voudrais besoin'.split(' '));
if(LANG!=='fr')STOP_EXTRA.forEach(w=>STOP.add(w));
let D=LOCAL.map(d=>index({...d}));
function buildSlots(){const out=[];for(const p of P)(MAPTREE[p.id]||[]).forEach(([z,leaves])=>leaves.forEach(([t,link])=>{if(D.some(d=>d.p===p.id&&norm(d.t)===norm(t)))return;out.push(indexItem({id:'s-'+p.id+'-'+norm(z+' '+t).replace(/[^a-z0-9]+/g,'-'),kind:'slot',p:p.id,z:tc(z),t:tc(t),rz:z,rt:t,link:!!link,u:'',tool:'',d:link?tr('linkLib'):tr('catEmpty')}))}));return out}
let SLOTS=buildSlots(),ITEMS=[...D,...SLOTS];
const POLES=P.slice();
const zonesOf=pid=>{const zs=[];for(const d of D.filter(x=>x.p===pid).sort((a,b)=>a.z.localeCompare(b.z,LANG)))if(!zs.includes(d.z))zs.push(d.z);for(const [z0] of (MAPTREE[pid]||[])){const z=tc(z0);if(!zs.includes(z))zs.push(z)}return zs};
// Vocabulaire pour la complétion : titres, catégories, pôles et synonymes
let VOCAB=[];
function buildVocab(){const m=new Map();const add=(s,w)=>{const k=norm(s).trim();if(k.length<2)return;const e=m.get(k);if(e)e.w+=w;else m.set(k,{k,s:String(s),w})};for(const o of ITEMS){add(o.t,o.kind==='dash'?3:2);add(o.z,2);o.t.split(/[\s,·]+/).forEach(x=>x.length>3&&add(x,1))}for(const p of P){add(p.n,2);add(SHORT[p.id],2)}for(const g of SYNG)for(const w of g)if(w.length>3)add(w,.5);VOCAB=[...m.values()]}
buildVocab();
