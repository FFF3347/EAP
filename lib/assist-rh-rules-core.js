/* Assist'RH deterministic core. Pure functions: no DOM, network or implicit clock. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.AssistRHRulesCore=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const SCHEMA_VERSION=1;
  const PROVENANCE=new Set(['extrait','saisie','proposition_ia','inference']);
  const VALIDATION=new Set(['a_confirmer','valide','rejete']);
  const pad=n=>String(n).padStart(2,'0');
  const leap=y=>y%4===0&&(y%100!==0||y%400===0);
  const monthDays=(y,m)=>[31,leap(y)?29:28,31,30,31,30,31,31,30,31,30,31][m-1]||0;

  function parseDate(value){
    if(typeof value!=='string')return{ok:false,reason:'date_not_string'};
    const s=value.trim();let m,year,month=null,day=null,precision;
    if((m=/^(\d{4})$/.exec(s))){year=+m[1];precision='year';}
    else if((m=/^(\d{4})-(\d{2})$/.exec(s))){year=+m[1];month=+m[2];precision='month';}
    else if((m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s))){year=+m[1];month=+m[2];day=+m[3];precision='day';}
    else return{ok:false,reason:'unsupported_date_format',raw:value};
    if(year<1||year>9999||(month!==null&&(month<1||month>12))||(day!==null&&(day<1||day>monthDays(year,month))))return{ok:false,reason:'invalid_calendar_date',raw:value};
    const start=String(year).padStart(4,'0')+'-'+pad(month||1)+'-'+pad(day||1);
    const endMonth=precision==='year'?12:month;
    const endDay=precision==='day'?day:precision==='month'?monthDays(year,month):31;
    const end=String(year).padStart(4,'0')+'-'+pad(endMonth)+'-'+pad(endDay);
    return{ok:true,raw:value,precision,year,month,day,start,end,exact:precision==='day'};
  }

  function normalizeNumber(value,unit=''){
    if(typeof value==='number')return Number.isFinite(value)?{ok:true,value:Object.is(value,-0)?0:value,unit:String(unit||'').trim().toLowerCase()}:{ok:false,reason:'non_finite_number'};
    if(typeof value!=='string')return{ok:false,reason:'number_not_string_or_number'};
    const s=value.trim().replace(/[\u00a0\u202f\s]/g,'');
    const m=/^([+-]?)(\d[\d.,]*)(.*)$/.exec(s);
    if(!m)return{ok:false,reason:'invalid_number',raw:value};
    const sign=m[1],raw=m[2],suffix=m[3].trim().toLowerCase();let canonical;
    if(raw.includes(',')&&raw.includes('.')){
      const decimal=raw.lastIndexOf(',')>raw.lastIndexOf('.')?',':'.';
      const thousands=decimal===','?'.':',',parts=raw.split(decimal);
      const integer=parts[0].split(thousands).join(''),fraction=parts[1];
      if(parts.length!==2||!/^\d+$/.test(integer)||!/^\d+$/.test(fraction))return{ok:false,reason:'ambiguous_number',raw:value};
      canonical=sign+integer+'.'+fraction;
    }else if(raw.includes(',')||raw.includes('.')){
      const sep=raw.includes(',')?',':'.',parts=raw.split(sep);
      if(parts.length!==2||!/^\d+$/.test(parts[0])||!/^\d+$/.test(parts[1]))return{ok:false,reason:'ambiguous_number',raw:value};
      canonical=sign+parts[0]+'.'+parts[1];
    }else canonical=sign+raw;
    const n=Number(canonical);
    return Number.isFinite(n)?{ok:true,value:Object.is(n,-0)?0:n,unit:suffix||String(unit||'').trim().toLowerCase()}:{ok:false,reason:'invalid_number',raw:value};
  }
  function numbersEqual(a,b,unitA='',unitB=''){
    const x=normalizeNumber(a,unitA),y=normalizeNumber(b,unitB);
    return x.ok&&y.ok&&x.value===y.value&&x.unit===y.unit;
  }
  function createEvidence(input){
    if(!input||typeof input!=='object'||Array.isArray(input))throw new TypeError('evidence_must_be_object');
    const provenance=input.provenance||'extrait',validation=input.validation||'a_confirmer';
    if(!PROVENANCE.has(provenance))throw new TypeError('invalid_provenance');
    if(!VALIDATION.has(validation))throw new TypeError('invalid_validation');
    if(!String(input.id||'').trim())throw new TypeError('evidence_id_required');
    if(input.rawValue===undefined||input.rawValue===null)throw new TypeError('raw_value_required');
    if(provenance==='extrait'&&(!String(input.sourceDocumentId||'').trim()||!String(input.passage||'').trim()))throw new TypeError('document_and_passage_required_for_extrait');
    if(provenance==='proposition_ia'&&validation==='valide'&&input.humanValidated!==true)throw new TypeError('ai_proposal_requires_human_validation');
    const history=Object.freeze(Array.isArray(input.validationHistory)?input.validationHistory.slice():[]);
    return Object.freeze({
      id:String(input.id),schemaVersion:SCHEMA_VERSION,claim:String(input.claim||''),rawValue:input.rawValue,
      normalizedValue:input.normalizedValue===undefined?null:input.normalizedValue,unit:String(input.unit||''),
      sourceDocumentId:input.sourceDocumentId||null,sourceName:input.sourceName||null,documentFingerprint:input.documentFingerprint||null,
      page:Number.isInteger(input.page)&&input.page>0?input.page:null,line:Number.isInteger(input.line)&&input.line>0?input.line:null,
      passage:input.passage||null,documentDate:input.documentDate||null,eventDate:input.eventDate||null,
      validityPeriod:input.validityPeriod||null,effectiveDate:input.effectiveDate||null,provenance,validation,
      confidence:Number.isFinite(input.confidence)?Math.max(0,Math.min(1,input.confidence)):null,
      humanValidated:input.humanValidated===true,validationHistory:history
    });
  }
  function isUsableEvidence(e){
    return!!(e&&e.schemaVersion===SCHEMA_VERSION&&e.validation==='valide'&&
      ((e.provenance!=='proposition_ia'&&e.provenance!=='inference')||(e.provenance==='proposition_ia'&&e.humanValidated===true)));
  }
  function valueKey(e){
    const value=e.normalizedValue===null||e.normalizedValue===undefined?e.rawValue:e.normalizedValue;
    const n=normalizeNumber(value,e.unit);
    return n.ok?'n:'+n.value+':'+n.unit:'s:'+String(value)+':'+String(e.unit||'').trim().toLowerCase();
  }
  function classifyClaims(evidenceList,claim){
    const rows=(Array.isArray(evidenceList)?evidenceList:[]).filter(e=>e&&e.claim===claim);
    const usable=rows.filter(isUsableEvidence),rejected=rows.filter(e=>e.validation==='rejete');
    const pending=rows.filter(e=>e.validation==='a_confirmer'||(e.validation==='valide'&&!isUsableEvidence(e)));
    const values=new Map();
    for(const e of usable){const key=valueKey(e);if(!values.has(key))values.set(key,[]);values.get(key).push(e);}
    return{claim,status:values.size>1?'contradictoire':values.size===1?'etabli':'indetermine',usable,pending,rejected,distinctValues:[...values.keys()]};
  }
  function comparePeriods(a,b){
    const x=parseDate(a),y=parseDate(b);
    if(!x.ok||!y.ok)return{status:'indetermine',reason:'invalid_or_missing_date'};
    if(x.end<y.start||y.end<x.start)return{status:'disjoint'};
    if(x.start===y.start&&x.end===y.end)return{status:'same_period'};
    return{status:'overlap',overlapStart:x.start>y.start?x.start:y.start,overlapEnd:x.end<y.end?x.end:y.end,precision:[x.precision,y.precision]};
  }
  function sortEvents(events){
    return(Array.isArray(events)?events:[]).map((event,index)=>({event,index,date:parseDate(event&&(event.effectiveDate||event.eventDate||event.date))}))
      .sort((a,b)=>a.date.ok!==b.date.ok?(a.date.ok?-1:1):!a.date.ok?a.index-b.index:a.date.start.localeCompare(b.date.start)||a.date.end.localeCompare(b.date.end)||a.index-b.index)
      .map(x=>({...x.event,_datePrecision:x.date.ok?x.date.precision:null,_dateValid:x.date.ok}));
  }
  function auditTimeline(events){
    const sorted=sortEvents(events),warnings=[];
    for(let i=1;i<sorted.length;i++){
      const a=parseDate(sorted[i-1].effectiveDate||sorted[i-1].eventDate||sorted[i-1].date);
      const b=parseDate(sorted[i].effectiveDate||sorted[i].eventDate||sorted[i].date);
      if(a.ok&&b.ok&&(a.precision!=='day'||b.precision!=='day')&&a.start<=b.end&&b.start<=a.end)
        warnings.push({type:'partial_date_order_ambiguous',previousIndex:i-1,currentIndex:i,dates:[a.raw,b.raw]});
    }
    return{events:sorted,warnings};
  }
  return Object.freeze({SCHEMA_VERSION,parseDate,normalizeNumber,numbersEqual,createEvidence,isUsableEvidence,classifyClaims,comparePeriods,sortEvents,auditTimeline});
});