const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;
const FIXP = JSON.parse(fs.readFileSync(path.join(root, 'docs', 'objectifs-smart', 'fixtures', 'propositions-fixture-v1.1.0.json'), 'utf8'));
const FIXB = fs.readFileSync(path.join(root, 'docs', 'objectifs-smart', 'fixtures', 'biblio-fixture-v660.json'), 'utf8');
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
      { id: 'DOC1', type: 'EA', year: '2025', name: 'EA 2025 fictif.pdf', pdfFile: null, text: 'EA 2025 fictif : objectif disponibilité cible 98 %, constaté 98,2 % au 20/12/2024, atteint.', short: false, unsure: false, alias: '' },
      { id: 'DOC2', type: 'EA', year: '2026', name: 'EA 2026 fictif.pdf', pdfFile: null, text: 'EA 2026 fictif : disponibilité constatée 99,1 %, cible 99,5 %.', short: false, unsure: false, alias: '' },
      { id: 'DOC3', type: 'EP', year: '2026', name: 'EP 2026 fictif.pdf', pdfFile: null, text: 'EP 2026 fictif : projet montée en compétence pilotage de projet.', short: false, unsure: false, alias: '' },
      { id: 'DOC4', type: 'Fiche de poste', year: '2026', name: 'Fiche de poste fictive.pdf', pdfFile: null, text: 'Fiche de poste fictive : agence d’intervention, dépannage, astreinte, compteur, exploitation réseau.', short: false, unsure: false, alias: '' }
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
    const orig = window.promptPropositions610;
    window.promptPropositions610 = (p, d, c) => { const m = orig(p, d, c); window.__prompt = JSON.stringify(m); return m; };
    window.routeGemini = async () => { window.__calls++; return { result: r, model: 'modele-fictif-test' }; };
    await window.__EAP610.genererPropositions610(true);
    return { calls: window.__calls, props: window.__EAP600.objLoad600('employee').propositions.map(p => p.id) };
  }, resp || RESP_GEN);
}

// ---------- n°247 : v7.0.0 — version, module exposé, 3 familles (APA sans interprétation), exemples fictifs, UI repliée, aucun nouvel onglet ----------
test('v7.0.0 n°247 — version 7.0.0, __EAP660 exposé, 4 familles (label APA = « APA » tant que non confirmé ; + « strategie » v7.0.0) + exemples fictifs (statut non-officiel), UI biblio dans le panneau avancé replié, 5 onglets, devise exacte', async ({ page }) => {
  const r = await page.evaluate(() => {
    const E = window.__EAP660;
    const libs = E.biblioExemples660();
    return {
      ver: APP_VERSION,
      e660: !!E && ['biblioValider660', 'biblioImporter660', 'biblioFamillesDossier660', 'biblioRessources660', 'biblioPrompt660', 'biblioTransmissible660', 'biblioIdsTransmises660', 'biblioExporterJson660', 'majBiblio660', 'initBiblio660', 'biblioExiste660'].every(k => typeof E[k] === 'function'),
      familles: E.FAMILLES660.map(f => f.id),
      apaLabel: E.FAMILLES660.find(f => f.id === 'apa').label,
      nbEx: libs.length, nbRes: libs.reduce((n, l) => n + l.ressources.length, 0),
      statuts: [...new Set(libs.map(l => l.meta.statutValidation))],
      ui: { host: !!document.getElementById('biblio-familles660'), imp: !!document.getElementById('biblio-import660'), exp: !!document.getElementById('biblio-export660'), file: !!document.getElementById('biblio-file660'), demo: !!document.getElementById('biblio-demo660') },
      advReplie: !document.getElementById('gen-adv610').open,
      motto: (document.getElementById('gen-motto620') || {}).textContent || '',
      tabs: [...document.querySelectorAll('.tabs [data-tab]')].map(b => b.getAttribute('data-tab')),
    };
  });
  console.log('V660', JSON.stringify(r));
  expect(appFile).toMatch(/AssistRH-v7_0_0\.html$/);
  expect(r.ver).toBe('7.0.0');
  expect(r.e660).toBe(true);
  expect(r.familles.sort()).toEqual(['agences-interventions', 'apa', 'qf', 'strategie']); // v7.0.0 : 4e famille « strategie »
  expect(r.apaLabel).toBe('APA');                      // intitulé exact non confirmé = « APA » seul
  expect(r.nbEx).toBe(3); expect(r.nbRes).toBe(9);
  expect(r.statuts).toEqual(['exemple-fictif-non-officiel']);
  expect(r.ui.host && r.ui.imp && r.ui.exp && r.ui.file && r.ui.demo).toBe(true);
  expect(r.advReplie).toBe(true);                 // options avancées repliées par défaut
  expect(r.motto).toBe('Le passé est utile pour éclairer l’avenir');
  expect(r.tabs).toEqual(['accueil', 'dossier', 'analyser', 'evopro', 'reglages']);
});

