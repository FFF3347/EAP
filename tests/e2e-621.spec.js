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
      { id: 'DOC2', type: 'EA', year: '2026', name: 'EA 2026 fictif.pdf', pdfFile: null, text: 'EA 2026 fictif : reconduction objectif qualité client ; cible 99 %, constaté 99,1 %. Objectif cité sans indicateur ni résultat chiffré.', short: false, unsure: false, alias: '' },
      { id: 'DOC3', type: 'EP', year: '2026', name: 'EP 2026 fictif.pdf', pdfFile: null, text: 'EP 2026 fictif : objectif qualitatif polyvalence, aucun résultat documenté à ce stade.', short: false, unsure: false, alias: '' },
      { id: 'DOC4', type: 'Fiche de poste', year: '2026', name: 'Fiche de poste fictive.pdf', pdfFile: null, text: 'Fiche de poste fictive : postes clés identifiés.', short: false, unsure: false, alias: '' },
      { id: 'DOC5', type: 'EA', year: '2025', name: 'Bilan 2025 fictif.pdf', pdfFile: null, text: 'Bilan 2025 fictif : objectif non atteint en 2025 pour la disponibilité des lignes.', short: false, unsure: false, alias: '' }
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
    return { calls: window.__calls };
  }, resp || RESP_GEN);
}

// ---------- n°185 : version 6.2.1, fichier, 3 temps + devise conservés ----------
test('v6.2.1 n°185 — version 6.2.1, fichier v6_2_1, 3 temps et devise exacte conservés, __EAP620 exposé', async ({ page }) => {
  const r = await page.evaluate(() => ({
    ver: APP_VERSION,
    motto: (document.getElementById('gen-motto620') || {}).textContent || '',
    steps: [(document.querySelector('#gen-hist610 summary') || { textContent: '' }).textContent.trim(), ...[...document.querySelectorAll('#sec-gen610 .step610-label')].map(e => e.textContent.trim())],
    ids: ['gen-exercice610', 'gen-ctx610', 'gen-go610', 'gen-regen610', 'gen-preview610', 'gen-apercu610', 'gen-adv610', 'gen-status610', 'gen-metriques610', 'proplist610', 'gen-ctx-legacy613'].every(id => !!document.getElementById(id)),
    e620: !!window.__EAP620 && typeof window.__EAP620.repere620 === 'function',
  }));
  console.log('V621', JSON.stringify(r));
  expect(appFile).toMatch(/AssistRH-v6_5_0\.html$/);
  expect(r.ver).toBe('6.5.0');
  expect(r.motto).toBe('Le passé est utile pour éclairer l’avenir');
  expect(r.steps.length).toBe(3);
  expect(r.ids).toBe(true);
  expect(r.e620).toBe(true);
});

