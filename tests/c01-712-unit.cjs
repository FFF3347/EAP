'use strict';
// Régression déterministe, exécute les fonctions du HTML livré (aucune copie du moteur, aucun appel réseau).
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{test}=require('node:test');
const root=path.join(__dirname,'..');
const file=fs.readdirSync(root).find(f=>/^AssistRH-.*\.html$/.test(f));
const src=fs.readFileSync(path.join(root,file),'utf8');
const range=(start,end)=>{const a=src.indexOf(start),b=src.indexOf(end,a+start.length);assert(a>=0&&b>a,start);return src.slice(a,b);};
const line=prefix=>{const x=src.split('\n').find(l=>l.startsWith(prefix));assert(x,prefix);return x;};
const makeEngine=()=>{
 const parts=[
 'const docs=[];let selected=null;const pick=()=>selected||docs;const documentFingerprint=d=>d.text;const store={};const readLocal410=(k,f)=>store[k]||f;const dossierSignature=()=>c01Signature712(pick());const sourceDirectory=()=>new Map(pick().map((doc,i)=>["D"+(i+1),{doc,lines:doc.text.split("\\n")} ]));',
 ...['const reviewKey410=','const c01ReviewStorage435=','const c01FieldsStorage436=','const levelKeys434=','function c01DocumentKey435('].map(line),
 range('function reviewFor433(', 'function reviewOrigin433('),
 range('const year433 =','function demandWindow433('),
 range('function c01PageCitation436(','function c01FieldsApply436('),
 range('function c01NumberEqual436(','function c01Groups436('),
 range('function careerRows434(','function careerLevels433('),
 range('function birth434(','function careerChart433('),
 range('function c01Docs711(','function renderGfnr681('),
 'return {docs,store,setSelected:x=>selected=x,c01Evenements711,c01EditionTs711,c01Chronologie711,c01RapportRows712,c01Signature712,c01DocumentKey435,c01DernierConflit712,careerRows434,careerReviewKey434,projection434,gfnrRows681,gfnrObs681,gfnrEligible681,gfnrBirth681,projectionCarriere681,projectionFenetre681,gfnrChart681,gfnrTableau681,gfnrSyntheseHtml681};'
 ];
 return new Function(parts.join('\n'))();
};
const mk=(contract,body,name=contract,year='2025')=>({type:'Fiche C01',name:'C01 '+name+'.pdf',year,text:'Fiche C01 fictive — contrat E12345 '+contract+'\n'+body});
const AA=mk('AA','édition du 01/06/2025\n01-2004 embauche [A] 2004 08 - 100 01\n03-2010 avancement [A] 2010 09 - 120 02\n06-2020 avancement [A] 2020 10 - 145 03');
const AB=mk('AB','édition du 01/06/2025\n06-2020 prise de fonction [B] 2020 11 - 150 04\n06-2024 avancement [B] 2024 11 - 155 05');
const nrs=(e,rows)=>e.gfnrObs681(rows).map(r=>+r.NR);
test('Référence Moulinette, ordre inversé, doublon, 3 contrats et texte mono-ligne',()=>{
 const e=makeEngine(),ref=[100,120,150,155];
 for(const ds of [[AA,AB],[AB,AA,AA],[AA,AB].map(d=>({...d,text:d.text.replace(/\n/g,' ')}))]){
  assert.deepEqual(nrs(e,e.c01Chronologie711(ds).points),ref);
 }
 assert.deepEqual(nrs(e,e.c01Chronologie711([AA,AB,mk('AC','06-2025 avancement [C] 2025 12 - 158 06')]).points),[...ref,158]);
});
test('Mouvements multi-lignes et date de naissance non comptée',()=>{
 const e=makeEngine(),d=mk('AA','Date de naissance : 12/05/1985\n01-2004\nembauche\n[A]\n2004\n08 - 100\n01\n06-2020\navancement\nGF 11\nNR 150\néchelon 4');
 e.docs.push(d);const rows=e.gfnrRows681();
 assert.deepEqual(nrs(e,rows),[100,150]);assert.equal(rows[1].echelon,'4');assert.equal(e.gfnrBirth681().date,'1985-05-12');
});
test('Éditions slash, tiret, ISO et point, plus récente même si NR en baisse',()=>{
 const e=makeEngine();
 for(const date of ['02/06/2025','02-06-2025','2025-06-02','02.06.2025']){
  const a=mk('AA','édition du 01/06/2025\n06-2020 avancement GF 11 NR 150','a'),b=mk('AA','édition du '+date+'\n06-2020 avancement GF 10 NR 145','b');
  assert.equal(e.c01EditionTs711(b),Date.UTC(2025,5,2));
  assert.deepEqual(nrs(e,e.c01Chronologie711([b,a]).points),[145]);
 }
});
test('Conflit récent NR ou GF : aucune projection, même avec deux observations antérieures',()=>{
 for(const end of ['GF 10 NR 155','GF 12 NR 150']){
  const e=makeEngine(),a=mk('AA','Date de naissance : 12/05/1985\n01-2004 embauche GF 8 NR 100\n03-2010 avancement GF 9 NR 120\n06-2020 avancement GF 10 NR 150','a'),b=mk('AA','06-2020 avancement '+end,'b','2026');
  e.docs.push(a,b);const rows=e.gfnrRows681();assert.equal(e.c01DernierConflit712(rows),true);assert.equal(e.projectionCarriere681(rows),null);assert.equal(e.projectionFenetre681(rows),null);
  const el=e.gfnrEligible681(rows,'1985-05-12',64);assert(!el.ok);assert(el.raisons.join(' ').includes('projections suspendues'));
  const opts={birth:'1985-05-12',age:64,scenario:{pente:2}};
  const chart=e.gfnrChart681(rows,opts),table=e.gfnrTableau681(rows,opts),synth=e.gfnrSyntheseHtml681();
  assert(!chart.includes('stroke-dasharray="6 4"'));assert(!chart.includes('stroke-dasharray="10 3 2 3"'));assert(!table.match(/>~\d/));assert(synth.includes('projections suspendues'));
  e.store['eap434-projection']={[e.c01Signature712(e.docs)]:{birth:'1985-05-12',enabled:true,age:64}};assert.equal(e.projection434(rows),null);
 }
});
test('Débuts identiques, préfixe partagé ou contrat inconnu : pas d’arbitrage par suffixe ou année de fichier',()=>{
 const e=makeEngine(),prefix='01-2004 embauche GF 8 NR 100\n03-2010 avancement GF 9 NR 120\n';
 for(const [a,b] of [
  [mk('AA',prefix+'06-2020 avancement GF 10 NR 145'),mk('AB',prefix+'06-2020 avancement GF 11 NR 150')],
  [mk('AA','date de début du contrat : 01/01/2004\n'+prefix+'06-2020 avancement GF 10 NR 145'),mk('AB','date de début du contrat : 01/01/2004\n06-2020 avancement GF 11 NR 150')],
  [mk('??','édition du 01/01/2025\n06-2020 avancement GF 10 NR 145','inconnu A'),mk('??','édition du 01/06/2025\n06-2020 avancement GF 11 NR 150','inconnu B')]
 ]){
  assert(e.c01DernierConflit712(e.c01Chronologie711([a,b]).points));assert(e.c01DernierConflit712(e.c01Chronologie711([b,a]).points));
 }
});
test('Jours distincts dans un mois : date la plus récente, sans prendre le NR maximal',()=>{
 const e=makeEngine(),d=mk('AA','01/06/2020 avancement GF 11 NR 150\n20/06/2020 rectification GF 10 NR 145');
 assert.deepEqual(nrs(e,e.c01Chronologie711([d]).points),[145]);
});
test('Correction champ validée dans la C01 : même moteur rapport et simulateur, aucune fuite de dossier',()=>{
 const e=makeEngine(),d=mk('AA','01/01/2004 embauche GF 8 NR 100\n01/06/2020 avancement GF 10 NR 150');e.docs.push(d);
 const row=e.careerRows434().at(-1),sig=e.c01Signature712(e.docs);
 e.store['eap436-c01-fields']={[sig]:{[row.key]:{NR:{value:'147',source:{document:e.c01DocumentKey435(d),name:d.name,date:row.date.date,detail:row.detail,page:1,line:3}}}}};
 assert.deepEqual(nrs(e,e.gfnrRows681()),[100,147]);assert.deepEqual(nrs(e,e.c01RapportRows712()),[100,147]);
 e.docs.splice(0,1,mk('AB','01/06/2020 avancement GF 10 NR 150'));assert.deepEqual(nrs(e,e.gfnrRows681()),[150]);
});
test('Filtre rapport distinct du dossier entier ; correction humaine liée à la source',()=>{
 const e=makeEngine(),a=mk('AA','01/01/2004 embauche GF 8 NR 100'),b=mk('AB','01/06/2020 avancement GF 10 NR 150');
 e.docs.push(a,b);e.setSelected([b]);const row=e.careerRows434()[0],sig=e.c01Signature712([b]);
 e.store['moulinette-eap-v410-reviews']={[sig]:[{claim:e.careerReviewKey434(row,'NR'),status:'Corrigé',value:'148',source:'Contrôle humain'}]};
 assert.deepEqual(nrs(e,e.gfnrRows681()),[100,148]);assert.deepEqual(nrs(e,e.c01RapportRows712()),[148]);
});
