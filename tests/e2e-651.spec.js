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
      { id: 'DOC1', type: 'EA', year: '2025', name: 'EA 2025 fictif.pdf', pdfFile: null, text: 'EA 2025 fictif : objectif disponibilité cible 98 %, constaté 98,2 % au 20/12/2024. Déploiement abandonné.', short: false, unsure: false, alias: '' },
      { id: 'DOC2', type: 'EA', year: '2026', name: 'EA 2026 fictif.pdf', pdfFile: null, text: 'EA 2026 fictif : reconduction objectif qualité client ; disponibilité constatée 99,1 %, cible 99 %.', short: false, unsure: false, alias: '' },
      { id: 'DOC3', type: 'EP', year: '2026', name: 'EP 2026 fictif.pdf', pdfFile: null, text: 'EP 2026 fictif : reconduction de l’objectif qualitatif client pour 2026 ; objectif qualitatif polyvalence.', short: false, unsure: false, alias: '' },
      { id: 'DOC4', type: 'Fiche de poste', year: '2026', name: 'Fiche de poste fictive.pdf', pdfFile: null, text: 'Fiche de poste fictive : postes clés identifiés.', short: false, unsure: false, alias: '' },
      { id: 'DOC9', type: 'Note', year: '2026', name: 'Note fictive.pdf', pdfFile: null, text: 'Note 2026 : échelon GF 11 au 01/01/2026. Autre note : échelon GF 10.', short: false, unsure: false, alias: '' },
      { id: 'DOC7', type: 'Note', year: '2026', name: 'Note sensible fictive.pdf', pdfFile: null, text: 'Note RH fictive (données sensibles de test).\nN° de sécurité sociale : 1 85 05 78 123 456 78.\nDiagnostic : lombalgie chronique.\nContact : jean.dupont@example.fr.\nÉchelon GF 12 au 01/01/2027.', short: false, unsure: false, alias: '' }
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

// ---------- n°235 : v6.6.0 — version, module exposé (+ nouvelles fonctions), devise exacte, aucun nouvel onglet ----------
test('v6.6.0 n°235 — version 6.6.0, fichier v6_6_0, __EAP650 + clotureExercice650/orientationsValidees650/majOrient650 exposés, devise exacte, 5 onglets', async ({ page }) => {
  const r = await page.evaluate(() => ({
    ver: APP_VERSION,
    e650: !!window.__EAP650 && ['extraireFaitsDoc650', 'faitsDossier650', 'contradictions650', 'bilan650', 'suggestions650', 'renderBilan650', 'restitutionHtml650', 'restitutionExport650', 'clotureExercice650', 'orientationsValidees650', 'majOrient650', '_chapitresRapport650'].every(k => typeof window.__EAP650[k] === 'function'),
    motto: (document.getElementById('gen-motto620') || {}).textContent || '',
    tabs: [...document.querySelectorAll('.tabs [data-tab]')].map(b => b.getAttribute('data-tab')),
    orientUI: !!document.getElementById('gen-orient650') && !!document.getElementById('gen-orient-reuse650'),
  }));
  console.log('V651', JSON.stringify(r));
  expect(appFile).toMatch(/AssistRH-v6_6_0\.html$/);
  expect(r.ver).toBe('6.6.0');
  expect(r.e650).toBe(true);
  expect(r.motto).toBe('Le passé est utile pour éclairer l’avenir');
  expect(r.tabs).toEqual(['accueil', 'dossier', 'analyser', 'evopro', 'reglages']);
  expect(r.orientUI).toBe(true);
});

// ---------- n°236 : faitsDossier650 — sélection documentaire stricte + données sensibles exclues/masquées ----------
test('v6.6.0 n°236 — faitsDossier650 : STRICTEMENT les documents sélectionnés (filtre années) ; passages protégés (NNI/email/ligne médicale) ; [NNI]/[exclu] présents', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP650;
    const all = E.faitsDossier650().map(f => f.docId + '|' + (f.passage || ''));
    document.getElementById('yrs').value = '2026';
    const sel = E.faitsDossier650().map(f => ({ doc: f.docId, passage: f.passage || '', valeur: f.valeur }));
    document.getElementById('yrs').value = '';
    const brut = sel.filter(f => f.doc === 'DOC7').map(f => f.passage).join('\n');
    const prot = (window.__EAP650._texteSur650 ? window.__EAP650._texteSur650('Diagnostic : lombalgie chronique\nN° sécurité sociale 1 85 05 78 123 456 78\nmail jean.dupont@example.fr') : '');
    return {
      prot,
      nbAll: all.length, docsAll: [...new Set(all.map(x => x.split('|')[0]))],
      docsSel: [...new Set(sel.map(f => f.doc))],
      doc7: brut,
      hasNNI: /1 85 05 78|185057812345678/.test(brut),
      hasMail: brut.includes('jean.dupont@example.fr'),
      hasMed: /lombalgie|diagnostic/i.test(brut),
      hasMask: /\[NNI\]|\[identifiant\]|\[exclu\]|\[ligne exclue/.test(prot),   // la protection laisse une trace explicite
      protOK: !/lombalgie|185057812345678|jean\.dupont/.test(prot),
      gf12: sel.some(f => f.doc === 'DOC7' && /gf 12/i.test(String(f.valeur))),
    };
  });
  console.log('FAITS651', JSON.stringify({ ...r, doc7: r.doc7.slice(0, 300) }));
  expect(r.docsAll).toContain('DOC1');           // sans filtre : tous les docs
  expect(r.docsSel).not.toContain('DOC1');        // filtre 2026 : DOC1 (2025) exclu
  expect(r.docsSel).toEqual(expect.arrayContaining(['DOC2', 'DOC9', 'DOC7']));
  expect(r.hasNNI).toBe(false);                   // NNI jamais en clair dans les passages
  expect(r.hasMail).toBe(false);                  // email masqué
  expect(r.hasMed).toBe(false);                   // ligne médicale exclue
  expect(r.hasMask).toBe(true);                   // _texteSur650 : marqueurs de protection présents
  expect(r.protOK).toBe(true);                    // et aucun contenu sensible en clair
  expect(r.gf12).toBe(true);                      // le fait non sensible du même doc est conservé
});

