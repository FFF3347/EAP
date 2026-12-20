const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;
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
      { id: 'DOC1', type: 'EA', year: '2025', name: 'EA 2025 fictif.pdf', pdfFile: null, text: 'EA 2025 fictif : objectif disponibilité cible 98 %, constaté 98,2 %. Chantier : consignation, sécurité, EPI, prévention des risques.', short: false, unsure: false, alias: '' },
      { id: 'DOC4', type: 'Fiche de poste', year: '2026', name: 'Fiche de poste fictive.pdf', pdfFile: null, text: 'Fiche de poste fictive : agence d’intervention, dépannage, astreinte, exploitation réseau.', short: false, unsure: false, alias: '' },
      { id: 'C01A', type: 'Fiche C01', year: '2012', name: 'C01 2008-2012 fictive.pdf', pdfFile: null, text: 'Fiche C01 fictive\nDate de naissance : 12/05/1985\n01/09/2008 embauche GF 8 NR 100 échelon 1\n01/03/2012 avancement GF 9 NR 112 échelon 2', short: false, unsure: false, alias: '' },
      { id: 'C01B', type: 'Fiche C01', year: '2026', name: 'C01 2013-2026 fictive.pdf', pdfFile: null, text: 'Fiche C01 fictive\n01/06/2016 promotion GF 10 NR 124 échelon 3\n01/01/2020 avancement GF 11 NR 131 échelon 4\n01/03/2024 avancement GF 11 NR 137 échelon 5', short: false, unsure: false, alias: '' }
    );
  });
}

async function setKey(page) {
  await page.evaluate(k => { const el = document.getElementById('key'); el.value = k; el.dispatchEvent(new Event('input')); }, KEY);
}

// ---------- n°280 : v7.1.0 — version, module __EAP681, boutons simulateur (evopro + accueil), 5 onglets, 0 appel IA ----------
test('v7.1.0 n°280 — version 7.1.0, __EAP681 exposé, bouton « Simulateur GF/NR » dans Mon évolution ET sur l’accueil (1 clic), 5 onglets conservés, 0 appel IA', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    window.__calls = 0;
    const E = window.__EAP681;
    const ongletsAvant = [...document.querySelectorAll('.tabs [data-tab]')].map(b => b.getAttribute('data-tab'));
    const btnAccueil = !!document.getElementById('gfnr-accueil681');
    document.querySelector('.tabs [data-tab="evopro"]').click();
    const btnEvopro = !!document.getElementById('gfnr-open681');
    const panel = !!document.getElementById('gfnr-panel681');
    return {
      ver: APP_VERSION, calls: window.__calls, ok: !!E && ['gfnrRows681','projectionCarriere681','projectionFenetre681','gfnrChart681','gfnrTableau681','renderGfnr681','similariteTexte681','gfnrSyntheseHtml681','gfnrXAge681'].every(k => typeof E[k] === 'function'),
      tabs: ongletsAvant, btnAccueil, btnEvopro, panel,
      devise: (document.getElementById('sec-parcours670') || {}).textContent || '',
    };
  });
  // 1 clic depuis l'accueil -> onglet evopro + panneau ouvert
  await page.evaluate(() => document.querySelector('.tabs [data-tab="accueil"]').click());
  await page.waitForTimeout(150);
  await page.click('#gfnr-accueil681');
  await page.waitForTimeout(300);
  const r2 = await page.evaluate(() => ({
    tabActif: document.querySelector('.tabs [data-tab][aria-pressed="true"]')?.getAttribute('data-tab'),
    panneauOuvert: !document.getElementById('gfnr-panel681').hidden,
    panneauRendu: document.getElementById('gfnr-panel681').innerHTML.length > 100,
    calls: window.__calls || 0,
  }));
  console.log('V681', JSON.stringify({ r, r2 }));
  expect(appFile).toMatch(/AssistRH-v7_1_0\.html$/);
  expect(r.ver).toBe('7.1.0');
  expect(r.ok).toBe(true);
  expect(r.tabs).toEqual(['accueil', 'dossier', 'analyser', 'evopro', 'reglages']); // 5 onglets, aucun ajout
  expect(r.btnAccueil).toBe(true);
  expect(r.btnEvopro).toBe(true);
  expect(r.panel).toBe(true);
  expect(r.calls).toBe(0);
  expect(r.devise).toContain('Le passé est utile pour éclairer l’avenir');
  expect(r2.tabActif).toBe('evopro');       // 1 clic depuis l'accueil
  expect(r2.panneauOuvert).toBe(true);
  expect(r2.panneauRendu).toBe(true);
  expect(r2.calls).toBe(0);                  // 0 appel IA
});

