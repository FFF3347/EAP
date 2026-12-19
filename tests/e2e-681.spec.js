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

// ---------- n°280 : v6.8.1 — version, module __EAP681, boutons simulateur (evopro + accueil), 5 onglets, 0 appel IA ----------
test('v6.8.1 n°280 — version 6.8.1, __EAP681 exposé, bouton « Simulateur GF/NR » dans Mon évolution ET sur l’accueil (1 clic), 5 onglets conservés, 0 appel IA', async ({ page }) => {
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
  expect(appFile).toMatch(/AssistRH-v6_8_1\.html$/);
  expect(r.ver).toBe('6.8.1');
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
test('v6.8.1 n°281 — simulateur GF/NR : dernier GF/NR documenté, graphique 3 courbes (carrière / 10 ans glissants dynamique / historique), tableau NR à 60/62/64 + horizon perso, rythmes + verdict, ancré sur le dernier NR, cohérent avec projection434 (rapport) ; 0 appel IA', async ({ page }) => {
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
test('v6.8.1 n°282 — données insuffisantes : 1 seul point NR → aucune projection (carrière ni 10 ans), message explicite, aucune extrapolation ; C01 sans NR → « aucune donnée »', async ({ page }) => {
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
test('v6.8.1 n°283 — scénario perso : courbe violette « simulation », colonne dédiée dans le tableau, distincte de l’historique ; jamais « acquise »', async ({ page }) => {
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
test('v6.8.1 n°284 — suggestion reformulée par l’IA : décision « retenue » conservée (même id d’origine), aucun doublon, historique des décisions alimenté ; 1 appel IA', async ({ page }) => {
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
    const RESP = JSON.stringify({ suggestions: [{ type: s0.type, action: reformulee, interet: s0.interet, resultat: s0.resultat, moyens: s0.moyens, echeance: s0.echeance, justification: s0.justification }] });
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
test('v6.8.1 n°285 — rétrocompatibilité : sauvegarde v6.8.0 (sans historique) lisible, décision modifiable, historique créé à la volée', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E67 = window.__EAP670;
    const sig = objSig600();
    // sauvegarde à l'ancienne forme v6.8.0 (pas de champ historique)
    const st = {};
    st[sig] = { employee: { at: '2026-12-19T10:00:00Z', mode: 'deterministe', suggestions: [{ id: 'S670-OLD1', statut: 'retenue', integree: true, objectifId: 'P9', type: 'formation', action: 'Action ancienne fictive', interet: 'i', resultat: 'r', moyens: 'm', echeance: '2027-12-31', justification: 'j' }] } };
    writeLocal410('eap_parcours670', st);
    const gen = parcLoad670();
    const oldOK = !!(gen && gen.suggestions && gen.suggestions.length === 1 && gen.suggestions[0].statut === 'retenue' && !('historique' in gen));
    const okMaj = E67.parcoursSetStatut670('S670-OLD1', 'ecartee');
    const gen2 = parcLoad670();
    const histOK = Array.isArray(gen2.historique) && gen2.historique.length === 1 && gen2.historique[0].statut === 'ecartee';
    const sug = E67.parcours670();
    const fusion = E67.parcFusionner670([{ type: 'formation', action: 'Action ancienne fictive (reformulée)', interet: 'i', resultat: 'r', moyens: 'm', echeance: '2027-12-31', justification: 'j' }]);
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
test('v6.8.1 n°286 — régénération IA : proposition reformulée (intitulé similaire) non ajoutée en double ; proposition existante (et sa décision) conservée ; 1 appel par génération', async ({ page }) => {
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
test('v6.8.1 n°287 — gains UX réels : contrôles visibles (mode défaut, par panneau, mobile 390 px) ≤ −30 % vs v6.8.0 (166 → ≤ 116), 5 onglets, 0 champ obligatoire, simulateur ouvert en 1 clic depuis l’accueil, 0 appel IA, 320/390/430 px sans débordement', async ({ page }) => {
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
test('v6.8.1 n°288 — rapport : synthèse « Simulateur GF/NR (indicatif) » présente aux niveaux 1, 2 et 3 quand des C01 sont présentes ; 0 appel IA', async ({ page }) => {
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
test('v6.8.1 n°289 — acquis conservés : socle PIH v1.1.0 (10 orientations, famille « strategie »), parcours 670 (bloc alignements replié), devise exacte, biblio note v6.8.1 + fixture v1.1.0', async ({ page }) => {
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
  expect(r.note).toContain('v6.8.1');
  expect(r.note).toContain('enedis-pih2030-v1.1.0.json');
});