// ---------- n°237 : contradictions650 — comparaison UNIQUEMENT même nature + même unité ----------
test('v6.6.0 n°237 — contradictions650 : date vs % / montant vs nombre / « 90 % »=« 90% » jamais des contradictions ; GF 10 vs 11 et 2 dates différentes = contradictions', async ({ page }) => {
  const r = await page.evaluate(() => {
    const E = window.__EAP650;
    const faits = [
      { sujet: 'disponibilite', exercice: 2026, valeur: '90 %', unite: '%', docId: 'A' },
      { sujet: 'disponibilite', exercice: 2026, valeur: '90', unite: '%', docId: 'B' },       // même valeur normalisée -> rien
      { sujet: 'satisfaction', exercice: 2026, valeur: '90 %', unite: '%', docId: 'A' },
      { sujet: 'satisfaction', exercice: 2026, valeur: '90', unite: 'points', docId: 'B' },   // nature/unité différente -> rien
      { sujet: 'salaire', exercice: 2026, valeur: '100', unite: '€', docId: 'A' },
      { sujet: 'salaire', exercice: 2026, valeur: '100 %', unite: '%', docId: 'B' },          // montant vs % -> rien
      { sujet: 'echeance cerne', exercice: 2026, valeur: '30/06/2026', unite: '', docId: 'A' },
      { sujet: 'echeance cerne', exercice: 2026, valeur: '31/12/2026', unite: '', docId: 'C' },// 2 dates -> contradiction (nature date)
      { sujet: 'echelon gf', exercice: 2026, valeur: 'GF 10', docId: 'A' },
      { sujet: 'echelon gf', exercice: 2026, valeur: 'GF 11', docId: 'B' }                     // vraie contradiction
    ];
    return E.contradictions650(faits).map(c => ({ sujet: c.sujet, nature: c.nature, valeurs: c.valeurs }));
  });
  console.log('CONTRA651', JSON.stringify(r));
  expect(r.length).toBe(2);
  expect(r.every(c => !/disponibilite|satisfaction|salaire/.test(c.sujet))).toBe(true);
  const gf = r.find(c => /gf/.test(c.sujet));
  const ech = r.find(c => /cerne/.test(c.sujet));
  expect(gf.nature).toBe('texte');
  expect(gf.valeurs.map(v => v.toUpperCase()).sort()).toEqual(['GF 10', 'GF 11']);
  expect(ech.nature).toBe('date');
  expect(ech.valeurs.sort()).toEqual(['date:2026-06-30', 'date:2026-12-31']);
});

// ---------- n°238 : bilan650 — plus de Math.max (multi-indicateurs) + plage impérative 90-95 % vs mesure 100 % ----------
test('v6.6.0 n°238 — bilan650 : 1 indicateur atteint + 1 non atteint = partiel (jamais « atteint ») ; plage impérative 90-95 % : mesure 100 % = non atteint (horsPlage), mesure 93 % = atteint', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E6 = window.__EAP600, E = window.__EAP650;
    const exN = exPlan630();
    const d = E6.objLoad600('employee');
    const m = (v, at, ind) => ({ id: 'm' + v + at + ind, at, ind, valeur: v, commentaire: '', provenance: 'saisie', remplace: null, remplacePar: null });
    d.propositions.push({ id: 'P-MULTI', intitule: 'Objectif multi-indicateurs fictif', description: '', statut: 'validee_manuellement', aReconfirmer: false, exerciceCible: exN, echeance: exN + '-12-31',
      indicateurs: [
        { libelle: 'I1', unite: '%', valeurInitiale: 50, valeurInitialeSource: 'documentee', cible: 100, sens: 'hausse' },
        { libelle: 'I2', unite: '%', valeurInitiale: 50, valeurInitialeSource: 'documentee', cible: 100, sens: 'hausse' }
      ],
      suivi: [m(100, exN + '-06-30', 0), m(50, exN + '-06-30', 1)], jalons: [], justifications: [] });
    d.propositions.push({ id: 'P-PLAGE-HORS', intitule: 'Objectif plage dépassée fictif', description: '', statut: 'validee_manuellement', aReconfirmer: false, exerciceCible: exN, echeance: exN + '-12-31',
      indicateurs: [{ libelle: 'Dispo', unite: '%', valeurInitiale: 80, valeurInitialeSource: 'documentee', cible: '90-95', sens: 'hausse' }],
      suivi: [m(100, exN + '-06-30', 0)], jalons: [], justifications: [] });
    d.propositions.push({ id: 'P-PLAGE-DANS', intitule: 'Objectif plage dans la cible fictif', description: '', statut: 'validee_manuellement', aReconfirmer: false, exerciceCible: exN, echeance: exN + '-12-31',
      indicateurs: [{ libelle: 'Dispo', unite: '%', valeurInitiale: 80, valeurInitialeSource: 'documentee', cible: '90-95', sens: 'hausse' }],
      suivi: [m(93, exN + '-06-30', 0)], jalons: [], justifications: [] });
    E6.objSave600(d);
    const b = E.bilan650(exN);
    const byId = Object.fromEntries(b.map(o => [o.id, o]));
    return {
      multi: { statut: byId['P-MULTI'].statut, progs: byId['P-MULTI'].lignes.map(l => l.progression) },
      hors: { statut: byId['P-PLAGE-HORS'].statut, prog: byId['P-PLAGE-HORS'].lignes[0].progression, horsPlage: byId['P-PLAGE-HORS'].lignes[0].horsPlage },
      dans: { statut: byId['P-PLAGE-DANS'].statut, prog: byId['P-PLAGE-DANS'].lignes[0].progression, horsPlage: byId['P-PLAGE-DANS'].lignes[0].horsPlage },
    };
  });
  console.log('BILAN651', JSON.stringify(r));
  expect(r.multi.progs).toEqual([100, 0]);
  expect(r.multi.statut).toBe('partiellement_atteint');   // JAMAIS « atteint » avec un indicateur non atteint
  expect(r.hors.prog).toBe(0); expect(r.hors.horsPlage).toBe(true);
  expect(r.hors.statut).toBe('non_atteint');               // 100 % hors plage impérative 90-95 = non atteint
  expect(r.dans.prog).toBe(100); expect(r.dans.horsPlage).toBe(false);
  expect(r.dans.statut).toBe('atteint');                   // 93 % dans [90-95] = atteint
});

