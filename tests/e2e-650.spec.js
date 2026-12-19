const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;
const FIXP = JSON.parse(fs.readFileSync(path.join(root, 'docs', 'objectifs-smart', 'fixtures', 'propositions-fixture-v1.1.0.json'), 'utf8'));
const KEY = 'CLE-FICTIVE-TEST-0123456789abcdef'; // fictive, format non détectable

const INIT = () => {
  try {
    localStorage.setItem('eap-assistant420', 'false');
    localStorage.setItem('eap-welcome420', 'true');
    localStorage.setItem('eap_adv439', '1');
    localStorage.setItem('eap_adv520', '1');
  } catch (e) {}
};

test.beforeEach(async ({ page }) => {
  page.on('dialog', d => d.accept());
  await page.addInitScript(INIT);
  await page.goto(appUrl);
  await page.waitForTimeout(900);
});

async function pushDocs(page) {
  await page.evaluate(() => {
    docs.push(
      { id: 'DOC1', type: 'EA', year: '2025', name: 'EA 2025 fictif.pdf', pdfFile: null, text: 'EA 2025 fictif : objectif disponibilité cible 98 %, constaté 98,2 % au 20/12/2024. Déploiement abandonné, outil remplacé par la solution groupe.', short: false, unsure: false, alias: '' },
      { id: 'DOC2', type: 'EA', year: '2026', name: 'EA 2026 fictif.pdf', pdfFile: null, text: 'EA 2026 fictif : reconduction objectif qualité client ; disponibilité constatée 99,1 %, cible 99 %. Objectif cité sans indicateur ni résultat chiffré.', short: false, unsure: false, alias: '' },
      { id: 'DOC3', type: 'EP', year: '2026', name: 'EP 2026 fictif.pdf', pdfFile: null, text: 'EP 2026 fictif : reconduction de l’objectif qualitatif client pour 2026 ; objectif qualitatif polyvalence, aucun résultat documenté à ce stade.', short: false, unsure: false, alias: '' },
      { id: 'DOC4', type: 'Fiche de poste', year: '2026', name: 'Fiche de poste fictive.pdf', pdfFile: null, text: 'Fiche de poste fictive : postes clés identifiés.', short: false, unsure: false, alias: '' },
      { id: 'DOC9', type: 'Note', year: '2026', name: 'Note contradictoire fictive.pdf', pdfFile: null, text: 'Note 2026 : échelon GF 11. Autre note : échelon GF 10.', short: false, unsure: false, alias: '' }
    );
  });
}

async function setKey(page) {
  await page.evaluate(k => { const el = document.getElementById('key'); el.value = k; el.dispatchEvent(new Event('input')); }, KEY);
}

const RESP_GEN = JSON.stringify(FIXP.reponseIA);

async function genStub(page, resp) {
  return page.evaluate(async (r) => {
    window.__calls = 0;
    window.routeGemini = async () => { window.__calls++; return { result: r, model: 'modele-fictif-test' }; };
    await window.__EAP610.genererPropositions610(true);
    return { calls: window.__calls, props: window.__EAP600.objLoad600('employee').propositions.map(p => p.id) };
  }, resp || RESP_GEN);
}

// ---------- n°228 : v6.8.1 — version, module exposé, boutons bilan/restitution, devise exacte, aucun nouvel onglet ----------
test('v6.8.1 n°228 — version 6.8.1, fichier v6_8_1, __EAP650 exposé, boutons bilan + niveaux restitution, devise exacte, 5 onglets seulement', async ({ page }) => {
  const r = await page.evaluate(() => ({
    ver: APP_VERSION,
    e650: !!window.__EAP650 && ['extraireFaitsDoc650', 'faitsDossier650', 'contradictions650', 'bilan650', 'suggestions650', 'renderBilan650', 'restitutionHtml650', 'restitutionExport650'].every(k => typeof window.__EAP650[k] === 'function'),
    btnBilan: !!document.getElementById('bilan-view650'),
    selNiv: (document.getElementById('bilan-view650').click(), [...document.querySelectorAll('#bilan650 #rest-niveau650 option')].map(o => o.value)),
    btnExp: !!document.querySelector('#bilan650 #rest-export650'),
    motto: (document.getElementById('gen-motto620') || {}).textContent || '',
    tabs: [...document.querySelectorAll('.tabs [data-tab]')].map(b => b.getAttribute('data-tab')),
  }));
  console.log('V650', JSON.stringify(r));
  expect(r.ver).toBe('6.8.1');
  expect(r.e650).toBe(true);
  expect(r.btnBilan).toBe(true);
  expect(r.selNiv).toEqual(['1', '2', '3']);
  expect(r.btnExp).toBe(true);
  expect(r.motto).toBe('Le passé est utile pour éclairer l’avenir');
  expect(r.tabs).toEqual(['accueil', 'dossier', 'analyser', 'evopro', 'reglages']);
});

