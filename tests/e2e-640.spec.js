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
      { id: 'DOC3', type: 'EP', year: '2026', name: 'EP 2026 fictif.pdf', pdfFile: null, text: 'EP 2026 fictif : reconduction de l’objectif qualité client pour 2026 ; objectif qualitatif polyvalence, aucun résultat documenté à ce stade.', short: false, unsure: false, alias: '' },
      { id: 'DOC4', type: 'Fiche de poste', year: '2026', name: 'Fiche de poste fictive.pdf', pdfFile: null, text: 'Fiche de poste fictive : postes clés identifiés.', short: false, unsure: false, alias: '' }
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

// ---------- n°210 : v6.8.0 — version, module suivi exposé, devise exacte, aucun nouvel onglet, plan toujours 2 boutons ----------
test('v6.8.0 n°210 — version 6.8.0, fichier v6_8_0, __EAP640 exposé, devise exacte conservée, 2 boutons plan, aucun nouvel onglet', async ({ page }) => {
  const r = await page.evaluate(() => ({
    ver: APP_VERSION,
    e640: !!window.__EAP640 && ['suiviMesures640', 'derniereMesure640', 'progression640', 'suiviAjouter640', 'suiviBloc640', 'mesuresTxt640'].every(k => typeof window.__EAP640[k] === 'function'),
    motto: (document.getElementById('gen-motto620') || {}).textContent || '',
    btnPlan: [...document.querySelectorAll('#sec-gen610 button[id^="plan-"]')].map(b => b.id),
    tabs: [...document.querySelectorAll('.tabs [data-tab]')].map(b => b.getAttribute('data-tab')),
  }));
  console.log('V640', JSON.stringify(r));
  expect(appFile).toMatch(/AssistRH-v6_8_0\.html$/);
  expect(r.ver).toBe('6.8.0');
  expect(r.e640).toBe(true);
  expect(r.motto).toBe('Le passé est utile pour éclairer l’avenir');
  expect(r.btnPlan.sort()).toEqual(['plan-export630', 'plan-view630']);
  expect(r.tabs.some(t => /plan|suivi|640/i.test(t))).toBe(false);
});

// ---------- n°211 : parcours complet objectif confirmé → plan → mesure via UI (date préremplie au jour courant), 0 appel IA, confirmation préservée ----------
test('v6.8.0 n°211 — parcours confirmé → plan → « Mettre à jour » : mesure enregistrée (date du jour préremplie), dernière mesure + progression affichées, historique, statut confirmé intact, 0 appel IA', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, M = window.__EAP620, P = window.__EAP630, S = window.__EAP640;
    const d0 = E.objLoad600('employee');
    const id1 = d0.propositions.find(p => p.intitule.includes('disponibilité')).id; // valeurInitiale 99.1 documentee, cible 99.5
    M.atelierConfirm620(id1);
    document.getElementById('plan-view630').click();
    const card = document.querySelector('#planannuel630 .plan-card630[data-id="' + id1 + '"]');
    const btnMaj = card.querySelector('button[data-suivi]');
    const formAvant = card.querySelector('form[data-suivi-form]');
    const dateParDefaut = formAvant ? formAvant.querySelector('[data-sf="at"]').value : null;
    btnMaj.click(); // ouvrir le formulaire
    const form = card.querySelector('form[data-suivi-form]');
    const ouvert = form && !form.hidden;
    form.querySelector('[data-sf="valeur"]').value = '99,3';
    form.querySelector('[data-sf="commentaire"]').value = 'Revue mensuelle fictive';
    const callsAvant = window.__calls;
    form.querySelector('button[data-suivi-save]').click();
    const d1 = E.objLoad600('employee');
    const p1 = d1.propositions.find(p => p.id === id1);
    const card2 = document.querySelector('#planannuel630 .plan-card630[data-id="' + id1 + '"]');
    return {
      calls: window.__calls, callsAvant,
      dateParDefaut, ouvert,
      nbMesures: (p1.suivi || []).length,
      m0: p1.suivi && p1.suivi[0],
      statut: p1.statut, aReconfirmer: p1.aReconfirmer,
      derniere: S.derniereMesure640(p1, 0),
      prog: S.progression640(p1, 0),
      uiTxt: card2 ? card2.textContent : '',
      histPresent: !!(card2 && card2.querySelector('.suivi640-det details')),
      barre: !!(card2 && card2.querySelector('.pfbar640>div')),
    };
  });
  console.log('SUIVI640', JSON.stringify(r));
  expect(r.calls).toBe(r.callsAvant);            // 0 appel IA pour la saisie
  expect(r.dateParDefaut).toBe(new Date().toISOString().slice(0, 10)); // date préremplie au jour courant
  expect(r.ouvert).toBe(true);
  expect(r.nbMesures).toBe(1);
  expect(r.m0.valeur).toBe(99.3);                // virgule comprise
  expect(r.m0.provenance).toBe('saisie');
  expect(r.statut).toBe('validee_manuellement'); // la mesure ne invalide PAS la confirmation
  expect(r.aReconfirmer).toBeFalsy();
  expect(r.derniere.valeur).toBe(99.3);
  expect(r.prog.taux).toBe(50);                  // (99,3−99,1)/(99,5−99,1) = 50 %
  expect(r.prog.label).toContain('pas une évaluation de performance');
  expect(r.uiTxt).toContain('Dernière mesure');
  expect(r.uiTxt).toContain('99,3');
  expect(r.uiTxt).toContain('50 %');
  expect(r.barre).toBe(true);
  expect(r.histPresent).toBe(true);
});

