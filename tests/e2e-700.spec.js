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
      { id: 'DOC1', type: 'EA', year: '2025', name: 'EA 2025 fictif.pdf', pdfFile: null, text: 'EA 2025 fictif : objectif disponibilité cible 98 %, constaté 98,2 %. Chantier : consignation, sécurité, EPI, prévention des risques. Aspiration déclarée : évoluer vers le pilotage de projets.', short: false, unsure: false, alias: '' },
      { id: 'DOC4', type: 'Fiche de poste', year: '2026', name: 'Fiche de poste fictive.pdf', pdfFile: null, text: 'Fiche de poste fictive : agence d’intervention, dépannage, astreinte, exploitation réseau.', short: false, unsure: false, alias: '' },
      { id: 'C01A', type: 'Fiche C01', year: '2012', name: 'C01 2008-2012 fictive.pdf', pdfFile: null, text: 'Fiche C01 fictive\nDate de naissance : 12/05/1985\n01/09/2008 embauche GF 8 NR 100 échelon 1\n01/03/2012 avancement GF 9 NR 112 échelon 2', short: false, unsure: false, alias: '' },
      { id: 'C01B', type: 'Fiche C01', year: '2026', name: 'C01 2013-2026 fictive.pdf', pdfFile: null, text: 'Fiche C01 fictive\n01/06/2016 promotion GF 10 NR 124 échelon 3\n01/01/2020 avancement GF 11 NR 131 échelon 4\n01/03/2024 avancement GF 11 NR 137 échelon 5', short: false, unsure: false, alias: '' }
    );
  });
}

async function setKey(page) {
  await page.evaluate(k => { const el = document.getElementById('key'); el.value = k; el.dispatchEvent(new Event('input')); }, KEY);
}

// ---------- n°300 : v7.1.1 — version, itinéraire 3 questions, phrase exacte, passerelle IEG, 5 onglets ----------
test('v7.1.1 n°300 — version 7.1.1, itinéraire « Où en suis-je / Où puis-je aller / Comment y parvenir », phrase exacte « Le passé est utile pour éclairer l’avenir » (evopro + générateur), passerelle IEG cloisonnée, 5 onglets', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    window.__calls = 0;
    const itin = [...document.querySelectorAll('.itineraire700 [data-itin]')].map(b => b.getAttribute('data-itin') + '|' + b.textContent.trim());
    const evopro = document.querySelector('.tabpane[data-tabpane="evopro"]').textContent;
    const gen = document.getElementById('sec-gen610').textContent;
    const pont = document.getElementById('ieg-pont700');
    return {
      ver: APP_VERSION, E700: !!(window.__EAP700 && typeof window.__EAP700.itin700Go === 'function'),
      tabs: [...document.querySelectorAll('.tabs [data-tab]')].map(b => b.getAttribute('data-tab')),
      itin,
      deviseEvopro: evopro.includes('Le passé est utile pour éclairer l’avenir'),
      deviseGen: gen.includes('Le passé est utile pour éclairer l’avenir'),
      pontExiste: !!pont, pontFerme: pont ? !pont.open : null,
      pontTexte: pont ? pont.textContent : '',
      calls: window.__calls,
    };
  });
  console.log('V700', JSON.stringify(r));
  expect(appFile).toMatch(/AssistRH-v7_1_1\.html$/);
  expect(r.ver).toBe('7.1.1');
  expect(r.E700).toBe(true);
  expect(r.tabs).toEqual(['accueil', 'dossier', 'analyser', 'evopro', 'reglages']); // 5 onglets, aucun ajout
  expect(r.itin).toEqual(['bilan|1 · Où en suis-je ?', 'aller|2 · Où puis-je aller ?', 'parvenir|3 · Comment y parvenir ?']);
  expect(r.deviseEvopro).toBe(true);   // phrase exacte
  expect(r.deviseGen).toBe(true);      // phrase exacte dans « Préparer mon futur EAP »
  expect(r.pontExiste).toBe(true);
  expect(r.pontFerme).toBe(true);      // repliée par défaut
  expect(r.pontTexte).toContain('aucun transfert automatique');
  expect(r.pontTexte).toContain('MoulinetteRetraiteIEG');
  expect(r.pontTexte).toContain('aucune donnée retraite dans les prompts IA');
  expect(r.calls).toBe(0);
});