// ---------- n°229 : socle commun de faits + contradictions (scénarios fictifs des anomalies observées) ----------
test('v6.8.1 n°229 — faits extraits au niveau du passage + contradictions détectées (GF 10 vs 11, atteint vs partiel, 2 échéances, collectif non individuel)', async ({ page }) => {
  const r = await page.evaluate(() => {
    const E = window.__EAP650;
    const dA = { id: 'DA', year: '2026', text: 'Arrêté de nomination : échelon GF 10 au 01/03/2025. Objectif disponibilité 2025 atteint. Échéance CERNE : 30/06/2026. Prime liée à l’engagement contractuel.' };
    const dB = { id: 'DB', year: '2026', text: 'Avenant 2026 : échelon GF 11 au 01/01/2026. Bilan 2026 : objectif disponibilité partiellement atteint. Échéance CERNE : 31/12/2026. Attribution de la prime déclarée incertaine. Résultat collectif de l’équipe : 98 %.' };
    const faits = [...E.extraireFaitsDoc650(dA), ...E.extraireFaitsDoc650(dB)];
    const contra = E.contradictions650(faits);
    return {
      faits: faits.map(f => f.sujet + '=' + f.valeur + (f.unite ? f.unite : '') + ' [' + f.docId + '/' + f.provenance + ']'),
      contra: contra.map(c => ({ sujet: c.sujet, ex: c.exercice, valeurs: c.valeurs, docs: c.docs, statut: c.statut })),
    };
  });
  console.log('FAITS650', JSON.stringify(r, null, 1));
  const sujets = r.contra.map(c => c.sujet);
  expect(sujets.some(s => s.includes('échelon gf'))).toBe(true);                    // GF 10 vs GF 11
  const gf = r.contra.find(c => c.sujet.includes('échelon gf'));
  expect(gf.valeurs.map(v=>v.toUpperCase()).sort()).toEqual(['GF 10', 'GF 11']);
  expect(gf.docs.sort()).toEqual(['DA', 'DB']);
  expect(gf.statut).toContain('non résolue');
  expect(sujets.some(s => /objectif.*disponibilité|disponibilité/.test(s) && r.contra.find(c => c.sujet === s).valeurs.some(v => v.includes('atteint')))).toBe(true); // atteint vs partiellement atteint
  expect(r.contra.some(c => c.valeurs.includes('date:2026-06-30') && c.valeurs.includes('date:2026-12-31'))).toBe(true); // 2 échéances différentes (valeurs normalisées ISO, nature 'date')
  expect(r.contra.some(c => /prime/.test(c.sujet) && c.valeurs.includes('liée') && c.valeurs.includes('incertaine'))).toBe(true); // liée vs incertaine
  expect(r.faits.some(f => f.includes('collectif') && f.includes('DB'))).toBe(true); // collectif sans contribution individuelle documentée
});

