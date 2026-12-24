'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const c01=require('../lib/assist-rh-c01-core.js');

test('date precision is retained and invalid calendar dates are rejected',()=>{
 assert.equal(c01.dateInfo('2024-02').precision,'month');
 assert.equal(c01.dateInfo('2024-02-29').precision,'day');
 assert.equal(c01.dateInfo('2023-02-29').ok,false);
});
test('unvalidated extracted values never become established conclusions',()=>{
 const r=c01.consolidate([{date:{date:'2024-03-01'},contrat:'C1',document:'d1',docName:'C01.pdf',GF:'8',NR:'250'}]);
 assert.equal(r.movements[0].fields.GF.status,'extrait_non_valide');
 assert.equal(r.movements[0].fields.NR.value,null);
});
test('explicitly validated values can become established',()=>{
 const r=c01.consolidate([{id:'e1',date:{date:'2024-03-01'},contrat:'C1',GF:'8',NR:'250',validated:{GF:true,NR:true}}]);
 assert.equal(r.movements[0].fields.GF.status,'etabli');
 assert.equal(r.movements[0].fields.NR.value,'250');
});
test('conflicting confirmed values on same date and contract are never arbitrarily selected',()=>{
 const r=c01.consolidate([
  {id:'a',date:{date:'2024-03-01'},contrat:'C1',GF:'8',validated:{GF:true}},
  {id:'b',date:{date:'2024-03-01'},contrat:'C1',GF:'9',validated:{GF:true}}
 ]);
 assert.equal(r.movements[0].fields.GF.status,'contradictoire');
 assert.equal(r.movements[0].fields.GF.value,null);
 assert.equal(r.conflicts.length,1);
});
test('pending evidence blocks a conclusion even when another value is validated',()=>{
 const r=c01.consolidate([
  {id:'a',date:{date:'2024-03-01'},contrat:'C1',NR:'250',validated:{NR:true}},
  {id:'b',date:{date:'2024-03-01'},contrat:'C1',NR:'260',pending:{NR:true}}
 ]);
 assert.equal(r.movements[0].fields.NR.status,'a_confirmer');
 assert.equal(r.movements[0].fields.NR.value,null);
});
test('potential duplicates are reported without deleting source events',()=>{
 const input=[
  {id:'a',date:{date:'2024-03-01'},contrat:'C1',GF:'8',NR:'250',validated:{GF:true,NR:true},document:'d1',docName:'one.pdf'},
  {id:'b',date:{date:'2024-03-01'},contrat:'C1',GF:'8',NR:'250',validated:{GF:true,NR:true},document:'d2',docName:'two.pdf'}
 ];
 const before=JSON.stringify(input),r=c01.consolidate(input);
 assert.equal(r.potentialDuplicates.length,1);
 assert.equal(r.validCount,2);
 assert.equal(JSON.stringify(input),before);
});
test('events with unknown contracts remain separated from named contracts',()=>{
 const r=c01.consolidate([
  {date:{date:'2024-03-01'},contrat:'?',GF:'8',validated:{GF:true}},
  {date:{date:'2024-03-01'},contrat:'C1',GF:'9',validated:{GF:true}}
 ]);
 assert.equal(r.movementCount,2);
});
test('invalid dates are reported, not silently discarded',()=>{
 const r=c01.consolidate([{id:'bad',date:{date:'2024-13'},contrat:'C1',GF:'8'}]);
 assert.equal(r.invalidDates[0].id,'bad');
 assert.equal(r.validCount,0);
});