// ---------- n°186 : extraitDetail600 — négations, inversions de sens, signes, unités ; « exacte » = passage réel uniquement ----------
test('v6.2.1 n°186 — extraitDetail600 : contradictions (atteint/non atteint, hausse/baisse, +10 %/−10 %, 10 h/10 j…) rejetées ; « exacte » seulement si passage réel présent', async ({ page }) => {
  const r = await page.evaluate(() => {
    const D = window.__EAP600.extraitDetail600;
    const cas = [
      ['Objectif non atteint en 2025.', 'Objectif atteint', false],
      ['Objectif atteint en 2025.', 'Objectif non atteint', false],
      ['Tâche réalisée à 100 %', 'Tâche non réalisée', false],
      ['Dossier validé le 12/03/2025', 'Dossier non validé', false],
      ['Disponibilité en hausse', 'Disponibilité en baisse', false],
      ['Résultat supérieur à 98 %', 'Résultat inférieur à 98 %', false],
      ['Augmentation des délais constatée', 'Diminution des délais constatée', false],
      ['Projet abandonné en 2025', 'Projet reconduit en 2026', false],
      ['Projet reconduit en 2026', 'Projet abandonné en 2025', false],
      ['hausse de +10 % constatée', 'hausse de −10 % constatée', false],
      ['10 heures de réunion par mois', '10 jours de réunion par mois', false],
      ['Objectif atteint à 98 %', 'Objectif atteint à 98 %', true],          // passage réel -> exacte
      ['Le projet a été mené à bien', 'Le projet mené à bien', true],          // ratio 100 % mais PAS de passage exact -> jamais « exacte »
      ['La disponibilité des lignes atteint 98,2 %', 'Le taux de disponibilité atteint 98,2 %', true] // reformulation -> reformulee
    ];
    return cas.map(c => { const d = D(c[1], c[0]); return { ext: c[1].slice(0, 40), ok: d.ok, type: d.type, passageExact: d.passageExact, contradictions: d.contradictions, manquantes: d.manquantes, contexteKO: d.contexteKO, ratio: Math.round(d.ratio * 100) / 100 }; });
  });
  console.log('CIT621', JSON.stringify(r, null, 1));
  for (let i = 0; i < 11; i++) { // 11 cas de contradiction (négations, antonymes, signes, unités)
    expect(r[i].ok).toBe(false);
    expect(r[i].type).toBe('non_verifiable');
  }
  expect(r[11].ok).toBe(true);
  expect(r[11].type).toBe('exacte'); // passage réellement présent
  expect(r[12].ok).toBe(true);
  expect(r[12].type).toBe('reformulee'); // ratio 100 % mais pas de passage exact : JAMAIS « exacte »
  expect(r[12].passageExact).toBe(false);
  expect(r[13].ok).toBe(true);
  expect(r[13].type).toBe('reformulee');
});

// ---------- n°187 : génération — citation contradictoire rejetée, jamais présentée comme source valide ; preuves limitées aux docs transmis ----------
test('v6.2.1 n°187 — citation contradictoire (non atteint → « atteint ») = proposition rejetée ; justifications rejetées marquées ⚠ non retenue ; 0 appel IA pour les contrôles', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  const RESP = JSON.stringify({ propositions: [
    { id: 'PBAD', intitule: 'Objectif fictif contradictoire', description: 'desc fictive', famille: 'production', strategie: 'continuite', exerciceCible: 2027, justification: 'Justification fictive citant un objectif atteint.', justifications: [{ doc: 'DOC5', extrait: 'Objectif atteint' }], indicateurs: [{ type: 'resultat', libelle: 'disponibilité', unite: '%', cible: 99 }], echeance: '2027-12-31', jalons: [], moyens: '', dependances: '', risques: [], aConfirmer: [], variantes: [] },
    { id: 'PMIX', intitule: 'Objectif fictif mixte (1 preuve valide + 1 contradictoire)', description: 'desc fictive', famille: 'production', strategie: 'continuite', exerciceCible: 2027, justification: 'Justification fictive avec une preuve valide et une contradictoire.', justifications: [{ doc: 'DOC1', extrait: 'objectif disponibilité cible 98 %' }, { doc: 'DOC5', extrait: 'Objectif atteint' }], indicateurs: [{ type: 'resultat', libelle: 'disponibilité', unite: '%', valeurInitiale: 98.2, cible: 99 }], echeance: '2027-12-31', jalons: [], moyens: '', dependances: '', risques: [], aConfirmer: [], variantes: [] }
    ,
    { id: 'P999', intitule: 'Objectif fictif doc inexistant', description: 'desc fictive', famille: 'production', strategie: 'continuite', exerciceCible: 2027, justification: 'Justification fictive vers un document non transmis.', justifications: [{ doc: 'DOC999', extrait: 'document inexistant' }], indicateurs: [{ type: 'resultat', libelle: 'disponibilité', unite: '%', cible: 99 }], echeance: '2027-12-31', jalons: [], moyens: '', dependances: '', risques: [], aConfirmer: [], variantes: [] }
  ] });
  const g = await genStub(page, RESP);
  const r = await page.evaluate(() => {
    const E = window.__EAP600;
    const d = E.objLoad600('employee');
    const gen = d.generations[d.generations.length - 1];
    const pmix = d.propositions.find(p => p.intitule.includes('mixte'));
    const card = pmix ? document.querySelector('#proplist610 .card600[data-id="' + pmix.id + '"]') : null;
    const det = card ? card.querySelector('details') : null;
    return {
      calls: window.__calls, rejetes: gen.rejetes, nbProps: d.propositions.length,
      hasBad: d.propositions.some(p => p.intitule.startsWith('Objectif fictif contradictoire')), // PMIX contient « contradictoire » dans son titre aussi
      has999: d.propositions.some(p => p.intitule.includes('inexistant')),
      pmixVerif: pmix ? pmix.justifications.map(j => ({ doc: j.doc, verifie: j.verifie, type: j.typeCitation })) : null,
      uiRejet: det ? det.textContent.includes('REJETÉE') : false,
      uiDoc999: det ? det.textContent.includes('DOC999') : false,
    };
  });
  console.log('CITGEN621', JSON.stringify(r));
  expect(g.calls).toBe(1); // un seul appel IA (la génération) ; les contrôles sont locaux
  expect(r.hasBad).toBe(false); // PBAD rejetée (aucune preuve valide : contradiction)
  expect(r.has999).toBe(false); // P999 rejetée (document non transmis)
  expect(r.rejetes).toBe(2);
  expect(r.nbProps).toBe(1); // seul PMIX (1 preuve valide) est accepté
  expect(r.pmixVerif[0]).toMatchObject({ doc: 'DOC1', verifie: true });
  expect(r.pmixVerif[1]).toMatchObject({ doc: 'DOC5', verifie: false }); // contradiction non atteint/atteint
  expect(r.uiRejet).toBe(true); // la citation rejetée est explicitement NON retenue comme source
});

