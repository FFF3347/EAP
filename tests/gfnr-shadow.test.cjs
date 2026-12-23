'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const engine=require('../lib/assist-rh-gfnr-shadow.js');
const rows=[
 {date:{start:Date.UTC(2010,0,1),date:'2010-01-01'},NR:'100',GF:'8'},
 {date:{start:Date.UTC(2015,0,1),date:'2015-01-01'},NR:'125',GF:'9'},
 {date:{start:Date.UTC(2020,0,1),date:'2020-01-01'},NR:'150',GF:'10'},
 {date:{start:Date.UTC(2025,0,1),date:'2025-01-01'},NR:'175',GF:'11'}
];
const fixedNow=Date.UTC(2026,0,1);
test('observations exclude pending, issue and invalid NR without mutating input',()=>{
 const input=[...rows,{date:{start:Date.UTC(2026,0,1)},NR:'180',NRPending:true},{date:{start:Date.UTC(2026,1,1)},NR:'bad'}];
 assert.equal(engine.observations(input).length,4);
 assert.equal(input.length,6);
});
test('career and rolling regression are deterministic and anchored to latest observation',()=>{
 const c=engine.careerTrend(rows),w=engine.rollingTrend(rows);
 assert.ok(c);assert.ok(w);assert.equal(c.last.y,175);assert.equal(c.points.length,4);
 assert.ok(Math.abs(c.slope-5)<0.02);
 assert.equal(w.count,3);
});
test('a conflict on the latest GF or NR suspends projections',()=>{
 const conflict=[...rows,{date:{start:Date.UTC(2026,0,1)},NR:'180',NRPending:true}];
 assert.equal(engine.hasLatestConflict(conflict),true);
 assert.equal(engine.careerTrend(conflict),null);
 assert.equal(engine.eligible(conflict,'1980-01-01',64,fixedNow).ok,false);
});
test('eligibility requires enough observations, birth date and a future horizon',()=>{
 assert.equal(engine.eligible(rows,null,64,fixedNow).ok,false);
 assert.equal(engine.eligible(rows,'1980-01-01',64,fixedNow).ok,true);
 assert.equal(engine.eligible(rows,'1950-01-01',64,fixedNow).horizonPassed,true);
 assert.equal(engine.careerTrend(rows.slice(0,1)),null);
});
test('estimate uses injected birth date and horizon; no implicit clock',()=>{
 const result=engine.eligible(rows,'1980-01-01',64,fixedNow);
 const estimate=engine.estimate(result.career,'1980-01-01',64);
 assert.ok(Number.isFinite(estimate));
 assert.ok(estimate>175);
 assert.equal(engine.timestamp('2024-02'),Date.UTC(2024,1,1));
 assert.equal(engine.timestamp('2024-02-29'),Date.UTC(2024,1,29));
 assert.ok(Number.isNaN(engine.timestamp('not-a-date')));
});
