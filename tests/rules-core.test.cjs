'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const core=require('../lib/assist-rh-rules-core.js');

test('date precision and calendar validation',()=>{
  assert.equal(core.parseDate('2024').precision,'year');
  assert.equal(core.parseDate('2024-02').precision,'month');
  assert.equal(core.parseDate('2024-02-29').precision,'day');
  assert.equal(core.parseDate('2023-02-29').ok,false);
  assert.equal(core.parseDate('2024-13').ok,false);
});
test('French number normalization and unit separation',()=>{
  assert.deepEqual(core.normalizeNumber('1 234,50 €'),{ok:true,value:1234.5,unit:'€'});
  assert.equal(core.numbersEqual('12','12,0'),true);
  assert.equal(core.numbersEqual('12,0 €','12 €'),true);
  assert.equal(core.numbersEqual('12 €','12 NR'),false);
  assert.equal(core.normalizeNumber('1,2,3').ok,false);
});
test('document extracts require a document id and passage',()=>{
  assert.throws(()=>core.createEvidence({id:'x',claim:'GF',rawValue:'12'}),/document_and_passage/);
  const e=core.createEvidence({id:'e1',claim:'GF',rawValue:'12',sourceDocumentId:'doc1',passage:'GF 12',validation:'valide'});
  assert.equal(core.isUsableEvidence(e),true);
});
test('AI proposal requires human validation before becoming usable',()=>{
  assert.throws(()=>core.createEvidence({id:'x',claim:'GF',rawValue:'12',provenance:'proposition_ia',validation:'valide'}),/human_validation/);
  const pending=core.createEvidence({id:'p',claim:'GF',rawValue:'12',provenance:'proposition_ia'});
  assert.equal(core.isUsableEvidence(pending),false);
  const confirmed=core.createEvidence({id:'v',claim:'GF',rawValue:'12',provenance:'proposition_ia',validation:'valide',humanValidated:true});
  assert.equal(core.isUsableEvidence(confirmed),true);
});
test('rejected and pending evidence never enter conclusions',()=>{
  const base={claim:'NR',rawValue:'100',normalizedValue:100,sourceDocumentId:'d',passage:'NR 100'};
  const a=core.createEvidence({...base,id:'a',validation:'valide'});
  const b=core.createEvidence({...base,id:'b',rawValue:'110',normalizedValue:110,validation:'rejete'});
  const c=core.createEvidence({...base,id:'c',rawValue:'120',normalizedValue:120,validation:'a_confirmer'});
  const r=core.classifyClaims([a,b,c],'NR');
  assert.equal(r.status,'etabli');assert.equal(r.usable.length,1);assert.equal(r.pending.length,1);assert.equal(r.rejected.length,1);
});
test('equivalent numeric values do not create false contradictions',()=>{
  const mk=(id,raw)=>core.createEvidence({id,claim:'GF',rawValue:raw,sourceDocumentId:id,passage:'GF '+raw,validation:'valide'});
  assert.equal(core.classifyClaims([mk('a','12'),mk('b','12,0')],'GF').status,'etabli');
});
test('distinct validated values create a visible contradiction',()=>{
  const mk=(id,n)=>core.createEvidence({id,claim:'GF',rawValue:String(n),normalizedValue:n,sourceDocumentId:id,passage:'GF '+n,validation:'valide'});
  assert.equal(core.classifyClaims([mk('a',12),mk('b',13)],'GF').status,'contradictoire');
});
test('period comparison handles overlap, disjoint and unknown',()=>{
  assert.equal(core.comparePeriods('2024-01','2024-01-15').status,'overlap');
  assert.equal(core.comparePeriods('2024-01-01','2024-01-02').status,'disjoint');
  assert.equal(core.comparePeriods('2024','bad').status,'indetermine');
});
test('timeline sorting is deterministic and warns on partial-date overlap',()=>{
  const r=core.auditTimeline([{id:'b',date:'2024-03'},{id:'a',date:'2024-03-15'},{id:'c',date:'n/a'}]);
  assert.deepEqual(r.events.map(x=>x.id),['b','a','c']);
  assert.equal(r.events[0]._datePrecision,'month');
  assert.ok(r.warnings.some(x=>x.type==='partial_date_order_ambiguous'));
});