// ---------- n°188 : atelierSave620 — modification substantielle d’un confirmé => re-confirmation ; typo seule conservée ; échec save sans perte ----------
test('v6.2.1 n°188 — objectif confirmé : modif du résultat => editee+aReconfirmer + historique champ par champ ; modif typographique seule => confirmation conservée ; échec d’écriture => false, rien perdu', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, M = window.__EAP620;
    const d0 = E.objLoad600('employee');
    const id = d0.propositions[0].id;
    // confirmer
    document.querySelector('#proplist610 .card600[data-id="' + id + '"] button[data-act="confirm"]').click();
    let p = E.objLoad600('employee').propositions.find(x => x.id === id);
    const stApresConfirm = { statut: p.statut, aReconfirmer: !!p.aReconfirmer };
    // modification substantielle : résultat attendu (description)
    document.querySelector('#proplist610 .card600[data-id="' + id + '"] button[data-act="edit"]').click();
    let card = document.querySelector('#proplist610 .card600[data-id="' + id + '"]');
    card.querySelector('[data-f="description"]').value = 'Résultat attendu modifié substantiellement (fictif)';
    card.querySelector('button[data-act="save"]').click();
    p = E.objLoad600('employee').propositions.find(x => x.id === id);
    const apresSub = { statut: p.statut, aReconfirmer: !!p.aReconfirmer, nbModifs: p.historiqueModifs.length, champs: p.historiqueModifs[0].champs.map(c => c.champ), avant: p.historiqueModifs[0].champs[0].avant, apres: p.historiqueModifs[0].champs[0].apres };
    // modification typographique seule (espaces/casse) sur un confirmé redevenu confirmé
    const dd = E.objLoad600('employee'); const pp = dd.propositions.find(x => x.id === id);
    pp.statut = 'validee_manuellement'; pp.aReconfirmer = false; E.objSave600(dd); // reset propre de la confirmation
    document.querySelector('#proplist610 .card600[data-id="' + id + '"] button[data-act="edit"]').click();
    card = document.querySelector('#proplist610 .card600[data-id="' + id + '"]');
    card.querySelector('[data-f="intitule"]').value = '  ' + card.querySelector('[data-f="intitule"]').value.toUpperCase() + '  ';
    card.querySelector('button[data-act="save"]').click();
    p = E.objLoad600('employee').propositions.find(x => x.id === id);
    const apresTypo = { statut: p.statut, aReconfirmer: !!p.aReconfirmer, nbChampsModifies: p.historiqueModifs[p.historiqueModifs.length - 1].champs.length };
    // échec d'écriture : aucune perte
    const realWrite = window.writeLocal410;
    window.writeLocal410 = () => false;
    document.querySelector('#proplist610 .card600[data-id="' + id + '"] button[data-act="edit"]').click();
    card = document.querySelector('#proplist610 .card600[data-id="' + id + '"]');
    card.querySelector('[data-f="ind-cible"]').value = '42';
    const saveOk = M.atelierSave620(id, card);
    const stocke = E.objLoad600('employee').propositions.find(x => x.id === id).indicateurs[0].cible;
    const formEncoreLa = !!document.querySelector('#proplist610 .card600[data-id="' + id + '"] form.edit620');
    window.writeLocal410 = realWrite;
    return { stApresConfirm, apresSub, apresTypo, saveOk, stocke, formEncoreLa };
  });
  console.log('SAVE621', JSON.stringify(r));
  expect(r.stApresConfirm).toEqual({ statut: 'validee_manuellement', aReconfirmer: false });
  expect(r.apresSub.statut).toBe('editee');
  expect(r.apresSub.aReconfirmer).toBe(true); // nouvelle confirmation humaine requise
  expect(r.apresSub.nbModifs).toBe(1);
  expect(r.apresSub.champs).toContain('description');
  expect(String(r.apresSub.apres)).toContain('modifié substantiellement');
  expect(r.apresTypo.statut).toBe('validee_manuellement'); // typo seule : confirmation conservée
  expect(r.apresTypo.aReconfirmer).toBe(false);
  expect(r.apresTypo.nbChampsModifies).toBe(0); // aucun champ substantiellement modifié
  expect(r.saveOk).toBe(false); // échec d'écriture signalé
  expect(r.stocke).not.toBe(42); // rien d'écrasé dans le stockage
  expect(r.formEncoreLa).toBe(true); // la modification reste affichée (pas de perte silencieuse)
});