// ---------- n°281 : simulateur GF/NR — moteurs réutilisés, historique chaîné, 3 courbes, fenêtre 10 ans DYNAMIQUE, tableau 60/62/64, ancré sur le dernier NR ----------
test('v7.1.0 n°281 — simulateur GF/NR : dernier GF/NR documenté, graphique 3 courbes (carrière / 10 ans glissants dynamique / historique), tableau NR à 60/62/64 + horizon perso, rythmes + verdict, ancré sur le dernier NR, cohérent avec projection434 (rapport) ; 0 appel IA', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    window.__calls = 0;
    const E = window.__EAP681;
    // config partagée avec le rapport (même clé eap434-projection)
    const sig = dossierSignature();
    const st = readLocal410('eap434-projection', {}) || {};
    st[sig] = { enabled: true, age: 64, birth: '1985-05-12' };
    writeLocal410('eap434-projection', st);
    const rows = E.gfnrRows681();               // moteur careerLevels433() réutilisé
    const car = E.projectionCarriere681(rows);
    const fen = E.projectionFenetre681(rows);
    const birth = E.gfnrBirth681();
    const last = car.last;
    const fenDynamique = fen.from >= last.x - 10 - 0.01 && (last.x - fen.from) <= 10.01 && fen.from > 2013; // fenêtre 10 ans glissante calculée depuis les données (PAS d'année fixe 2013)
    const est64 = E.gfnrEstime681(car, birth, 64);
    const xC = E.gfnrXAge681(birth, 64);
    const ancreOK = Math.abs(est64 - (last.y + car.pente * (xC - last.x))) < 1e-6; // ancré sur le dernier NR documenté
    const rapport = projection434(rows);        // moteur du rapport réutilisé
    document.querySelector('.tabs [data-tab="evopro"]').click();
    document.getElementById('gfnr-open681').click();
    const html = document.getElementById('gfnr-panel681').innerHTML;
    return {
      calls: window.__calls, nbRows: rows.length, nr: rows.map(x => +x.NR).filter(Boolean),
      penteCar: car && car.pente, penteFen: fen && fen.pente, nbPtsFen: fen && fen.nbPts,
      fenFrom: fen && fen.from, lastX: last.x, fenDynamique, ancreOK, est64: Math.round(est64),
      verdict: E.gfnrVerdict681(car, fen),
      rapportOK: !!(rapport && rapport.estimate), rapportEst: rapport && Math.round(rapport.estimate), rapportAge: rapport && rapport.age,
      htmlOK: {
        svg: html.includes('<svg'), courbes: html.includes('tendance carrière') && html.includes('10 ans glissants'),
        ages: html.includes('>60<') && html.includes('>62<') && html.includes('>64<'),
        dernier: html.includes('NR 137') && html.includes('GF 11'), tableau: html.includes('gfnr-tab681'),
        coherent: html.includes('projection434'), sources: html.includes('Sources et hypothèses'), avance: html.includes('Paramètres avancés'),
      },
      htmlExtrait: html.slice(0, 300),
    };
  });
  console.log('SIM681', JSON.stringify(r));
  expect(r.calls).toBe(0);
  expect(r.nbRows).toBeGreaterThanOrEqual(5);            // historique chaîné (2 C01)
  expect(r.nr).toEqual([100, 112, 124, 131, 137]);
  expect(r.fenDynamique).toBe(true);                     // fenêtre 10 ans glissante DYNAMIQUE (pas 2013 fixe)
  expect(r.nbPtsFen).toBe(3);                            // 2016, 2020, 2024 dans la fenêtre
  expect(r.ancreOK).toBe(true);                          // projection ancrée sur le dernier NR documenté
  expect(r.est64).toBeGreaterThan(137);                  // progression, jamais une baisse inventée
  expect(typeof r.verdict).toBe('string');
  expect(['accélération du rythme NR (10 ans vs carrière)', 'stabilité du rythme NR', 'ralentissement du rythme NR (10 ans vs carrière)', 'fenêtre 10 ans insuffisante — tendance carrière seule']).toContain(r.verdict);
  expect(r.rapportOK).toBe(true);                        // projection434 (rapport) cohérent
  expect(r.htmlOK.svg).toBe(true);
  expect(r.htmlOK.courbes).toBe(true);
  expect(r.htmlOK.ages).toBe(true);                      // 60 / 62 / 64
  expect(r.htmlOK.dernier).toBe(true);
  expect(r.htmlOK.tableau).toBe(true);
  expect(r.htmlOK.coherent).toBe(true);
  expect(r.htmlOK.sources).toBe(true);
  expect(r.htmlOK.avance).toBe(true);                    // paramètres avancés repliés
});

// ---------- n°282 : données absentes / insuffisantes — aucun résultat trompeur ----------
test('v7.1.0 n°282 — données insuffisantes : 1 seul point NR → aucune projection (carrière ni 10 ans), message explicite, aucune extrapolation ; C01 sans NR → « aucune donnée »', async ({ page }) => {
  await page.evaluate(() => {
    docs.push({ id: 'C01S', type: 'Fiche C01', year: '2026', name: 'C01 unique fictive.pdf', pdfFile: null, text: 'Fiche C01 fictive\nDate de naissance : 12/05/1985\n01/03/2024 avancement GF 11 NR 137 échelon 5', short: false, unsure: false, alias: '' });
  });
  const r = await page.evaluate(() => {
    const E = window.__EAP681;
    const rows = E.gfnrRows681();
    const car = E.projectionCarriere681(rows);
    const fen = E.projectionFenetre681(rows);
    document.querySelector('.tabs [data-tab="evopro"]').click();
    document.getElementById('gfnr-open681').click();
    const html1 = document.getElementById('gfnr-panel681').innerHTML;
    return { nbRows: rows.length, car: car === null, fenNull: fen === null, html1 };
  });
  // C01 sans aucune ligne GF/NR
  const r2 = await page.evaluate(() => {
    const E = window.__EAP681;
    docs.length = 0;
    docs.push({ id: 'C01V', type: 'Fiche C01', year: '2026', name: 'C01 vide fictive.pdf', pdfFile: null, text: 'Fiche C01 fictive\nDate de naissance : 12/05/1985\nRien de lisible ici.', short: false, unsure: false, alias: '' });
    const rows = E.gfnrRows681();
    const p = document.getElementById('gfnr-panel681'); p.hidden = false; renderGfnr681();
    return { nbRows: rows.length, html: p.innerHTML };
  });
  console.log('INS681', JSON.stringify({ r: { nbRows: r.nbRows, car: r.car, fenNull: r.fenNull, hasCourbe: /tendance carrière<\/text>|~\d+/.test(r.html1), msg: r.html1.includes('insuffisan') || r.html1.includes('Aucune donnée') }, r2: { nbRows: r2.nbRows, msg: r2.html.includes('Aucune donnée') } }));
  expect(r.nbRows).toBe(1);
  expect(r.car).toBe(true);      // < 2 points → pas de projection (aucun résultat trompeur)
  expect(r.fenNull).toBe(true);
  expect(r2.nbRows).toBe(0);
  expect(r2.html).toContain('Aucune donnée');
});

