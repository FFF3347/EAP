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

// ---------- n°194 : v6.3.0 — version, structure plan annuel (2 boutons + 1 case annexe), devise exacte, aucun nouvel onglet ----------
test('v7.1.0 n°194 — version 6.3.0, fichier v6_3_0, __EAP630 exposé, boutons plan (consulter/exporter) + case annexe, plan replié par défaut, devise exacte, 3 temps, aucun nouvel onglet', async ({ page }) => {
  const r = await page.evaluate(() => ({
    ver: APP_VERSION,
    e630: !!window.__EAP630 && ['planObjectifs630', 'renderPlan630', 'planExportHtml630', 'planExport630', 'competencesLabels630'].every(k => typeof window.__EAP630[k] === 'function'),
    ids: ['plan-view630', 'plan-export630', 'plan-annexe630', 'planannuel630'].every(id => !!document.getElementById(id)),
    btnPlan: [...document.querySelectorAll('#sec-gen610 button[id^="plan-"]')].map(b => ({ id: b.id, txt: b.textContent.trim() })),
    annexeDefault: document.getElementById('plan-annexe630').checked,
    planHidden: document.getElementById('planannuel630').hidden,
    motto: (document.getElementById('gen-motto620') || {}).textContent || '',
    steps: [(document.querySelector('#gen-hist610 summary') || { textContent: '' }).textContent.trim(), ...[...document.querySelectorAll('#sec-gen610 .step610-label')].map(e => e.textContent.trim())],
    tabs: [...document.querySelectorAll('.tabs [data-tab]')].map(b => b.getAttribute('data-tab')),
  }));
  console.log('V630', JSON.stringify(r));
  expect(appFile).toMatch(/AssistRH-v7_1_0\.html$/);
  expect(r.ver).toBe('7.1.0');
  expect(r.e630).toBe(true);
  expect(r.ids).toBe(true);
  expect(r.btnPlan.length).toBe(2); // un seul bouton consulter + un seul bouton exporter
  expect(r.btnPlan[0].id).toBe('plan-view630');
  expect(r.btnPlan[0].txt).toContain('Mon plan annuel');
  expect(r.btnPlan[1].id).toBe('plan-export630');
  expect(r.btnPlan[1].txt).toMatch(/Exporter/);
  expect(r.annexeDefault).toBe(false); // annexe facultative, jamais cochée par défaut
  expect(r.planHidden).toBe(true);     // replié par défaut
  expect(r.motto).toBe('Le passé est utile pour éclairer l’avenir'); // phrase exacte conservée
  expect(r.steps.length).toBe(3);
  expect(r.tabs.some(t => /plan|630/i.test(t))).toBe(false); // aucun nouvel onglet principal
});

// ---------- n°195 : extraitDetail600 v6.3.0 — négation avec adverbes (« pas encore atteint ») + doc multi-exercices non rejeté à tort ----------
test('v7.1.0 n°195 — extraitDetail600 : « pas encore atteint » compte comme négation (adverbes) ; citation exacte acceptée quand le doc décrit plusieurs exercices ; l’inverse reste rejeté', async ({ page }) => {
  const r = await page.evaluate(() => {
    const D = window.__EAP600.extraitDetail600;
    const cas = [
      ['Objectif pas encore atteint en 2025.', 'Objectif atteint'],
      ['Objectif pas encore atteint en 2025.', 'Objectif pas encore atteint'],
      ['Exercice 2025 : objectif atteint à 96 %. Exercice 2026 : objectif pas encore atteint.', 'Objectif atteint'],
      ['Exercice 2025 : objectif atteint à 96 %. Exercice 2026 : objectif pas encore atteint.', 'Objectif pas encore atteint'],
      ['Objectif atteint en 2025.', 'Objectif pas encore atteint'],
      ['Objectif non atteint, puis reconduit en 2026.', 'Objectif atteint']
    ];
    return cas.map(c => { const d = D(c[1], c[0]); return { doc: c[0].slice(0, 50), ext: c[1].slice(0, 40), ok: d.ok, type: d.type, passageExact: d.passageExact, contradictions: d.contradictions }; });
  });
  console.log('NEG630', JSON.stringify(r, null, 1));
  expect(r[0].ok).toBe(false); expect(r[0].type).toBe('non_verifiable'); expect(r[0].contradictions.length).toBeGreaterThan(0); // « pas encore » = négation
  expect(r[1].ok).toBe(true); expect(r[1].type).toBe('exacte');  // citation exacte de la forme négative
  expect(r[2].ok).toBe(true); expect(r[2].type).toBe('exacte');  // doc multi-exercices : la forme positive existe bien -> pas de contradiction
  expect(r[3].ok).toBe(true); expect(r[3].type).toBe('exacte');  // idem, forme négative réellement présente
  expect(r[4].ok).toBe(false); expect(r[4].contradictions.length).toBeGreaterThan(0); // inverse rejeté
  expect(r[5].ok).toBe(false); expect(r[5].contradictions.length).toBeGreaterThan(0); // « non atteint » vs « atteint » rejeté
});

