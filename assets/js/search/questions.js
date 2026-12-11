/* Questions et réponses rédigées. Pas d'IA : une base de questions (data/questions.json), des mots-clés, des réponses écrites.
   Cible : id de dashboard (d16), catégorie vide (slot:pôle:titre) ou zone entière (zone:pôle:zone). */
const QL=BIB.i18n?.[LANG]?.questions;
const QA=BIB.questions.map((x,i)=>{const y=QL?.[i];return y?{q:y.question,alt:y.variants,k:[...y.keywords,...x.keywords].join(' '),t:x.targets,a:y.answer}:{q:x.question,alt:x.variants,k:x.keywords.join(' '),t:x.targets,a:x.answer}});
const QWORDS=new Set('ou comment quel quelle quels quelles combien qui quoi est existe peut peux je on cherche trouver voir suivre savoir'.split(' '));
if(LANG!=='fr')QW_EXTRA.forEach(w=>QWORDS.add(w));
for(const x of QA){x.kw=[...new Set(toks(norm([x.k,x.q,...x.alt].join(' '))).filter(w=>!STOP.has(w)&&w.length>1))];x.nq=norm(x.q);x.nalt=x.alt.map(norm);x.id='qa'+QA.indexOf(x)}
function qaTargets(x){const out=[];for(const t of x.t){if(t.startsWith('slot:')){const [,p,...r]=t.split(':'),ti=r.join(':');const o=ITEMS.find(o=>o.kind==='slot'&&o.p===p&&o.rt===ti)||ITEMS.find(o=>o.p===p&&o.rt===ti);if(o)out.push(o)}else if(t.startsWith('zone:')){const [,p,...r]=t.split(':'),z=r.join(':');ITEMS.filter(o=>o.p===p&&o.rz===z).forEach(o=>out.push(o))}else{const o=D.find(d=>d.id===t);if(o)out.push(o)}}return [...new Map(out.map(o=>[o.id,o])).values()]}
const isQuestion=q=>{const n=norm(q).trim(),w=toks(n);return /\?\s*$/.test(q)||QWORDS.has(w[0])||w.filter(x=>!STOP.has(x)).length>=3};
function qaScore(x,ws){let s=0,c=0;for(const w of ws){let b=0;for(const v of variants(w)){for(const k of x.kw){const m=k===v?3:(v.length>=3&&k.startsWith(v))?2.2:(v.length>=4&&v.startsWith(k)&&k.length>=4)?1.6:(v.length>=5&&Math.abs(k.length-v.length)<=1&&lev(k,v)<=1)?2:0;if(m>b)b=m}if(b===3)break}if(b){c++;s+=b}}
 const nq=norm(st.q).trim(),pre=nq.length>=4&&(x.nq.startsWith(nq)||x.nalt.some(a=>a.startsWith(nq)||nq.includes(a)));if(pre)s+=3;
 return {s,c,pre}}
function qaMatches(){const ws=words();if(!st.q.trim())return [];return QA.map(x=>({x,...qaScore(x,ws)})).filter(m=>m.s>0&&(m.pre||m.c>=Math.max(1,Math.ceil(ws.length*.5)))).sort((a,b)=>b.s-a.s||b.c-a.c)}
function qaAnswer(){if(!st.q.trim())return null;const m=qaMatches()[0];if(!m)return null;const ws=words();const strong=m.c===ws.length||m.s>=6||m.pre&&norm(st.q).trim().length>=12;return isQuestion(st.q)&&strong?m.x:null}