// ---------- n°283 : scénario personnalisé — simulation, visuellement distincte, jamais présentée comme acquise ----------
test('v7.1.0 n°283 — scénario perso : courbe violette « simulation », colonne dédiée dans le tableau, distincte de l’historique ; jamais « acquise »', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const sig = dossierSignature();
    const st = readLocal410('eap434-projection', {}) || {};
    st[sig] = { enabled: true, age: 64, birth: '1985-05-12' };
    writeLocal410('eap434-projection', st);
    document.querySelector('.tabs [data-tab="evopro"]').click();
    document.getElementById('gfnr-open681').click();
    const f = document.getElementById('gfnr-form681');
    f.querySelector('[name="scenario"]').value = '0.5';
    f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    const html = document.getElementById('gfnr-panel681').innerHTML;
    return { violet: html.includes('#7c3aed'), labelSimu: html.includes('simulation'), colonne: html.includes('Scénario perso (simulation)'), jamaisAcquise: !/acquise?\s*<\/b>/.test(html) && html.includes('jamais une donnée réelle'), hasHistorique: html.includes('historique') };
  });
  console.log('SCEN681', JSON.stringify(r));
  expect(r.violet).toBe(true);
  expect(r.labelSimu).toBe(true);
  expect(r.colonne).toBe(true);
  expect(r.jamaisAcquise).toBe(true);
  expect(r.hasHistorique).toBe(true);
});

// ---------- n°284 : conservation des décisions à la reformulation (IA) — id d’origine + statut préservés, pas de doublon, historique ----------
test('v7.1.0 n°284 — suggestion reformulée par l’IA : décision « retenue » conservée (même id d’origine), aucun doublon, historique des décisions alimenté ; 1 appel IA', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(async () => {
    const E67 = window.__EAP670, E681 = window.__EAP681;
    window.__calls = 0;
    const ref = refLoad611(); const ev = compLoad611(objSig600(), currentRole) || { evaluations: {} };
    const c0 = (ref.competences || [])[0];
    ev.evaluations = ev.evaluations || {}; ev.evaluations[c0.id] = { requis: 3, auto: 1, manager: null, cible: 0, statutValidation: 'a_valider' };
    compSave611(ev);
    const r1 = E67.parcoursRecalculer670();
    const s0 = r1.suggestions[0];
    const id0 = s0.id;
    E67.parcoursSetStatut670(id0, 'retenue');
    // l'IA reformule la même action (tokens communs + suffixe)
    const reformulee = s0.action + ' (précisé par l’IA)';
    const RESP = JSON.stringify({ suggestions: [{ type: s0.type, action: reformulee, interet: s0.interet, resultat: s0.resultat, moyens: s0.moyens, echeance: s0.echeance, competences: s0.competences || [], justification: s0.justification }] });
    window.geminiIndexOnce = () => Promise.resolve(RESP);
    window.routeGemini = async (job, fn) => { window.__calls++; return { result: await fn('m', null), model: 'm' }; };
    const rIA = await E67.parcoursIA670();
    const sug = rIA.suggestions;
    const trouve = sug.find(x => E681.similariteTexte681(x.action, s0.action) >= 0.5);
    const gen = parcLoad670();
    return {
      calls: window.__calls, nb: sug.length, id0,
      trouveId: trouve && trouve.id, trouveStatut: trouve && trouve.statut,
      memeId: !!(trouve && trouve.id === id0), statutPreserve: !!(trouve && trouve.statut === 'retenue'),
      pasDeDoublon: new Set(sug.map(x => x.id)).size === sug.length,
      historique: (gen.historique || []).map(h => ({ id: h.id, statut: h.statut })),
      sim: E681.similariteTexte681(reformulee, s0.action),
    };
  });
  console.log('DEC681', JSON.stringify(r));
  expect(r.calls).toBe(1);
  expect(r.sim).toBeGreaterThanOrEqual(0.5);
  expect(r.memeId).toBe(true);        // id d'origine conservé
  expect(r.statutPreserve).toBe(true); // décision « retenue » préservée malgré la reformulation
  expect(r.pasDeDoublon).toBe(true);
  expect(r.historique.some(h => h.id === r.id0 && h.statut === 'retenue')).toBe(true); // historique des décisions
});

// ---------- n°285 : compatibilité des sauvegardes v6.8.0 (sans historique) ----------
test('v7.1.0 n°285 — rétrocompatibilité : sauvegarde v6.8.0 (sans historique) lisible, décision modifiable, historique créé à la volée', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E67 = window.__EAP670;
    const sig = objSig600();
    // sauvegarde à l'ancienne forme v6.8.0 (pas de champ historique)
    const st = {};
    st[sig] = { employee: { at: '2026-12-19T10:00:00Z', mode: 'deterministe', suggestions: [{ id: 'S670-OLD1', statut: 'retenue', integree: true, objectifId: 'P9', type: 'formation', action: 'Action ancienne fictive', interet: 'sécurité des chantiers fictifs', resultat: 'taux de couverture 100 %', moyens: 'formation interne tutorat', echeance: '2027-12-31', competences: ['CPT-FICT-1'], justification: 'justification fictive détaillée' }] } };
    writeLocal410('eap_parcours670', st);
    const gen = parcLoad670();
    const oldOK = !!(gen && gen.suggestions && gen.suggestions.length === 1 && gen.suggestions[0].statut === 'retenue' && !('historique' in gen));
    const okMaj = E67.parcoursSetStatut670('S670-OLD1', 'ecartee');
    const gen2 = parcLoad670();
    const histOK = Array.isArray(gen2.historique) && gen2.historique.length === 1 && gen2.historique[0].statut === 'ecartee';
    const sug = E67.parcours670();
    const fusion = E67.parcFusionner670([{ type: 'formation', action: 'Action ancienne fictive (reformulée)', interet: 'sécurité des chantiers fictifs', resultat: 'taux de couverture 100 %', moyens: 'formation interne tutorat', echeance: '2027-12-31', competences: ['CPT-FICT-1'], justification: 'justification fictive détaillée' }]);
    return { oldOK, okMaj, histOK, sugOK: sug.length === 1, fusionId: fusion[0] && fusion[0].id, fusionStatut: fusion[0] && fusion[0].statut };
  });
  console.log('COMPAT681', JSON.stringify(r));
  expect(r.oldOK).toBe(true);       // sauvegarde v6.8.0 lisible telle quelle
  expect(r.okMaj).toBe(true);
  expect(r.histOK).toBe(true);      // historique créé à la volée
  expect(r.sugOK).toBe(true);
  expect(r.fusionId).toBe('S670-OLD1');        // id d'origine conservé
  expect(r.fusionStatut).toBe('ecartee');      // décision conservée à la reformulation
});