// ---------- n°212 : progression — hausse/baisse, départ à zéro, multi-indicateurs, changement de cible, valeurs manquantes, source incertaine ----------
test('v6.8.0 n°212 — progression640 : hausse 50 %, baisse, v0=0, multi-indicateurs, changement de cible recalculé, manquants/incertains = null (jamais de % artificiel)', async ({ page }) => {
  const r = await page.evaluate(() => {
    const S = window.__EAP640;
    const mk = (ind, suivi) => ({ indicateurs: [ind], suivi: suivi || [] });
    const m = (v, at) => ({ id: 'm' + v + at, at: at || '2026-06-30', ind: 0, valeur: v, commentaire: '', difficulte: '', provenance: 'saisie', remplace: null, remplacePar: null });
    const pHausse = mk({ valeurInitiale: 99.1, valeurInitialeSource: 'documentee', cible: 99.5, unite: '%', sens: 'hausse' }, [m(99.3)]);
    const pBaisse = mk({ valeurInitiale: 10, valeurInitialeSource: 'saisie_manuelle', cible: 8, unite: 'h', sens: 'baisse' }, [m(9)]);
    const pZero = mk({ valeurInitiale: 0, valeurInitialeSource: 'documentee', cible: 100, unite: '%', sens: 'hausse' }, [m(25)]);
    const pMulti = { indicateurs: [
      { libelle: 'A', valeurInitiale: 50, valeurInitialeSource: 'documentee', cible: 100, unite: '%', sens: 'hausse' },
      { libelle: 'B', valeurInitiale: 4, valeurInitialeSource: 'documentee', cible: 2, unite: 'u', sens: 'baisse' }],
      suivi: [ { id: 'mA', at: '2026-06-30', ind: 0, valeur: 75, provenance: 'saisie' }, { id: 'mB', at: '2026-06-30', ind: 1, valeur: 3, provenance: 'saisie' } ] };
    const pCibleChangee = mk({ valeurInitiale: 50, valeurInitialeSource: 'documentee', cible: 200, unite: '%', sens: 'hausse' }, [m(100)]); // cible relevée après coup
    const pSansMesure = mk({ valeurInitiale: 50, valeurInitialeSource: 'documentee', cible: 100, unite: '%', sens: 'hausse' }, []);
    const pIncertain = mk({ valeurInitiale: 50, valeurInitialeSource: 'a_confirmer', cible: 100, unite: '%', sens: 'hausse' }, [m(75)]);
    const pQualitatif = mk({ libelle: 'Polyvalence', cible: null }, [ { id: 'mq', at: '2026-06-30', ind: 0, valeur: null, commentaire: 'Jalon T2 atteint (fictif)', provenance: 'saisie' } ]);
    return {
      hausse: S.progression640(pHausse, 0), baisse: S.progression640(pBaisse, 0), zero: S.progression640(pZero, 0),
      multiA: S.progression640(pMulti, 0), multiB: S.progression640(pMulti, 1),
      cibleChangee: S.progression640(pCibleChangee, 0), sansMesure: S.progression640(pSansMesure, 0),
      incertain: S.progression640(pIncertain, 0), qualitatif: S.progression640(pQualitatif, 0),
      dmQual: S.derniereMesure640(pQualitatif, 0),
    };
  });
  console.log('PROG640', JSON.stringify(r));
  expect(r.hausse.taux).toBe(50);
  expect(r.baisse.taux).toBe(50);        // (10−9)/(10−8)
  expect(r.zero.taux).toBe(25);          // v0=0 : 25/100
  expect(r.multiA.taux).toBe(50);        // indicateur 0
  expect(r.multiB.taux).toBe(50);        // indicateur 1, baisse (4−3)/(4−2)
  expect(r.cibleChangee.taux).toBe(33.3); // recalcul sur la NOUVELLE cible (50→200 : (100−50)/(200−50) = 33,3 %)
  expect(r.sansMesure).toBeNull();
  expect(r.incertain).toBeNull();         // référence non vérifiée → aucun calcul
  expect(r.qualitatif).toBeNull();       // pas de % artificiel sur un qualitatif
  expect(r.dmQual.valeur).toBeNull();    // mais la mesure (constat/jalon) est bien historisée
  expect(r.dmQual.commentaire).toContain('Jalon');
});