// ---------- n°196 : valeurInitiale — source documentée / saisie / à confirmer ; jamais d’écart ni d’ambition sur une référence non vérifiée ----------
test('v7.1.0 n°196 — valeurInitialeSource (documentee / a_confirmer / saisie_manuelle) + repere620 : écart et ambition UNIQUEMENT sur référence vérifiée', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  // prop fictive avec une valeurInitiale ABSENTE des sources (42,4 n'est dans aucun doc)
  const RESP = JSON.stringify({ propositions: [
    { id: 'PV42', intitule: 'Objectif fictif avec valeur de départ non documentée', description: 'desc fictive', famille: 'production', strategie: 'continuite', exerciceCible: 2027, justification: 'Justification fictive appuyée sur le dossier.', justifications: [{ doc: 'DOC1', extrait: 'objectif disponibilité cible 98 %' }], indicateurs: [{ type: 'resultat', libelle: 'Taux fictif', unite: '%', valeurInitiale: 42.4, cible: 90, sens: 'hausse' }], echeance: '2027-12-31', jalons: [], moyens: '', dependances: '', risques: [], aConfirmer: [], variantes: [] }
  ] });
  await genStub(page, RESP);
  const r = await page.evaluate((respGen) => {
    const E = window.__EAP600, M = window.__EAP620;
    const d = E.objLoad600('employee');
    const p42 = d.propositions.find(p => (p.indicateurs || [])[0] && p.indicateurs[0].valeurInitiale === 42.4) || d.propositions[0]; // id régénéré au stockage : on retrouve par valeur
    const rep42 = M.repere620(p42);
    // rejouer le fixture standard : IA-1 a valeurInitiale 99.1 présente dans DOC2
    window.routeGemini = async () => { window.__calls++; return { result: respGen, model: 'm' }; };
    return window.__EAP610.genererPropositions610(true).then(() => {
      const d2 = E.objLoad600('employee');
      const p1 = d2.propositions.find(p => (p.indicateurs || [])[0] && p.indicateurs[0].valeurInitiale === 99.1);
      const rep1 = M.repere620(p1);
      // libellés directs pour les 3 sources
      const mk = src => M.repere620({ indicateurs: [{ valeurInitiale: 10, valeurInitialeSource: src, cible: 20, unite: 'heures', sens: 'hausse' }], echeance: '2027-12-31' });
      return {
        calls: window.__calls,
        src42: p42.indicateurs[0].valeurInitialeSource, rep42,
        src1: p1 && p1.indicateurs[0].valeurInitialeSource, rep1,
        docu: mk('documentee'), saisie: mk('saisie_manuelle'), conf: mk('a_confirmer'),
      };
    });
  }, RESP_GEN);
  console.log('VAL630', JSON.stringify(r));
  expect(r.calls).toBe(2); // 2 générations stubées, 0 appel réel
  expect(r.src42).toBe('a_confirmer'); // absente des sources -> jamais présentée comme connue
  expect(r.rep42).toContain('valeur de départ à confirmer');
  expect(r.rep42).not.toMatch(/écart|progression|ambitieuse/); // JAMAIS d'écart/ambition sur référence non vérifiée
  expect(r.rep42).toContain('cible proposée : 90 %');
  expect(r.src1).toBe('documentee'); // 99,1 % présente dans DOC2
  expect(r.rep1).toContain('dernière valeur connue (documentée) : 99.1 %');
  expect(r.rep1).toContain('progression de +0,4 points de pourcentage');
  expect(r.docu).toContain('dernière valeur connue (documentée) : 10 heures');
  expect(r.docu).toContain('écart : +10 heures');
  expect(r.saisie).toContain('valeur de référence (saisie) : 10 heures'); // saisie manuelle = source distincte, écart autorisé
  expect(r.saisie).toContain('écart : +10 heures');
  expect(r.conf).toContain('valeur de départ à confirmer');
  expect(r.conf).not.toMatch(/écart|ambitieuse/);
});

// ---------- n°197 : compMigrerLegacy611 — idsAvant mémorisés AVANT modification ; relecture corrompue = échec + original CONSERVÉ ; réexécution idempotente ----------
test('v7.1.0 n°197 — migration GPEC : évaluations préexistantes mémorisées avant ajout (idsAvant) ; contrôle d’intégrité réel (relecture corrompue => rien supprimé) ; campagne/éval validée préservées ; réexécution sans doublon', async ({ page }) => {
  const r = await page.evaluate(() => {
    const LEGACY = 'assitrh_autoeval501', ARCH = 'eap_competences611_archive';
    localStorage.removeItem(LEGACY); localStorage.removeItem(ARCH);
    // état préexistant : campagne renseignée + évaluation déjà validée sur CPT-X
    const ref = refLoad611();
    ref.competences.push({ id: 'CPT-X', label: 'Comp fictive A', type: 'transverse', famille: 'test' });
    refSave611(ref);
    const ev = compLoad611();
    ev.campagne = 'Campagne 2026 fictive';
    ev.evaluations['CPT-X'] = { requis: 4, auto: 4, manager: null, cible: 4, justificatifs: ['fictif'], statutValidation: 'validee', historique: [{ campagne: 'Campagne 2026 fictive', niveau: 4, date: '2026-01-15', provenance: 'saisie' }] };
    compSave611(ev);
    localStorage.setItem(LEGACY, JSON.stringify({ comps: [{ nom: 'Comp fictive A', requis: 2, auto: 3 }, { nom: 'Comp fictive B', requis: 1, auto: 1 }] }));
    // 1re exécution : relecture corrompue de la NOUVELLE éval (CPT-LEG-2.auto lu à 99 au lieu de 1)
    const origCL = window.compLoad611;
    window.compLoad611 = function () {
      const e = origCL();
      if (e && e.evaluations && e.evaluations['CPT-LEG-2']) { const c = JSON.parse(JSON.stringify(e)); c.evaluations['CPT-LEG-2'].auto = 99; return c; }
      return e;
    };
    const ret1 = window.compMigrerLegacy611();
    const st1 = (document.getElementById('gpec-status611') || { textContent: '' }).textContent;
    const legacyApres1 = localStorage.getItem(LEGACY);
    const evApres1 = origCL();
    const cptX1 = evApres1.evaluations['CPT-X'];
    const leg2Apres1 = evApres1.evaluations['CPT-LEG-2'];
    window.compLoad611 = origCL;
    // 2e exécution : relecture normale -> succès, réversible
    const ret2 = window.compMigrerLegacy611();
    const st2 = (document.getElementById('gpec-status611') || { textContent: '' }).textContent;
    const legacyApres2 = localStorage.getItem(LEGACY);
    const arch = JSON.parse(localStorage.getItem(ARCH) || 'null');
    const evApres2 = origCL();
    const cptX2 = evApres2.evaluations['CPT-X'];
    const ref2 = refLoad611();
    return {
      ret1, st1, legacyApres1: !!legacyApres1, cptX1: cptX1 && { requis: cptX1.requis, statut: cptX1.statutValidation, camp: evApres1.campagne },
      leg2: leg2Apres1 && { auto: leg2Apres1.auto, statut: leg2Apres1.statutValidation },
      ret2, st2, legacyApres2: legacyApres2 === null, archComps: arch && arch.comps.length,
      cptX2: cptX2 && { requis: cptX2.requis, statut: cptX2.statutValidation, camp: evApres2.campagne },
      nbEval: Object.keys(evApres2.evaluations || {}).length,
      refB: ref2.competences.some(c => c.label === 'Comp fictive B'),
    };
  });
  console.log('MIG630', JSON.stringify(r));
  expect(r.ret1).toBe(false);                       // contrôle d'intégrité réel : relecture corrompue => échec
  expect(r.st1).toMatch(/intégrité/i);
  expect(r.legacyApres1).toBe(true);               // l'original N'est PAS supprimé
  expect(r.cptX1).toMatchObject({ requis: 4, statut: 'validee', camp: 'Campagne 2026 fictive' }); // éval préexistante + métadonnées JAMAIS écrasées
  expect(r.leg2).toMatchObject({ auto: 1, statut: 'a_valider' }); // la nouvelle éval a bien été écrite avec les bonnes valeurs
  expect(r.ret2).toBe(true);                       // réexécution idempotente : succès
  expect(r.legacyApres2).toBe(true);               // original supprimé UNIQUEMENT après validation complète (archive incluse)
  expect(r.archComps).toBe(2);                     // archive réversible écrite et relue
  expect(r.cptX2).toMatchObject({ requis: 4, statut: 'validee', camp: 'Campagne 2026 fictive' }); // toujours intacte (idsAvant)
  expect(r.nbEval).toBe(2);                        // aucun doublon
  expect(r.refB).toBe(true);
  expect(r.st2).toMatch(/déjà présentes/);
});