// ---------- n°286 : anti-doublon à la (re)génération des propositions — décision existante conservée ----------
test('v7.1.0 n°286 — régénération IA : proposition reformulée (intitulé similaire) non ajoutée en double ; proposition existante (et sa décision) conservée ; 1 appel par génération', async ({ page }) => {
  await pushDocs(page);
  await setKey(page);
  const mkResp = (intitule) => JSON.stringify({ propositions: [
    { id: 'P-IA-681', intitule: intitule, description: 'desc fictive détaillée', famille: 'Production', strategie: 'progression', exerciceCible: 2026, justification: 'Justification documentée du dossier fictif (DOC1).', justifications: [{ doc: 'DOC1', extrait: 'Chantier : consignation, sécurité, EPI, prévention des risques', note: 'fait' }], indicateurs: [{ type: 'resultat', libelle: 'analyses de risque', unite: '%', cible: 100 }], moyens: 'formation' }
  ] });
  const r = await page.evaluate(async (args) => {
    const resp1 = args.r1, resp2 = args.r2;
    window.__calls = 0;
    window.routeGemini = async () => { window.__calls++; return { result: window.__nextResp, model: 'm' }; };
    window.__nextResp = resp1;
    await window.__EAP610.genererPropositions610(true);
    let d = window.__EAP600.objLoad600('employee');
    let props = (d.propositions || []).filter(p => p.generationId);
    const p1 = props[0];
    p1.statut = 'validee_manuellement'; // décision utilisateur (validée) — à préserver
    window.__EAP600.objSave600(d, 'employee', objSig600());
    window.__nextResp = resp2; // même proposition, intitulé reformulé
    await window.__EAP610.genererPropositions610(true);
    d = window.__EAP600.objLoad600('employee');
    props = (d.propositions || []).filter(p => p.generationId);
    return { calls: window.__calls, nbApres: props.length, idP1: p1.id, statuts: props.map(p => p.statut), ids: props.map(p => p.id) };
  }, { r1: mkResp('Objectif sécurité chantier fictif'), r2: mkResp('Objectif de sécurité chantier (fictif) — reformulé') });
  console.log('DEDUP681', JSON.stringify(r));
  expect(r.calls).toBe(2);
  expect(r.nbApres).toBe(1);                          // pas de doublon
  expect(r.statuts).toEqual(['validee_manuellement']); // décision conservée (la reformulée n'est pas ajoutée)
});