// ---------- n°213 : correction d'une mesure avec traçabilité, sans perte d'historique ----------
test('v6.8.0 n°213 — correction explicite d’une mesure : nouvelle entrée tracée (remplace/remplacePar), ancienne jamais supprimée, dernière mesure = corrigée', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, M = window.__EAP620, S = window.__EAP640;
    const d0 = E.objLoad600('employee');
    const id1 = d0.propositions.find(p => p.intitule.includes('disponibilité')).id;
    M.atelierConfirm620(id1);
    const ok1 = S.suiviAjouter640(id1, { at: '2026-06-30', valeur: '98,7', commentaire: 'mesure 1 fictive', ind: 0 });
    const d1 = E.objLoad600('employee');
    const m1 = d1.propositions.find(p => p.id === id1).suivi[0];
    const ok2 = S.suiviAjouter640(id1, { at: '2026-06-30', valeur: '98,9', commentaire: 'correction fictive', ind: 0, corriger: m1.id });
    const d2 = E.objLoad600('employee');
    const p2 = d2.propositions.find(p => p.id === id1);
    return {
      ok1, ok2,
      nbTotal: p2.suivi.length,                       // 2 : aucune suppression
      m1remplacePar: p2.suivi.find(m => m.id === m1.id).remplacePar,
      m2remplace: p2.suivi.find(m => m.remplace === m1.id) ? p2.suivi.find(m => m.remplace === m1.id).id : null,
      actives: S.suiviMesures640(p2, 0).map(m => m.valeur),
      derniere: S.derniereMesure640(p2, 0).valeur,
      prog: S.progression640(p2, 0).taux,
    };
  });
  console.log('CORR640', JSON.stringify(r));
  expect(r.ok1 && r.ok2).toBe(true);
  expect(r.nbTotal).toBe(2);            // historique complet conservé
  expect(r.m1remplacePar).toBe(r.m2remplace); // traçabilité bidirectionnelle
  expect(r.actives).toEqual([98.9]);    // seule la mesure corrigée est active
  expect(r.derniere).toBe(98.9);
  expect(r.prog).toBe(0);               // 98,9 < 99,1 (valeur de réf) : avancement négatif → borné à 0 %
});

// ---------- n°214 : la saisie d'une mesure ne touche pas à la confirmation ; mais modifier la cible oui (re-confirmation) ----------
test('v6.8.0 n°214 — mesure = pas de re-confirmation ; modification de la cible = editee + aReconfirmer + exclu du plan', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, M = window.__EAP620, P = window.__EAP630, S = window.__EAP640;
    const d0 = E.objLoad600('employee');
    const id1 = d0.propositions.find(p => p.intitule.includes('disponibilité')).id;
    M.atelierConfirm620(id1);
    S.suiviAjouter640(id1, { at: '2026-06-30', valeur: '99,3', ind: 0 });
    const d1 = E.objLoad600('employee');
    const pApresMesure = d1.propositions.find(p => p.id === id1);
    const planApresMesure = P.planObjectifs630().map(p => p.id);
    // modification de la cible via l'atelier (formulaire édition)
    const card = document.querySelector('#proplist610 .card600[data-id="' + id1 + '"]');
    card.querySelector('button[data-act="edit"]').click();
    const cardE = document.querySelector('#proplist610 .card600[data-id="' + id1 + '"]');
    cardE.querySelector('[data-f="ind-cible"]').value = '99,8';
    cardE.querySelector('button[data-act="save"]').click();
    const d2 = E.objLoad600('employee');
    const p2 = d2.propositions.find(p => p.id === id1);
    return {
      statutApresMesure: pApresMesure.statut, aReconfApresMesure: !!pApresMesure.aReconfirmer, planApresMesure,
      statutApresCible: p2.statut, aReconf: !!p2.aReconfirmer, planApresCible: P.planObjectifs630().map(p => p.id),
      suiviPreserve: (p2.suivi || []).length,
    };
  });
  console.log('CONF640', JSON.stringify(r));
  expect(r.statutApresMesure).toBe('validee_manuellement'); // mesure ne change rien
  expect(r.aReconfApresMesure).toBe(false);
  expect(r.planApresMesure.length).toBe(1); // la mesure n'a pas retiré l'objectif du plan
  expect(r.statutApresCible).toBe('editee');               // cible modifiée → re-confirmation requise
  expect(r.aReconf).toBe(true);
  expect(r.planApresCible.length).toBe(0);                 // exclu du plan
  expect(r.suiviPreserve).toBe(1);                         // l'historique de suivi est préservé
});

// ---------- n°215 : export PDF inclut la dernière mesure + avancement ; 0 appel IA ; écartee absente ----------
test('v6.8.0 n°215 — export annuel : dernière mesure + avancement dans le PDF, proposition écartée absente, 0 appel IA', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, M = window.__EAP620, P = window.__EAP630, S = window.__EAP640;
    const d0 = E.objLoad600('employee');
    const id1 = d0.propositions.find(p => p.intitule.includes('disponibilité')).id;
    const id2 = d0.propositions.find(p => p.intitule.includes('indicateur chiffré')).id;
    M.atelierConfirm620(id1);
    const card2 = document.querySelector('#proplist610 .card600[data-id="' + id2 + '"]');
    card2.querySelector('button[data-act="drop"]').click(); // écarter
    const titreEcartee = E.objLoad600('employee').propositions.find(p => p.id === id2).intitule;
    S.suiviAjouter640(id1, { at: '2026-06-30', valeur: '99,3', commentaire: 'revue fictive', ind: 0 });
    const calls = window.__calls;
    const html = P.planExportHtml630(false);
    return { calls, mesure: html.includes('Dernière mesure'), val: html.includes('99,3'), date: html.includes('2026-06-30'), avancement: html.includes('avancement vers la cible 50 %'), ecartee: html.includes(titreEcartee), perf: html.includes('évaluation de performance') };
  });
  console.log('EXP640', JSON.stringify(r));
  expect(r.calls).toBe(1); // seule la génération stubée
  expect(r.mesure && r.val && r.date && r.avancement).toBe(true);
  expect(r.ecartee).toBe(false);
  expect(r.perf).toBe(false); // le libellé d'avancement ne comporte pas l'avertissement dans le PDF (uniquement en UI) — le PDF reste factuel
});