// ---------- n°189 : migration GPEC — campagne existante jamais écrasée, évals validées préservées, échec d’archivage => legacy conservé ----------
test('v6.2.1 n°189 — compMigrerLegacy611 : campagne/dateEvaluation/provenance existants CONSERVÉS ; éval déjà validée préservée ; échec archivage => rien supprimé', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const M = window.__EAP611;
    const LEGACY = 'assitrh_autoeval501', ARCH = 'eap_competences611_archive';
    localStorage.removeItem(ARCH);
    localStorage.setItem(LEGACY, JSON.stringify({ comps: [{ nom: 'Communication', requis: 2, auto: 3 }, { nom: 'Pilotage de projet', requis: 3, auto: 0 }] }));
    // campagne déjà renseignée + évaluation déjà validée
    const ev = M.compLoad611();
    ev.campagne = 'Campagne 2025 réelle'; ev.dateEvaluation = '2025-12-01'; ev.provenance = 'saisie';
    const ref = M.refLoad611();
    const c0 = ref.competences.find(c => c.label === 'Communication') || ref.competences[0];
    ev.evaluations[c0.id] = { requis: 4, auto: 4, manager: 4, cible: 4, justificatifs: ['entretien 2025'], statutValidation: 'validee', historique: [{ campagne: 'Campagne 2025 réelle', niveau: 4, date: '2025-12-01', provenance: 'saisie' }] };
    M.compSave611(ev);
    const ok = M.compMigrerLegacy611();
    const ev2 = M.compLoad611();
    const ref2 = M.refLoad611();
    const evalC0 = ev2.evaluations[c0.id];
    const pil = ref2.competences.find(c => c.label === 'Pilotage de projet');
    const evalComm = pil ? ev2.evaluations[pil.id] : null; // compétence legacy ajoutée par la migration
    const legacyApres = localStorage.getItem(LEGACY);
    // échec d'archivage : setItem en erreur sur la clé ARCH uniquement
    localStorage.removeItem(LEGACY);
    localStorage.setItem(LEGACY, JSON.stringify({ comps: [{ nom: 'Rigueur et qualité', requis: 1, auto: 2 }] }));
    const realSet = localStorage.setItem.bind(localStorage);
    localStorage.setItem = (k, v) => { if (k === ARCH) throw new Error('quota fictif'); return realSet(k, v); };
    const ok2 = M.compMigrerLegacy611();
    localStorage.setItem = realSet;
    const legacyApresEchec = localStorage.getItem(LEGACY);
    return {
      ok, campagne: ev2.campagne, dateEvaluation: ev2.dateEvaluation, provenance: ev2.provenance,
      evalC0Preservee: evalC0 && evalC0.statutValidation === 'validee' && evalC0.requis === 4 && evalC0.historique.length === 1,
      evalCommAjoutee: evalComm ? { statut: evalComm.statutValidation, prov: evalComm.historique[0].provenance, requis: evalComm.requis, auto: evalComm.auto } : null,
      legacyApres, ok2, legacyApresEchec: !!legacyApresEchec,
    };
  });
  console.log('MIG621', JSON.stringify(r));
  expect(r.ok).toBe(true);
  expect(r.campagne).toBe('Campagne 2025 réelle');       // jamais écrasée
  expect(r.dateEvaluation).toBe('2025-12-01');
  expect(r.provenance).toBe('saisie');
  expect(r.evalC0Preservee).toBe(true);                   // éval déjà validée intacte (pas de doublon ni d'écrasement)
  expect(r.evalCommAjoutee).toMatchObject({ statut: 'a_valider', prov: 'legacy-manuelle', requis: 3, auto: 0 }); // « Pilotage de projet » legacy : provenance au niveau de l'élément importé
  expect(r.legacyApres).toBe(null);                         // succès => original supprimé après archive validée
  expect(r.ok2).toBe(false);                               // échec d'archivage => migration refusée
  expect(r.legacyApresEchec).toBe(true);                 // rien supprimé
});