// ---------- n°198 : régénérations — dédoublonnage, protection, historique des écartées, message sans fuite technique ----------
test('v7.1.0 n°198 — régénération : 0 accumulation (doublons ignorés), écarter => historique replié, proposition réapparue en active sans doublon, message sans hash/cache', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  const g1 = await genStub(page);
  const r = await page.evaluate(async (resp) => {
    const E = window.__EAP600;
    const d1 = E.objLoad600('employee');
    const nb1 = d1.propositions.length;
    // écarter la 2e proposition via le bouton de la carte
    const pDrop = d1.propositions[1];
    const card = document.querySelector('#proplist610 .card600[data-id="' + pDrop.id + '"]');
    card.querySelector('button[data-act="drop"]').click();
    const d2 = E.objLoad600('employee');
    const dropped = d2.propositions.find(p => p.id === pDrop.id);
    const cardsApresDrop = document.querySelectorAll('#proplist610 .card600').length;
    const hist = document.querySelector('#proplist610 details.histprops630');
    const histTxt = hist ? hist.textContent : '';
    // régénération forcée (mêmes params, même réponse stubée)
    await window.__EAP610.genererPropositions610(true);
    const d3 = E.objLoad600('employee');
    const gen = d3.generations[d3.generations.length - 1];
    const st = document.getElementById('gen-status610').textContent;
    return {
      calls: window.__calls, nb1, droppedStatut: dropped.statut,
      cardsApresDrop, histPresent: !!hist, histTxt: histTxt.slice(0, 120),
      nb3: d3.propositions.length, doublons: gen.doublons, ajoutes: gen.nbPropositions, rejetes: gen.rejetes,
      cards3: document.querySelectorAll('#proplist610 .card600').length,
      histApres: (document.querySelector('#proplist610 details.histprops630') || { textContent: '' }).textContent.slice(0, 80),
      st,
    };
  }, RESP_GEN);
  console.log('REGEN630', JSON.stringify(r));
  expect(g1.calls).toBe(1);
  expect(r.nb1).toBe(4);
  expect(r.droppedStatut).toBe('ecartee');
  expect(r.cardsApresDrop).toBe(3);          // l'écartée sort des cartes actives
  expect(r.histPresent).toBe(true);          // ... et rejoint l'historique replié
  expect(r.histTxt).toMatch(/Historique des propositions écartées \(1\)/);
  expect(r.calls).toBe(2);                   // une seule régénération = 1 appel
  expect(r.doublons).toBe(3);                // les 3 identiques déjà actives sont ignorées
  expect(r.ajoutes).toBe(1);                 // seule la jumelle de l'écartée revient (active)
  expect(r.nb3).toBe(5);                     // 4 + 1 : aucune accumulation d'actives identiques
  expect(r.cards3).toBe(4);
  expect(r.histApres).toMatch(/écartées \(1\)/); // l'historique ne grossit pas
  expect(r.st).not.toMatch(/paramsHash|[0-9a-f]{10}/i); // aucun message technique (hash/cache) visible
});