// ---------- n°216 : isolation dossier × perspective × exercice préservée avec le suivi ----------
test('v6.8.0 n°216 — suivi isolé par perspective : mesure enregistrée côté salarié invisible côté manager ; exercices séparés', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, M = window.__EAP620, P = window.__EAP630, S = window.__EAP640;
    const d0 = E.objLoad600('employee');
    const id1 = d0.propositions.find(p => p.intitule.includes('disponibilité')).id;
    M.atelierConfirm620(id1);
    S.suiviAjouter640(id1, { at: '2026-06-30', valeur: '99,3', ind: 0 });
    // changer de perspective
    const b = document.querySelector('[data-persp="manager"], #persp-manager550, .role-top [data-role="manager"]') || [...document.querySelectorAll('button')].find(x => /manager/i.test(x.textContent));
    if (b) b.click();
    const dMgr = E.objLoad600('manager');
    const planMgr = P.planObjectifs630().length;
    // revenir salarié
    const b2 = [...document.querySelectorAll('button')].find(x => /salari/i.test(x.textContent));
    if (b2) b2.click();
    const dEmp = E.objLoad600('employee');
    const pEmp = dEmp.propositions.find(p => p.id === id1);
    return { nbMgrProps: (dMgr.propositions || []).length, planMgr, suiviEmp: (pEmp.suivi || []).length, planEmp: P.planObjectifs630().length };
  });
  console.log('ISO640', JSON.stringify(r));
  expect(r.nbMgrProps).toBe(0);   // partition manager vierge
  expect(r.planMgr).toBe(0);
  expect(r.suiviEmp).toBe(1);     // le suivi reste dans la partition salarié
  expect(r.planEmp).toBe(1);
});

// ---------- n°217 : échec de sauvegarde = false, aucune perte ----------
test('v6.8.0 n°217 — échec d’écriture (writeLocal410 → false) : suiviAjouter640 retourne false, la mesure n’est pas perdue en mémoire ni ajoutée', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, M = window.__EAP620, S = window.__EAP640;
    const d0 = E.objLoad600('employee');
    const id1 = d0.propositions.find(p => p.intitule.includes('disponibilité')).id;
    M.atelierConfirm620(id1);
    const orig = window.writeLocal410;
    window.writeLocal410 = () => false;
    const ok = S.suiviAjouter640(id1, { at: '2026-06-30', valeur: '99,3', ind: 0 });
    window.writeLocal410 = orig;
    const d1 = E.objLoad600('employee');
    const p1 = d1.propositions.find(p => p.id === id1);
    return { ok, nbMesures: (p1.suivi || []).length };
  });
  console.log('SAVE640', JSON.stringify(r));
  expect(r.ok).toBe(false);
  expect(r.nbMesures).toBe(0); // rien écrit, rien perdu ailleurs
});

// ---------- n°218 : migration non destructive — props sans suivi = liste vide ; 0 appel IA à la navigation ----------
test('v6.8.0 n°218 — props legacy sans champ suivi : suiviMesures640 = [], aucune erreur ; 0 appel IA à la navigation/consultation', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, S = window.__EAP640;
    const d = E.objLoad600('employee');
    const p = d.propositions[0];
    const avant = { suivi: p.suivi };
    const ms = S.suiviMesures640(p, 0);
    const dm = S.derniereMesure640(p, 0);
    const pg = S.progression640(p, 0);
    // navigation onglets = 0 appel
    const calls0 = window.__calls || 0;
    switchTab('dossier'); switchTab('analyser'); switchTab('reglages');
    return { avantSuivi: avant.suivi === undefined, ms: ms.length, dm, pgIsNull: pg === null, calls: window.__calls || 0, calls0 };
  });
  console.log('MIG640', JSON.stringify(r));
  expect(r.avantSuivi).toBe(true);
  expect(r.ms).toBe(0);
  expect(r.dm).toBeNull();
  expect(r.calls).toBe(r.calls0); // 0 appel à la navigation
});

