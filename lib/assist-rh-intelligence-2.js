/*!
 * Assist’RH Intelligence 2.0 — socle déterministe local
 * Sans dépendance, sans réseau, sans accès au DOM.
 * API globale : window.EAPIntelligence2 ; CommonJS : module.exports.
 */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports) module.exports=api;
  if(root) root.EAPIntelligence2=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const STOP=new Set(('alors au aucuns aussi autre avant avec avoir bon car ce cela ces ceux chaque ci comme comment dans de des du dedans dehors depuis deux elle elles en encore entre est et etre eu fait faites fois font hors ici il ils je juste leur la le les lequel lui ma maintenant mais mes mine moins mon mot meme ni notre nous ou où par parce pas peut peu plupart pour pourquoi quand que quel quelle quelles quels qui sa sans ses seulement si sien son sont sous soyez sujet sur ta tandis tellement tels tes ton tous tout trop tres tu un une vos votre vous y').split(/\s+/));
  function norm(s){return String(s==null?'':s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ').replace(/[^a-z0-9]+/g,' ').trim();}
  function tokenize(s){return norm(s).split(/\s+/).filter(t=>t.length>1&&!STOP.has(t));}
  function validYmd(y,m,d){
    const dt=new Date(Date.UTC(y,m-1,d));
    return dt.getUTCFullYear()===y&&dt.getUTCMonth()===m-1&&dt.getUTCDate()===d;
  }
  function iso(y,m,d){return String(y).padStart(4,'0')+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');}
  function normalizeDate(value){
    const s=String(value==null?'':value).trim();
    let m;
    if((m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s))){
      const y=+m[1],mo=+m[2],d=+m[3]; if(!validYmd(y,mo,d))return null;
      const v=iso(y,mo,d);return {start:v,end:v,precision:'day',exact:true,raw:s};
    }
    if((m=/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/.exec(s))){
      const d=+m[1],mo=+m[2],y=+m[3];if(!validYmd(y,mo,d))return null;
      const v=iso(y,mo,d);return {start:v,end:v,precision:'day',exact:true,raw:s};
    }
    if((m=/^(\d{1,2})[/.](\d{4})$/.exec(s))){
      const mo=+m[1],y=+m[2];if(mo<1||mo>12)return null;
      const last=new Date(Date.UTC(y,mo,0)).getUTCDate();
      return {start:iso(y,mo,1),end:iso(y,mo,last),precision:'month',exact:false,raw:s};
    }
    if((m=/^(\d{4})$/.exec(s))){
      const y=+m[1];if(y<1000||y>9999)return null;
      return {start:iso(y,1,1),end:iso(y,12,31),precision:'year',exact:false,raw:s};
    }
    return null;
  }
  function normalizeEvidence(input){
    const x=input||{};
    const provenance=['extrait','saisie','proposition_ia','inference'].includes(x.provenance)?x.provenance:'inference';
    const source=String(x.sourceDocumentId||x.docId||'');
    const passage=String(x.passage||x.excerpt||'');
    const claim=String(x.claim||x.sujet||'').trim();
    const value=x.value==null?(x.valeur==null?'':String(x.valeur)):String(x.value);
    const date=normalizeDate(x.eventDate||x.dateEvenement||'');
    return {
      id:String(x.id||[source,claim,value,date?date.start:''].join('|')),
      claim,value,unit:String(x.unit||x.unite||''),
      sourceDocumentId:source,sourceName:String(x.sourceName||x.name||''),
      page:Number.isInteger(x.page)?x.page:null,
      line:Number.isInteger(x.line)?x.line:null,
      passage,documentFingerprint:String(x.documentFingerprint||''),
      eventDate:date,documentYear:Number(x.documentYear||x.annee||0)||null,
      provenance,confidence:Number.isFinite(+x.confidence)?Math.max(0,Math.min(1,+x.confidence)):null,
      validation:['a_confirmer','valide','rejete'].includes(x.validation)?x.validation:'a_confirmer'
    };
  }
  function rankPassages(query,passages,options){
    const opts=options||{},k1=Number.isFinite(opts.k1)?opts.k1:1.2,b=Number.isFinite(opts.b)?opts.b:0.75;
    const q=[...new Set(tokenize(query))];if(!q.length)return [];
    const docs=(passages||[]).map((p,i)=>({p,i,tokens:tokenize(p.text||p.passage||''),meta:tokenize([p.documentName,p.type,p.year].filter(Boolean).join(' '))}));
    const N=docs.length||1,avg=docs.reduce((s,d)=>s+d.tokens.length,0)/N||1;
    const df=new Map();for(const term of q)df.set(term,docs.reduce((n,d)=>n+(d.tokens.includes(term)?1:0),0));
    const out=[];
    for(const d of docs){
      let score=0;const matched=[];
      for(const term of q){
        const tf=d.tokens.filter(t=>t===term).length,metaHit=d.meta.includes(term);
        if(tf||metaHit){
          const idf=Math.log(1+(N-(df.get(term)||0)+0.5)/((df.get(term)||0)+0.5));
          const bm=idf*(tf*(k1+1))/(tf+k1*(1-b+b*d.tokens.length/avg)||1);
          score+=bm+(metaHit?idf*0.7:0);matched.push(term);
        }
      }
      if(score>0)out.push({passage:d.p,score:Number(score.toFixed(6)),matchedTerms:matched,reason:matched.length+' terme(s) retrouvé(s) : '+matched.join(', ')});
    }
    return out.sort((a,b)=>b.score-a.score||String(a.p.documentName||'').localeCompare(String(b.p.documentName||''))||a.passageIndex-b.passageIndex).map((x,i)=>Object.assign({rank:i+1},x));
  }
  function overlaps(events){
    const rows=(events||[]).map((e,i)=>({e,i,s:normalizeDate(e.start||e.startDate),t:normalizeDate(e.end||e.endDate||e.start||e.startDate)})).filter(x=>x.s&&x.t);
    const out=[];
    for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){
      const a=rows[i],b=rows[j],as=a.s.start,ae=a.t.end,bs=b.s.start,be=b.t.end;
      if(as<=be&&bs<=ae)out.push({a:a.e,b:b.e,from:as>bs?as:bs,to:ae<be?ae:be,kind:as===bs&&ae===be?'same-period':'overlap'});
    }
    return out;
  }
  function detectConflicts(items){
    const groups=new Map();
    for(const raw of items||[]){
      const x=normalizeEvidence(raw),key=[norm(x.claim),norm(x.unit),String(raw.exercise||raw.exercice||'')].join('|');
      if(!groups.has(key))groups.set(key,[]);groups.get(key).push(x);
    }
    const conflicts=[];
    for(const [key,list] of groups){
      const values=new Map();for(const x of list){const v=norm(x.value);if(!values.has(v))values.set(v,[]);values.get(v).push(x);}
      if(values.size>1)conflicts.push({key,claim:list[0].claim,items:list,distinctValues:[...values.keys()]});
    }
    return conflicts;
  }
  return Object.freeze({version:'2.0.0-alpha.1',normalizeText:norm,tokenize,normalizeDate,normalizeEvidence,rankPassages,detectOverlaps:overlaps,detectConflicts});
});