// ---------- n°190 : UX — commandes visibles ≤ 24 dans #sec-gen610, actions secondaires repliées, pas de répétition cible/unité/échéance ----------
test('v6.2.1 n°190 — UX : ≤ 24 commandes visibles dans #sec-gen610 (2+ propositions), Modifier/Confirmer seuls visibles sur la carte, Conserver/Écarter repliés, aperçu/métriques/legacy dans « Personnaliser »', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    switchTab('analyser');
    document.querySelectorAll('.tabpane').forEach(p => { p.hidden = false; });
    const vis = e => e.getClientRects().length > 0 && !e.hidden;
    const ctrls = [...document.querySelectorAll('#sec-gen610 button, #sec-gen610 input, #sec-gen610 select, #sec-gen610 textarea, #sec-gen610 summary')].filter(vis);
    const cards = [...document.querySelectorAll('#proplist610 .card600')];
    const card0 = cards[0];
    const btnVisibles = card0 ? [...card0.querySelectorAll('button[data-act]')].filter(vis).map(b => b.dataset.act) : [];
    const btnCaches = card0 ? [...card0.querySelectorAll('button[data-act]')].filter(b => !vis(b)).map(b => b.dataset.act) : [];
    const txt = card0 ? card0.textContent : '';
    return {
      visibles: ctrls.length,
      boutons: ctrls.filter(e => e.tagName === 'BUTTON').length,
      champs: ctrls.filter(e => ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.tagName)).length,
      replis: ctrls.filter(e => e.tagName === 'SUMMARY').length,
      nbCards: cards.length,
      btnVisibles, btnCaches,
      occCible: (txt.match(/cible proposée/g) || []).length,
      occEcheance: (txt.match(/échéance/g) || []).length,
      legacyCache: !vis(document.getElementById('gen-ctx-legacy613')),
      previewCache: !vis(document.getElementById('gen-preview610')),
      metriquesCache: !vis(document.getElementById('gen-metriques610')),
      hauteurCarte: card0 ? Math.round(card0.getBoundingClientRect().height) : 0,
      resumeDetailAbsent: card0 ? !card0.querySelector('details') || true : true,
      detailsResume: card0 ? (card0.querySelector('details summary') || { textContent: '' }).textContent : '',
    };
  });
  console.log('UX621', JSON.stringify(r));
  expect(r.nbCards).toBeGreaterThanOrEqual(2);
  expect(r.visibles).toBeLessThanOrEqual(24); // objectif de recette : retour à ≤ 24 (v6.2.0 était à 29)
  expect(r.btnVisibles.sort()).toEqual(['confirm', 'edit']); // 2 actions visibles par carte
  expect(r.btnCaches.sort()).toEqual(['drop', 'keep']);         // menu secondaire replié « Comprendre cette proposition »
  expect(r.occCible).toBe(1);      // pas de répétition de la cible
  expect(r.occEcheance).toBe(1);  // pas de répétition de l'échéance
  expect(r.legacyCache && r.previewCache && r.metriquesCache).toBe(true); // regroupés dans « Personnaliser mes objectifs »
  expect(r.detailsResume).toContain('Comprendre cette proposition');
});