// ---------- n°219 : mobile 390 px + clavier + métriques UX ----------
test('v6.8.0 n°219 — mobile 390 px : plan + suivi (mesure enregistrée) sans débordement, boutons atteignables au clavier, commandes visibles mesurées', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 390, height: 844 });
  await pushDocs(page);
  await setKey(page);
  await page.locator('.tabs [data-tab="analyser"]').click();
  await page.waitForTimeout(300);
  await genStub(page);
  await page.evaluate(() => {
    switchTab('analyser');
    document.querySelectorAll('.tabpane').forEach(p => { p.hidden = false; });
    const E = window.__EAP600, M = window.__EAP620, S = window.__EAP640;
    const d0 = E.objLoad600('employee');
    const id1 = d0.propositions.find(p => p.intitule.includes('disponibilité')).id;
    const id3 = d0.propositions.find(p => p.intitule.includes('polyvalence')).id;
    M.atelierConfirm620(id1); M.atelierConfirm620(id3);
    S.suiviAjouter640(id1, { at: new Date().toISOString().slice(0, 10), valeur: '99,3', commentaire: 'revue fictive', ind: 0 });
    document.getElementById('plan-view630').click();
  });
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => {
    const vis = e => e.getClientRects().length > 0 && !e.hidden;
    const ctrls = [...document.querySelectorAll('#sec-gen610 button, #sec-gen610 input, #sec-gen610 select, #sec-gen610 textarea, #sec-gen610 summary')].filter(vis);
    const bv = document.getElementById('plan-view630');
    bv.focus();
    return {
      sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
      visiblesPlanOuvert: ctrls.length,
      visiblesAtelier: (() => { document.getElementById('planannuel630').hidden = true; const c = [...document.querySelectorAll('#sec-gen610 button, #sec-gen610 input, #sec-gen610 select, #sec-gen610 textarea, #sec-gen610 summary')].filter(vis).length; document.getElementById('planannuel630').hidden = false; return c; })(),
      planCards: document.querySelectorAll('#planannuel630 .plan-card630').length,
      suiviDet: document.querySelectorAll('#planannuel630 .suivi640-det').length,
      barre: !!document.querySelector('#planannuel630 .pfbar640>div'),
      focusBv: document.activeElement === bv,
      mesureUI: document.querySelector('#planannuel630').textContent.includes('99,3'),
    };
  });
  // clavier : Tab depuis le bouton plan atteint une commande de la section
  let atteint = false;
  for (let i = 0; i < 30 && !atteint; i++) {
    await page.keyboard.press('Tab');
    atteint = await page.evaluate(() => !!(document.activeElement && document.activeElement.closest && document.activeElement.closest('#sec-gen610')));
  }
  console.log('MOB640', JSON.stringify({ ...r, clavier: atteint }));
  expect(r.sw).toBeLessThanOrEqual(r.cw + 1);   // 0 débordement, plan+suivi ouverts
  expect(r.planCards).toBe(2);
  expect(r.suiviDet).toBeGreaterThanOrEqual(2); // bloc suivi par indicateur
  expect(r.barre).toBe(true);
  expect(r.mesureUI).toBe(true);
  expect(r.visiblesAtelier).toBeLessThanOrEqual(24); // atelier inchangé (v6.2.1 : ≤ 24)
  expect(r.visiblesPlanOuvert).toBeLessThanOrEqual(27); // plan ouvert avec suivi replié (v6.8.0 : +1 bouton bilan)
  expect(r.focusBv).toBe(true);
  expect(atteint).toBe(true);
});

// ---------- n°220 : objectif qualitatif suivi par constats/jalons (pas de mesure numérique forcée) ----------
test('v6.8.0 n°220 — objectif qualitatif : formulaire sans champ valeur numérique, constat/jalon historisé, aucune progression affichée', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, M = window.__EAP620, P = window.__EAP630, S = window.__EAP640;
    const d0 = E.objLoad600('employee');
    const id3 = d0.propositions.find(p => p.intitule.includes('polyvalence')).id; // qualitatif, pas de valeurInitiale
    M.atelierConfirm620(id3);
    document.getElementById('plan-view630').click();
    const card = document.querySelector('#planannuel630 .plan-card630[data-id="' + id3 + '"]');
    const form = card.querySelector('form[data-suivi-form]');
    const champValeur = !!form.querySelector('[data-sf="valeur"]'); // doit être ABSENT (pas de cible numérique)
    form.querySelector('[data-sf="commentaire"]').value = 'Jalon T2 2027 atteint : matrice à jour (fictif)';
    form.querySelector('[data-sf="difficulte"]').value = 'oui';
    form.querySelector('button[data-suivi-save]').click();
    const d1 = E.objLoad600('employee');
    const p1 = d1.propositions.find(p => p.id === id3);
    const dm = S.derniereMesure640(p1, 0);
    const card2 = document.querySelector('#planannuel630 .plan-card630[data-id="' + id3 + '"]');
    return { champValeur, nb: (p1.suivi || []).length, dmValeur: dm && dm.valeur, dmCom: dm && dm.commentaire, dmDiff: dm && dm.difficulte, prog: S.progression640(p1, 0), ui: card2.textContent };
  });
  console.log('QUAL640', JSON.stringify(r));
  expect(r.champValeur).toBe(false);            // champs adaptés à la nature de l'objectif
  expect(r.nb).toBe(1);
  expect(r.dmValeur).toBeNull();                // constat, pas de nombre artificiel
  expect(r.dmCom).toContain('Jalon');
  expect(r.dmDiff).toBe('oui');
  expect(r.prog).toBeNull();                    // aucune barre de progression
  expect(r.ui).toContain('constat');
  expect(r.ui).not.toContain('avancement vers la cible');
});

// ================= v6.8.0 Phase 1 — correctifs contre-audit #98/#99 =================

// ---------- n°221 : dernière mesure = date EFFECTIVE (pas l'ordre de saisie) ; égalité de date ; correction ----------
test('v6.8.0-P1 n°221 — derniereMesure640 : date effective (rétrospective, même date, correction)', async ({ page }) => {
  const r = await page.evaluate(() => {
    const S = window.__EAP640;
    const m = (id, v, at, extra) => Object.assign({ id, at, ind: 0, valeur: v, commentaire: '', difficulte: '', provenance: 'saisie', remplace: null, remplacePar: null }, extra || {});
    const p = { indicateurs: [{ libelle: 'Disponibilité', unite: '%', valeurInitiale: 98, valeurInitialeSource: 'documentee', cible: 99, sens: 'hausse' }],
      suivi: [ m('m1', 98.5, '2026-03-01'), m('m2', 98.2, '2026-01-15'), m('m3', 98.8, '2026-06-30') ] };
    const dm1 = S.derniereMesure640(p, 0);
    p.suivi.push(m('m4', 98.9, '2026-06-30')); // même date que m3, saisie après
    const dm2 = S.derniereMesure640(p, 0);
    p.suivi.push(m('m5', 98.1, '2026-02-01', { remplace: 'm1' })); p.suivi.find(x => x.id === 'm1').remplacePar = 'm5'; // correction de m1
    const dm3 = S.derniereMesure640(p, 0);
    const actives = S.suiviMesures640(p, 0).map(x => x.id);
    return { dm1: dm1 && dm1.id, dm2: dm2 && dm2.id, dm3: dm3 && dm3.id, actives };
  });
  console.log('DATE640', JSON.stringify(r));
  expect(r.dm1).toBe('m3');   // date max (2026-06-30), pas la dernière saisie (m3 était 3e)
  expect(r.dm2).toBe('m4');   // égalité de date : la plus récemment saisie gagne
  expect(r.dm3).toBe('m4');   // la correction de m1 (2026-02-01) ne change pas la dernière
  expect(r.actives).toEqual(['m2', 'm3', 'm4', 'm5']); // m1 remplacée exclue
});