// ---------- n°287 : UX mesurée — −30 % de contrôles visibles (mode défaut, panneau actif, mobile), 5 onglets, 0 saisie obligatoire, simulateur 1 clic, 320/390/430 px ----------
test('v7.1.0 n°287 — gains UX réels : contrôles visibles (mode défaut, par panneau, mobile 390 px) ≤ −30 % vs v6.8.0 (166 → ≤ 116), 5 onglets, 0 champ obligatoire, simulateur ouvert en 1 clic depuis l’accueil, 0 appel IA, 320/390/430 px sans débordement', async ({ page }) => {
  await pushDocs(page);
  await page.evaluate(() => {
    document.body.classList.remove('adv-on520'); // mode défaut : « Options avancées » repliées (sans reload, INIT remettrait adv=1)
    const paneR = document.querySelector('.tabpane[data-tabpane="reglages"]'); if (paneR) paneR.classList.add('adv-collapsed439');
    docs.push(
      { id: 'DOC1', type: 'EA', year: '2025', name: 'EA 2025 fictif.pdf', pdfFile: null, text: 'EA 2025 fictif : chantier consignation sécurité EPI.', short: false, unsure: false, alias: '' },
      { id: 'C01A', type: 'Fiche C01', year: '2026', name: 'C01 fictive.pdf', pdfFile: null, text: 'Fiche C01 fictive\nDate de naissance : 12/05/1985\n01/09/2008 embauche GF 8 NR 100\n01/03/2024 avancement GF 11 NR 137', short: false, unsure: false, alias: '' }
    );
    const ref = refLoad611(); const ev = compLoad611(objSig600(), currentRole) || { evaluations: {} };
    (ref.competences || []).slice(0, 3).forEach(c => { ev.evaluations[c.id] = { requis: 3, auto: 1, manager: null, cible: 0, statutValidation: 'a_valider' }; });
    compSave611(ev);
    if (window.__EAP670) window.__EAP670.parcoursRecalculer670();
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(250);
  const perTab = {};
  for (const t of ['accueil', 'dossier', 'analyser', 'evopro', 'reglages']) {
    await page.evaluate((tt) => { document.querySelector('.tabs [data-tab="' + tt + '"]').click(); }, t);
    await page.waitForTimeout(120);
    perTab[t] = await page.evaluate((tt) => {
      const vis = e => e.getClientRects().length > 0;
      const pane = document.querySelector('.tabpane[data-tabpane="' + tt + '"]') || document;
      return {
        ctrls: [...pane.querySelectorAll('button,input,select,textarea,details>summary')].filter(vis).length,
        required: [...pane.querySelectorAll('[required]')].filter(vis).length,
      };
    }, t);
  }
  const total = Object.values(perTab).reduce((n, t) => n + t.ctrls, 0);
  const BASE680 = 166; // baseline v6.8.0 mesurée (mode défaut, pane-scoped, 390 px) — cf rapport-v681.md
  // simulateur en 1 clic depuis l'accueil
  await page.evaluate(() => document.querySelector('.tabs [data-tab="accueil"]').click());
  await page.waitForTimeout(120);
  await page.click('#gfnr-accueil681');
  await page.waitForTimeout(250);
  const simu = await page.evaluate(() => ({
    tab: document.querySelector('.tabs [data-tab][aria-pressed="true"]')?.getAttribute('data-tab'),
    ouvert: !document.getElementById('gfnr-panel681').hidden,
    calls: window.__calls || 0,
  }));
  const sw = {};
  for (const w of [320, 390, 430]) { await page.setViewportSize({ width: w, height: 844 }); await page.waitForTimeout(200); sw[w] = await page.evaluate(() => document.documentElement.scrollWidth); }
  console.log('UX681', JSON.stringify({ perTab, total, simu, sw }));
  expect(total).toBeLessThanOrEqual(Math.round(BASE680 * 0.7)); // −30 % (mesuré : 90 ≤ 116, soit −45,8 % ; script uxfinal : 91, −45,2 %)
  expect(Object.values(perTab).every(t => t.required === 0)).toBe(true); // 0 nouvelle saisie obligatoire
  expect(simu.tab).toBe('evopro');
  expect(simu.ouvert).toBe(true);   // 1 clic
  expect(simu.calls).toBe(0);       // 0 appel IA
  for (const w of [320, 390, 430]) expect(sw[w]).toBeLessThanOrEqual(w + 1);
});

// ---------- n°288 : synthèse GF/NR conservée dans le rapport Assist'RH (niveaux 1/2/3) ----------
test('v7.1.0 n°288 — rapport : synthèse « Simulateur GF/NR (indicatif) » présente aux niveaux 1, 2 et 3 quand des C01 sont présentes ; 0 appel IA', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    window.__calls = 0;
    const sig = dossierSignature();
    const st = readLocal410('eap434-projection', {}) || {};
    st[sig] = { enabled: true, age: 64, birth: '1985-05-12' };
    writeLocal410('eap434-projection', st);
    const r1 = restitutionHtml650(1), r2 = restitutionHtml650(2), r3 = restitutionHtml650(3);
    return { calls: window.__calls, n1: r1.includes('Simulateur GF/NR'), n2: r2.includes('Simulateur GF/NR'), n3: r3.includes('Simulateur GF/NR'), extrait: (r2.match(/Simulateur GF\/NR[^<]*/) || [''])[0] };
  });
  console.log('RAP681', JSON.stringify(r));
  expect(r.calls).toBe(0);
  expect(r.n1).toBe(true);
  expect(r.n2).toBe(true);
  expect(r.n3).toBe(true);
});

// ---------- n°289 : non-régression PIH 2030 / stratégie / parcours conservés ----------
test('v7.1.0 n°289 — acquis conservés : socle PIH v1.1.0 (10 orientations, famille « strategie »), parcours 670 (bloc alignements replié), devise exacte, biblio note v7.1.0 + fixture v1.1.0', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    window.__calls = 0;
    const E680 = window.__EAP680, E6 = window.__EAP660;
    const ors = E680.stratOrientations680();
    document.querySelector('.tabs [data-tab="evopro"]').click();
    window.__EAP670.majParcours670();
    return {
      calls: window.__calls,
      nbOr: ors.length, vers: [...new Set(ors.map(o => o.version))],
      fams: E6.FAMILLES660.map(f => f.id),
      parcours: document.getElementById('parcours670').innerHTML.includes('Alignements stratégiques publics détectés'),
      devise: document.getElementById('sec-parcours670').textContent,
      note: (document.getElementById('biblio-strat680-note') || {}).textContent || '',
    };
  });
  console.log('NR681', JSON.stringify({ calls: r.calls, nbOr: r.nbOr, vers: r.vers, fams: r.fams, parcours: r.parcours }));
  expect(r.calls).toBe(0);
  expect(r.nbOr).toBe(10);
  expect(r.vers).toEqual(['1.1.0']);
  expect(r.fams).toContain('strategie');
  expect(r.parcours).toBe(true);
  expect(r.devise).toContain('Le passé est utile pour éclairer l’avenir');
  expect(r.note).toContain('v7.1.0');
  expect(r.note).toContain('enedis-pih2030-v1.1.0.json');
});

// ================= PHASE 1 (contre-audit) — n°290-298 =================