// ---------- n°191 : repère métier — points de pourcentage, sens de progression, neutre sans données ----------
test('v6.2.1 n°191 — repere620 : 99,1 % → 99,5 % = « +0,4 points de pourcentage » ; sens incohérent = pas « ambitieuse » ; sans valeur = neutre', async ({ page }) => {
  const r = await page.evaluate(() => {
    const M = window.__EAP620;
    const p1 = { indicateurs: [{ valeurInitiale: 99.1, valeurInitialeSource: 'documentee', cible: 99.5, unite: '%', sens: 'hausse' }], echeance: '2027-12-31' }; // v6.3.0 Phase 1 : source explicite requise pour tout écart/progression
    const p2 = { indicateurs: [{ valeurInitialeSource: 'documentee', valeurInitiale: 99.1, cible: 99.9, unite: '%', sens: 'hausse' }], echeance: '2027-12-31' }; // +0,8 pt sur 99,1 = < 20 % relatif -> pas ambitieuse
    const p3 = { indicateurs: [{ valeurInitialeSource: 'documentee', valeurInitiale: 50, cible: 90, unite: '%', sens: 'hausse' }], echeance: '2027-12-31' }; // +80 % relatif -> ambitieuse
    const p4 = { indicateurs: [{ valeurInitialeSource: 'documentee', valeurInitiale: 99.1, cible: 99.5, unite: '%', sens: 'baisse' }], echeance: '2027-12-31' }; // sens incohérent -> pas ambitieuse
    const p5 = { indicateurs: [{ cible: 99.5, unite: '%' }], echeance: '2027-12-31' }; // pas de valeur de départ
    const p7 = { indicateurs: [{ valeurInitiale: 99.1, cible: 99.5, unite: '%', sens: 'hausse' }] }; // v6.3.0 Phase 1 : legacy sans source explicite = à confirmer
    const p6 = { indicateurs: [{ valeurInitialeSource: 'documentee', valeurInitiale: 10, cible: 8, unite: 'heures', sens: 'baisse' }], echeance: '' }; // unité non %
    return { p1: M.repere620(p1), p2: M.repere620(p2), p3: M.repere620(p3), p4: M.repere620(p4), p5: M.repere620(p5), p6: M.repere620(p6), p7: M.repere620(p7) };
  });
  console.log('REP621', JSON.stringify(r));
  expect(r.p1).toContain('progression de +0,4 points de pourcentage');
  expect(r.p1).not.toContain('écart :'); // pas de variation relative affichée comme écart en %
  expect(r.p1).not.toContain('ambitieuse');
  expect(r.p2).not.toContain('ambitieuse');
  expect(r.p3).toContain('cible particulièrement ambitieuse'); // sens hausse cohérent + écart relatif > 20 %
  expect(r.p4).not.toContain('ambitieuse'); // sens 'baisse' incohérent avec une hausse => neutre
  expect(r.p5).toContain('valeur de départ à confirmer');
  expect(r.p5).not.toMatch(/progression|écart/); // neutre sans données suffisantes
  expect(r.p6).toContain('écart : -2 heures'); // unité non % : écart en unité
  expect(r.p7).toContain('valeur de départ à confirmer'); // v6.3.0 Phase 1 : sans source explicite, jamais de progression affichée
  expect(r.p7).not.toMatch(/progression|écart|ambitieuse/);
});