// ---------- n°222 : progression640 — plages, incohérence cible↔sens, zéro, qualitatif ----------
test('v6.8.0-P1 n°222 — progression640 : plage jamais parseFloat, incohérence sens, v0=0, mesure 0, qualitatif', async ({ page }) => {
  const r = await page.evaluate(() => {
    const S = window.__EAP640;
    const m = (v, at) => ({ id: 'm' + String(v) + at, at: at || '2026-06-30', ind: 0, valeur: v, provenance: 'saisie' });
    const mk = (ind, suivi) => ({ indicateurs: [ind], suivi: suivi || [] });
    const pPlage = mk({ libelle: 'Dispo', valeurInitiale: 80, valeurInitialeSource: 'documentee', cible: '90-95', unite: '%', sens: 'hausse' }, [m(92)]);
    const pPlageBas = mk({ libelle: 'Dispo', valeurInitiale: 80, valeurInitialeSource: 'documentee', cible: '90-95', unite: '%', sens: 'hausse' }, [m(85)]);
    const pPlageDans = mk({ libelle: 'Dispo', valeurInitiale: 80, valeurInitialeSource: 'documentee', cible: '90-95', unite: '%', sens: 'hausse' }, [m(93)]);
    const pPlageHors = mk({ libelle: 'Dispo', valeurInitiale: 80, valeurInitialeSource: 'documentee', cible: '90-95', unite: '%', sens: 'hausse' }, [m(100)]); // v6.8.0 : 100 % hors plage impérative 90-95 = NON atteint
    const pIncohHausse = mk({ libelle: 'X', valeurInitiale: 99, valeurInitialeSource: 'documentee', cible: 95, unite: '%', sens: 'hausse' }, [m(97)]);
    const pIncohBaisse = mk({ libelle: 'X', valeurInitiale: 5, valeurInitialeSource: 'saisie_manuelle', cible: 8, unite: 'h', sens: 'baisse' }, [m(6)]);
    const pZero = mk({ libelle: 'X', valeurInitiale: 0, valeurInitialeSource: 'documentee', cible: 10, unite: '%', sens: 'hausse' }, [m(0)]);
    const pQual = mk({ libelle: 'Polyvalence', type: 'qualitatif', cible: null }, [{ id: 'mq', at: '2026-06-30', ind: 0, valeur: null, commentaire: 'constat fictif', provenance: 'saisie' }]);
    return {
      plage: S.progression640(pPlage, 0), plageBas: S.progression640(pPlageBas, 0), plageDans: S.progression640(pPlageDans, 0), plageHors: S.progression640(pPlageHors, 0),
      incohH: S.progression640(pIncohHausse, 0), incohB: S.progression640(pIncohBaisse, 0),
      zero: S.progression640(pZero, 0), qual: S.progression640(pQual, 0),
      plageParse: S._plage640('90-95 %'), plageNon: S._plage640('99'),
    };
  });
  console.log('PROGP1', JSON.stringify(r));
  expect(r.plageParse).toEqual([90, 95]);
  expect(r.plageNon).toBeNull();
  expect(r.plage.taux).toBe(100);       // v6.8.0 : DANS la plage impérative = atteint (jamais parseFloat('90-95')=90)
  expect(r.plageBas.taux).toBe(0);      // sous la plage = avancement nul
  expect(r.plageDans.taux).toBe(100);   // 93 dans [90,95] = atteint
  expect(r.plageHors.taux).toBe(0);     // v6.8.0 : 100 % au-dessus de la plage impérative 90-95 = hors plage, NON atteint
  expect(r.plageHors.horsPlage).toBe(true);
  expect(r.plage.horsPlage).toBe(false);
  expect(r.incohH.incoherent).toBe(true); expect(r.incohH.taux).toBeNull(); // hausse avec cible < v0
  expect(r.incohB.incoherent).toBe(true); expect(r.incohB.taux).toBeNull(); // baisse avec cible > v0
  expect(r.zero.taux).toBe(0);          // mesure 0 = vrai zéro, pas null
  expect(r.qual).toBeNull();            // qualitatif : aucune progression artificielle
});