// ---------- n°199 : plan annuel — synthèse auto des confirmés, tri par échéance, re-confirmation après modification, 0 appel IA ----------
test('v7.1.0 n°199 — plan annuel : objectifs confirmés uniquement, triés par échéance, ids réutilisés ; modif post-confirmation => exclu ; re-confirmation => réintégré ; 0 appel IA', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, M = window.__EAP620, P = window.__EAP630;
    const d0 = E.objLoad600('employee');
    const id1 = d0.propositions.find(p => p.intitule.includes('disponibilité')).id;   // échéance 2027-12-31
    const id3 = d0.propositions.find(p => p.intitule.includes('polyvalence')).id;    // échéance 2027-06-30
    const ok1 = M.atelierConfirm620(id1);
    const ok3 = M.atelierConfirm620(id3);
    const plan1 = P.planObjectifs630().map(p => ({ id: p.id, ech: p.echeance }));
    // ouverture du plan via le bouton unique
    document.getElementById('plan-view630').click();
    const el = document.getElementById('planannuel630');
    const cards = [...el.querySelectorAll('.plan-card630')].map(c => c.getAttribute('data-id'));
    const btnTxt = document.getElementById('plan-view630').textContent;
    const card0txt = el.querySelector('.plan-card630') ? el.querySelector('.plan-card630').textContent : '';
    // modification d'un objectif confirmé => re-confirmation requise
    const card3 = document.querySelector('#proplist610 .card600[data-id="' + id3 + '"]');
    card3.querySelector('button[data-act="edit"]').click();
    const card3e = document.querySelector('#proplist610 .card600[data-id="' + id3 + '"]');
    card3e.querySelector('[data-f="intitule"]').value = 'Objectif polyvalence modifié manuellement (fictif)';
    const callsAvant = window.__calls;
    card3e.querySelector('button[data-act="save"]').click();
    const d1 = E.objLoad600('employee');
    const p3mod = d1.propositions.find(p => p.id === id3);
    const plan2 = P.planObjectifs630().map(p => p.id);
    // re-confirmation => réintégré
    M.atelierConfirm620(id3);
    const plan3 = P.planObjectifs630().map(p => p.id);
    return {
      ok1, ok3, plan1, hidden: el.hidden, cards, btnTxt, card0txt: card0txt.slice(0, 300),
      callsApresModif: window.__calls, callsAvant,
      statut3: p3mod.statut, aReconfirmer: p3mod.aReconfirmer, plan2, plan3,
    };
  });
  console.log('PLAN630', JSON.stringify(r));
  expect(r.ok1 && r.ok3).toBe(true);
  expect(r.plan1.length).toBe(2);
  expect(r.plan1[0].ech).toBe('2027-06-30');  // tri par échéance croissante
  expect(r.plan1[1].ech).toBe('2027-12-31');
  expect(r.hidden).toBe(false);
  expect(r.cards.length).toBe(2);
  expect(r.cards[0]).toBe(r.plan1[0].id);     // ids existants réutilisés, aucun doublon
  expect(r.btnTxt).toContain('Mon plan annuel (2)');
  expect(r.card0txt).toMatch(/Résultat attendu/);
  expect(r.card0txt).toMatch(/Indicateur/);
  expect(r.card0txt).toMatch(/Échéance/);
  expect(r.callsApresModif).toBe(r.callsAvant); // 0 appel IA pour modifier/reconfirmer
  expect(r.statut3).toBe('editee');
  expect(r.aReconfirmer).toBe(true);
  expect(r.plan2).toEqual([r.plan1[1].id]);    // exclu du plan tant que non reconfirmé
  expect(r.plan3.length).toBe(2);              // réintégré après re-confirmation
});

// ---------- n°200 : moyens de développement (devMoyens) — facultatifs, persistés, 0 appel IA ----------
test('v7.1.0 n°200 — plan annuel : moyens de développement facultatifs (formation/accompagnement/mise en pratique/immersion/autre) persistés dans p.devMoyens, 0 appel IA', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, M = window.__EAP620, P = window.__EAP630;
    const d0 = E.objLoad600('employee');
    const id1 = d0.propositions.find(p => p.intitule.includes('disponibilité')).id;
    M.atelierConfirm620(id1);
    document.getElementById('plan-view630').click();
    const card = document.querySelector('#planannuel630 .plan-card630[data-id="' + id1 + '"]');
    const cb = card.querySelector('input[data-dev="formation"]');
    const autre = card.querySelector('input[data-dev="autre"]');
    const detailsPresent = !!card.querySelector('details');
    const callsAvant = window.__calls;
    cb.checked = true; cb.dispatchEvent(new Event('change', { bubbles: true }));
    autre.value = 'Accompagnement par un référent fictif'; autre.dispatchEvent(new Event('input', { bubbles: true }));
    const d1 = E.objLoad600('employee');
    const p1 = d1.propositions.find(p => p.id === id1);
    // re-rendu : persistance
    P.renderPlan630();
    const card2 = document.querySelector('#planannuel630 .plan-card630[data-id="' + id1 + '"]');
    const cb2 = card2.querySelector('input[data-dev="formation"]');
    const autre2 = card2.querySelector('input[data-dev="autre"]');
    return {
      detailsPresent, dev: p1.devMoyens, calls: window.__calls, callsAvant,
      cb2checked: cb2.checked, autre2val: autre2.value,
    };
  });
  console.log('DEV630', JSON.stringify(r));
  expect(r.detailsPresent).toBe(true); // zone facultative repliable
  expect(r.dev).toMatchObject({ formation: true, autre: 'Accompagnement par un référent fictif' });
  expect(r.calls).toBe(r.callsAvant); // 0 appel IA
  expect(r.cb2checked).toBe(true);
  expect(r.autre2val).toBe('Accompagnement par un référent fictif');
});