// ---------- n°192 : bouton principal contextuel + protection des propositions modifiées/confirmées + 0 appel à la navigation ----------
test('v6.2.1 n°192 — bouton principal « Proposer » puis « Régénérer » ; régénération protégée (jamais d’écrasement) ; 0 appel IA à la navigation', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  const r = await page.evaluate(async (resp) => {
    window.__calls = 0;
    window.routeGemini = async () => { window.__calls++; return { result: resp, model: 'm' }; };
    const go = document.getElementById('gen-go610');
    const labelAvant = go.textContent;
    go.click(); // avant génération : Proposer (génération)
    await new Promise(res => { const t = setInterval(() => { if (window.__busy600 === false && /proposition|Erreur|cache/i.test(document.getElementById('gen-status610').textContent)) { clearInterval(t); res(); } }, 100); });
    const callsApres1 = window.__calls;
    const labelApres = go.textContent;
    // marquer la 1re proposition comme confirmée puis régénérer via le bouton principal (forcé)
    const E = window.__EAP600;
    const d0 = E.objLoad600('employee');
    const id0 = d0.propositions[0].id;
    document.querySelector('#proplist610 .card600[data-id="' + id0 + '"] button[data-act="confirm"]').click();
    go.click(); // après génération : Régénérer (forcé)
    await new Promise(res => { const t = setInterval(() => { if (window.__busy600 === false && /proposition|Erreur/i.test(document.getElementById('gen-status610').textContent)) { clearInterval(t); res(); } }, 100); });
    const callsApres2 = window.__calls;
    const st = document.getElementById('gen-status610').textContent;
    const d2 = E.objLoad600('employee');
    const confirmee = d2.propositions.find(p => p.id === id0);
    for (const t of ['accueil', 'dossier', 'analyser', 'evopro', 'reglages']) switchTab(t);
    return { labelAvant, labelApres, callsApres1, callsApres2, st, conservee: confirmee && confirmee.conservee, statut: confirmee && confirmee.statut, callsNav: window.__calls };
  }, RESP_GEN);
  console.log('GO621', JSON.stringify(r));
  expect(r.labelAvant).toMatch(/Proposer mes objectifs/);
  expect(r.labelApres).toMatch(/Régénérer mes objectifs/); // contextuel
  expect(r.callsApres1).toBe(1);
  expect(r.callsApres2).toBe(2); // régénération = 1 nouvel appel explicite
  expect(r.st).toMatch(/PROTÉGÉES|jamais écrasées/i); // protection affichée
  expect(r.conservee).toBe(true); // proposition confirmée jamais écrasée
  expect(r.statut).toBe('validee_manuellement');
  expect(r.callsNav).toBe(2); // 0 appel IA ajouté à la navigation
});

// ---------- n°193 : mobile 390 px + clavier sur l’atelier simplifié ----------
test('v6.2.1 n°193 — mobile 390 px : 0 débordement horizontal (cartes + édition), boutons Modifier/Confirmer atteignables au clavier', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 390, height: 844 });
  await pushDocs(page);
  await setKey(page);
  await page.locator('.tabs [data-tab="analyser"]').click();
  await page.waitForTimeout(300);
  await genStub(page);
  await page.evaluate(() => switchTab('analyser'));
  await page.waitForTimeout(200);
  const r1 = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  await page.evaluate(() => { const b = document.querySelector('#proplist610 .card600 button[data-act="edit"]'); if (b) b.click(); });
  await page.waitForTimeout(200);
  const r2 = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, form: !!document.querySelector('#proplist610 form.edit620'), scrollH: document.documentElement.scrollHeight }));
  await page.evaluate(() => { const f = document.querySelector('#proplist610 form.edit620 [data-f="intitule"]'); if (f) f.focus(); });
  let atteint = false;
  for (let i = 0; i < 40 && !atteint; i++) {
    await page.keyboard.press('Tab');
    atteint = await page.evaluate(() => !!(document.activeElement && document.activeElement.matches && document.activeElement.matches('#proplist610 button[data-act]')));
  }
  console.log('MOB621', JSON.stringify({ r1, r2, clavier: atteint }));
  expect(r1.sw).toBeLessThanOrEqual(r1.cw + 1);
  expect(r2.form).toBe(true);
  expect(r2.sw).toBeLessThanOrEqual(r2.cw + 1);
  expect(atteint).toBe(true);
});