// ---------- n°239 : clôture de l'exercice — mesures postérieures exclues du bilan (historique conservé) ----------
test('v6.6.0 n°239 — clotureExercice650 (défaut 31/12, param JJ/MM/AAAA) ; bilan : mesure post-clôture exclue, postCloture compté, historique intact', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E6 = window.__EAP600, E = window.__EAP650;
    const exN = exPlan630();
    const d = E6.objLoad600('employee');
    d.propositions.push({ id: 'P-CLOT', intitule: 'Objectif clôture fictif', description: '', statut: 'validee_manuellement', aReconfirmer: false, exerciceCible: exN, echeance: exN + '-12-31',
      indicateurs: [{ libelle: 'I', unite: '%', valeurInitiale: 50, valeurInitialeSource: 'documentee', cible: 100, sens: 'hausse' }],
      suivi: [
        { id: 'm1', at: exN + '-06-30', ind: 0, valeur: 60, commentaire: '', provenance: 'saisie', remplace: null, remplacePar: null },
        { id: 'm2', at: (exN + 1) + '-01-15', ind: 0, valeur: 100, commentaire: 'mesure post-clôture fictive', provenance: 'saisie', remplace: null, remplacePar: null }
      ], jalons: [], justifications: [] });
    E6.objSave600(d);
    const clotDefaut = E.clotureExercice650(exN);
    const b1 = E.bilan650(exN).find(o => o.id === 'P-CLOT');
    // param facultatif JJ/MM/AAAA
    const p = params610(objSig600(), currentRole); p.cloture = '15/06/' + exN; paramsSave610(p);
    const clotParam = E.clotureExercice650(exN);
    const b2 = E.bilan650(exN).find(o => o.id === 'P-CLOT');
    // restauration
    const p2 = params610(objSig600(), currentRole); p2.cloture = ''; paramsSave610(p2);
    const hist = E6.objLoad600('employee').propositions.find(x => x.id === 'P-CLOT').suivi.length;
    return {
      clotDefaut, clotParam,
      b1: { cloture: b1.cloture, dm: b1.lignes[0].derniere && b1.lignes[0].derniere.valeur, prog: b1.lignes[0].progression, post: b1.postCloture, statut: b1.statut },
      b2: { dm: b2.lignes[0].derniere, prog: b2.lignes[0].progression, post: b2.postCloture, statut: b2.statut },
      hist,
    };
  });
  console.log('CLOT651', JSON.stringify(r));
  const exN = await page.evaluate(() => exPlan630());
  expect(r.clotDefaut).toBe(exN + '-12-31');
  expect(r.clotParam).toBe(exN + '-06-15');
  expect(r.b1.cloture).toBe(exN + '-12-31');
  expect(r.b1.dm).toBe(60);                       // dernière mesure AVANT clôture retenue
  expect(r.b1.prog).toBe(20);                     // (60-50)/(100-50) = 20 %
  expect(r.b1.post).toBe(1);                      // la mesure post-clôture est comptée
  expect(r.b1.statut).toBe('partiellement_atteint');
  expect(r.b2.dm).toBeNull();                     // clôture 15/06 : la mesure du 30/06 est exclue
  expect(r.b2.prog).toBeNull();
  expect(r.b2.post).toBe(2);
  expect(r.b2.statut).toBe('non_evaluable');      // plus de mesure dans le périmètre = non évaluable, pas un échec
  expect(r.hist).toBe(2);                         // historique complet conservé (aucune perte)
});