// ---------- n°201 : export annuel A4/PDF — moteur popup+print, confirmés uniquement, annexe facultative, 0 appel IA ----------
test('v7.1.0 n°201 — export annuel : HTML A4 (confirmés seuls, mention « pas un engagement RH officiel », 0 appel IA), annexe off par défaut / on facultative, popup + impression auto', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  const r = await page.evaluate(async (resp) => {
    const E = window.__EAP600, M = window.__EAP620, P = window.__EAP630;
    window.__calls = 0;
    window.routeGemini = async () => { window.__calls++; return { result: resp, model: 'm' }; };
    await window.__EAP610.genererPropositions610(true);
    const d0 = E.objLoad600('employee');
    const id1 = d0.propositions.find(p => p.intitule.includes('disponibilité')).id;
    const id3 = d0.propositions.find(p => p.intitule.includes('polyvalence')).id;
    const id2 = d0.propositions.find(p => p.intitule.includes('indicateur chiffré')).id;
    M.atelierConfirm620(id1); M.atelierConfirm620(id3);
    // écarter la 3e pour vérifier qu'elle n'est JAMAIS exportée
    const card2 = document.querySelector('#proplist610 .card600[data-id="' + id2 + '"]');
    card2.querySelector('button[data-act="drop"]').click();
    const titreEcartee = E.objLoad600('employee').propositions.find(p => p.id === id2).intitule;
    // stub window.open pour capturer le popup d'export
    window.__pop = null;
    window.open = function () {
      const rec = { html: '', prints: 0, closed: false };
      const mk = () => ({ style: {}, children: [], append(...c) { this.children.push(...c); }, prepend(...c) { this.children.unshift(...c); } });
      rec.document = { open() {}, write(h) { rec.html += h; }, close() {}, createElement: () => mk(), body: mk() };
      rec.print = () => { rec.prints++; };
      rec.focus = () => {};
      window.__pop = rec;
      return rec;
    };
    // 1) export sans objectif confirmé serait bloqué ; ici 2 confirmés -> OK
    const htmlOff = P.planExportHtml630(false);
    const htmlOn = P.planExportHtml630(true);
    P.planExport630(); // popup + impression auto
    await new Promise(res => setTimeout(res, 500));
    return {
      calls: window.__calls,
      htmlOff: { len: htmlOff.length, titre: htmlOff.includes('Poursuivre la hausse de disponibilité'), poly: htmlOff.includes('polyvalence'), ecartee: htmlOff.includes(titreEcartee), annexe: /Annexe/.test(htmlOff), engagement: /pas un engagement RH officiel/.test(htmlOff), a4: /@page\{size:A4/.test(htmlOff), table: /<table>/.test(htmlOff), indicateur: htmlOff.includes('Indicateur'), doc: /DOC1/.test(htmlOff), zeroIA: /0 appel IA/.test(htmlOff) },
      htmlOn: { annexe: /Annexe — sources/.test(htmlOn), doc: /DOC1/.test(htmlOn), extrait: /«/.test(htmlOn) },
      pop: window.__pop ? { len: window.__pop.html.length, prints: window.__pop.prints, titre: window.__pop.html.includes('Plan d’action annuel') } : null,
      annexeDefault: document.getElementById('plan-annexe630').checked,
    };
  }, RESP_GEN);
  console.log('EXP630', JSON.stringify(r));
  expect(r.calls).toBe(1); // la seule IA = la génération stubée ; l'export = 0 appel
  expect(r.htmlOff.len).toBeGreaterThan(2000);
  expect(r.htmlOff.titre).toBe(true);   // objectif confirmé présent
  expect(r.htmlOff.poly).toBe(true);
  expect(r.htmlOff.ecartee).toBe(false); // jamais de proposition écartée
  expect(r.htmlOff.annexe).toBe(false);  // annexe OFF par défaut
  expect(r.htmlOff.engagement).toBe(true); // « pas un engagement RH officiel »
  expect(r.htmlOff.a4 && r.htmlOff.table && r.htmlOff.indicateur).toBe(true);
  expect(r.htmlOff.zeroIA).toBe(true);
  expect(r.htmlOff.doc).toBe(false);     // pas de source en clair sans annexe
  expect(r.htmlOn.annexe && r.htmlOn.doc && r.htmlOn.extrait).toBe(true); // annexe facultative : sources vérifiées + extraits
  expect(r.annexeDefault).toBe(false);
  expect(r.pop).not.toBeNull();
  expect(r.pop.len).toBeGreaterThan(2000);
  expect(r.pop.titre).toBe(true);
  expect(r.pop.prints).toBeGreaterThanOrEqual(1); // impression auto (PDF enregistrable)
});

// ---------- n°202 : mobile 390 px + clavier + charge visuelle maintenue ----------
test('v7.1.0 n°202 — mobile 390 px : 0 débordement horizontal (cartes + plan ouvert), boutons plan atteignables au clavier, commandes visibles maintenues (≤ 24), replis fermés par défaut', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 390, height: 844 });
  await pushDocs(page);
  await setKey(page);
  await page.locator('.tabs [data-tab="analyser"]').click();
  await page.waitForTimeout(300);
  await genStub(page);
  await page.evaluate(() => {
    switchTab('analyser');
    const d0 = window.__EAP600.objLoad600('employee');
    window.__EAP620.atelierConfirm620(d0.propositions[0].id);
    window.__EAP620.atelierConfirm620(d0.propositions[2].id);
    document.getElementById('plan-view630').click(); // ouvrir le plan
  });
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => {
    const vis = e => e.getClientRects().length > 0 && !e.hidden;
    const ctrls = [...document.querySelectorAll('#sec-gen610 button, #sec-gen610 input, #sec-gen610 select, #sec-gen610 textarea, #sec-gen610 summary')].filter(vis);
    const bv = document.getElementById('plan-view630');
    const be = document.getElementById('plan-export630');
    bv.focus();
    const focusBv = document.activeElement === bv;
    be.focus();
    const focusBe = document.activeElement === be;
    return {
      sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
      visibles: ctrls.length,
      planOuvert: !document.getElementById('planannuel630').hidden,
      planCards: document.querySelectorAll('#planannuel630 .plan-card630').length,
      replisPlanOuverts: [...document.querySelectorAll('#planannuel630 details')].filter(d => d.open).length,
      focusBv, focusBe,
      histReplie: (() => { const h = document.querySelector('#proplist610 details.histprops630'); return !h || !h.open; })(),
    };
  });
  // parcours clavier : Tab depuis le bouton plan doit atteindre une commande du plan
  let atteintPlan = false;
  for (let i = 0; i < 30 && !atteintPlan; i++) {
    await page.keyboard.press('Tab');
    atteintPlan = await page.evaluate(() => !!(document.activeElement && document.activeElement.closest && document.activeElement.closest('#planannuel630, #sec-gen610')));
  }
  console.log('MOB630', JSON.stringify({ ...r, clavier: atteintPlan }));
  expect(r.sw).toBeLessThanOrEqual(r.cw + 1); // 0 débordement horizontal à 390 px, plan ouvert
  expect(r.planOuvert).toBe(true);
  expect(r.planCards).toBe(2);
  expect(r.replisPlanOuverts).toBe(0); // informations complémentaires repliées par défaut
  expect(r.visibles).toBeLessThanOrEqual(25); // charge visuelle maintenue (v6.2.1 : 17 ; v7.1.0 : +1 bouton bilan, select/export dans le panneau replié)
  expect(r.focusBv && r.focusBe).toBe(true);  // boutons plan focusables au clavier
  expect(atteintPlan).toBe(true);
  expect(r.histReplie).toBe(true);
});

