/* GF/NR deterministic projection shadow. Pure functions; caller injects nowMs. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.AssistRHGfnrShadow=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  function finite(value){return typeof value==='number'&&Number.isFinite(value);}
  function timestamp(value){
    if(finite(value))return value;
    if(value&&finite(value.start))return value.start;
    const raw=value&&typeof value==='object'?(value.date||value.start):value;
    if(typeof raw!=='string')return NaN;
    const s=raw.trim();
    if(/^\d{4}$/.test(s))return Date.UTC(+s,0,1);
    if(/^\d{4}-\d{2}$/.test(s))return Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,1);
    if(/^\d{4}-\d{2}-\d{2}$/.test(s)){
      const t=Date.parse(s+'T00:00:00Z');return Number.isFinite(t)?t:NaN;
    }
    return NaN;
  }
  function yearDecimal(value){
    const t=timestamp(value);if(!Number.isFinite(t))return null;
    const d=new Date(t);return d.getUTCFullYear()+d.getUTCMonth()/12+(d.getUTCDate()-1)/365.25;
  }
  function observations(rows){
    return(Array.isArray(rows)?rows:[]).filter(r=>r&&r.NR!==''&&r.NR!==null&&r.NR!==undefined&&!r.NRPending&&!r.NRIssue&&Number.isFinite(Number(r.NR)))
      .slice().sort((a,b)=>timestamp(a.date?.start??a.date)-timestamp(b.date?.start??b.date));
  }
  function regression(points){
    if(!Array.isArray(points)||points.length<2)return null;
    const n=points.length;let sx=0,sy=0,sxy=0,sxx=0;
    for(const p of points){sx+=p.x;sy+=p.y;sxy+=p.x*p.y;sxx+=p.x*p.x;}
    const den=n*sxx-sx*sx;if(!den)return null;
    const slope=(n*sxy-sx*sy)/den;
    return Number.isFinite(slope)?{slope,intercept:(sy-slope*sx)/n}:null;
  }
  function hasLatestConflict(rows){
    const sorted=(Array.isArray(rows)?rows:[]).slice().sort((a,b)=>timestamp(b.date?.start??b.date)-timestamp(a.date?.start??a.date));
    const nr=sorted.find(r=>r&&(r.NR||r.NRPending||r.NRIssue));
    const gf=sorted.find(r=>r&&(r.GF||r.GFPending||r.GFIssue));
    return!!(nr&&(nr.NRPending||nr.NRIssue)||gf&&(gf.GFPending||gf.GFIssue));
  }
  function careerTrend(rows){
    const obs=observations(rows);
    if(hasLatestConflict(rows)||obs.length<2)return null;
    const points=obs.map(r=>({x:yearDecimal(r.date?.start??r.date),y:Number(r.NR)}));
    if(points.some(p=>p.x===null))return null;
    const fit=regression(points);if(!fit)return null;
    return{slope:fit.slope,intercept:fit.intercept,last:points[points.length-1],from:points[0].x,to:points[points.length-1].x,points,count:points.length};
  }
  function rollingTrend(rows){
    const career=careerTrend(rows);if(!career)return null;
    const last=career.points[career.points.length-1],window=career.points.filter(p=>p.x>=last.x-10);
    if(window.length<2)return{insufficient:true,slope:career.slope,last,points:career.points,count:window.length};
    const fit=regression(window);if(!fit)return{insufficient:true,slope:career.slope,last,points:career.points,count:window.length};
    return{insufficient:false,slope:fit.slope,intercept:fit.intercept,last,from:window[0].x,to:last.x,points:window,count:window.length};
  }
  function eligible(rows,birth,age,nowMs){
    const obs=observations(rows),career=careerTrend(rows),rolling=rollingTrend(rows);
    const now=yearDecimal(nowMs),birthYear=yearDecimal(birth),ageNow=birthYear===null?null:now-birthYear;
    const horizon= birthYear!==null&&Number.isFinite(Number(age))?birthYear+Number(age):null;
    const horizonPassed=horizon!==null&&horizon<=now;
    const reasons=[];
    if(hasLatestConflict(rows))reasons.push('dernier GF/NR à confirmer — projections suspendues');
    if(!obs.length)reasons.push('aucun NR documenté');
    if(obs.length&&!career&&!hasLatestConflict(rows))reasons.push('tendance non calculable (moins de 2 observations à des dates distinctes)');
    if(birthYear===null)reasons.push('date de naissance inconnue');
    if(horizonPassed)reasons.push('âge de l’horizon déjà dépassé');
    return{ok:!!(obs.length&&career&&birthYear!==null&&!horizonPassed),reasons,observations:obs,career,rolling,birthYear,age:Number(age),now,ageNow,horizon,horizonPassed,last:obs.length?{x:yearDecimal(obs[obs.length-1].date?.start??obs[obs.length-1].date),y:Number(obs[obs.length-1].NR)}:null};
  }
  function estimate(trend,birth,age){
    const by=yearDecimal(birth);if(!trend||by===null)return null;
    return trend.last.y+trend.slope*(by+Number(age)-trend.last.x);
  }
  return Object.freeze({timestamp,yearDecimal,observations,regression,hasLatestConflict,careerTrend,rollingTrend,eligible,estimate});
});