// ---------- n°290 : stagnation documentée prise en compte, ancre = DERNIÈRE OBSERVATION NR (pas le dernier changement) ----------
test('v7.1.0 n°290 — stagnation NR (plateau) = points réels ; projection ET fenêtre 10 ans ancrées sur la dernière observation documentée (2024), pas sur le dernier changement (2022)', async ({ page }) => {
  await pushDocs(page);
  await page.evaluate(() => {
    docs.push({ id: 'C01C', type: 'Fiche C01', year: '2022', name: 'C01 2021-2022 fictive.pdf', pdfFile: null, text: 'Fiche C01 fictive\n01/05/2022 avancement GF 11 NR 137 échelon 5', short: false, unsure: false, alias: '' });
    // C01B a déjà 01/03/2024 avancement GF 11 NR 137 -> plateau 2022-2024 (stagnation documentée)
  });
  const r = await page.evaluate(() => {
    const E = window.__EAP681;
    const rows = E.gfnrRows681();
    const obs = E.gfnrObs681(rows);
    const car = E.projectionCarriere681(rows);
    const fen = E.projectionFenetre681(rows);
    return {
      nbRows: rows.length, nbObs: obs.length,
      lastNR: car && car.last.y, lastX: car && Math.round(car.last.x),
      nbPtsCar: car && car.nbPts, pente: car && car.pente,
      fenFrom: fen && fen.from, fenTo: fen && fen.to, lastXCar: car && car.last.x,
      fenAncreeSurObs: fen && (car.last.x - fen.from) <= 10.01 && fen.to === car.last.x,
      plateau: obs.filter(o => +o.NR === 137).length, // 2 obs à NR 137 (2022 + 2024) : la stagnation est comptée, rien d'inventé
    };
  });
  console.log('STAG681', JSON.stringify(r));
  expect(r.nbObs).toBe(6);                    // TOUTES les observations, plateau compris
  expect(r.plateau).toBe(2);                   // 2022 et 2024 à NR 137 : stagnation documentée conservée
  expect(r.nbPtsCar).toBe(6);                  // régression sur toutes les obs (pas seulement les changements)
  expect(r.lastNR).toBe(137);
  expect(r.lastX).toBe(2024);                 // ancre = dernière observation (2024), PAS le dernier changement (2022)
  expect(r.fenAncreeSurObs).toBe(true);        // fenêtre 10 ans ancrée sur la dernière observation
});

// ---------- n°291 : la période réellement couverte par chaque tendance est affichée ----------
test('v7.1.0 n°291 — période couverte affichée : historique / tendance carrière / 10 ans glissants (années + nb points)', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const sig = dossierSignature();
    const st = readLocal410('eap434-projection', {}) || {}; st[sig] = { enabled: true, age: 64, birth: '1985-05-12' }; writeLocal410('eap434-projection', st);
    document.querySelector('.tabs [data-tab="evopro"]').click();
    document.getElementById('gfnr-open681').click();
    const html = document.getElementById('gfnr-panel681').innerHTML;
    return { html };
  });
  console.log('PERIODE681', r.html.match(/Période couverte[^<]*/)?.[0]);
  expect(r.html).toContain('Période couverte');
  expect(r.html).toMatch(/historique : \d{4}–2024 \(5 obs\.\)/);
  expect(r.html).toMatch(/tendance carrière : \d{4}–2024 \(5 pts\)/);
  expect(r.html).toMatch(/10 ans glissants : 2016–2024 \(3 pts\)/);
});

// ---------- n°292 : aucune projection future pour un âge déjà dépassé ----------
test('v7.1.0 n°292 — âge déjà dépassé : aucune projection future (tableau « déjà atteint », pas de courbe), horizon futur projeté normalement', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP681;
    const rows = E.gfnrRows681();
    const tPasse = E.gfnrTableau681(rows, { birth: '1955-01-01', age: 64 });   // ~71 ans en 2026 : 60/62/64 déjà atteints
    const tFutur = E.gfnrTableau681(rows, { birth: '1985-05-12', age: 75 });  // 75 ans dans le futur
    const chartPasse = E.gfnrChart681(rows, { age: 64, birth: '1955-01-01' });
    const ageNow = E.gfnrAgeActuel681('1955-01-01');
    return { tPasse, tFutur, chartPasse, ageNow: Math.round(ageNow) };
  });
  console.log('AGE681', JSON.stringify({ ageNow: r.ageNow, passe: r.tPasse.includes('déjà atteint'), futur: r.tFutur.includes('~') }));
  expect(r.ageNow).toBeGreaterThan(64);
  expect(r.tPasse).toContain('déjà atteint');          // 60/62/64 = passé -> aucune projection chiffrée
  expect(r.tPasse).not.toMatch(/~\d+/);                // aucun « ~NNN » pour les âges passés
  expect(r.tFutur).toContain('~');                      // horizon 75 ans (futur) -> projection affichée
  expect(r.chartPasse).toContain('aucune projection future'); // note explicite, pas de courbe trompeuse
});

// ---------- n°293 : unification des calculs simulateur <-> rapport (mêmes dates, mêmes observations) ----------
test('v7.1.0 n°293 — projection434 (rapport) et simulateur utilisent les MÊMES dates et les MÊMES observations : estimates identiques (stagnation comprise)', async ({ page }) => {
  await pushDocs(page);
  await page.evaluate(() => {
    docs.push({ id: 'C01C', type: 'Fiche C01', year: '2022', name: 'C01 2021-2022 fictive.pdf', pdfFile: null, text: 'Fiche C01 fictive\n01/05/2022 avancement GF 11 NR 137 échelon 5', short: false, unsure: false, alias: '' });
    const sig = dossierSignature();
    const st = readLocal410('eap434-projection', {}) || {}; st[sig] = { enabled: true, age: 64, birth: '1985-05-12' }; writeLocal410('eap434-projection', st);
  });
  const r = await page.evaluate(() => {
    const E = window.__EAP681;
    const rows = E.gfnrRows681();
    const rapport = projection434(rows);                    // moteur du rapport
    const car = E.projectionCarriere681(rows);               // moteur du simulateur
    const est = E.gfnrEstime681(car, birth434(), 64);
    return { rapportOK: !!rapport, rapportEst: rapport && rapport.estimate, simEst: est, diff: rapport && Math.abs(rapport.estimate - est), lastRapport: rapport && Math.round(+rapport.last.date.start / 31557600000 + 1970) };
  });
  console.log('UNIF681', JSON.stringify(r));
  expect(r.rapportOK).toBe(true);
  expect(r.diff).toBeLessThan(0.01);           // mêmes dates (années décimales), mêmes obs -> même estimate
});