// ---------- n°223 : saisie invalide refusée sans perte (API) ----------
test('v6.8.0-P1 n°223 — suiviValider640/suiviAjouter640 : valeur invalide, date invalide, zéro et constat null', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, M = window.__EAP620, S = window.__EAP640;
    const d0 = E.objLoad600('employee');
    const id1 = d0.propositions.find(p => p.intitule.includes('disponibilit')).id;
    M.atelierConfirm620(id1);
    const ind = E.objLoad600('employee').propositions.find(p => p.id === id1).indicateurs[0];
    const v1 = S.suiviAjouter640(id1, { at: '2026-06-30', valeur: 'abc', ind: 0 });
    const v2 = S.suiviAjouter640(id1, { at: '2026-13-99', valeur: '98,5', ind: 0 });
    const v3 = S.suiviAjouter640(id1, { at: '2026-06-30', valeur: '0', ind: 0 });
    const v4 = S.suiviAjouter640(id1, { at: '2026-07-01', valeur: '', commentaire: 'constat qualitatif fictif', ind: 0 });
    const p2 = E.objLoad600('employee').propositions.find(p => p.id === id1);
    return {
      v1, v2, v3, v4,
      val1: S.suiviValider640(ind, { valeur: 'abc' }), val2: S.suiviValider640(ind, { at: '2026-13-99', valeur: '98,5' }), valOk: S.suiviValider640(ind, { at: '2026-06-30', valeur: '98,5' }),
      nb: p2.suivi.length, vals: p2.suivi.map(m => m.valeur), indId: p2.suivi[0] && p2.suivi[0].indId, indLibelle: p2.suivi[0] && p2.suivi[0].indLibelle, indUnite: p2.suivi[0] && p2.suivi[0].indUnite,
    };
  });
  console.log('VAL640', JSON.stringify(r));
  expect(r.v1).toBe(false); expect(r.val1).toEqual({ ok: false, raison: 'valeur_invalide' });
  expect(r.v2).toBe(false); expect(r.val2).toEqual({ ok: false, raison: 'date_invalide' });
  expect(r.valOk.ok).toBe(true);
  expect(r.v3).toBe(true); expect(r.v4).toBe(true);
  expect(r.nb).toBe(2);                       // seules les 2 saisies valides sont enregistrées
  expect(r.vals).toEqual([0, null]);          // vrai zéro préservé ; constat = null
  expect(typeof r.indId).toBe('string'); expect(r.indId.length).toBeGreaterThan(3);
  expect(r.indLibelle).toBeTruthy(); expect(r.indUnite).toBe('%');
});

// ---------- n°224 : UI — saisie invalide : formulaire conservé, aucune mesure ----------
test('v6.8.0-P1 n°224 — UI : valeur invalide = toast + formulaire conservé (saisie non perdue), puis saisie valide enregistrée', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, M = window.__EAP620;
    const id1 = E.objLoad600('employee').propositions.find(p => p.intitule.includes('disponibilit')).id;
    M.atelierConfirm620(id1);
    document.getElementById('plan-view630').click();
    const card = document.querySelector('#planannuel630 .plan-card630[data-id="' + id1 + '"]');
    card.querySelector('button[data-suivi]').click();
    const form = card.querySelector('form[data-suivi-form="0"]');
    form.querySelector('[data-sf="valeur"]').value = 'abc';
    form.querySelector('[data-sf="commentaire"]').value = 'saisie à conserver fictive';
    form.querySelector('button[data-suivi-save]').click();
    const apresInvalide = {
      formVisible: !form.hidden,
      valeur: form.querySelector('[data-sf="valeur"]').value,
      commentaire: form.querySelector('[data-sf="commentaire"]').value,
      nb: E.objLoad600('employee').propositions.flatMap(p => p.suivi || []).length,
    };
    form.querySelector('[data-sf="valeur"]').value = '98,5';
    form.querySelector('button[data-suivi-save]').click();
    const ps = E.objLoad600('employee').propositions;
    const apresValide = { nb: ps.flatMap(p => p.suivi || []).length, v: (ps.flatMap(p => p.suivi || [])[0] || {}).valeur };
    return { apresInvalide, apresValide };
  });
  console.log('UI640', JSON.stringify(r));
  expect(r.apresInvalide.formVisible).toBe(true);
  expect(r.apresInvalide.valeur).toBe('abc');
  expect(r.apresInvalide.commentaire).toContain('conserver');
  expect(r.apresInvalide.nb).toBe(0);
  expect(r.apresValide.nb).toBe(1);
  expect(r.apresValide.v).toBe(98.5);
});