// ---------- n°248 : validation stricte (types/meta/autorisation) + import : rejets propres, préservation en cas d'échec, provenance conservée, cycle export/import ----------
test('v7.0.0 n°248 — biblioValider660/biblioImporter660 : schéma strict (types, meta X.Y.Z, date, statut officiel exige autorisationEcrite) sans exception ; source privée refusée ; id dupliqué refusé ; remplacement par id ; échec d’écriture = bibliothèque existante préservée ; export/import = cycle OK avec provenance d’origine conservée (≠ nom du fichier)', async ({ page }) => {
  const r = await page.evaluate((fix) => {
    const E = window.__EAP660;
    const F = JSON.parse(fix);
    const valide = E.biblioValider660(F);
    const badSchema = E.biblioValider660({ ...F, schemaVersion: '9.9.9' });
    const badFam = E.biblioValider660({ ...F, id: 'x1', famille: { id: 'inconnue', label: 'X' } });
    const badDup = E.biblioValider660({ ...F, id: 'biblio-ex-qf', ressources: [{ id: 'QF-IND-01', type: 'indicateur', label: 'doublon' }] });
    const badPriv = E.biblioValider660({ ...F, id: 'x-priv-2', source: 'export privé interne RH' });
    const badTypeMeta = E.biblioValider660({ ...F, id: 'x-type-1', meta: { ...F.meta, version: 'abc' } });
    const badContenu = E.biblioValider660({ ...F, id: 'x-type-2', ressources: [{ id: 'QF-TYP-01', type: 'indicateur', label: 'x', contenu: 123 }] });
    const badRessTab = E.biblioValider660({ ...F, id: 'x-type-3', ressources: 'non' });
    const offSansAuth = E.biblioValider660({ ...F, id: 'x-off-1', meta: { ...F.meta, statutValidation: 'validé métier officiel' } });
    const offAvecAuth = E.biblioValider660({ ...F, id: 'x-off-2', meta: { ...F.meta, statutValidation: 'validé métier', autorisationEcrite: 'LIC-FICT-001' } });
    const noThrow = [null, 'str', 42, { schemaVersion: '1.0.0' }].map(x => { try { const v = E.biblioValider660(x); return v.ok === false; } catch (e) { return 'THROW'; } });
    const impJson = E.biblioImporter660('pas du json', 'x.json');
    const imp = E.biblioImporter660(fix, 'biblio-fixture-v660.json');
    const storeApresImp = JSON.parse(localStorage.getItem(E.BIBLIO_KEY660) || '{}');
    const srcOK = (storeApresImp.libs || [])[0] ? (storeApresImp.libs[0].source === 'fixture-test-fictive' && storeApresImp.libs[0].fichierImport === 'biblio-fixture-v660.json') : false; // provenance d'origine conservée, distincte du nom du fichier
    const existeApresImp = E.biblioExiste660('QF-TEST-01');
    const imp2 = E.biblioImporter660(fix, 'encore.json'); // même id -> remplace
    const store = JSON.parse(localStorage.getItem(E.BIBLIO_KEY660) || '{}');
    // échec d'écriture : writeLocal410 -> false => import refusé, store inchangé
    const w0 = window.writeLocal410;
    window.writeLocal410 = () => false;
    const impFail = E.biblioImporter660(JSON.stringify({ ...F, id: 'lib-echec-1' }), 'echec.json');
    window.writeLocal410 = w0;
    const storeApres = JSON.parse(localStorage.getItem(E.BIBLIO_KEY660) || '{}');
    // cycle export/import : le store exporté contient des bibliothèques -> on réimporte chaque lib
    const json = E.biblioExporterJson660();
    localStorage.removeItem(E.BIBLIO_KEY660);
    let impBok = true; const st0 = JSON.parse(json);
    for (const l of (st0.libs || [])) { const rr = E.biblioImporter660(JSON.stringify(l), 'copie-export.json'); if (!rr.ok) impBok = false; }
    const impB = impBok;
    const st2 = JSON.parse(localStorage.getItem(E.BIBLIO_KEY660) || '{}');
    return {
      valide: valide.ok, badSchema: badSchema.ok, errSchema: badSchema.errors[0] || '',
      badFam: badFam.ok, badDup: badDup.ok, errDup: (badDup.errors.join(';')).slice(0, 80), badPriv: badPriv.ok, errPriv: (badPriv.errors.join(';')).slice(0, 60),
      badTypeMeta: badTypeMeta.ok, errTypeMeta: (badTypeMeta.errors.join(';')).slice(0, 90), badContenu: badContenu.ok, badRessTab: badRessTab.ok,
      offSansAuth: offSansAuth.ok, errOff: (offSansAuth.errors.join(';')).slice(0, 120), offAvecAuth: offAvecAuth.ok,
      noThrow, impJson: impJson.ok, errJson: (impJson.errors[0] || '').slice(0, 40),
      imp: imp.ok, imp2: imp2.ok, srcOK,
      existe: existeApresImp,
      nbLibsImportees: (store.libs || []).length, nbRess: (store.libs || [])[0] ? store.libs[0].ressources.length : 0,
      impFail: impFail.ok, nbLibsApresEchec: (storeApres.libs || []).length, srcApresEchec: (storeApres.libs || [])[0] ? storeApres.libs[0].source : null,
      impB: impB, nbLibsB: (st2.libs || []).length, srcB: (st2.libs || [])[0] ? st2.libs[0].source : null, ficB: (st2.libs || [])[0] ? st2.libs[0].fichierImport : null,
    };
  }, FIXB);
  console.log('BIBVAL660', JSON.stringify(r));
  expect(r.valide).toBe(true);
  expect(r.badSchema).toBe(false); expect(r.errSchema).toContain('schemaVersion');
  expect(r.badFam).toBe(false);
  expect(r.badDup).toBe(false); expect(r.errDup).toContain('déjà utilisé');
  expect(r.badPriv).toBe(false); expect(r.errPriv).toContain('priv');
  expect(r.badTypeMeta).toBe(false); expect(r.errTypeMeta).toContain('version');
  expect(r.badContenu).toBe(false);
  expect(r.badRessTab).toBe(false);
  expect(r.offSansAuth).toBe(false); expect(r.errOff).toContain('autorisationEcrite'); // validation technique ≠ autorisation métier
  expect(r.offAvecAuth).toBe(true);
  expect(r.noThrow).toEqual([true, true, true, true]);   // aucune exception non gérée
  expect(r.impJson).toBe(false); expect(r.errJson).toContain('JSON illisible');
  expect(r.imp).toBe(true); expect(r.imp2).toBe(true);
  expect(r.srcOK).toBe(true);                               // source d'origine conservée, fichierImport distinct
  expect(r.existe).toBe(true);
  expect(r.nbLibsImportees).toBe(1);                        // remplacé, pas dupliqué
  expect(r.nbRess).toBe(2);
  expect(r.impFail).toBe(false);                            // échec d'écriture = refus propre
  expect(r.nbLibsApresEchec).toBe(1); expect(r.srcApresEchec).toBe('fixture-test-fictive'); // bibliothèque existante préservée
  expect(r.impB).toBe(true); expect(r.nbLibsB).toBe(1);
  expect(r.srcB).toBe('fixture-test-fictive'); expect(r.ficB).toBe('copie-export.json'); // cycle export/import OK, provenance ≠ nom du fichier d'import
});