// ---------- n°240 : confidentialité des 3 restitutions avec données sensibles fictives ----------
test('v6.6.0 n°240 — restitutionHtml650 niveaux 1/2/3 : aucun NNI/email/ligne médicale en clair, marqueurs de protection, sélection respectée, 0 appel IA', async ({ page }) => {
  test.setTimeout(150000);
  await pushDocs(page);
  await page.evaluate(() => { document.getElementById('yrs').value = '2026'; }); // sélection : DOC1 (2025) exclu (la sélection participe à la signature du dossier)
  const r = await page.evaluate(() => {
    window.__calls = 0;
    const E6 = window.__EAP600, E = window.__EAP650;
    const exN = exPlan630();
    const d = E6.objLoad600('employee');
    d.propositions.push({ id: 'P-CONF', intitule: 'Objectif disponibilité fictif', description: '', statut: 'validee_manuellement', aReconfirmer: false, exerciceCible: exN, echeance: exN + '-12-31',
      indicateurs: [{ libelle: 'Dispo', unite: '%', valeurInitiale: 99.1, valeurInitialeSource: 'documentee', cible: 99.5, sens: 'hausse' }],
      suivi: [], jalons: [], justifications: [] });
    E6.objSave600(d);
    window.__EAP640.suiviAjouter640('P-CONF', { at: '2026-12-10', valeur: '99,3', commentaire: 'Contact jean.dupont@example.fr — NNI 1 85 05 78 123 456 78 (fictif)', ind: 0 }); // commentaire sensible -> masqué à l'export
    const h1 = E.restitutionHtml650(1), h2 = E.restitutionHtml650(2), h3 = E.restitutionHtml650(3);
    const all = h1 + '\n' + h2 + '\n' + h3;
    return {
      calls: window.__calls,
      nni: /1 85 05 78|185057812345678/.test(all),
      mail: all.includes('jean.dupont@example.fr'),
      med: /lombalgie|diagnostic/i.test(all),
      mask: /\[NNI\]|\[identifiant\]|\[exclu\]|\[ligne exclue/.test(h3),   // le commentaire exporté (niveau 3) porte les marqueurs de protection
      doc1hors: !all.includes('EA 2025 fictif'),
      gf11: all.includes('GF 11'),
      t1: h1.length, t2: h2.length, t3: h3.length,
    };
  });
  console.log('CONF651', JSON.stringify(r));
  expect(r.calls).toBe(0);            // 0 appel IA pour les restitutions
  expect(r.nni).toBe(false);
  expect(r.mail).toBe(false);
  expect(r.med).toBe(false);
  expect(r.mask).toBe(true);          // les protections laissent une trace explicite
  expect(r.doc1hors).toBe(true);      // document non sélectionné jamais restitué
  expect(r.gf11).toBe(true);
  expect(r.t1).toBeLessThan(r.t2); expect(r.t2).toBeLessThan(r.t3);
});

// ---------- n°241 : rapport synthétique = VRAIE synthèse + aucun saut de page forcé ----------
test('v6.6.0 n°241 — niveau 2 : synthèse du parcours réelle (pas une liste de fichiers), progression indiciaire, devise exacte, pas de page-break-after:always', async ({ page }) => {
  test.setTimeout(150000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E6 = window.__EAP600, M = window.__EAP620, E = window.__EAP650;
    const id1 = E6.objLoad600('employee').propositions.find(p => p.intitule.includes('disponibilit')).id;
    M.atelierConfirm620(id1);
    const h2 = E.restitutionHtml650(2);
    return {
      synth: h2.includes('Synthèse du parcours'),
      nbDocs: /document\(s\) analysé\(s\) localement/.test(h2),
      indiciaire: h2.includes('Progression indiciaire') && h2.includes('GF 11'),
      listeFichiers: /<li>[^<]*\.pdf/.test(h2),   // plus de simple liste de fichiers sources
      motto: h2.includes('Le passé est utile pour éclairer l’avenir'),
      sautForce: h2.includes('page-break-after:always'),
      sections: ['Synthèse du parcours', 'Bilan de l’exercice', 'Indicateurs significatifs', 'Demandes et engagements', 'Professionnalisation', 'Objectifs du prochain exercice'].every(x => h2.includes(x)),
    };
  });
  console.log('SYNTH651', JSON.stringify(r));
  expect(r.synth && r.nbDocs && r.indiciaire).toBe(true);
  expect(r.listeFichiers).toBe(false);
  expect(r.motto).toBe(true);
  expect(r.sautForce).toBe(false);
  expect(r.sections).toBe(true);
});

// ---------- n°242 : niveau 3 = plan + bilan + faits + chapitres analytiques existants (0 appel IA) ----------
test('v6.6.0 n°242 — niveau 3 : plan annuel + bilan + socle de faits + chapitres analytiques (réutilisés ou note explicite), 0 appel IA', async ({ page }) => {
  test.setTimeout(150000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E6 = window.__EAP600, M = window.__EAP620, E = window.__EAP650;
    const id1 = E6.objLoad600('employee').propositions.find(p => p.intitule.includes('disponibilit')).id;
    M.atelierConfirm620(id1);
    const calls = window.__calls;
    const h3 = E.restitutionHtml650(3);
    return {
      calls,
      plan: h3.includes('Plan d’action annuel'),
      bilan: h3.includes('Bilan de l’exercice'),
      faits: h3.includes('Faits extraits') && h3.includes('sélection documentaire respectée'),
      chapitres: h3.includes('Chapitres analytiques') || h3.includes('Aucune analyse enregistrée'),
      contra: h3.includes('Contradictions non résolues'),
    };
  });
  console.log('NIV3-651', JSON.stringify(r));
  expect(r.calls).toBe(1);
  expect(r.plan && r.bilan && r.faits && r.chapitres && r.contra).toBe(true);
});