// ---------- n°203 : isolation par exercice — plan + export filtrés sur l'exercice sélectionné, refresh au changement, historiques préservés ----------
test('v7.1.0 n°203 — plan annuel isolé par exercice (2026/2027/2028) : filtre, mise à jour au changement d’exercice, store intact, export filtré', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, P = window.__EAP630;
    // 3 objectifs confirmés fictifs, exercices 2026/2027/2028
    const mk = (ex, titre) => ({ id: 'P' + ex, intitule: titre, description: 'desc fictive', strategie: 'continuite', exerciceCible: ex, justification: 'j', justifications: [], indicateurs: [{ type: 'resultat', libelle: 'Taux fictif ' + ex, unite: '%', cible: 90 }], echeance: ex + '-12-31', jalons: [], moyens: '', statut: 'validee_manuellement', conservee: true, aReconfirmer: false, dateValidation: '2026-12-01', engagement: false, iaOriginal: null, historiqueModifs: [], competences: [] });
    const d = E.objLoad600('employee');
    d.propositions = [mk(2026, 'Objectif fictif exercice 2026'), mk(2027, 'Objectif fictif exercice 2027'), mk(2028, 'Objectif fictif exercice 2028')];
    E.objSave600(d);
    const setEx = (ex) => { const el = document.getElementById('gen-exercice610'); el.value = String(ex); el.dispatchEvent(new Event('input')); el.dispatchEvent(new Event('change')); };
    const planTitres = () => P.planObjectifs630().map(p => p.intitule);
    setEx(2027);
    const p2027 = planTitres();
    document.getElementById('plan-view630').click(); // ouvrir
    const ui2027 = [...document.querySelectorAll('#planannuel630 .plan-card630 h3')].map(h => h.textContent);
    const btn2027 = document.getElementById('plan-view630').textContent;
    setEx(2026); // changement d'exercice → plan réactualisé
    const p2026 = planTitres();
    const ui2026 = [...document.querySelectorAll('#planannuel630 .plan-card630 h3')].map(h => h.textContent);
    const btn2026 = document.getElementById('plan-view630').textContent;
    setEx(2028);
    const p2028 = planTitres();
    const html = P.planExportHtml630(false);
    const nbStore = E.objLoad600('employee').propositions.length;
    return { p2027, ui2027, btn2027, p2026, ui2026, btn2026, p2028, nbStore, exporte2028: html.includes('Objectif fictif exercice 2028'), exporte2026: html.includes('Objectif fictif exercice 2026'), exporte2027: html.includes('Objectif fictif exercice 2027') };
  });
  console.log('EX630', JSON.stringify(r));
  expect(r.p2027).toEqual(['Objectif fictif exercice 2027']);
  expect(r.ui2027.some(t => t.includes('2027'))).toBe(true);
  expect(r.btn2027).toContain('(1)');
  expect(r.p2026).toEqual(['Objectif fictif exercice 2026']);
  expect(r.ui2026.some(t => t.includes('2026'))).toBe(true);   // plan réactualisé au changement d'exercice
  expect(r.btn2026).toContain('(1)');
  expect(r.p2028).toEqual(['Objectif fictif exercice 2028']);
  expect(r.nbStore).toBe(3);                                     // historiques préservés dans le store
  expect(r.exporte2028).toBe(true);                              // export filtré sur l'exercice courant (2028)
  expect(r.exporte2026).toBe(false);
  expect(r.exporte2027).toBe(false);
});

// ---------- n°204 : la clé de dédoublonnage inclut l'exercice ----------
test('v7.1.0 n°204 — dédoublonnage : même intitulé/cible mais exercice différent = PAS un doublon', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  const r = await page.evaluate(async (resp) => {
    const E = window.__EAP600;
    // prop déjà en stock : même intitulé/cible/échéance que IA-1 mais exercice 2026
    const d0 = E.objLoad600('employee');
    const ia1 = JSON.parse(resp).propositions[0];
    d0.propositions = [{ id: 'P2026', intitule: ia1.intitule, description: 'x', strategie: ia1.strategie, exerciceCible: 2026, justification: 'j', justifications: [], indicateurs: ia1.indicateurs, echeance: ia1.echeance, jalons: [], moyens: '', statut: 'proposee' }];
    E.objSave600(d0);
    window.__calls = 0;
    window.routeGemini = async () => { window.__calls++; return { result: resp, model: 'm' }; };
    await window.__EAP610.genererPropositions610(true); // params.exercice = 2026 par défaut... on force 2027
    return { calls: window.__calls };
  }, RESP_GEN);
  // refaire proprement avec exercice 2027 forcé
  const r2 = await page.evaluate(async (resp) => {
    const E = window.__EAP600;
    const d0 = E.objLoad600('employee');
    d0.propositions = []; // repartir à zéro
    const ia1 = JSON.parse(resp).propositions[0];
    d0.propositions = [{ id: 'P2026', intitule: ia1.intitule, description: 'x', strategie: ia1.strategie, exerciceCible: 2026, justification: 'j', justifications: [], indicateurs: ia1.indicateurs, echeance: ia1.echeance, jalons: [], moyens: '', statut: 'proposee' }];
    E.objSave600(d0);
    const el = document.getElementById('gen-exercice610'); el.value = '2027'; el.dispatchEvent(new Event('input')); el.dispatchEvent(new Event('change'));
    window.__calls = 0;
    window.routeGemini = async () => { window.__calls++; return { result: resp, model: 'm' }; };
    await window.__EAP610.genererPropositions610(true); // génère des props exercice 2027
    const d = E.objLoad600('employee');
    const gen = d.generations[d.generations.length - 1];
    const ia1bis = d.propositions.filter(p => p.intitule === ia1.intitule);
    return { doublons: gen.doublons, ajoutes: gen.nbPropositions, nbMemeIntitule: ia1bis.length, exs: ia1bis.map(p => p.exerciceCible) };
  }, RESP_GEN);
  console.log('DEDUP630', JSON.stringify({ r, r2 }));
  expect(r2.doublons).toBe(0);          // aucune active 2027 préexistante : la prop 2027 est ajoutée malgré l'intitulé identique (exercice dans la clé)
  expect(r2.nbMemeIntitule).toBe(2);
  expect(r2.ajoutes).toBe(4);    // la prop 2026 + la prop 2027 coexistent (exercice dans la clé)
  expect(r2.exs.sort()).toEqual([2026, 2027]);
});