// ---------- n°249 : détection locale des familles dans le dossier (0 appel IA) + rendu des cases ----------
test('v7.0.0 n°249 — biblioFamillesDossier660 détecte « Agences Interventions » depuis la fiche de poste (0 appel IA) ; majBiblio660 rend les cases dans le panneau replié', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    window.__calls = 0;
    const E = window.__EAP660;
    const fams = E.biblioFamillesDossier660();
    E.majBiblio660();
    return {
      calls: window.__calls,
      ai: fams.find(f => f.id === 'agences-interventions'),
      apa: fams.find(f => f.id === 'apa'),
      cases: [...document.querySelectorAll('#biblio-familles660 input[type=checkbox]')].map(c => c.dataset.fam),
      ressAI: E.biblioRessources660('agences-interventions', 6).map(x => ({ id: x.id, pertinent: x.pertinent, statut: x.statut, transmissible: x.transmissible, version: x.version })),
    };
  });
  console.log('DETECT660', JSON.stringify(r));
  expect(r.calls).toBe(0);                       // consultation 100 % locale
  expect(r.ai.detectee).toBe(true); expect(r.ai.nbRessources).toBe(3);
  expect(r.apa.detectee).toBe(false);
  expect(r.cases.sort()).toEqual(['agences-interventions', 'apa', 'qf', 'strategie']); // v7.0.0
  expect(r.ressAI.length).toBe(3);
  expect(r.ressAI.every(x => x.statut === 'exemple-fictif-non-officiel')).toBe(true);
  expect(r.ressAI.every(x => x.transmissible === false)).toBe(true);  // fictifs NON transmissibles hors mode démo
  expect(r.ressAI.some(x => x.pertinent)).toBe(true);   // mots-clés présents dans le dossier
});