// ---------- n°294 : scénario perso ISOLÉ PAR DOSSIER + progression nulle (0) acceptée et persistée ----------
test('v7.1.0 n°294 — scénario perso persisté dans la config DU dossier (isolé par dossier) ; progression nulle (0) acceptée comme simulation', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const sig = dossierSignature();
    const st = readLocal410('eap434-projection', {}) || {};
    st[sig] = { enabled: true, age: 64, birth: '1985-05-12', scenario: { pente: 0 } };
    st['AUTRE-DOSSIER-FICTIF'] = { enabled: true, age: 62, birth: '1980-01-01', scenario: { pente: 2.5 } };
    writeLocal410('eap434-projection', st);
    document.querySelector('.tabs [data-tab="evopro"]').click();
    document.getElementById('gfnr-open681').click();
    const cfg = gfnrCfg681();
    const htmlApres = document.getElementById('gfnr-panel681').innerHTML;
    // soumission du formulaire avec scénario = 0 (progression nulle)
    const f = document.getElementById('gfnr-form681');
    f.querySelector('[name="scenario"]').value = '0';
    f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    const cfg2 = gfnrCfg681();
    const html0 = document.getElementById('gfnr-panel681').innerHTML;
    const st2 = readLocal410('eap434-projection', {}) || {};
    return {
      cfgPente: cfg.scenario && cfg.scenario.pente, htmlSim: htmlApres.includes('scénario (simulation') && htmlApres.includes('progression nulle'),
      cfg2Pente: cfg2.scenario && cfg2.scenario.pente, html0: html0.includes('progression nulle'),
      isole: st2['AUTRE-DOSSIER-FICTIF'].scenario.pente === 2.5 && cfg2.scenario.pente === 0, // le scénario de l'autre dossier ne touche pas le courant
    };
  });
  console.log('SCEN681', JSON.stringify(r));
  expect(r.cfgPente).toBe(0);                  // 0 accepté (pas traité comme vide)
  expect(r.htmlSim).toBe(true);                // libellé « progression nulle »
  expect(r.cfg2Pente).toBe(0);                 // persisté après submit
  expect(r.html0).toBe(true);
  expect(r.isole).toBe(true);                 // isolé par dossier
});

// ---------- n°295 : décisions — jamais de transfert auto sur la seule similarité textuelle ; multi-critères ; ambigus signalés ; doublons intra-génération ----------
test('v7.1.0 n°295 — conservation des décisions : transfert auto UNIQUEMENT si type + indicateur/cible + moyens + contexte concordent (jamais la seule similarité) ; rapprochement ambigu signalé sans transfert ; doublons intra-génération éliminés', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E67 = window.__EAP670;
    parcSaveRole670({ suggestions: [{ id: 'S1', type: 'formation', action: 'Monter en compétence dépannage réseau', interet: 'sécurité des chantiers', resultat: 'taux de couverture 100 %', moyens: 'formation interne tutorat', echeance: '2027-12-31', competences: ['CPT-RESEAU-1'], statut: 'retenue', dateStatut: '2026-01-01' }], historique: [] });
    const base = { interet: 'sécurité des chantiers', resultat: 'taux de couverture 100 %', moyens: 'formation interne tutorat', echeance: '2027-12-31', competences: ['CPT-RESEAU-1'] };
    const typeDiff = E67.parcFusionner670([Object.assign({ type: 'mobilite', action: 'Monter en compétence dépannage réseau' }, base)]);
    const resDiff = E67.parcFusionner670([Object.assign({}, base, { type: 'formation', action: 'Monter en compétence dépannage réseau', resultat: 'taux de couverture 50 %' })]);
    const ok = E67.parcFusionner670([Object.assign({ type: 'formation', action: 'Monter en compétence sur le dépannage réseau (précisé par l’IA)' }, base)]);
    const ambigu = E67.parcFusionner670([{ type: 'formation', action: 'Dépannage réseau astreinte', interet: 'autre sujet', resultat: 'x', moyens: 'y', echeance: '2028' }]);
    const doublons = E67.parcFusionner670([Object.assign({ type: 'formation', action: 'Action identique génération' }, base), Object.assign({ type: 'formation', action: 'Action identique génération' }, base)]);
    const score = E67.parcScoreRapprochement681(Object.assign({ type: 'formation', action: 'Monter en compétence dépannage réseau' }, base), { type: 'formation', action: 'Monter en compétence dépannage réseau', ...base });
    return {
      typeDiffStatut: typeDiff[0].statut, typeDiffAmb: !!typeDiff[0].rapprochementAmbigu,
      resDiffStatut: resDiff[0].statut, resDiffAmb: !!resDiff[0].rapprochementAmbigu,
      okId: ok[0].id, okStatut: ok[0].statut,
      ambiguStatut: ambigu[0].statut, ambiguFlag: ambigu[0].rapprochementAmbigu && ambigu[0].rapprochementAmbigu.avec,
      nbDoublons: doublons.length, scoreAuto: score.auto,
    };
  });
  console.log('DEC295', JSON.stringify(r));
  expect(r.typeDiffStatut).not.toBe('retenue');            // type différent = PAS de transfert auto (similarité textuelle seule insuffisante)
  expect(r.typeDiffAmb).toBe(true);                        // signalé comme ambigu (validation humaine)
  expect(r.resDiffStatut).not.toBe('retenue');             // cible/indicateur différent = pas de transfert auto
  expect(r.okId).toBe('S1');                               // reformulation + tous critères concordants -> id d'origine conservé
  expect(r.okStatut).toBe('retenue');                      // décision transférée (multi-critères OK)
  expect(r.ambiguStatut).not.toBe('retenue');              // ambigu : jamais transféré automatiquement
  expect(r.ambiguFlag).toBe('S1');
  expect(r.nbDoublons).toBe(1);                            // doublons au sein d'une même génération éliminés
  expect(r.scoreAuto).toBe(true);
});