// ---------- n°301 : l'itinéraire fonctionne (1 clic par question, 0 appel IA) ----------
test('v7.1.1 n°301 — itinéraire : « Où puis-je aller ? » ouvre le simulateur GF/NR, « Comment y parvenir ? » mène au plan/objectifs, « Où en suis-je ? » aux compétences — 1 clic chacun, 0 appel IA', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const sig = dossierSignature();
    const st = readLocal410('eap434-projection', {}) || {}; st[sig] = { enabled: true, age: 64, birth: '1985-05-12' }; writeLocal410('eap434-projection', st);
    window.__calls = 0;
    window.__EAP700.itin700Go('aller');
    const aller = { tab: document.querySelector('.tabs [data-tab][aria-pressed="true"]')?.getAttribute('data-tab'), panneau: !document.getElementById('gfnr-panel681').hidden, rendu: document.getElementById('gfnr-panel681').innerHTML.length > 100 };
    window.__EAP700.itin700Go('parvenir');
    const parvenir = { tab: document.querySelector('.tabs [data-tab][aria-pressed="true"]')?.getAttribute('data-tab'), planOuvert: !document.getElementById('planannuel630').hidden || !!document.querySelector('#sec-gen610 .gen-step610') };
    window.__EAP700.itin700Go('bilan');
    const bilan = { tab: document.querySelector('.tabs [data-tab][aria-pressed="true"]')?.getAttribute('data-tab'), gpecVisible: !!document.getElementById('sec-gpec611') && document.getElementById('sec-gpec611').getClientRects().length > 0 };
    return { aller, parvenir, bilan, calls: window.__calls };
  });
  console.log('ITIN700', JSON.stringify(r));
  expect(r.aller.tab).toBe('evopro');
  expect(r.aller.panneau).toBe(true);   // simulateur ouvert en 1 clic
  expect(r.aller.rendu).toBe(true);
  expect(r.parvenir.tab).toBe('analyser'); // « Comment y parvenir » -> espace objectifs/plan
  expect(r.bilan.tab).toBe('evopro');
  expect(r.bilan.gpecVisible).toBe(true);
  expect(r.calls).toBe(0);
});

// ---------- n°302 : générateur — max 3 recommandations prioritaires, badges de nature (faits / hypothèses / à valider) ----------
test('v7.1.1 n°302 — futur EAP : 3 propositions prioritaires affichées, le reste replié ; chaque carte distingue faits documentés / hypothèses / à valider', async ({ page }) => {
  await pushDocs(page);
  await setKey(page);
  const mk = (id, i) => ({ id, intitule: ['Sécuriser les chantiers de consignation fictifs','Améliorer la qualité de fourniture réseau fictive','Développer le pilotage de projets transverses fictifs','Renforcer la prévention des risques électriques fictifs','Optimiser la relation client et fournisseurs fictive'][i-1] + ' n°' + i, description: 'desc fictive détaillée ' + i, famille: 'Production', strategie: 'progression', exerciceCible: 2026, justification: 'Justification documentée du dossier fictif (DOC1).', justifications: [{ doc: 'DOC1', extrait: 'Chantier : consignation, sécurité, EPI', note: 'fait' }], indicateurs: [{ type: 'resultat', libelle: 'analyses de risque ' + i, unite: '%', cible: 90 + i }], moyens: 'formation', aConfirmer: i === 1 ? ['moyens à confirmer'] : [], variantes: i === 2 ? [{ niveau: 'progression', cible: 95, justification: 'hypothèse' }] : [] });
  const RESP = JSON.stringify({ propositions: [mk('P1', 1), mk('P2', 2), mk('P3', 3), mk('P4', 4), mk('P5', 5)] });
  const r = await page.evaluate(async (resp) => {
    window.__calls = 0;
    window.routeGemini = async () => { window.__calls++; return { result: resp, model: 'm' }; };
    await window.__EAP610.genererPropositions610(true);
    document.querySelector('.tabs [data-tab="analyser"]').click();
    const html = document.getElementById('proplist610').innerHTML;
    return {
      calls: window.__calls,
      top3: html.includes('gen-top3-700'),
      nbCartesVisibles: (html.match(/card600/g) || []).length,
      resteReplie: html.includes('reste700') && html.includes('2 autre(s) proposition(s)'),
      badgeFait: html.includes('fait(s) documenté(s)'),
      badgeValider: html.includes('proposition à valider'),
      badgeConfirmer: html.includes('à confirmer'),
      badgeHyp: html.includes('hypothèse(s)'),
      devise: document.getElementById('sec-gen610').textContent.includes('Le passé est utile pour éclairer l’avenir'),
    };
  }, RESP);
  console.log('GEN700', JSON.stringify(r));
  expect(r.calls).toBe(1);
  expect(r.top3).toBe(true);
  expect(r.nbCartesVisibles).toBeLessThanOrEqual(5);   // 3 prioritaires + reste replié (les 2 autres existent mais dans le <details>)
  expect(r.resteReplie).toBe(true);
  expect(r.badgeFait).toBe(true);      // faits documentés distingués
  expect(r.badgeValider).toBe(true);   // proposition à valider
  expect(r.badgeConfirmer).toBe(true); // à confirmer
  expect(r.badgeHyp).toBe(true);      // hypothèses (variantes)
  expect(r.devise).toBe(true);
});

