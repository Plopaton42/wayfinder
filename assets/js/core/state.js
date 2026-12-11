/* État de l'interface et petites fonctions de stockage local */
const VIEWS=[['guide',tr('guide'),'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>'],['explorer',tr('explorer'),'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16M15 4v16"/>']];
const store=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
const read=k=>{try{return localStorage.getItem(k)||''}catch(_){return ''}};
const st={q:'',tool:'',pole:'',view:VIEWS.some(v=>v[0]===read('bibGuideView'))?read('bibGuideView'):'guide'};