// ---------- n°225 : modification de l'indicateur → mesures devenues incompatibles non réutilisées ----------
test('v6.8.0-P1 n°225 — mesure liée à un id stable d\'indicateur ; après modif unité/libellé, mesures incompatibles exclues (dernière mesure + progression = null), historique conservé', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, M = window.__EAP620, S = window.__EAP640;
    const d0 = E.objLoad600('employee');
    const id1 = d0.propositions.find(p => p.intitule.includes('disponibilit')).id;
    M.atelierConfirm620(id1);
    S.suiviAjouter640(id1, { at: '2026-06-30', valeur: '98,7', ind: 0 });
    const p1 = E.objLoad600('employee').propositions.find(p => p.id === id1);
    const dmAvant = S.derniereMesure640(p1, 0);
    const pgAvant = S.progression640(p1, 0);
    // modification de l'unité de l'indicateur (édition atelier)
    const card = document.querySelector('#proplist610 .card600[data-id="' + id1 + '"]');
    card.querySelector('button[data-act="edit"]').click();
    const cardE = document.querySelector('#proplist610 .card600[data-id="' + id1 + '"]');
    cardE.querySelector('[data-f="ind-unite"]').value = 'points';
    cardE.querySelector('button[data-act="save"]').click();
    const p2 = E.objLoad600('employee').propositions.find(p => p.id === id1);
    return {
      indId: (p2.suivi[0] || {}).indId, indUniteMesure: (p2.suivi[0] || {}).indUnite, uniteActuelle: p2.indicateurs[0].unite,
      compat: S.mesureCompatible640(p2, 0, p2.suivi[0]),
      dmApres: S.derniereMesure640(p2, 0), pgApres: S.progression640(p2, 0),
      nbHistorique: p2.suivi.length,
      htmlBloc: S.suiviBloc640(p2),
      dmAvant: dmAvant && dmAvant.valeur, pgAvant: pgAvant && pgAvant.taux,
      ciblesHist: (p2.ciblesHist || []).length, prov: (p2.ciblesHist || [])[0] && p2.ciblesHist[0].provenance,
      avantCible: (p2.ciblesHist || [])[0] && p2.ciblesHist[0].avant && p2.ciblesHist[0].avant.unite,
    };
  });
  console.log('COMPAT640', JSON.stringify(r));
  expect(r.dmAvant).toBe(98.7); expect(Number.isFinite(r.pgAvant)).toBe(true); // pgAvant = taux (0, borné : 98,7 < 99,1)
  expect(r.compat).toBe(false);                 // mesure devenue incompatible
  expect(r.dmApres).toBeNull();                 // plus de « dernière mesure » silencieuse
  expect(r.pgApres).toBeNull();                 // plus de progression calculée dessus
  expect(r.nbHistorique).toBe(1);               // historique conservé
  expect(r.htmlBloc).toContain('incompatible'); // note affichée
  expect(r.ciblesHist).toBe(1);                 // ancienne cible/unité conservée avec provenance
  expect(r.prov).toBe('edition_manuelle');
  expect(r.avantCible).toBe('%');
});

// ---------- n°226 : export — constats qualitatifs restitués (mesuresTxt640) ----------
test('v6.8.0-P1 n°226 — export : constat qualitatif + commentaire + difficulté restitués dans mesuresTxt640', async ({ page }) => {
  const r = await page.evaluate(() => {
    const S = window.__EAP640;
    const p = { indicateurs: [
      { libelle: 'Disponibilité', unite: '%', valeurInitiale: 98, valeurInitialeSource: 'documentee', cible: 99, sens: 'hausse' },
      { libelle: 'Polyvalence', type: 'qualitatif', cible: null }],
      suivi: [
        { id: 'm1', at: '2026-06-30', ind: 0, valeur: 98.6, commentaire: 'mesure estivale fictive', difficulte: 'oui', provenance: 'saisie', remplace: null, remplacePar: null, indLibelle: 'Disponibilité', indUnite: '%' },
        { id: 'm2', at: '2026-07-15', ind: 1, valeur: null, commentaire: 'Jalon T2 atteint sur site fictif', provenance: 'saisie', remplace: null, remplacePar: null, indLibelle: 'Polyvalence', indUnite: '' } ] };
    return S.mesuresTxt640(p);
  });
  console.log('TXT640', JSON.stringify(r));
  expect(r.length).toBe(2);
  expect(r[0]).toContain('98,6 %');
  expect(r[0]).toContain('mesure estivale fictive');
  expect(r[0]).toContain('difficulté : oui');
  expect(r[1]).toContain('constat qualitatif');
  expect(r[1]).toContain('Jalon T2 atteint');
});

// ---------- n°227 : valeurInitialeSource — correspondance AU NIVEAU DU PASSAGE (dispo 98 % vs satisfaction 90 %) ----------
test('v6.8.0-P1 n°227 — validateProposition610 : « disponibilité 98 % / satisfaction 90 % » ne documente PAS 90 % pour la disponibilité', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    docs.push({ id: 'DOC5', type: 'Bilan', year: '2026', name: 'Bilan fictif.pdf', pdfFile: null,
      text: 'Bilan 2026 fictif.\nDisponibilité constatée : 98 %.\nSatisfaction constatée : 90 %.', short: false, unsure: false, alias: '' });
    const G = window.__EAP610;
    const ids = new Set(['DOC1', 'DOC2', 'DOC3', 'DOC4', 'DOC5']);
    const docsById = new Map(docs.map(d => [String(d.id), d]));
    const mk = (valeur) => ({ id: 'P-DISPO', intitule: 'Disponibilit\u00e9 syst\u00e8me fictive', justification: 'Bilan document\u00e9.', strategie: 'progression', exerciceCible: 2027,
      indicateurs: [{ type: 'resultat', libelle: 'Disponibilit\u00e9 syst\u00e8me', unite: '%', cible: 99, sens: 'hausse', valeurInitiale: valeur }],
      justifications: [{ doc: 'DOC5', extrait: 'Disponibilit\u00e9 constat\u00e9e : 98 %' }] });
    const p90 = mk(90); const p98 = mk(98);
    const params = { exercice: 2027, nb: 5 };
    G.validateProposition610(p90, ids, params, docsById);
    G.validateProposition610(p98, ids, params, docsById);
    return { src90: p90.indicateurs[0].valeurInitialeSource, src98: p98.indicateurs[0].valeurInitialeSource,
      w90: G.validateProposition610(mk(90), ids, params, docsById).warnings.join(' ') };
  });
  console.log('PASSAGE640', JSON.stringify(r));
  expect(r.src90).toBe('a_confirmer');   // 90 % appartient au passage « satisfaction », pas « disponibilité »
  expect(r.src98).toBe('documentee');    // 98 % est bien dans le passage « disponibilité constatée : 98 % »
  expect(r.w90).toMatch(/NON document/);
});