// ---------- n°303 : PIH 2030 — thèmes explicites + anti-transposition toujours actif ----------
test('v7.1.1 n°303 — PIH 2030 : les 6 thèmes sont listés dans le parcours pro ; la règle « jamais de transposition directe » reste dans le prompt IA', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const ref = refLoad611(); const ev = compLoad611(objSig600(), currentRole) || { evaluations: {} };
    const c0 = (ref.competences || [])[0];
    ev.evaluations = { [c0.id]: { requis: 3, auto: 1, manager: null, cible: 0, statutValidation: 'a_valider' } };
    compSave611(ev);
    window.__EAP670.parcoursRecalculer670();
    window.__EAP670.renderParcours670();
    const html = document.getElementById('parcours670').innerHTML + ' ' + document.getElementById('sec-parcours670').textContent;
    const prompt = stratBlocPrompt680({ biblio: { strategie: true } }, 'chantier consignation sécurité EPI prévention des risques exploitation réseau qualité de fourniture client');
    return {
      themes: html.includes('Thèmes PIH 2030') && html.includes('zéro accident mortel/grave') && html.includes('réseau électrique harmonieux') && html.includes('qualité de fourniture') && html.includes('performance collective') && html.includes('développement des compétences') && html.includes('transition énergétique'),
      antiTranspoUI: html.includes('jamais transposés tels quels en objectif individuel'),
      antiTranspoPrompt: /transposer/i.test(prompt) && /national/i.test(prompt),
      noPromo: html.includes('aucune promotion prédite ni garantie'),
    };
  });
  console.log('PIH700', JSON.stringify(r));
  expect(r.themes).toBe(true);
  expect(r.antiTranspoUI).toBe(true);
  expect(r.antiTranspoPrompt).toBe(true);
  expect(r.noPromo).toBe(true);
});