// ---------- n°205 : indicateurs multiples restitués (plan + export) ----------
test('v7.1.0 n°205 — un objectif à 2 indicateurs : plan et export restituent les DEUX (sans multiplier les cartes)', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  const RESP = JSON.stringify({ propositions: [
    { id: 'PMULTI', intitule: 'Objectif fictif à deux indicateurs', description: 'desc fictive', famille: 'production', strategie: 'continuite', exerciceCible: new Date().getFullYear(), justification: 'Justification fictive documentée.', justifications: [{ doc: 'DOC1', extrait: 'objectif disponibilité cible 98 %' }],
      indicateurs: [
        { type: 'resultat', libelle: 'Taux de disponibilité fictif A', unite: '%', valeurInitiale: 98.2, cible: 99, sens: 'hausse' },
        { type: 'resultat', libelle: 'Nombre de pannes fictif B', unite: 'u', cible: 3, sens: 'baisse' }
      ], echeance: (new Date().getFullYear()) + '-12-31', jalons: [], moyens: '', dependances: '', risques: [], aConfirmer: [], variantes: [] }
  ] });
  await genStub(page, RESP);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, M = window.__EAP620, P = window.__EAP630;
    const d = E.objLoad600('employee');
    const p = d.propositions[0];
    M.atelierConfirm620(p.id);
    document.getElementById('plan-view630').click();
    const card = document.querySelector('#planannuel630 .plan-card630');
    const html = P.planExportHtml630(false);
    return {
      srcA: p.indicateurs[0].valeurInitialeSource,
      cardTxt: card ? card.textContent : '',
      nbCards: document.querySelectorAll('#planannuel630 .plan-card630').length,
      htmlA: html.includes('Taux de disponibilité fictif A'), htmlB: html.includes('Nombre de pannes fictif B'),
      htmlCible99: html.includes('99'), htmlCible3: html.includes('>3') || html.includes(' 3'),
    };
  });
  console.log('MULTI630', JSON.stringify(r));
  expect(r.srcA).toBe('documentee'); // 98,2 dans DOC1 + lien indicateur (disponibilité) + unité % + année 2025 ≤ exercice
  expect(r.nbCards).toBe(1);          // une seule carte
  expect(r.cardTxt).toContain('Taux de disponibilité fictif A');
  expect(r.cardTxt).toContain('Nombre de pannes fictif B');
  expect(r.cardTxt).toContain('dernière valeur connue (documentée) : 98.2 %');
  expect(r.htmlA && r.htmlB).toBe(true); // les 2 indicateurs dans l'export
});

// ---------- n°206 : valeurInitialeSource stricte — valeur seule dans un doc sans lien indicateur = à confirmer ; legacy sans source = à confirmer ----------
test('v7.1.0 n°206 — valeurInitiale : lien indicateur/unité/exercice requis ; legacy sans source explicite jamais assimilée à une saisie', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  const RESP = JSON.stringify({ propositions: [
    { id: 'PNOLINK', intitule: 'Objectif fictif sans lien indicateur', description: 'desc fictive', famille: 'production', strategie: 'continuite', exerciceCible: new Date().getFullYear(), justification: 'Justification fictive.', justifications: [{ doc: 'DOC1', extrait: 'objectif disponibilité cible 98 %' }],
      indicateurs: [{ type: 'resultat', libelle: 'Métrique alpha bêta qqq', unite: '%', valeurInitiale: 98.2, cible: 99 }], echeance: (new Date().getFullYear()) + '-12-31', jalons: [], moyens: '', statut: 'proposee' }
  ] });
  await genStub(page, RESP);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, M = window.__EAP620;
    const d = E.objLoad600('employee');
    const p = d.propositions[0];
    const repSansLien = M.repere620(p);
    // legacy : valeurInitiale présente mais AUCUNE source explicite
    const pLeg = { id: 'PLEG', intitule: 'Legacy fictif', indicateurs: [{ libelle: 'Taux fictif', unite: '%', valeurInitiale: 99.1, cible: 99.5, sens: 'hausse' }], echeance: '2027-12-31' };
    const repLegacy = M.repere620(pLeg);
    const repLegacyMigre = M.repere620({ ...pLeg, indicateurs: [{ ...pLeg.indicateurs[0], valeurInitialeSource: 'a_confirmer' }] });
    return { src: p.indicateurs[0].valeurInitialeSource, repSansLien, repLegacy, repLegacyMigre };
  });
  console.log('SRC630', JSON.stringify(r));
  expect(r.src).toBe('a_confirmer'); // 98,2 est dans DOC1 mais AUCUN token du libellé n'y figure → pas documentée
  expect(r.repSansLien).toContain('valeur de départ à confirmer');
  expect(r.repSansLien).not.toMatch(/écart|progression|ambitieuse/); // aucune progression sur référence incertaine
  expect(r.repLegacy).toContain('valeur de départ à confirmer');    // source absente = à confirmer
  expect(r.repLegacy).not.toMatch(/dernière valeur connue|valeur de référence \(saisie\)/);
  expect(r.repLegacyMigre).toContain('valeur de départ à confirmer');
});