// ---------- n°230 : bilan650 — statuts dérivés, absence de mesure = non évaluable (pas échec), qualitatif, 0 appel IA ----------
test('v6.8.1 n°230 — bilan650 : atteint / partiel / non atteint / abandonné / non évaluable, qualitatif = constat documenté, aConfirmer, 0 appel IA', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E6 = window.__EAP600, M = window.__EAP620, S = window.__EAP640, E = window.__EAP650;
    const d0 = E6.objLoad600('employee');
    const id1 = d0.propositions.find(p => p.intitule.includes('disponibilité')).id;
    M.atelierConfirm620(id1); // IA-1 : v0 99.1 documentee, cible 99.5 %
    // 3 objectifs fictifs confirmés pour tester les statuts
    const mk = (id, intitule, ind, suivi, desc) => { const d = E6.objLoad600('employee');
      d.propositions.push({ id, intitule, description: desc || '', statut: 'validee_manuellement', aReconfirmer: false, exerciceCible: exN, echeance: exN + '-12-31', indicateurs: [ind], suivi: suivi || [], jalons: [], justifications: [] });
      return E6.objSave600(d).ok; };
    const exN = exPlan630();
    const m = (v, at, com) => ({ id: 'x' + v + at, at, ind: 0, valeur: v, commentaire: com || '', provenance: 'saisie', remplace: null, remplacePar: null, indLibelle: 'I', indUnite: '%' });
    mk('P-ATTEINT', 'Objectif atteint fictif', { libelle: 'I', unite: '%', valeurInitiale: 50, valeurInitialeSource: 'documentee', cible: 100, sens: 'hausse' }, [m(100, '2026-12-01')]);
    mk('P-PARTIEL', 'Objectif partiel fictif', { libelle: 'I', unite: '%', valeurInitiale: 50, valeurInitialeSource: 'saisie_manuelle', cible: 100, sens: 'hausse' }, [m(75, '2026-12-01')]);
    mk('P-NONATTEINT', 'Objectif non atteint fictif', { libelle: 'I', unite: '%', valeurInitiale: 50, valeurInitialeSource: 'documentee', cible: 100, sens: 'hausse' }, [m(50, '2026-12-01')]);
    mk('P-ABANDONNE', 'Objectif abandonné fictif', { libelle: 'I', unite: '%', valeurInitiale: 50, valeurInitialeSource: 'documentee', cible: 100, sens: 'hausse' }, [], 'Objectif abandonné en cours d’année (fictif)');
    mk('P-SANSMESURE', 'Objectif sans mesure fictif', { libelle: 'I', unite: '%', valeurInitiale: 50, valeurInitialeSource: 'a_confirmer', cible: 100, sens: 'hausse' }, []);
    mk('P-QUAL', 'Objectif qualitatif fictif', { libelle: 'Polyvalence', type: 'qualitatif', cible: null }, [{ id: 'mq', at: '2026-11-15', ind: 0, valeur: null, commentaire: 'Jalon T2 atteint (constat fictif)', provenance: 'saisie', remplace: null, remplacePar: null, indLibelle: 'Polyvalence', indUnite: '' }]);
    S.suiviAjouter640(id1, { at: '2026-12-10', valeur: '99,5', ind: 0 }); // IA-1 atteint (99,5 = cible)
    const calls = window.__calls;
    const b = E.bilan650(exN);
    const byId = Object.fromEntries(b.map(o => [o.id, o]));
    return {
      calls, nb: b.length,
      statuts: Object.fromEntries(b.map(o => [o.intitule.slice(0, 22), o.statut])),
      ia1: byId[id1] && { statut: byId[id1].statut, prog: byId[id1].lignes[0].progression, dm: byId[id1].lignes[0].derniere && byId[id1].lignes[0].derniere.valeur },
      sansMesure: byId['P-SANSMESURE'] && { statut: byId['P-SANSMESURE'].statut, aConfirmer: byId['P-SANSMESURE'].aConfirmer },
      qual: byId['P-QUAL'] && { statut: byId['P-QUAL'].statut, mesuresQual: byId['P-QUAL'].mesuresQual, prog: byId['P-QUAL'].lignes[0].progression },
    };
  });
  console.log('BILAN650', JSON.stringify(r));
  expect(r.calls).toBe(1); // uniquement la génération stubée ; le bilan = 0 appel
  expect(r.ia1.statut).toBe('atteint'); expect(r.ia1.prog).toBe(100); expect(r.ia1.dm).toBe(99.5);
  expect(Object.values(r.statuts)).toEqual(expect.arrayContaining(['atteint', 'partiellement_atteint', 'non_atteint', 'abandonne', 'non_evaluable']));
  expect(r.sansMesure.statut).toBe('non_evaluable');   // pas de mesure + source à confirmer = non évaluable, PAS non_atteint
  expect(r.sansMesure.aConfirmer).toBe(1);
  expect(r.qual.statut).toBe('non_evaluable');          // qualitatif : pas de % artificiel
  expect(r.qual.mesuresQual[0]).toContain('Jalon T2'); // mais le constat a valeur documentaire
  expect(r.qual.prog).toBeNull();
});