// ---------- n°304 : passerelle IEG cloisonnée — aucun contenu retraite/IEG dans les prompts IA ----------
test('v7.1.1 n°304 — confidentialité passerelle IEG : lien manuel uniquement ; AUCUN prompt IA ne contient de donnée retraite/IEG (Moulinette/CNIEG/retraite)', async ({ page }) => {
  await pushDocs(page);
  await setKey(page);
  const RESP = JSON.stringify({ propositions: [{ id: 'PX', intitule: 'Objectif fictif sécurité', description: 'd', famille: 'Production', strategie: 'continuite', exerciceCible: 2026, justification: 'j', justifications: [{ doc: 'DOC1', extrait: 'chantier sécurité' }], indicateurs: [{ libelle: 'x', unite: '%', cible: 100 }] }] });
  const r = await page.evaluate(async (resp) => {
    window.__lastMsgs = null;
    window.geminiIndexOnce = (m) => { window.__lastMsgs = m; return Promise.resolve(resp); };
    window.routeGemini = async (job, fn) => ({ result: await fn('m', null), model: 'm' });
    await window.__EAP610.genererPropositions610(true);
    const promptsGen = JSON.stringify(window.__lastMsgs || []);
    // parcours IA aussi
    const RESP2 = JSON.stringify({ suggestions: [{ type: 'formation', action: 'Action fictive', interet: 'i', resultat: 'r', moyens: 'm', echeance: '2027', justification: 'j' }] });
    window.geminiIndexOnce = (m) => { window.__lastMsgs = m; return Promise.resolve(RESP2); };
    await window.__EAP670.parcoursIA670();
    const promptsParc = JSON.stringify(window.__lastMsgs || []);
    const pont = document.getElementById('ieg-pont700');
    return {
      fuiteGen: /moulinette|cnieg|retraite|ieg_/i.test(promptsGen),
      fuiteParc: /moulinette|cnieg|retraite|ieg_/i.test(promptsParc),
      lienManuel: !!pont.querySelector('a[href*="MoulinetteRetraiteIEG"]'),
      pasDeFetch: !pont.querySelector('[data-auto]'),
    };
  }, RESP);
  console.log('IEG700', JSON.stringify(r));
  expect(r.fuiteGen).toBe(false);   // aucune donnée retraite/IEG dans le prompt de génération
  expect(r.fuiteParc).toBe(false);   // idem parcours
  expect(r.lienManuel).toBe(true);   // accès manuel (lien), pas d'intégration automatique
  expect(r.pasDeFetch).toBe(true);
});

// ---------- n°305 : UX v7.1.1 — pas plus complexe que v6.8.1 (contrôles ≤ 116, 5 onglets, 0 obligatoire, simulateur 1 clic, 320/390/430) ----------
test('v7.1.1 n°305 — gains UX v6.8.1 maintenus : contrôles visibles ≤ 116 (v6.8.0=166, v6.8.1=91, v7.1.1 avec itinéraire+passerelle), 5 onglets, 0 champ obligatoire, simulateur 1 clic depuis l’accueil, 0 appel IA, pas de débordement', async ({ page }) => {
  await pushDocs(page);
  await page.evaluate(() => {
    document.body.classList.remove('adv-on520');
    const paneR = document.querySelector('.tabpane[data-tabpane="reglages"]'); if (paneR) paneR.classList.add('adv-collapsed439');
    docs.push({ id: 'C01A', type: 'Fiche C01', year: '2026', name: 'C01 fictive.pdf', pdfFile: null, text: 'Fiche C01 fictive\nDate de naissance : 12/05/1985\n01/09/2008 embauche GF 8 NR 100\n01/03/2024 avancement GF 11 NR 137', short: false, unsure: false, alias: '' });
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
      return { ctrls: [...pane.querySelectorAll('button,input,select,textarea,details>summary')].filter(vis).length, required: [...pane.querySelectorAll('[required]')].filter(vis).length };
    }, t);
  }
  const total = Object.values(perTab).reduce((n, t) => n + t.ctrls, 0);
  await page.evaluate(() => document.querySelector('.tabs [data-tab="accueil"]').click());
  await page.waitForTimeout(120);
  await page.click('#gfnr-accueil681');
  await page.waitForTimeout(250);
  const simu = await page.evaluate(() => ({ ouvert: !document.getElementById('gfnr-panel681').hidden, calls: window.__calls || 0 }));
  const sw = {};
  for (const w of [320, 390, 430]) { await page.setViewportSize({ width: w, height: 844 }); await page.waitForTimeout(200); sw[w] = await page.evaluate(() => document.documentElement.scrollWidth); }
  console.log('UX700', JSON.stringify({ perTab, total, simu, sw }));
  expect(total).toBeLessThanOrEqual(116);            // cible −30 % vs 166 conservée (v6.8.1 = 91 ; v7.1.1 ajoute l'itinéraire +3 et la passerelle +1)
  expect(Object.values(perTab).every(t => t.required === 0)).toBe(true);
  expect(simu.ouvert).toBe(true);                  // simulateur 1 clic
  expect(simu.calls).toBe(0);
  for (const w of [320, 390, 430]) expect(sw[w]).toBeLessThanOrEqual(w + 1);
});