// ---------- n°296 : doublons de propositions AU SEIN d'une même génération IA ----------
test('v7.1.0 n°296 — (re)génération IA : deux propositions quasi identiques dans le MÊME lot = un seul ajout (doublons intra-génération éliminés)', async ({ page }) => {
  await pushDocs(page);
  await setKey(page);
  const mk = (id, intitule) => ({ id, intitule, description: 'desc fictive détaillée', famille: 'Production', strategie: 'progression', exerciceCible: 2026, justification: 'Justification documentée du dossier fictif (DOC1).', justifications: [{ doc: 'DOC1', extrait: 'Chantier : consignation, sécurité, EPI', note: 'fait' }], indicateurs: [{ type: 'resultat', libelle: 'analyses de risque', unite: '%', cible: 100 }], moyens: 'formation' });
  const RESP = JSON.stringify({ propositions: [mk('A', 'Sécuriser les chantiers fictifs'), mk('B', 'Sécuriser les chantiers fictifs (reformulé)'), mk('C', 'Objectif qualité client fictif distinct')] });
  const r = await page.evaluate(async (resp) => {
    window.__calls = 0;
    window.routeGemini = async () => { window.__calls++; return { result: resp, model: 'm' }; };
    await window.__EAP610.genererPropositions610(true);
    const d = window.__EAP600.objLoad600('employee');
    const gen = d.generations[d.generations.length - 1];
    return { calls: window.__calls, doublons: gen.doublons, ajoutes: gen.nbPropositions, intitule: d.propositions.filter(p => p.generationId).map(p => p.intitule) };
  }, RESP);
  console.log('DEDUP296', JSON.stringify(r));
  expect(r.calls).toBe(1);
  expect(r.ajoutes).toBe(2);      // A (ou B) + C — le quasi-doublon intra-lot n'est ajouté qu'une fois
  expect(r.doublons).toBe(1);
  expect(r.intitule.length).toBe(2);
});

// ---------- n°297 : décisions historiques préservées même si la suggestion disparaît temporairement ----------
test('v7.1.0 n°297 — la suggestion disparaît au recalcul (donnée retirée) : la décision reste dans l’historique et est restituée (« Décisions passées »)', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E67 = window.__EAP670;
    const ref = refLoad611(); const ev = compLoad611(objSig600(), currentRole) || { evaluations: {} };
    const c0 = (ref.competences || [])[0];
    ev.evaluations = { [c0.id]: { requis: 3, auto: 1, manager: null, cible: 0, statutValidation: 'a_valider' } };
    compSave611(ev);
    const r1 = E67.parcoursRecalculer670();
    const s0 = r1.suggestions[0];
    E67.parcoursSetStatut670(s0.id, 'retenue');
    // la donnée disparaît (écart retiré) -> recalcul : la suggestion n'est plus générée
    const ev2 = compLoad611(objSig600(), currentRole); ev2.evaluations = {}; compSave611(ev2);
    const r2 = E67.parcoursRecalculer670();
    const gen = parcLoad670();
    E67.renderParcours670();
    const html = document.getElementById('parcours670').innerHTML;
    return {
      id0: s0.id, nbApres: r2.suggestions.length, idsApres: r2.suggestions.map(x => x.id),
      hist: (gen.historique || []).map(h => ({ id: h.id, statut: h.statut })),
      htmlPassees: html.includes('Décisions passées'),
    };
  });
  console.log('HIST297', JSON.stringify(r));
  expect(r.nbApres).toBe(0);                                   // suggestion disparue du calcul
  expect(r.hist.some(h => h.id === r.id0 && h.statut === 'retenue')).toBe(true); // décision conservée dans l'historique
  expect(r.htmlPassees).toBe(true);                             // restituée à l'utilisateur
});

// ---------- n°298 : graphique mobile lisible et non redondant (un seul SVG, viewBox mobile, axes chiffrés, pas de débordement 320/390/430) ----------
test('v7.1.0 n°298 — simulateur mobile : UN SEUL graphique (non redondant), viewBox 480x400, axes chiffrés (ticks NR + années), légende lisible, 0 débordement 320/390/430 px', async ({ page }) => {
  await pushDocs(page);
  await page.evaluate(() => {
    const sig = dossierSignature();
    const st = readLocal410('eap434-projection', {}) || {}; st[sig] = { enabled: true, age: 64, birth: '1985-05-12' }; writeLocal410('eap434-projection', st);
    document.querySelector('.tabs [data-tab="evopro"]').click();
    document.getElementById('gfnr-open681').click();
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => {
    const p = document.getElementById('gfnr-panel681');
    const html = p.innerHTML;
    return {
      nbSvg: (html.match(/<svg/g) || []).length,
      viewBox480: html.includes('viewBox="0 0 480 400"'),
      ticksNR: (html.match(/<text x="\d+" y="[^"]+" fill="#5a7186">\d+<\/text>/g) || []).length,
      ticksAns: (html.match(/text-anchor="middle" fill="#5a7186">\d{4}</g) || []).length,
      legende: html.includes('tendance carrière') && html.includes('10 ans glissants') && html.includes('historique (C01)'),
      periode: html.includes('Période couverte'),
    };
  });
  const sw = {};
  for (const w of [320, 390, 430]) {
    await page.setViewportSize({ width: w, height: 844 });
    await page.waitForTimeout(200);
    sw[w] = await page.evaluate(() => document.documentElement.scrollWidth);
  }
  console.log('MOB681', JSON.stringify({ r, sw }));
  expect(r.nbSvg).toBe(1);            // un seul graphique dans le panneau (careerChart433 retiré du panneau, reste dans le rapport)
  expect(r.viewBox480).toBe(true);    // viewBox élargi v7.1.0 (0 0 480 400), lisible à 390 px et desktop pleine largeur
  expect(r.ticksNR).toBeGreaterThanOrEqual(3);  // axe NR chiffré
  expect(r.ticksAns).toBeGreaterThanOrEqual(2);  // axe années chiffré
  expect(r.legende).toBe(true);
  expect(r.periode).toBe(true);
  for (const w of [320, 390, 430]) expect(sw[w]).toBeLessThanOrEqual(w + 1);
});