// ---------- n°231 : suggestions650 — orientations proposées, validation humaine requise ----------
test('v6.8.1 n°231 — suggestions650 : orientations reconduit/consolidé/révisé/clôturé, toujours aValiderHumaine', async ({ page }) => {
  const r = await page.evaluate(() => {
    const E = window.__EAP650;
    const b = [
      { id: 'a', intitule: 'A', statut: 'atteint', devMoyens: {} },
      { id: 'b', intitule: 'B', statut: 'partiellement_atteint', devMoyens: { formation: true } },
      { id: 'c', intitule: 'C', statut: 'non_atteint', devMoyens: {} },
      { id: 'd', intitule: 'D', statut: 'abandonne', devMoyens: {} },
      { id: 'e', intitule: 'E', statut: 'non_evaluable', devMoyens: {} },
    ];
    return E.suggestions650(b).map(s => ({ id: s.id, o: s.orientation, v: s.aValiderHumaine }));
  });
  console.log('SUGG650', JSON.stringify(r));
  const byId = Object.fromEntries(r.map(x => [x.id, x]));
  expect(byId.a.o).toContain('clôturé ou reconduit');
  expect(byId.b.o).toContain('consolidé'); expect(byId.b.o).toContain('nouveau');
  expect(byId.c.o).toBe('révisé');
  expect(byId.d.o).toBe('clôturé');
  expect(byId.e.o).toContain('reconduit');
  expect(r.every(x => x.v === true)).toBe(true);
});

// ---------- n°232 : 3 niveaux de restitution depuis les mêmes données, 0 appel IA, pagination propre ----------
test('v6.8.1 n°232 — restitutionHtml650 niveaux 1/2/3 : tailles croissantes, sections attendues, CSS print sans texte interactif, 0 appel IA', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E6 = window.__EAP600, M = window.__EAP620, S = window.__EAP640, E = window.__EAP650;
    const id1 = E6.objLoad600('employee').propositions.find(p => p.intitule.includes('disponibilité')).id;
    M.atelierConfirm620(id1);
    S.suiviAjouter640(id1, { at: '2026-12-10', valeur: '99,3', commentaire: 'revue fictive', ind: 0 });
    const calls = window.__calls;
    const h1 = E.restitutionHtml650(1), h2 = E.restitutionHtml650(2), h3 = E.restitutionHtml650(3);
    return {
      calls,
      t1: h1.length, t2: h2.length, t3: h3.length,
      n1: { titre: h1.includes('Fiche EAP'), real: h1.includes('Réalisations majeures'), proj: h1.includes('Projet professionnel'), dec: h1.includes('Décisions à obtenir'), clar: h1.includes('Points prioritaires à clarifier'), printCtrl: h1.includes('@media print{.print-control{display:none}}'), interactif: /cliquez|click here/i.test(h1.replace(/print-control/g, '')) },
      n2: { sections: ['Synthèse du parcours', 'Bilan de l’exercice', 'Indicateurs significatifs', 'Demandes et engagements', 'Professionnalisation', 'Objectifs du prochain exercice'].every(x => h2.includes(x)), motto: h2.includes('Le passé est utile pour éclairer l’avenir'), bilan: h2.includes('disponibilité') },
      n3: { bilan: h3.includes('Bilan de l’exercice'), faits: h3.includes('Faits extraits'), plan: h3.length > 0 },
      pageBreak: h2.includes('page-break-inside:avoid') && h2.includes('page-break-after:avoid'),
    };
  });
  console.log('REST650', JSON.stringify(r));
  expect(r.calls).toBe(1);
  expect(r.t1).toBeLessThan(r.t2); expect(r.t2).toBeLessThan(r.t3);
  expect(r.n1.titre && r.n1.real && r.n1.proj && r.n1.dec && r.n1.clar).toBe(true);
  expect(r.n1.printCtrl).toBe(true);        // barre d'impression masquée à l'impression (PDF propre)
  expect(r.n1.interactif).toBe(false);      // aucune instruction interactive imprimable
  expect(r.n2.sections).toBe(true); expect(r.n2.motto).toBe(true); expect(r.n2.bilan).toBe(true);
  expect(r.n3.bilan && r.n3.faits).toBe(true);
  expect(r.pageBreak).toBe(true);
});

