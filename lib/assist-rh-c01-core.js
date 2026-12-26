/* Assist'RH — consolidation C01 déterministe, incrément 3.
 * Entrée : événements déjà extraits par le parseur C01 existant.
 * Sortie : diagnostic conservateur ; aucune mutation, aucun accès DOM/réseau/horloge.
 */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.AssistRHC01Core=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const FIELDS=Object.freeze(['GF','NR','echelon']);
  const pad=n=>String(n).padStart(2,'0');
  function dateInfo(value){
    const raw=value&&typeof value==='object'?(value.date||value.raw||value.start):value;
    if(typeof raw==='string'){
      const s=raw.trim();let m,y,mo=null,d=null,precision;
      if((m=/^(\d{4})$/.exec(s))){y=+m[1];precision='year';}
      else if((m=/^(\d{4})-(\d{2})$/.exec(s))){y=+m[1];mo=+m[2];precision='month';}
      else if((m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s))){y=+m[1];mo=+m[2];d=+m[3];precision='day';}
      else return{ok:false,raw:s};
      const leap=y%4===0&&(y%100!==0||y%400===0),days=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31];
      if(y<1||y>9999||(mo!==null&&(mo<1||mo>12))||(d!==null&&(d<1||d>days[mo-1])))return{ok:false,raw:s};
      const start=Date.UTC(y,(mo||1)-1,d||1),end=precision==='day'?start:precision==='month'?Date.UTC(y,mo,0):Date.UTC(y,12,0);
      return{ok:true,raw:s,precision,start,end,month:y+'-'+pad(mo||1)};
    }
    if(typeof raw==='number'&&Number.isFinite(raw)){
      const dt=new Date(raw);if(!Number.isFinite(dt.getTime()))return{ok:false,raw};
      const y=dt.getUTCFullYear(),m=dt.getUTCMonth()+1,d=dt.getUTCDate();
      return{ok:true,raw,precision:'day',start:Date.UTC(y,m-1,d),end:Date.UTC(y,m-1,d),month:y+'-'+pad(m)};
    }
    return{ok:false,raw};
  }
  function canonical(value){
    if(value===null||value===undefined||String(value).trim()==='')return null;
    const s=String(value).trim().replace(',','.');
    return /^[-+]?\d+(?:\.\d+)?$/.test(s)?'n:'+Number(s):'s:'+s.toLocaleLowerCase('fr-FR');
  }
  function normalizeEvent(event,index){
    const date=dateInfo(event&&event.date);
    const fields={};
    for(const f of FIELDS){
      const value=event&&event[f];
      const present=value!==''&&value!==null&&value!==undefined;
      const pending=!!(event&&(event.pending?.[f]||event[f+'Pending']||event[f+'Issue']));
      const validated=!!(event&&event.validated?.[f]&&!pending);
      fields[f]={value:present?String(value):null,canonical:present?canonical(value):null,status:!present?'absent':pending?'a_confirmer':validated?'valide':'extrait'};
    }
    return{
      id:String(event?.id||event?.key||('event-'+index)),index,date,
      contract:String(event?.contrat||'?'),document:String(event?.document||''),
      documentName:String(event?.docName||event?.name||''),detail:String(event?.detail||''),
      source:fields,excluded:!!event?.excluded,raw:event
    };
  }
  function groupKey(e){return[e.date.raw,e.contract].join('|');}
  function consolidate(events){
    const source=Array.isArray(events)?events:[];
    const normalized=source.map(normalizeEvent);
    const invalidDates=normalized.filter(e=>!e.date.ok).map(e=>({id:e.id,reason:'date_invalide'}));
    const valid=normalized.filter(e=>e.date.ok&&!e.excluded).sort((a,b)=>a.date.start-b.date.start||a.contract.localeCompare(b.contract)||a.index-b.index);
    const groups=new Map();
    for(const e of valid){const key=groupKey(e);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(e);}
    const movements=[];
    for(const [key,items] of groups){
      const fields={};
      for(const f of FIELDS){
        const present=items.map(e=>e.source[f]).filter(x=>x.canonical!==null);
        const confirmed=present.filter(x=>x.status==='valide');
        const confirmedValues=[...new Set(confirmed.map(x=>x.canonical))];
        const pending=present.some(x=>x.status==='a_confirmer');
        const extracted=present.some(x=>x.status==='extrait');
        let status='indetermine',value=null;
        if(confirmedValues.length>1)status='contradictoire';
        else if(pending)status='a_confirmer';
        else if(confirmedValues.length===1){status='etabli';value=confirmed.find(x=>x.canonical===confirmedValues[0]).value;}
        else if(extracted)status='extrait_non_valide';
        fields[f]={status,value,alternatives:[...new Set(present.map(x=>x.value))],evidenceCount:present.length};
      }
      const docs=[...new Set(items.map(e=>e.documentName||e.document).filter(Boolean))].sort();
      const duplicates=[];
      const signatures=new Map();
      for(const e of items){
        const sig=FIELDS.map(f=>e.source[f].canonical||'').join('|');
        if(!signatures.has(sig))signatures.set(sig,[]);
        signatures.get(sig).push(e);
      }
      for(const same of signatures.values())if(same.length>1)duplicates.push({eventIds:same.map(e=>e.id),documents:[...new Set(same.map(e=>e.documentName||e.document).filter(Boolean))],kind:'doublon_potentiel'});
      movements.push({key,date:items[0].date.raw,datePrecision:items[0].date.precision,contract:items[0].contract,eventIds:items.map(e=>e.id),documents:docs,fields,duplicates});
    }
    const conflicts=movements.filter(m=>FIELDS.some(f=>m.fields[f].status==='contradictoire')).map(m=>({key:m.key,date:m.date,contract:m.contract,fields:FIELDS.filter(f=>m.fields[f].status==='contradictoire')}));
    const pending=movements.filter(m=>FIELDS.some(f=>m.fields[f].status==='a_confirmer')).map(m=>({key:m.key,date:m.date,contract:m.contract,fields:FIELDS.filter(f=>m.fields[f].status==='a_confirmer')}));
    const potentialDuplicates=movements.flatMap(m=>m.duplicates);
    return Object.freeze({
      schemaVersion:1,inputCount:source.length,validCount:valid.length,movementCount:movements.length,
      invalidDates,conflicts,pending,potentialDuplicates,movements
    });
  }
  return Object.freeze({FIELDS,dateInfo,normalizeEvent,consolidate});
});