// ---------- n°250 : sélection persistée + prompt : fictifs EXCLUS hors mode démo ; mode démo = fictifs transmis (ids, version, statut) + règle 11 + NNI fictif masqué ----------
test('v7.0.0 n°250 — case biblio cochée = persistée dans params (0 appel IA) ; prompt « Bibliothèques métiers » : hors mode démo AUCUN contenu fictif transmis ; en mode démo ressources fictives transmises avec version + statut, NNI fictif masqué, règle 11', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await page.evaluate((fix) => { window.__EAP660.biblioImporter660(fix, 'biblio-fixture-v660.json'); }, FIXB);
  const r = await page.evaluate(() => {
    const E = window.__EAP660;
    E.majBiblio660();
    const cbAI = document.getElementById('gen-biblio-agences-interventions660');
    const cbQF = document.getElementById('gen-biblio-qf660');
    cbAI.click(); cbQF.click(); // sélection explicite -> persistée, 0 appel IA
    const p = params610(objSig600(), currentRole);
    return { calls: window.__calls || 0, biblioParams: p.biblio };
  });
  expect(r.calls).toBe(0);
  expect(r.biblioParams['agences-interventions']).toBe(true);
  expect(r.biblioParams['qf']).toBe(true);
  // --- mode NORMAL : les fictifs (exemples + fixture) ne partent PAS ---
  const g = await genStub(page);
  const pr = await page.evaluate(() => ({ calls: window.__calls, prompt: window.__prompt || '' }));
  console.log('PROMPT660-normal', pr.prompt.length, 'cars');
  expect(g.calls).toBe(1);
  expect(pr.prompt).toContain('BIBLIOTHÈQUES MÉTIERS');
  expect(pr.prompt).toContain('aucune ressource validée transmise');  // exemples fictifs exclus hors mode démo
  expect(pr.prompt).not.toContain('AI-IND-01');           // fictif non transmis
  expect(pr.prompt).not.toContain('QF-TEST-01');         // fixture fictive non transmise non plus
  expect(pr.prompt).toContain('11.');                     // règle 11 (jamais d'invention, quiz ≠ habilitation)
  expect(pr.prompt).not.toContain('1 85 05 78');
  // --- mode DÉMO : les fictifs partent, version + statut indiqués, NNI masqué en ligne ---
  await page.evaluate(() => { localStorage.setItem('eap_biblio_demo660', '1'); });
  const g2 = await genStub(page);
  const pr2 = await page.evaluate(() => ({ calls: window.__calls, prompt: window.__prompt || '' }));
  console.log('PROMPT660-demo', pr2.prompt.length, 'cars');
  expect(g2.calls).toBe(1);
  expect(pr2.prompt).toContain('AI-IND-01');
  expect(pr2.prompt).toContain('QF-TEST-01');
  expect(pr2.prompt).toContain('version 0.1.0');        // version des exemples embarqués
  expect(pr2.prompt).toContain('version 0.2.0');         // version de la fixture importée (traçabilité)
  expect(pr2.prompt).toContain('exemple-fictif-non-officiel');
  expect(pr2.prompt).toContain('11.');
  expect(pr2.prompt).not.toContain('1 85 05 78');         // NNI fictif de la fixture masqué avant envoi
  expect(pr2.prompt).toMatch(/\[NNI\]|\[identifiant\]/);
});