// ---------- n°233 : UI bilan — bouton, contenu, À clarifier, préparer EAP, export niveau, exercice, mobile, 0 appel IA ----------
test('v6.8.1 n°233 — UI : « Mon bilan de l’exercice » peuplé (statuts, dernière mesure, avancement), À clarifier, Préparer le prochain EAP (devise exacte), export restitution, refresh exercice, mobile 390 px', async ({ page }) => {
  test.setTimeout(150000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  await page.evaluate(() => {
    const E6 = window.__EAP600, M = window.__EAP620, S = window.__EAP640;
    const id1 = E6.objLoad600('employee').propositions.find(p => p.intitule.includes('disponibilité')).id;
    M.atelierConfirm620(id1);
    S.suiviAjouter640(id1, { at: '2026-12-10', valeur: '99,3', commentaire: 'revue mensuelle fictive', ind: 0 });
    document.getElementById('bilan-view650').click();
  });
  await page.waitForTimeout(500);
  const r = await page.evaluate(() => {
    const el = document.getElementById('bilan650');
    const calls = window.__calls;
    return {
      calls,
      visible: !el.hidden,
      txt: el.textContent,
      hasAtteint: el.textContent.includes('disponibilité') && /Atteint|Partiellement|Non/.test(el.textContent),
      hasMesure: el.textContent.includes('99,3'),
      hasProg: el.textContent.includes('avancement vers la cible'),
      hasClarifier: el.textContent.includes('À clarifier'),
      hasGF: /gf 10/i.test(el.textContent) && /gf 11/i.test(el.textContent),
      hasPrep: el.textContent.includes('Préparer le prochain EAP'),
      motto: el.textContent.includes('Le passé est utile pour éclairer l’avenir'),
      sugg: el.querySelectorAll('[data-sugg]').length,
      btn: document.getElementById('bilan-view650').textContent,
      sel: (document.querySelector('#bilan650 #rest-niveau650')||{}).value,
    };
  });
  console.log('UI650', JSON.stringify({ ...r, txt: r.txt.slice(0, 200) }));
  expect(r.visible).toBe(true);
  expect(r.calls).toBe(1); // 0 appel IA pour le bilan
  expect(r.hasAtteint).toBe(true);
  expect(r.hasMesure).toBe(true);
  expect(r.hasProg).toBe(true);
  expect(r.hasClarifier).toBe(true);
  expect(r.hasGF).toBe(true);          // contradiction GF 10/11 centralisée
  expect(r.hasPrep).toBe(true);
  expect(r.motto).toBe(true);          // phrase exacte conservée
  expect(r.sugg).toBeGreaterThan(0);
  expect(r.btn).toContain('Mon bilan de l’exercice (1)');
  expect(r.sel).toBe('2');             // niveau 2 = format privilégié par défaut
  // mobile 390 px : pas de débordement horizontal
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(sw).toBeLessThanOrEqual(391);
});

// ---------- n°234 : isolation dossier × perspective du bilan + 0 appel IA à la navigation ----------
test('v6.8.1 n°234 — bilan isolé par perspective (manager ne voit pas le bilan salarié) ; 0 appel IA à la consultation', async ({ page }) => {
  test.setTimeout(150000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E6 = window.__EAP600, M = window.__EAP620, E = window.__EAP650;
    const id1 = E6.objLoad600('employee').propositions.find(p => p.intitule.includes('disponibilité')).id;
    M.atelierConfirm620(id1);
    const bSalarie = E.bilan650(exPlan630()).length;
    // bascule manager
    const bm = document.getElementById('persp-manager550') || document.getElementById('role-manager');
    if (bm) bm.click();
    const bManager = E.bilan650(exPlan630()).length;
    const calls = window.__calls;
    return { bSalarie, bManager, calls };
  });
  console.log('ISO650', JSON.stringify(r));
  expect(r.bSalarie).toBe(1);
  expect(r.bManager).toBe(0);   // isolation dossier × perspective préservée
  expect(r.calls).toBe(1);
});