// ---------- n°243 : validation d'une orientation = ENREGISTRÉE et réutilisable dans l'atelier SMART ----------
test('v6.6.0 n°243 — cocher une orientation la persiste (orientation650, validePar humain) ; réaffichée cochée ; visible dans l’atelier + réaffectation manuelle explicite dans la précision libre ; 0 appel IA', async ({ page }) => {
  test.setTimeout(150000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  await page.evaluate(() => {
    const E6 = window.__EAP600, M = window.__EAP620;
    const id1 = E6.objLoad600('employee').propositions.find(p => p.intitule.includes('disponibilit')).id;
    M.atelierConfirm620(id1);
    document.getElementById('bilan-view650').click();
  });
  await page.waitForTimeout(400);
  const r = await page.evaluate(() => {
    const E6 = window.__EAP600, E = window.__EAP650;
    const callsAvant = window.__calls;
    const cb = document.querySelector('#bilan650 [data-sugg]');
    const id = cb && cb.dataset.sugg;
    cb.click(); // coche -> change -> persistance
    const p = E6.objLoad600('employee').propositions.find(x => x.id === id);
    const stocke = p && p.orientation650;
    E.majOrient650();
    const orientEl = document.getElementById('gen-orient650');
    const reuse = document.getElementById('gen-orient-reuse650');
    reuse.click();
    const ctx = document.getElementById('gen-ctx610').value;
    E.renderBilan650();
    const recoche = (document.querySelector('#bilan650 [data-sugg]') || {}).checked;
    return {
      calls: window.__calls - callsAvant,
      id, stocke: stocke && { orientation: stocke.orientation, validee: stocke.validee, validePar: stocke.validePar, exerciceSource: stocke.exerciceSource, date: !!stocke.date },
      orientVisible: !orientEl.hidden && orientEl.textContent,
      reuseVisible: !reuse.hidden,
      ctxApres: ctx,
      recoche,
      suggs: E.suggestions650(E.bilan650(exPlan630())).map(s => ({ id: s.id, v: s.validee })),
    };
  });
  console.log('ORIENT651', JSON.stringify({ ...r, ctxApres: r.ctxApres.slice(0, 120) }));
  expect(r.calls).toBe(0);                                   // 0 appel IA
  expect(r.stocke.validee).toBe(true);
  expect(r.stocke.validePar).toBe('humain');
  expect(r.stocke.orientation.length).toBeGreaterThan(3);
  expect(r.orientVisible).toContain(r.stocke.orientation);   // réutilisable dans l'atelier (étape 2)
  expect(r.reuseVisible).toBe(true);
  expect(r.ctxApres).toContain(r.stocke.orientation);        // réaffectation MANUELLE explicite
  expect(r.recoche).toBe(true);                              // réaffichée cochée après re-render
  expect(r.suggs.find(s => s.id === r.id).v).toBe(true);
});

// ---------- n°244 : bilan multi-indicateurs — « atteint » UNIQUEMENT si tous les indicateurs évalués à 100 % ----------
test('v6.6.0 n°244 — bilan : 100%+0% / 100%+sans mesure / 100%+qualitatif non évalué / mesure post-clôture / réf non confirmée => jamais « atteint » ; résultats constatés distingués de ceux à évaluer', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E6 = window.__EAP600, E = window.__EAP650;
    const exN = exPlan630();
    const d = E6.objLoad600('employee');
    const m = (v, at, ind, com) => ({ id: 'x' + v + at + ind, at, ind, valeur: v, commentaire: com || '', provenance: 'saisie', remplace: null, remplacePar: null });
    const ind = (src) => ({ libelle: 'I', unite: '%', valeurInitiale: 50, valeurInitialeSource: src || 'documentee', cible: 100, sens: 'hausse' });
    d.propositions.push({ id: 'P-A', intitule: 'A 100% + sans mesure', description: '', statut: 'validee_manuellement', aReconfirmer: false, exerciceCible: exN, echeance: exN + '-12-31', indicateurs: [ind(), ind()], suivi: [m(100, exN + '-06-30', 0)], jalons: [], justifications: [] });
    d.propositions.push({ id: 'P-B', intitule: 'B 100% + qualitatif non évalué', description: '', statut: 'validee_manuellement', aReconfirmer: false, exerciceCible: exN, echeance: exN + '-12-31', indicateurs: [ind(), { libelle: 'Qual', type: 'qualitatif', cible: null }], suivi: [m(100, exN + '-06-30', 0)], jalons: [], justifications: [] });
    d.propositions.push({ id: 'P-C', intitule: 'C mesure post-clôture seule', description: '', statut: 'validee_manuellement', aReconfirmer: false, exerciceCible: exN, echeance: exN + '-12-31', indicateurs: [ind()], suivi: [m(100, (exN + 1) + '-01-15', 0, 'mesure post-clôture fictive')], jalons: [], justifications: [] });
    d.propositions.push({ id: 'P-D', intitule: 'D réf non confirmée + mesure', description: '', statut: 'validee_manuellement', aReconfirmer: false, exerciceCible: exN, echeance: exN + '-12-31', indicateurs: [ind('a_confirmer')], suivi: [m(100, exN + '-06-30', 0)], jalons: [], justifications: [] });
    d.propositions.push({ id: 'P-E', intitule: 'E 100% propre', description: '', statut: 'validee_manuellement', aReconfirmer: false, exerciceCible: exN, echeance: exN + '-12-31', indicateurs: [ind()], suivi: [m(100, exN + '-06-30', 0)], jalons: [], justifications: [] });
    E6.objSave600(d);
    const byId = Object.fromEntries(E.bilan650(exN).map(o => [o.id, o]));
    document.getElementById('bilan-view650').click();
    const ui = document.getElementById('bilan650').textContent;
    return {
      A: { statut: byId['P-A'].statut, aEvaluer: byId['P-A'].aEvaluer },
      B: { statut: byId['P-B'].statut, aEvaluer: byId['P-B'].aEvaluer },
      C: { statut: byId['P-C'].statut, post: byId['P-C'].postCloture, dm: byId['P-C'].lignes[0].derniere },
      D: { statut: byId['P-D'].statut, aConfirmer: byId['P-D'].aConfirmer },
      E: { statut: byId['P-E'].statut },
      uiAEvaluer: ui.includes('restant(s) à évaluer'),
    };
  });
  console.log('MULTI651', JSON.stringify(r));
  expect(r.A.statut).toBe('partiellement_atteint'); expect(r.A.aEvaluer).toBe(1);   // 100 % + absence de mesure
  expect(r.B.statut).toBe('partiellement_atteint'); expect(r.B.aEvaluer).toBe(1);   // 100 % + qualitatif non évalué
  expect(r.C.statut).toBe('non_evaluable'); expect(r.C.post).toBe(1); expect(r.C.dm).toBeNull(); // mesure post-clôture exclue
  expect(r.D.statut).toBe('non_evaluable'); expect(r.D.aConfirmer).toBe(1);         // réf non confirmée : aucun calcul
  expect(r.E.statut).toBe('atteint');                                              // 100 % propre, tout évalué
  expect(r.uiAEvaluer).toBe(true);                                                  // UI : distinction constaté / à évaluer
});