// ---------- n°207 : annexe export — validation positive (verifie===true), statut absent = PAS une source ----------
test('v7.1.0 n°207 — export : annexe n’inclut que les justifications verifie===true (statut absent exclu)', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, M = window.__EAP620, P = window.__EAP630;
    const d = E.objLoad600('employee');
    d.propositions = [{ id: 'PA', intitule: 'Objectif fictif annexe', description: 'd', strategie: 'continuite', exerciceCible: new Date().getFullYear(), justification: 'j',
      justifications: [ { doc: 'DOC1', extrait: 'objectif disponibilité cible 98 %', verifie: true }, { doc: 'DOC2', extrait: 'constaté 99,1 %', /* verifie absent */ } ],
      indicateurs: [{ type: 'resultat', libelle: 'Taux fictif', unite: '%', cible: 99 }], echeance: (new Date().getFullYear()) + '-12-31', jalons: [], moyens: '', statut: 'validee_manuellement', conservee: true, aReconfirmer: false, competences: [] }];
    E.objSave600(d);
    const html = P.planExportHtml630(true);
    const annexe = html.slice(html.indexOf('Annexe'));
    return { hasDOC1: annexe.includes('DOC DOC1'), hasDOC2: annexe.includes('DOC DOC2'), hasAnnexe: /Annexe/.test(html) };
  });
  console.log('ANNEXE630', JSON.stringify(r));
  expect(r.hasAnnexe).toBe(true);
  expect(r.hasDOC1).toBe(true);
  expect(r.hasDOC2).toBe(false); // statut absent = PAS une source vérifiée
});

// ---------- n°208 : export — échappement guillemets (attributs), masquage identifiants, pagination 2/6/10 ----------
test('v7.1.0 n°208 — export/plan : guillemets échappés dans les attributs (pas d’injection), email masqué dans l’export, lignes insécables, pagination 2/6/10 objectifs', async ({ page }) => {
  test.setTimeout(180000);
  await pushDocs(page);
  await setKey(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, M = window.__EAP620, P = window.__EAP630;
    const annee = new Date().getFullYear();
    const mk = (i) => ({ id: 'PX' + i, intitule: 'Objectif fictif n°' + i, description: 'desc "avec guillemets" ' + i, strategie: 'continuite', exerciceCible: annee, justification: 'j', justifications: [], indicateurs: [{ type: 'resultat', libelle: 'Taux fictif ' + i, unite: '%', cible: 90 + i }], echeance: annee + '-12-31', jalons: [], moyens: 'moyen ' + i, statut: 'validee_manuellement', conservee: true, aReconfirmer: false, competences: [], devMoyens: { autre: 'Note "piège" <b> & mail fictif@exemple.fr' } });
    const d = E.objLoad600('employee');
    d.propositions = [mk(1), mk(2)];
    E.objSave600(d);
    // rendu plan : injection guillemets dans value="..."
    document.getElementById('plan-view630').click();
    const inp = document.querySelector('#planannuel630 input[data-dev="autre"]');
    const valOK = inp && inp.value === 'Note "piège" <b> & mail fictif@exemple.fr';
    const attrOK = inp && inp.outerHTML.includes('&quot;'); // la sérialisation ré-échappe " dans l'attribut (source HTML échappée)
    const noInj = !document.querySelector('#planannuel630').innerHTML.includes('"piège" <b>');
    const html2 = P.planExportHtml630(true);
    const rows = (n) => { const dd = E.objLoad600('employee'); dd.propositions = Array.from({ length: n }, (_, i) => mk(i + 1)); E.objSave600(dd); return (P.planExportHtml630(false).match(/<tr><td>\d+<\/td>/g) || []).length; };
    const r2 = rows(2), r6 = rows(6), r10 = rows(10);
    const html10 = P.planExportHtml630(false);
    return { valOK, attrOK, noInj, r2, r6, r10, escQuote: html2.includes('&quot;piège&quot;'), emailMasque: !html2.includes('fictif@exemple.fr'), pageBreak: html10.includes('page-break-inside:avoid') };
  });
  console.log('SEC630', JSON.stringify(r));
  expect(r.valOK).toBe(true);   // la valeur avec guillemets round-trip intacte (attribut non cassé)
  expect(r.attrOK).toBe(true);  // l'attribut contient &quot;
  expect(r.noInj).toBe(true);   // pas d'injection HTML dans le rendu
  expect(r.r2).toBe(2); expect(r.r6).toBe(6); expect(r.r10).toBe(10); // pagination : toutes les lignes présentes
  expect(r.pageBreak).toBe(true);
  expect(r.escQuote).toBe(true);       // guillemets échappés dans l'export
  expect(r.emailMasque).toBe(true);    // identifiant (email) masqué dans l'export
});

// ---------- n°209 : UX mobile — barre plan pleine largeur, annexe regroupée avec exporter, 0 débordement ----------
test('v7.1.0 n°209 — mobile 390 px : boutons plan non étroits (pleine largeur), case annexe dans le parcours d’export, 0 débordement plan ouvert', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 390, height: 844 });
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  await page.evaluate(() => {
    switchTab('analyser');
    const d0 = window.__EAP600.objLoad600('employee');
    window.__EAP620.atelierConfirm620(d0.propositions[0].id);
    document.getElementById('plan-view630').click();
  });
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => {
    const bv = document.getElementById('plan-view630'), be = document.getElementById('plan-export630'), ax = document.getElementById('plan-annexe630');
    return {
      wBv: Math.round(bv.getBoundingClientRect().width), wBe: Math.round(be.getBoundingClientRect().width),
      rowBe: be.parentElement.className, rowAx: ax.closest('label').parentElement.className, memeRow: be.parentElement === ax.closest('label').parentElement,
      sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
      hBv: Math.round(bv.getBoundingClientRect().height),
    };
  });
  console.log('MOB630B', JSON.stringify(r));
  expect(r.wBv).toBeGreaterThanOrEqual(Math.round(r.cw * 0.8)); // bouton large (≥ 80 % de 390 px), pas étroit
  expect(r.wBe).toBeGreaterThanOrEqual(Math.round(r.cw * 0.8));
  expect(r.hBv).toBeLessThanOrEqual(56); // pas de retour à la ligne excessif (1-2 lignes max)
  expect(r.memeRow).toBe(true);              // annexe regroupée avec le bouton exporter
  expect(r.rowBe).toContain('plan-export-bar630');
  expect(r.sw).toBeLessThanOrEqual(r.cw + 1); // 0 débordement
});