// ---------- n°251 : génération — biblioRefs filtrées aux seules ressources SÉLECTIONNÉES et TRANSMISES (fictives exclues hors mode démo) + version conservée ----------
test('v7.0.0 n°251 — génération avec biblio : biblioRefs = uniquement ressources des familles cochées ET réellement transmises ; INVENT-99 et fictifs supprimés ; biblioRefsDetail conserve version/provenance', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  const exN = await page.evaluate(() => exPlan630());
  const resp = JSON.stringify({ propositions: [{ id: 'IA-B1', intitule: 'Objectif intervention fictif', description: 'desc', famille: 'exploitation', strategie: 'progression', exerciceCible: exN, justification: 'justif documentée (EA 2025)', justifications: [{ doc: 'DOC1', extrait: 'EA 2025 fictif : objectif disponibilité cible 98 %, constaté 98,2 % au 20/12/2024, atteint.', note: 'EA 2025' }], indicateurs: [{ type: 'delai', libelle: 'Délai intervention', unite: 'h', valeurInitiale: 6, valeurInitialeSource: 'saisie_manuelle', cible: 4, sens: 'baisse' }], echeance: '2027-12-31', jalons: [], moyens: '', dependances: '', risques: [], aConfirmer: [], variantes: [], biblioRefs: ['AI-REAL-01', 'AI-IND-01', 'INVENT-99'] }] });
  // bibliothèque « réelle » (statut validé métier + autorisation écrite fictive) dans la famille cochée
  await page.evaluate(() => {
    const E = window.__EAP660;
    const lib = { schemaVersion: '1.0.0', id: 'biblio-ai-reel', famille: { id: 'agences-interventions', label: 'Agences Interventions' }, source: 'source-autorisee-fictive',
      meta: { version: '1.3.0', dateMaj: '2026-11-30', perimetre: 'périmètre fictif autorisé', statutValidation: 'validé métier', autorisationEcrite: 'LIC-FICT-001', conditionsReutilisation: 'test uniquement' },
      ressources: [{ id: 'AI-REAL-01', type: 'indicateur', label: 'Délai d’intervention cible (fictif autorisé)', contenu: 'Indicateur fictif mais autorisé pour test.', motsCles: ['intervention', 'délai'], competencesRefs: ['CPT-ME-1'] }] };
    window.__EAP660.biblioImporter660(JSON.stringify(lib), 'biblio-reelle.json');
    E.majBiblio660();
    const cb = document.getElementById('gen-biblio-agences-interventions660'); if (cb) cb.click();
  });
  await genStub(page, resp);
  const r = await page.evaluate(() => {
    const d = window.__EAP600.objLoad600('employee');
    const p = (d.propositions || [])[0];
    const g = (d.generations || []).slice(-1)[0] || {};
    return { nbProps: (d.propositions || []).length, rejetes: g.rejetes, biblioRefs: p && p.biblioRefs, detail: p && p.biblioRefsDetail, calls: window.__calls };
  });
  console.log('BREF660', JSON.stringify(r));
  expect(r.calls).toBe(1);
  expect(r.nbProps).toBe(1);
  expect(r.biblioRefs).toEqual(['AI-REAL-01']);           // AI-IND-01 fictif non transmis (hors mode démo), INVENT-99 inconnu -> supprimés
  expect(r.detail[0].version).toBe('1.3.0');              // version conservée (traçabilité)
  expect(r.detail[0].provenance).toBe('source-autorisee-fictive');
  expect(r.detail[0].biblio).toBe('biblio-ai-reel');
});

// ---------- n°252 : 0 appel IA à la consultation des bibliothèques (navigation comprise) ----------
test('v7.0.0 n°252 — majBiblio660 / biblioRessources660 / bilan650 / restitution : 0 appel IA ; fonctionnement sans bibliothèque importée', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    window.__calls = 0;
    const E = window.__EAP660;
    localStorage.removeItem(E.BIBLIO_KEY660);          // aucune bibliothèque importée
    E.majBiblio660();
    const fams = E.biblioFamillesDossier660();
    const ress = E.biblioRessources660('qf', 6);
    const b = window.__EAP650.bilan650(exPlan630());
    const h2 = window.__EAP650.restitutionHtml650(2);
    const promptSansSel = E.biblioPrompt660({ biblio: {} });
    return { calls: window.__calls, nbFams: fams.length, ressEx: ress.length, bilan: b.length, h2: h2.length, promptVide: promptSansSel === '' };
  });
  console.log('ZERO660', JSON.stringify(r));
  expect(r.calls).toBe(0);
  expect(r.nbFams).toBe(4); // v7.0.0 : + famille « strategie » (socle public embarqué)
  expect(r.ressEx).toBe(3);                            // exemples fictifs toujours dispo même sans import (affichage local)
  expect(r.promptVide).toBe(true);                     // rien de transmis si aucune sélection
  expect(r.h2).toBeGreaterThan(0);
});