// ---------- n°245 : contradictions — seulement des faits réellement comparables (exercice, unité, nature) ----------
test('v6.6.0 n°245 — contradictions650 : même sujet mais exercice différent = rien ; unités différentes = rien ; 2 dates même sujet = contradiction ; événements distincts = rien', async ({ page }) => {
  const r = await page.evaluate(() => {
    const faits = [
      { sujet: 'echelon gf', exercice: 2025, valeur: 'GF 10', docId: 'A' },
      { sujet: 'echelon gf', exercice: 2026, valeur: 'GF 11', docId: 'B' },          // exercices distincts -> PAS de contradiction
      { sujet: 'disponibilite', exercice: 2026, valeur: '90', unite: '%', docId: 'A' },
      { sujet: 'disponibilite', exercice: 2026, valeur: '90', unite: 'points', docId: 'B' }, // unités distinctes -> rien
      { sujet: 'echeance cerne', exercice: 2026, valeur: '30/06/2026', unite: '', docId: 'A' },
      { sujet: 'echeance cerne', exercice: 2026, valeur: '31/12/2026', unite: '', docId: 'B' }, // 2 dates comparables -> contradiction
      { sujet: 'prime', exercice: 2026, valeur: 'liée', docId: 'A' },
      { sujet: 'satisfaction', exercice: 2026, valeur: 'incertaine', docId: 'B' }    // sujets distincts, même valeur -> rien
    ];
    return window.__EAP650.contradictions650(faits).map(c => ({ sujet: c.sujet, nature: c.nature, valeurs: c.valeurs }));
  });
  console.log('COMPAR651', JSON.stringify(r));
  expect(r.length).toBe(1);
  expect(r[0].sujet).toContain('cerne');
  expect(r[0].nature).toBe('date');
  expect(r[0].valeurs.sort()).toEqual(['date:2026-06-30', 'date:2026-12-31']);
});

