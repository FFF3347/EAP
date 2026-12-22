/* Tests sans dépendance — node tests/intelligence-2-core.test.js */
'use strict';
const assert=require('node:assert/strict');
const I=require('../lib/assist-rh-intelligence-2.js');

assert.deepEqual(I.tokenize('Électricité et qualité de fourniture'),['electricite','qualite','fourniture']);
assert.equal(I.normalizeDate('2024').precision,'year');
assert.equal(I.normalizeDate('03/2024').start,'2024-03-01');
assert.equal(I.normalizeDate('31/02/2024'),null);
assert.equal(I.normalizeDate('2024-02-29').exact,true);
assert.equal(I.normalizeDate('2023-02-29'),null);

const ranked=I.rankPassages('qualité tension réseau',[
 {documentName:'Entretien 2024',text:'Pilotage de la qualité de tension sur le réseau HTA.'},
 {documentName:'Formation',text:'Formation sécurité électrique et habilitations.'},
 {documentName:'Rapport réseau',text:'Analyse de la qualité de fourniture et incidents de tension.'}
]);
assert.equal(ranked.length,2);
assert.ok(ranked[0].score>ranked[1].score);
assert.ok(ranked[0].reason.includes('qualite'));

const ev=I.normalizeEvidence({docId:'doc-1',sujet:'GF',valeur:'12',passage:'GF 12',provenance:'extrait',annee:2024});
assert.equal(ev.sourceDocumentId,'doc-1');
assert.equal(ev.provenance,'extrait');
assert.equal(ev.validation,'a_confirmer');

const conflicts=I.detectConflicts([
 {sujet:'GF',valeur:'11',unite:'niveau',exercice:2024,docId:'a'},
 {sujet:'GF',valeur:'12',unite:'niveau',exercice:2024,docId:'b'},
 {sujet:'GF',valeur:'12',unite:'niveau',exercice:2025,docId:'c'}
]);
assert.equal(conflicts.length,1);
assert.deepEqual(conflicts[0].distinctValues,['11','12']);

const overlaps=I.detectOverlaps([
 {id:'a',start:'2024-01-01',end:'2024-06-30'},
 {id:'b',start:'2024-06-01',end:'2024-12-31'},
 {id:'c',start:'2025'}
]);
assert.equal(overlaps.length,1);
assert.equal(overlaps[0].kind,'overlap');

console.log('Assist’RH Intelligence 2.0 : 16 assertions réussies.');