// ---------- n°253 : non-régression UX — 5 onglets, bilan + 3 restitutions OK, mobile 390 px sans débordement ----------
test('v7.0.0 n°253 — non-régression : 5 onglets, bilan + 3 restitutions OK, panneau biblio replié, mobile 390 px sans débordement horizontal', async ({ page }) => {
  test.setTimeout(150000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  await page.evaluate(() => {
    const E6 = window.__EAP600, M = window.__EAP620, E = window.__EAP660;
    const id1 = E6.objLoad600('employee').propositions.find(p => p.intitule.includes('disponibilit')).id;
    M.atelierConfirm620(id1);
    document.getElementById('bilan-view650').click();
    E.majBiblio660();
  });
  await page.waitForTimeout(400);
  const r = await page.evaluate(() => ({
    tabs: [...document.querySelectorAll('.tabs [data-tab]')].map(b => b.getAttribute('data-tab')),
    bilanOK: document.getElementById('bilan650').textContent.includes('disponibilit'),
    h1: window.__EAP650.restitutionHtml650(1).length,
    h3: window.__EAP650.restitutionHtml650(3).length,
    biblioReplie: !document.getElementById('gen-adv610').open,
    calls: window.__calls,
  }));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  console.log('NR660', JSON.stringify({ ...r, sw }));
  expect(r.tabs).toEqual(['accueil', 'dossier', 'analyser', 'evopro', 'reglages']);
  expect(r.bilanOK).toBe(true);
  expect(r.h1).toBeLessThan(r.h3);
  expect(r.biblioReplie).toBe(true);
  expect(r.calls).toBe(1);                             // seule la génération stubée
  expect(sw).toBeLessThanOrEqual(391);
});

// ---------- n°254 : mode démonstration isolé (case #biblio-demo660 persistée) — les fictifs ne alimentent jamais les objectifs réels hors mode démo ----------
test('v7.0.0 n°254 — mode démonstration : biblioDemo660/biblioTransmissible660 ; la case #biblio-demo660 persiste le flag (localStorage) ; hors démo les ressources fictives ne sont jamais transmissibles', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP660;
    const ex = E.biblioRessources660('qf', 6).find(x => x.statut === 'exemple-fictif-non-officiel');
    const cb = document.getElementById('biblio-demo660');
    return {
      demoAvant: E.biblioDemo660(), cbExiste: !!cb, cbCoche: !!(cb && cb.checked),
      transFictifHorsDemo: E.biblioTransmissible660(ex),
      transFictifDemo: (localStorage.setItem('eap_biblio_demo660', '1'), E.biblioTransmissible660(ex)),
      transReel: E.biblioTransmissible660({ statut: 'validé métier' }),
      transFictif: E.biblioTransmissible660({ statut: 'exemple-fictif-non-officiel' }),
    };
  });
  // bascule via la case -> flag persisté
  await page.evaluate(() => { const cb = document.getElementById('biblio-demo660'); cb.click(); });
  const r2 = await page.evaluate(() => ({
    demo: window.__EAP660.biblioDemo660(),
    ls: localStorage.getItem('eap_biblio_demo660'),
    transFictif: window.__EAP660.biblioTransmissible660({ statut: 'exemple-fictif-non-officiel' }),
    idsDemo: [...window.__EAP660.biblioIdsTransmises660({ biblio: { qf: true } })],
  }));
  console.log('DEMO660', JSON.stringify({ r, r2 }));
  expect(r.demoAvant).toBe(false);
  expect(r.cbExiste).toBe(true); expect(r.cbCoche).toBe(false);
  expect(r.transFictifHorsDemo).toBe(false);           // fictif jamais transmissible hors mode démo
  expect(r.transReel).toBe(true);
  expect(r2.demo).toBe(true); expect(r2.ls).toBe('1');
  expect(r2.transFictif).toBe(true);                    // mode démo explicite
  expect(r2.idsDemo).toContain('QF-IND-01');           // en mode démo les fictifs sont transmis (démo uniquement)
});
