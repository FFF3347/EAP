const {test,expect}=require('@playwright/test');
const fs=require('node:fs'),path=require('node:path');
const app=fs.readdirSync(path.join(__dirname,'..')).find(f=>/^AssistRH-.*\.html$/.test(f));
test.beforeEach(async({page})=>{
 await page.addInitScript(()=>{localStorage.setItem('eap-assistant420','false');localStorage.setItem('eap-welcome420','true');localStorage.setItem('eap_adv439','1');localStorage.setItem('eap_adv520','1');});
 page.on('dialog',d=>d.accept());await page.goto('/'+app);await page.waitForTimeout(700);
});
const add=async(page,records)=>page.evaluate(rs=>{
 docs.length=0;document.getElementById('yrs').value='';
 docs.push(...rs.map(([name,year,text],i)=>({id:'V712-'+i,type:'Fiche C01',name:'C01 '+name+'.pdf',year,text,pdfFile:null,short:false,unsure:false,alias:''})));
},records);
const a='Fiche C01 fictive — contrat E12345 AA\nDate de naissance : 12/05/1985\n01/01/2004 embauche GF 8 NR 100\n01/03/2010 avancement GF 9 NR 120\n';
test('RECETTE 712 : édition ISO, extraction fragmentée, baisse du NR conservée',async({page})=>{
 await add(page,[['AA ancienne','2025',a+'édition du 01/06/2025\n06-2020 avancement GF 11 NR 150'],['AA récente','2025',a+'édition du 2025-06-02\n06-2020\navancement\nGF 10\nNR 145\néchelon 4']]);
 const r=await page.evaluate(()=>{const E=window.__EAP681,rows=E.gfnrRows681();return {nrs:E.gfnrObs681(rows).map(r=>+r.NR),birth:E.gfnrBirth681().date,version:APP_VERSION,shadow:window.__EAP_GFNR_SHADOW_LAST,c01:window.__EAP_C01_SHADOW_LAST};});
 expect(r.nrs).toEqual([100,120,145]);expect(r.birth).toBe('1985-05-12');expect(r.version).toBe('7.1.2');expect(r.shadow).toBeTruthy();expect(r.shadow.legacyEligible).toBe(r.shadow.shadowEligible);expect(r.shadow.observationsLegacy).toBe(r.shadow.observationsShadow);expect(r.shadow.careerSlopeMatch).toBeTruthy();expect(r.shadow.rollingSlopeMatch).toBeTruthy();expect(r.c01).toBeTruthy();expect(r.c01.inputCount).toBeGreaterThan(0);expect(r.c01.movementCount).toBeGreaterThan(0);
});
test('RECETTE 712 : GF récent ambigu suspend le calcul et le scénario ; alerte visible sans nouveau menu',async({page})=>{
 await add(page,[['AA a','2025',a+'06-2020 avancement GF 10 NR 150'],['AA b','2026',a+'06-2020 avancement GF 12 NR 150']]);
 const r=await page.evaluate(()=>{
  const E=window.__EAP681,rows=E.gfnrRows681(),opts={birth:'1985-05-12',age:64,scenario:{pente:2}};
  E.renderGfnr681();document.querySelector('.tabs [data-tab="evopro"]').click();
  return {car:E.projectionCarriere681(rows),chart:E.gfnrChart681(rows,opts),table:E.gfnrTableau681(rows,opts),synth:E.gfnrSyntheseHtml681(),tabs:[...document.querySelectorAll('.tabs [data-tab]')].map(e=>e.dataset.tab),shadow:window.__EAP_GFNR_SHADOW_LAST};
 });
 expect(r.car).toBeNull();expect(r.shadow).toBeTruthy();expect(r.shadow.legacyEligible).toBe(false);expect(r.shadow.shadowEligible).toBe(false);expect(r.shadow.observationsLegacy).toBe(r.shadow.observationsShadow);expect(r.chart).not.toContain('stroke-dasharray="6 4"');expect(r.chart).not.toContain('stroke-dasharray="10 3 2 3"');expect(r.table).not.toMatch(/>~\d/);expect(r.synth).toContain('projections suspendues');
 expect(r.tabs).toEqual(['accueil','dossier','analyser','evopro','reglages']);
 await page.locator('#gfnr-open681').click();
 await expect(page.locator('#gfnr-panel681 [role="alert"]')).toBeVisible();
 await expect(page.locator('#gfnr-panel681 [role="alert"]')).toContainText('projections suspendues');
});
test('RECETTE 712 : correction PDF validée incluse dans simulateur et synthèse du rapport',async({page})=>{
 await add(page,[['AA','2025',a+'01/06/2020 avancement GF 10 NR 150']]);
 const r=await page.evaluate(()=>{
  const E=window.__EAP681,doc=docs[0],row=careerRows434().at(-1);
  const ok=saveC01Fields436(row.key,{NR:{value:'147',source:{document:c01DocumentKey435(doc),name:doc.name,date:row.date.date,detail:row.detail,page:1,line:5}}});
  return {ok,nrs:E.gfnrObs681(E.gfnrRows681()).map(x=>+x.NR),synth:E.gfnrSyntheseHtml681(),gf:gfInfo()};
 });
 expect(r.ok).toBeTruthy();expect(r.nrs).toEqual([100,120,147]);expect(r.synth).toContain('NR 147');expect(r.gf.nr).toBe(147);
});