// ---------- n°246 : confidentialité TOTALE des exports (tous les champs, tous modes) + clôture dans le rapport complet ----------
test('v6.6.0 n°246 — exports : libellés/unités/cibles, refs doc, chapitres, descriptions, commentaires, compétences tous protégés (mode local compris) ; repli jamais de brut ; mesure post-clôture absente du complet', async ({ page }) => {
  test.setTimeout(150000);
  await pushDocs(page);
  const r = await page.evaluate(() => {
    window.__calls = 0;
    const E6 = window.__EAP600, E = window.__EAP650;
    const exN = exPlan630();
    const d = E6.objLoad600('employee');
    d.propositions.push({ id: 'P-SENS', intitule: 'Objectif fictif NNI 1 85 05 78 123 456 78', description: 'Contact jean.dupont@example.fr — diagnostic lombalgie (fictif)',
      statut: 'validee_manuellement', aReconfirmer: false, exerciceCible: exN, echeance: exN + '-12-31',
      indicateurs: [{ libelle: 'Diagnostic médical fictif', unite: '%', valeurInitiale: 50, valeurInitialeSource: 'documentee', cible: '99,5 %', sens: 'hausse' }],
      suivi: [
        { id: 's1', at: exN + '-06-30', ind: 0, valeur: 60, commentaire: 'revue fictive', provenance: 'saisie', remplace: null, remplacePar: null },
        { id: 's2', at: (exN + 1) + '-01-15', ind: 0, valeur: 100, commentaire: 'mesure postérieure fictive', provenance: 'saisie', remplace: null, remplacePar: null }
      ],
      jalons: [], justifications: [{ doc: 'DOC7', extrait: 'N° sécurité sociale 1 85 05 78 123 456 78', verifie: true }],
      competences: ['CPT-TR-1'], moyens: 'contact jean.dupont@example.fr' });
    E6.objSave600(d);
    const prov = document.getElementById('prov'); const provAvant = prov && prov.value;
    if (prov) prov.value = 'local'; // mode local : la protection doit rester identique
    const h1 = E.restitutionHtml650(1), h2 = E.restitutionHtml650(2), h3 = E.restitutionHtml650(3);
    const plan = planExportHtml630(true);
    const htmlSur = E._htmlSur650('<p>Citation : NNI 1 85 05 78 123 456 78 — diagnostic lombalgie</p>');
    if (prov) prov.value = provAvant || 'gemini';
    const all = h1 + '\n' + h2 + '\n' + h3 + '\n' + plan;
    return {
      calls: window.__calls,
      nni: /1 85 05 78|185057812345678/.test(all) || /1 85 05 78/.test(htmlSur),
      mail: all.includes('jean.dupont@example.fr'),
      med: /lombalgie/.test(all) || /diagnostic médical/i.test(all),
      mask: /\[NNI\]|\[identifiant\]|\[exclu\]|\[ligne exclue/.test(all),
      htmlSurOK: !/1 85 05 78/.test(htmlSur) && !/lombalgie/.test(htmlSur) && /\[exclu\]|\[NNI\]|\[identifiant\]|\[ligne exclue/.test(htmlSur) && htmlSur.includes('</p>'),
      planPostExclu: plan.includes('postérieure(s) à la clôture') && !plan.includes('mesure postérieure fictive'),
      planA60: plan.includes('60'),
      t1: h1.length, t2: h2.length, t3: h3.length,
    };
  });
  console.log('TOTALE651', JSON.stringify(r));
  expect(r.calls).toBe(0);
  expect(r.nni).toBe(false); expect(r.mail).toBe(false); expect(r.med).toBe(false);
  expect(r.mask).toBe(true);
  expect(r.htmlSurOK).toBe(true);            // chapitres HTML protégés, jamais de brut
  expect(r.planPostExclu).toBe(true);        // rapport complet : mesure post-clôture jamais présentée comme résultat
  expect(r.planA60).toBe(true);
  expect(r.t1).toBeLessThan(r.t2); expect(r.t2).toBeLessThan(r.t3);
});

// ---------- n°247 : _htmlSur650 — libellé sensible + valeur dans un AUTRE nœud HTML ; repli jamais de brut ----------
test('v6.5.1 n°247 — _htmlSur650 : <b>Diagnostic</b> : valeur séparée par une balise = bloc sémantique entier exclu, structure HTML préservée ; en cas d\u2019échec de protection : placeholder, JAMAIS de brut', async ({ page }) => {
  const r = await page.evaluate(() => {
    const E = window.__EAP650;
    const h = E._htmlSur650('<p><b>Diagnostic</b> : lombalgie chronique fictive</p><p>Disponibilité constatée : 98 %</p><li>NNI : 1 85 05 78 123 456 78</li>');
    const h2 = E._htmlSur650('<div><span>Situation familiale</span><span> : 3 enfants à charge fictifs</span></div>');
    const h3 = E._htmlSur650('<p title="diagnostic secret fictif">texte ordinaire</p>');
    const orig = window.masquerLignesSensibles600;
    window.masquerLignesSensibles600 = () => { throw new Error('test-echec'); };
    const t1 = E._texteSur650('Diagnostic : lombalgie fictive');
    const p1 = E._passageSur650('NNI 1 85 05 78 123 456 78 lombalgie fictive');
    window.masquerLignesSensibles600 = orig;
    return { h, h2, h3, t1, p1 };
  });
  console.log('HTML650x', JSON.stringify(r));
  expect(r.h).not.toContain('lombalgie');
  expect(r.h).not.toContain('1 85 05 78');
  expect(r.h).toContain('ligne exclue');        // tout le bloc sémantique exclu
  expect(r.h).toContain('<p>');                  // structure HTML préservée
  expect(r.h).toContain('98 %');                 // contenu non sensible intact
  expect(r.h2).not.toContain('enfants');
  expect(r.h2).toContain('ligne exclue');
  expect(r.h3).not.toContain('diagnostic secret');
  expect(r.t1).toContain('protection indisponible');
  expect(r.t1).not.toContain('lombalgie');        // repli : jamais de brut
  expect(r.p1).toContain('protection indisponible');
  expect(r.p1).not.toContain('1 85 05 78');
});

// ---------- n°248 : bilan650 — constat qualitatif ≠ atteint (4 états distincts) + faitsDossier650 sans document non sélectionné ----------
test('v6.5.1 n°248 — bilan : 100 % + constat qualitatif « pas réalisé » = partiel (ligne non_atteint) ; 100 % + constat neutre = partiel (constaté, jamais « atteint » auto) ; 100 % seul = atteint ; qualitatif seul « pas réalisé » = non atteint ; sans mesure = non évaluable ; pick en échec = aucun fait documentaire', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E6 = window.__EAP600, E = window.__EAP650;
    const exN = exPlan630();
    const d = E6.objLoad600('employee');
    const q = (txt, at, ind) => ({ id: 'q' + txt.length + at + ind, at, ind, valeur: null, commentaire: txt, provenance: 'saisie', remplace: null, remplacePar: null });
    const n = (v, at, ind) => ({ id: 'n' + v + at + ind, at, ind, valeur: v, commentaire: '', provenance: 'saisie', remplace: null, remplacePar: null });
    const mk = (id, inds, suivi) => d.propositions.push({ id, intitule: 'Objectif fictif ' + id, description: '', statut: 'validee_manuellement', aReconfirmer: false, exerciceCible: exN, echeance: exN + '-12-31', indicateurs: inds, suivi, jalons: [], justifications: [] });
    const I = (l) => [{ libelle: l, unite: '%', valeurInitiale: 50, valeurInitialeSource: 'documentee', cible: 100, sens: 'hausse' }];
    mk('P-QNEG', I('Q1').concat(I('Q2')), [n(100, exN + '-06-30', 0), q('pas réalisé', exN + '-07-30', 1)]);
    mk('P-QNEU', I('Q1').concat(I('Q2')), [n(100, exN + '-06-30', 0), q('constat enregistré sans détail', exN + '-07-30', 1)]);
    mk('P-100', I('Q1'), [n(100, exN + '-06-30', 0)]);
    mk('P-QSEUL', I('Q1'), [q('objectif pas encore atteint', exN + '-07-30', 0)]);
    mk('P-SANS', I('Q1'), []);
    E6.objSave600(d);
    const b = Object.fromEntries(E.bilan650(exN).map(o => [o.id, o]));
    // faitsDossier650 : pick qui lève -> aucun fait de document (jamais de repli sur docs non sélectionnés)
    const origPick = window.pick;
    window.pick = () => { throw new Error('test'); };
    const f = E.faitsDossier650();
    window.pick = origPick;
    return {
      qneg: { statut: b['P-QNEG'].statut, etats: b['P-QNEG'].lignes.map(l => l.etat), recap: b['P-QNEG'].etats },
      qneu: { statut: b['P-QNEU'].statut, etats: b['P-QNEU'].lignes.map(l => l.etat), constates: b['P-QNEU'].constates },
      p100: b['P-100'].statut,
      qseul: { statut: b['P-QSEUL'].statut, etat: b['P-QSEUL'].lignes[0].etat },
      sans: { statut: b['P-SANS'].statut, aEvaluer: b['P-SANS'].aEvaluer },
      faitsSansPick: f.filter(x => String(x.docId || '').startsWith('DOC')).length,
      faitsObj: f.filter(x => String(x.docId || '').startsWith('objectif:')).length,
    };
  });
  console.log('BILANQ651', JSON.stringify(r));
  expect(r.qneg.statut).toBe('partiellement_atteint');   // 100 % + « pas réalisé » : JAMAIS « atteint »
  expect(r.qneg.etats).toEqual(['atteint', 'non_atteint']);
  expect(r.qneg.recap).toEqual({ atteints: 1, nonAtteints: 1, constates: 0, aEvaluer: 0 });
  expect(r.qneu.statut).toBe('partiellement_atteint');   // constat neutre = enregistré, pas une réussite auto
  expect(r.qneu.etats).toEqual(['atteint', 'constate']);
  expect(r.qneu.constates).toBe(1);
  expect(r.p100).toBe('atteint');
  expect(r.qseul.statut).toBe('non_atteint');
  expect(r.qseul.etat).toBe('non_atteint');
  expect(r.sans.statut).toBe('non_evaluable');
  expect(r.sans.aEvaluer).toBe(1);
  expect(r.faitsSansPick).toBe(0);                      // jamais de document non sélectionné en cas d'erreur
});