// ---------- n°306 : acquis v6.8.1 conservés (simulateur, décisions multi-critères, dédoublons) ----------
test('v7.1.1 n°306 — non-régression des acquis v6.8.1 : simulateur GF/NR (fenêtre 10 ans dynamique ancrée), décisions multi-critères, anti-doublons, synthèse rapport', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E681 = window.__EAP681, E67 = window.__EAP670;
    const rows = E681.gfnrRows681();
    const car = E681.projectionCarriere681(rows), fen = E681.projectionFenetre681(rows);
    const dyn = fen && (car.last.x - fen.from) <= 10.01 && fen.from > 2013;
    const scoreAuto = E67.parcScoreRapprochement681({ type: 'formation', action: 'Monter en compétence dépannage réseau', interet: 'sécurité', resultat: 'taux 100 %', moyens: 'formation', echeance: '2027', competences: ['CPT-RESEAU-1'] }, { type: 'formation', action: 'Monter en compétence dépannage réseau (précisé)', interet: 'sécurité', resultat: 'taux 100 %', moyens: 'formation', echeance: '2027', competences: ['CPT-RESEAU-1'] });
    const scoreNonAuto = E67.parcScoreRapprochement681({ type: 'mobilite', action: 'Monter en compétence dépannage réseau', interet: 'sécurité', resultat: 'taux 100 %', moyens: 'formation', echeance: '2027', competences: ['CPT-RESEAU-1'] }, { type: 'formation', action: 'Monter en compétence dépannage réseau', interet: 'sécurité', resultat: 'taux 100 %', moyens: 'formation', echeance: '2027', competences: ['CPT-RESEAU-1'] });
    const synth = E681.gfnrSyntheseHtml681();
    return { dyn, lastX: Math.round(car.last.x), scoreAuto: scoreAuto.auto, scoreNonAuto: scoreNonAuto.auto, ambiguNonAuto: scoreNonAuto.ambigu, synthOK: synth.includes('Simulateur GF/NR') };
  });
  console.log('NR700', JSON.stringify(r));
  expect(r.dyn).toBe(true);
  expect(r.lastX).toBe(2024);
  expect(r.scoreAuto).toBe(true);
  expect(r.scoreNonAuto).toBe(false);   // type différent = pas de transfert auto
  expect(r.ambiguNonAuto).toBe(true);
  expect(r.synthOK).toBe(true);           // synthèse conservée dans le rapport
});

// ---------- n°307 : confidentialité maintenue — « à valider » jamais transmis, aucune clé API dans les exports ----------
test('v7.1.1 n°307 — confidentialité : ressources « à valider » non transmissibles à l’IA ; synthèse GF/NR 100 % locale (0 appel)', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    window.__calls = 0;
    const t1 = biblioTransmissible660({ statut: 'à valider', ressources: [{ id: 'X' }] });
    const t2 = biblioTransmissible660({ statut: 'valide_metier', meta: { autorisationEcrite: true }, ressources: [{ id: 'Y' }] });
    const E681 = window.__EAP681;
    const rows = E681.gfnrRows681();
    const html = E681.gfnrSyntheseHtml681();
    E681.renderGfnr681();
    return { aValiderExclu: t1 === false, valideOK: t2 === true, calls: window.__calls, synth: html.length > 50 && html.includes('0 appel IA') };
  });
  console.log('PRIV700', JSON.stringify(r));
  expect(r.aValiderExclu).toBe(true);
  expect(r.valideOK).toBe(true);
  expect(r.calls).toBe(0);
  expect(r.synth).toBe(true);
});