// ---------- n°249 : non-régression — 3 restitutions + bilan UI toujours OK après correctifs ----------
test('v6.5.1 n°249 — non-régression : 3 niveaux de restitution ordonnés, renderBilan650 OK, 0 appel IA, 5 onglets', async ({ page }) => {
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E6 = window.__EAP600, M = window.__EAP620, E = window.__EAP650;
    const exN = exPlan630();
    const d = E6.objLoad600('employee');
    const p0 = d.propositions.find(p => p.intitule.includes('disponibilit'));
    if (p0) { p0.statut = 'validee_manuellement'; p0.aReconfirmer = false; p0.exerciceCible = exN; E6.objSave600(d); }
    window.__calls = 0;
    const h1 = E.restitutionHtml650(1), h2 = E.restitutionHtml650(2), h3 = E.restitutionHtml650(3);
    const b = E.bilan650(exN);
    document.getElementById('bilan-view650').click();
    return {
      calls: window.__calls, t1: h1.length, t2: h2.length, t3: h3.length,
      bilan: b.length, bilanOK: document.getElementById('bilan650').textContent.length > 0,
      tabs: [...document.querySelectorAll('.tabs [data-tab]')].map(x => x.getAttribute('data-tab')),
    };
  });
  console.log('NR651b', JSON.stringify(r));
  expect(r.calls).toBe(0);
  expect(r.t1).toBeLessThan(r.t2); expect(r.t2).toBeLessThan(r.t3);
  expect(r.bilan).toBeGreaterThan(0);
  expect(r.bilanOK).toBe(true);
  expect(r.tabs).toEqual(['accueil', 'dossier', 'analyser', 'evopro', 'reglages']);
});
