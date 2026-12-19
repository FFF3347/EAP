const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;
const FIXP = JSON.parse(fs.readFileSync(path.join(root, 'docs', 'objectifs-smart', 'fixtures', 'propositions-fixture-v1.1.0.json'), 'utf8'));
const FIXS = fs.readFileSync(path.join(root, 'docs', 'objectifs-smart', 'fixtures', 'enedis-pih2030-v1.1.0.json'), 'utf8');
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

async function pushDocs(page, extra) {
  await page.evaluate((xtra) => {
    docs.push(
      { id: 'DOC1', type: 'EA', year: '2025', name: 'EA 2025 fictif.pdf', pdfFile: null, text: 'EA 2025 fictif : objectif disponibilité cible 98 %, constaté 98,2 % au 20/12/2024, atteint. Chantier : consignation, sécurité, EPI, prévention des risques.', short: false, unsure: false, alias: '' },
      { id: 'DOC2', type: 'EA', year: '2026', name: 'EA 2026 fictif.pdf', pdfFile: null, text: 'EA 2026 fictif : disponibilité constatée 99,1 %, cible 99,5 %.', short: false, unsure: false, alias: '' },
      { id: 'DOC4', type: 'Fiche de poste', year: '2026', name: 'Fiche de poste fictive.pdf', pdfFile: null, text: 'Fiche de poste fictive : agence d’intervention, dépannage, astreinte, compteur, exploitation réseau.', short: false, unsure: false, alias: '' }
    );
    if (xtra) docs.push(xtra);
  }, extra || null);
}

async function setKey(page) {
  await page.evaluate(k => { const el = document.getElementById('key'); el.value = k; el.dispatchEvent(new Event('input')); }, KEY);
}

const RESP_GEN = JSON.stringify(FIXP.reponseIA);

// ---------- n°264 : socle v6.8.1 — version, module exposé, famille « strategie », 10 orientations publiques sourcées, fixture importable, 5 onglets, devise exacte, 0 appel IA ----------
test('v6.8.1 n°264 — version 6.8.1, __EAP680 exposé, famille « strategie » + type « orientation-strategique », socle public de 10 orientations (source/date/périmètre/version), fixture JSON valide (biblioValider660), 5 onglets, devise exacte, 0 appel IA', async ({ page }) => {
  const r = await page.evaluate((fix) => {
    window.__calls = 0;
    const E = window.__EAP680, E6 = window.__EAP660;
    const fams = E6.FAMILLES660.map(f => f.id);
    const ors = E.stratOrientations680();
    const v = E6.biblioValider660(JSON.parse(fix));
    document.querySelector('.tabs [data-tab="evopro"]').click();
    return {
      ver: APP_VERSION, calls: window.__calls,
      ok: !!E && ['stratSocle680','stratLibs680','stratOrientations680','stratTexteContexte610','stratPertinentes680','stratDetail680','stratBlocPrompt680'].every(k => typeof E[k] === 'function'),
      fams, types: E6.TYPES_RESSOURCE660,
      nbOr: ors.length,
      toutesSourcees: ors.every(o => /^https:\/\/www\.enedis\.fr\//.test(o.sourceUrl) && o.version && o.dateMaj && o.perimetre && o.statut === 'public' && o.transmissible === true),
      ids: ors.map(o => o.id),
      decl: ors.every(o => o.declinaisonsParFamille && Object.keys(o.declinaisonsParFamille).length > 0),
      fixtureValide: v.ok, fixtureErrs: v.errors,
      versSocle: ors.every(o => o.version === '1.1.0'),
      secSource2: (ors.find(o => o.id === 'STRAT-SEC-01') || {}).sourceUrl2 || '',
      tabs: [...document.querySelectorAll('.tabs [data-tab]')].map(b => b.getAttribute('data-tab')),
      devise: (document.getElementById('sec-parcours670') || {}).textContent || '',
      note: !!document.getElementById('biblio-strat680-note'),
    };
  }, FIXS);
  console.log('V680', JSON.stringify(r));
  expect(appFile).toMatch(/AssistRH-v6_8_1\.html$/);
  expect(r.ver).toBe('6.8.1');
  expect(r.ok).toBe(true);
  expect(r.calls).toBe(0);
  expect(r.fams).toEqual(['apa', 'qf', 'agences-interventions', 'strategie']);
  expect(r.types).toContain('orientation-strategique');
  expect(r.nbOr).toBe(10);
  expect(r.toutesSourcees).toBe(true);
  expect(r.ids).toContain('STRAT-SEC-01');
  expect(r.decl).toBe(true);
  expect(r.fixtureValide).toBe(true);
  expect(r.versSocle).toBe(true);                        // socle embarqué = v1.1.0 (sources actualisées)
  expect(r.secSource2).toContain('enedis.fr');           // source publique complémentaire (charte 2021)
  expect(r.tabs).toEqual(['accueil', 'dossier', 'analyser', 'evopro', 'reglages']);
  expect(r.devise).toContain('Le passé est utile pour éclairer l’avenir');
  expect(r.note).toBe(true);
});

// ---------- n°265 : pertinence 100 % locale — match sécurité/réseau ; AUCUN rattachement artificiel sans match ----------
test('v6.8.1 n°265 — stratPertinentes680 déterministe : dossier sécurité/réseau → STRAT-SEC-01 + STRAT-RES-01 (≤ 3, hits) ; dossier sans rapport → [] (pas de rattachement artificiel) ; 0 appel IA', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    window.__calls = 0;
    const E = window.__EAP680;
    const P = window.__EAP670.parcDonnees670();
    const m = E.stratPertinentes680(P.texteDossier, 3);
    return { calls: window.__calls, ids: m.map(o => o.id), hits: m.map(o => o.hits), nb: m.length, scoreTri: m.every((o, i, a) => i === 0 || a[i - 1].score >= o.score) };
  });
  const r2 = await page.evaluate(() => {
    const E = window.__EAP680;
    return { vide: E.stratPertinentes680('comptabilité fournisseurs factures notes de frais', 3) };
  });
  console.log('PERT680', JSON.stringify({ r, r2 }));
  expect(r.calls).toBe(0);
  expect(r.nb).toBeGreaterThan(0); expect(r.nb).toBeLessThanOrEqual(3);
  expect(r.ids).toContain('STRAT-SEC-01');   // consignation/sécurité/EPI/chantier présents
  expect(r.ids).toContain('STRAT-RES-01');     // exploitation réseau présent
  expect(r.hits[0].length).toBeGreaterThan(0);
  expect(r.scoreTri).toBe(true);
  expect(r2.vide).toEqual([]);                  // aucun mot-clé = aucune orientation (jamais d'artificiel)
});

// ---------- n°266 : le prompt de génération intègre le bloc stratégique (même appel IA) quand pertinent, avec règle anti-transposition ; NNI d'une biblio stratégie importée masqué ; fictif exclu hors démo ----------
test('v6.8.1 n°266 — promptPropositions610 : bloc « ORIENTATIONS STRATÉGIQUES » + règle « ne JAMAIS transposer » quand pertinent, absent sinon ; biblio stratégie importée : incluse seulement si sélectionnée, NNI masqué en ligne, fictif exclu hors mode démo', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E680 = window.__EAP680, E6 = window.__EAP660;
    const params = params610(objSig600(), currentRole);
    const data = objLoad600('employee', objSig600()) || {};
    const ctxSec = { docs: [{ doc: 'DOC1', type: 'EA', year: '2025', name: 'EA fictif.pdf', texte: 'chantier consignation sécurité EPI prévention des risques exploitation réseau' }], nonAnalyses: [] };
    const m1 = promptPropositions610(params, data, ctxSec);
    const user1 = m1.map(m => m.content).join('\n');
    const sys1 = m1[0].content;
    const ctxVide = { docs: [{ doc: 'DOC9', type: 'Autre', year: '2025', name: 'compta fictive.pdf', texte: 'comptabilité fournisseurs factures' }], nonAnalyses: [] };
    const m2 = promptPropositions610(params, data, ctxVide);
    const user2 = m2.map(m => m.content).join('\n');
    // biblio stratégie importée (publique, avec NNI fictif dans le contenu) + une fictive
    const libPub = JSON.stringify({ schemaVersion: '1.0.0', id: 'biblio-strat-test680', famille: { id: 'strategie', label: 'Test strat' }, source: 'public : test-fictif', meta: { version: '0.2.0', dateMaj: '2026-12-19', perimetre: 'test', statutValidation: 'public', conditionsReutilisation: 'test' }, ressources: [{ id: 'STRAT-TEST-680', type: 'orientation-strategique', label: 'Orientation test chantier', contenu: 'détail chantier avec NNI fictif 1 85 05 78 123 456 78 à masquer', motsCles: ['chantier'], sourceUrl: 'https://www.enedis.fr/sante-et-securite' }] });
    const libFict = JSON.stringify({ schemaVersion: '1.0.0', id: 'biblio-strat-fict680', famille: { id: 'strategie', label: 'Test fict' }, source: 'exemple-fictif', meta: { version: '0.1.0', dateMaj: '2026-12-18', perimetre: 'fictif', statutValidation: 'exemple-fictif-non-officiel', conditionsReutilisation: 'fictif' }, ressources: [{ id: 'STRAT-FICT-680', type: 'orientation-strategique', label: 'Orientation fictive chantier', contenu: 'contenu fictif chantier', motsCles: ['chantier'] }] });
    const imp1 = E6.biblioImporter660(libPub, 'strat-test.json');
    const imp2 = E6.biblioImporter660(libFict, 'strat-fict.json');
    const p2 = params610(objSig600(), currentRole); p2.biblio = { strategie: true }; paramsSave610(p2);
    const blocSel = E680.stratBlocPrompt680(p2, 'chantier consignation');
    const p3 = params610(objSig600(), currentRole); p3.biblio = { strategie: false }; paramsSave610(p3);
    const blocNonSel = E680.stratBlocPrompt680(p3, 'chantier consignation');
    let blocDemo = '';
    try { localStorage.setItem('eap_biblio_demo660', '1'); blocDemo = E680.stratBlocPrompt680(p2, 'chantier consignation'); localStorage.setItem('eap_biblio_demo660', '0'); } catch (e) {}
    const biblioPrompt = E6.biblioPrompt660(p2); // famille strategie déléguée : pas de STRAT- dans le bloc biblio
    return { imp1: imp1.ok, imp2: imp2.ok,
      blocPresent: user1.includes('ORIENTATIONS STRATÉGIQUES') && user1.includes('STRAT-SEC-01') && user1.includes('STRAT-RES-01'),
      regleSys: sys1.includes('ne JAMAIS transposer directement une ambition nationale') && sys1.includes('sous-déclaration'),
      schemaStratRefs: sys1.includes('stratRefs[]'),
      absentSiNonPertinent: !user2.includes('ORIENTATIONS STRATÉGIQUES'),
      blocSelContientTest: blocSel.includes('STRAT-TEST-680'), nniMasque: !blocSel.includes('1 85 05 78') && blocSel.includes('[NNI]'),
      fictifExcluHorsDemo: !blocSel.includes('STRAT-FICT-680'), fictifInclusEnDemo: blocDemo.includes('STRAT-FICT-680'),
      nonSelection: !blocNonSel.includes('STRAT-TEST-680'), // sans case cochée, la biblio importée ne part pas
      biblioPromptSansStrat: !biblioPrompt.includes('STRAT-'),
      builtinToujoursLa: blocNonSel.includes('STRAT-SEC-01') }; // le socle public embarqué reste dispo quand pertinent
  });
  console.log('PROMPT680', JSON.stringify(r));
  expect(r.imp1).toBe(true); expect(r.imp2).toBe(true);
  expect(r.blocPresent).toBe(true);
  expect(r.regleSys).toBe(true);
  expect(r.schemaStratRefs).toBe(true);
  expect(r.absentSiNonPertinent).toBe(true);
  expect(r.blocSelContientTest).toBe(true);
  expect(r.nniMasque).toBe(true);
  expect(r.fictifExcluHorsDemo).toBe(true);
  expect(r.fictifInclusEnDemo).toBe(true);
  expect(r.nonSelection).toBe(true);
  expect(r.biblioPromptSansStrat).toBe(true);
  expect(r.builtinToujoursLa).toBe(true);
});

// ---------- n°267 : génération IA (stub) — rattachement PAR PROPOSITION : chaque objectif ne reçoit QUE les orientations pertinentes pour LUI ; détail version/source ; carte repliée ; 1 seul appel IA ----------
test('v6.8.1 n°267 — génération (1 appel IA stub) : rattachement par proposition — proposition générique (comptabilité) → stratRefs [], proposition sécurité (chantier/consignation/EPI) → STRAT-SEC-01 ; stratRefsDetail version 1.1.0 + source enedis.fr ; carte « Alignement stratégique » repliée', async ({ page }) => {
  await pushDocs(page);
  await setKey(page);
  const RESP2 = JSON.stringify({ propositions: [
    { id: 'P-GEN-680', intitule: 'Poursuivre la disponibilité des lignes (≥ 99,5 %)', description: 'Consolider le gain documenté vers la cible 99,5 % en sécurisant la maintenance préventive.', famille: 'Production', strategie: 'progression', exerciceCible: 2026, justification: 'Tendance documentée sur deux exercices (DOC2) — progression raisonnable, sans extrapolation mécanique.', justifications: [{ doc: 'DOC2', extrait: 'disponibilité constatée 99,1 %, cible 99,5 %', note: 'résultat historique' }], indicateurs: [{ type: 'resultat', libelle: 'Taux de disponibilité moyen annuel des lignes', unite: '%', cible: 99.5 }], moyens: 'maintenance préventive' },
    { id: 'P-SEC-680', intitule: 'Objectif sécurité : chantier et consignation', description: 'Appliquer les règles vitales, la consignation et le port des EPI en prévention sur chaque chantier.', famille: 'Production', strategie: 'continuite', exerciceCible: 2026, justification: 'Faits documentés du dossier (DOC1) — chantier, consignation, sécurité, EPI, prévention des risques.', justifications: [{ doc: 'DOC1', extrait: 'Chantier : consignation, sécurité, EPI, prévention des risques', note: 'faits du dossier' }], indicateurs: [{ type: 'resultat', libelle: 'Interventions avec analyse de risque préalable', unite: '%', cible: 100 }], moyens: 'formation sécurité' }
  ] });
  const r = await page.evaluate(async (resp) => {
    window.__calls = 0;
    window.routeGemini = async () => { window.__calls++; return { result: resp, model: 'modele-fictif-test' }; };
    await window.__EAP610.genererPropositions610(true);
    const d = window.__EAP600.objLoad600('employee');
    const props = (d.propositions || []).filter(p => p.generationId);
    const pGen = props.find(p => /disponibilit/.test(String(p.intitule || '')));
    const pSec = props.find(p => /sécurité/.test(String(p.intitule || '')));
    return {
      calls: window.__calls, nb: props.length,
      genRefs: pGen ? (pGen.stratRefs || []) : null,
      secRefs: pSec ? (pSec.stratRefs || []) : null,
      secDetail: pSec && pSec.stratRefsDetail ? pSec.stratRefsDetail[0] : null,
      html: document.getElementById('proplist610').innerHTML,
    };
  }, RESP2);
  console.log('GEN680', JSON.stringify({ calls: r.calls, nb: r.nb, genRefs: r.genRefs, secRefs: r.secRefs, detail: r.secDetail }));
  expect(r.calls).toBe(1);
  expect(r.nb).toBe(2);
  expect(r.genRefs).toEqual([]);                        // proposition générique : AUCUN rattachement artificiel
  expect(r.secRefs).toContain('STRAT-SEC-01');          // pertinent pour CET objectif uniquement
  expect(r.secRefs.length).toBeLessThanOrEqual(3);
  expect(r.secDetail.version).toBe('1.1.0');
  expect(r.secDetail.sourceUrl).toContain('enedis.fr');
  expect(r.html).toContain('Alignement stratégique');
  expect(r.html).toContain('transposée telle quelle');
});

// ---------- n°268 : parcours 670 — bloc « Alignements stratégiques publics détectés » replié (0 appel IA) ; personnalisation IA (1 appel) : payload + règle anti-transposition ----------
test('v6.8.1 n°268 — parcours : alignements affichés en replié (source publique, version, déclinaisons non officielles), 0 appel IA à la consultation ; bouton IA : 1 appel, payload orientationsStrategiques + règle « JAMAIS transposées »', async ({ page }) => {
  await pushDocs(page);
  const r1 = await page.evaluate(() => {
    window.__calls = 0;
    document.querySelector('.tabs [data-tab="evopro"]').click();
    window.__EAP670.majParcours670();
    const html = document.getElementById('parcours670').innerHTML;
    const st = document.getElementById('parcours-status670').textContent || '';
    return { calls: window.__calls, html, st };
  });
  const RESP = JSON.stringify({ suggestions: [{ type: 'formation', action: 'Formation fictive sécurité', interet: 'i', resultat: 'r', moyens: 'm', echeance: '2027-12-31', justification: 'j' }] });
  const r2 = await page.evaluate(async (resp) => {
    window.__calls = 0;
    window.geminiIndexOnce = (messages) => { window.__msgs680 = JSON.stringify(messages); return Promise.resolve(resp); };
    window.routeGemini = async (job, reqFn) => { window.__calls++; const raw = await reqFn('modele-fictif-test', null); return { result: raw, model: 'modele-fictif-test' }; };
    const rIA = await window.__EAP670.parcoursIA670();
    return { calls: window.__calls, nbIA: rIA.nbIA, msgs: window.__msgs680 || '' };
  }, RESP);
  console.log('PARC680', JSON.stringify({ c1: r1.calls, bloc: r1.html.includes('Alignements stratégiques publics détectés'), st: r1.st.slice(0, 90), c2: r2.calls, nbIA: r2.nbIA, stratInMsgs: r2.msgs.includes('STRAT-SEC-01') }));
  expect(r1.calls).toBe(0);
  expect(r1.html).toContain('Alignements stratégiques publics détectés');
  expect(r1.html).toContain('STRAT-SEC-01');
  expect(r1.html).toContain('enedis.fr');
  expect(r1.html).toContain('non officiels');
  expect(r1.html).toContain('jamais la sous-déclaration');
  expect(r1.st).toContain('alignement');
  expect(r2.calls).toBe(1);
  expect(r2.nbIA).toBe(1);
  expect(r2.msgs).toContain('orientationsStrategiques');
  expect(r2.msgs).toContain('STRAT-SEC-01');
  expect(r2.msgs).toContain('JAMAIS transposées');
});

// ---------- n°269 : import/validation du socle — fixture OK, JSON invalide refusé sans exception, doublons évités, cycle export/import ----------
test('v6.8.1 n°269 — import du socle : fixture valide ; JSON invalide refusé proprement ; réimport = remplacement sans doublon (biblioRessources660 dédoublonné) ; cycle export/import ; biblio existante préservée en cas d’échec', async ({ page }) => {
  const r = await page.evaluate((fix) => {
    const E6 = window.__EAP660, E680 = window.__EAP680;
    const avant = biblioStore660();
    const impBad = E6.biblioImporter660('{ json invalide !!!', 'casse.json');
    const impBad2 = E6.biblioImporter660(JSON.stringify({ schemaVersion: '9.9.9' }), 'bad2.json');
    const storeApresBad = biblioStore660();
    const impOK = E6.biblioImporter660(fix, 'enedis-pih2030-v1.1.0.json');
    const ficApres1erImp = (biblioStore660().libs.find(l => l.id === 'biblio-strat-enedis-pih2030') || {}).fichierImport;
    const ressApres = E680.stratOrientations680();
    const ressBiblio = E6.biblioRessources660('strategie', 50).map(x => x.id);
    const doublons = ressBiblio.length !== new Set(ressBiblio).size;
    const exp = JSON.parse(E6.biblioExporterJson660());
    const reimp = E6.biblioImporter660(JSON.stringify(exp.libs.find(l => l.id === 'biblio-strat-enedis-pih2030')), 'copie-export.json'); // cycle : exporter le stock, réimporter la lib
    const provOK = (biblioStore660().libs.find(l => l.id === 'biblio-strat-enedis-pih2030') || {}).source;
    return {
      bad1: impBad.ok, bad2: impBad2.ok,
      storePreservee: JSON.stringify(storeApresBad) === JSON.stringify(avant),
      impOK: impOK.ok, nbOr: ressApres.length,
      doublons, reimpOK: reimp.ok, prov: String(provOK || '').slice(0, 40), ficApres1erImp,
      fichierImport: (biblioStore660().libs.find(l => l.id === 'biblio-strat-enedis-pih2030') || {}).fichierImport,
    };
  }, FIXS);
  console.log('IMP680', JSON.stringify(r));
  expect(r.bad1).toBe(false); expect(r.bad2).toBe(false);
  expect(r.storePreservee).toBe(true);
  expect(r.impOK).toBe(true);
  expect(r.nbOr).toBe(10);                       // socle embarqué + importé = toujours 10 (pas de doublon)
  expect(r.doublons).toBe(false);
  expect(r.reimpOK).toBe(true);
  expect(r.prov).toContain('public');            // provenance d'origine conservée
  expect(r.ficApres1erImp).toBe('enedis-pih2030-v1.1.0.json'); // 1er import : nom de fichier retenu
  expect(r.fichierImport).toBe('copie-export.json');          // réimport via export : remplacé, provenance (source) intacte
});

// ---------- n°270 : non-régression navigation/mobile — 0 appel IA, 390 px sans débordement avec le bloc stratégique rendu, devise exacte ----------
test('v6.8.1 n°270 — non-régression : navigation + parcours + bilan = 0 appel IA ; mobile 390 px sans débordement horizontal avec alignements rendus ; devise exacte conservée', async ({ page }) => {
  await pushDocs(page);
  await setKey(page);
  const r = await page.evaluate(() => {
    window.__calls = 0;
    for (const t of ['evopro', 'analyser', 'dossier', 'accueil', 'evopro']) document.querySelector('.tabs [data-tab="' + t + '"]').click();
    window.__EAP670.majParcours670();
    return { calls: window.__calls, tabs: [...document.querySelectorAll('.tabs [data-tab]')].map(x => x.getAttribute('data-tab')), devise: document.getElementById('sec-parcours670').textContent };
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  console.log('NR680', JSON.stringify({ calls: r.calls, sw }));
  expect(r.calls).toBe(0);
  expect(r.tabs).toEqual(['accueil', 'dossier', 'analyser', 'evopro', 'reglages']);
  expect(r.devise).toContain('Le passé est utile pour éclairer l’avenir');
  expect(sw).toBeLessThanOrEqual(391);
});

// ---------- n°271 : parcours — ids stables, décisions (retenue/écartée/intégrée) préservées aux recalculs et à l'IA, fusion sans doublon ----------
test('v6.8.1 n°271 — parcours : ids stables (S670-hash), décisions préservées au recalcul (retenue) et après IA, aucune fusion en doublon ; 0 appel IA hors bouton IA explicite', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(async () => {
    const E67 = window.__EAP670;
    window.__calls = 0;
    // écart GPEC fictif -> au moins 1 suggestion déterministe
    const ref = refLoad611(); const ev = compLoad611(objSig600(), currentRole) || { evaluations: {} };
    const c0 = (ref.competences || [])[0];
    ev.evaluations = ev.evaluations || {}; ev.evaluations[c0.id] = { requis: 3, auto: 1, manager: null, cible: 0, statutValidation: 'a_valider' };
    compSave611(ev);
    const r1 = E67.parcoursRecalculer670();
    const ids1 = r1.suggestions.map(s => s.id);
    const stable1 = r1.suggestions.every(s => /^S670-[a-z0-9]+$/.test(s.id));
    const s0 = r1.suggestions[0];
    E67.parcoursSetStatut670(s0.id, 'retenue');
    const r2 = E67.parcoursRecalculer670();
    const ids2 = r2.suggestions.map(s => s.id);
    const st0 = r2.suggestions.find(s => s.id === s0.id);
    const preserved = !!(st0 && st0.statut === 'retenue');
    const noDup = new Set(ids2).size === ids2.length;
    const RESP = JSON.stringify({ suggestions: [{ type: 'formation', action: 'Formation fictive sécurité chantier', interet: 'i', resultat: 'r', moyens: 'm', echeance: '2027-12-31', justification: 'j' }] });
    window.geminiIndexOnce = () => Promise.resolve(RESP);
    window.routeGemini = async (job, fn) => { window.__calls++; return { result: await fn('m', null), model: 'm' }; };
    const rIA = await E67.parcoursIA670();
    const idsIA = rIA.suggestions.map(s => s.id);
    const noDupIA = new Set(idsIA).size === idsIA.length;
    const rIA2 = await E67.parcoursIA670();
    const idsStableIA = JSON.stringify(rIA.suggestions.map(s => s.id)) === JSON.stringify(rIA2.suggestions.map(s => s.id));
    return { calls: window.__calls, nb1: r1.suggestions.length, stable1, ids1, sameIds: JSON.stringify(ids1) === JSON.stringify(ids2), preserved, noDup, nbIA: rIA.suggestions.length, noDupIA, idsStableIA };
  });
  console.log('STAB680', JSON.stringify(r));
  expect(r.nb1).toBeGreaterThan(0);
  expect(r.stable1).toBe(true);
  expect(r.sameIds).toBe(true);       // recalcul déterministe = mêmes ids stables
  expect(r.preserved).toBe(true);     // décision « retenue » préservée au recalcul
  expect(r.noDup).toBe(true);
  expect(r.calls).toBe(2);            // 2 clics IA explicites = 2 appels ; 0 sinon
  expect(r.noDupIA).toBe(true);
  expect(r.idsStableIA).toBe(true);   // ids IA stables d'un appel à l'autre
});

// ---------- n°272 : UN SEUL sélecteur d'objectif (hors cartes) ; intégration idempotente (deja) ; brouillon effectif sans objectif confirmé ----------
test('v6.8.1 n°272 — parcours : un seul sélecteur #parcours-obj670 (hors cartes) ; intégration idempotente (deja:true, 0 doublon de moyens) ; brouillon créé et RÉUTILISÉ même sans objectif confirmé', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E67 = window.__EAP670;
    const ref = refLoad611(); const ev = compLoad611(objSig600(), currentRole) || { evaluations: {} };
    const c0 = (ref.competences || [])[0];
    ev.evaluations = ev.evaluations || {}; ev.evaluations[c0.id] = { requis: 3, auto: 1, manager: null, cible: 0, statutValidation: 'a_valider' };
    compSave611(ev);
    E67.parcoursRecalculer670();
    E67.renderParcours670();
    const nbSelSansPlan = document.querySelectorAll('#parcours-obj670').length;
    const s0 = E67.parcours670()[0];
    const r1 = E67.parcoursIntegrer670(s0.id, null);                 // pas d'objectif confirmé -> brouillon
    const r2 = E67.parcoursIntegrer670(s0.id, null);                 // réintégration -> deja, même brouillon réutilisé
    // intégration dans un objectif existant (le brouillon confirmé) -> devMoyens idempotent
    const d = objLoad600('employee', objSig600());
    const p = (d.propositions || []).find(x => x.id === r1.objectifId); if (p) p.statut = 'validee_manuellement';
    objSave600(d, 'employee', objSig600());
    const r3 = E67.parcoursIntegrer670(s0.id, r1.objectifId);
    const r4 = E67.parcoursIntegrer670(s0.id, r1.objectifId);
    const props = (objLoad600('employee', objSig600()).propositions || []);
    const devKeys = Object.keys((props.find(x => x.id === r1.objectifId) || {}).devMoyens || {});
    E67.renderParcours670();
    const nbSelAvecPlan = document.querySelectorAll('#parcours-obj670').length;
    return { nbSelSansPlan, nbSelAvecPlan, ok1: r1.ok, brouillon: r1.brouillon, ok2: r2.ok, deja2: r2.deja, memeObj: r1.objectifId === r2.objectifId, nbProps: props.length, ok3: r3.ok, deja3: r3.deja, ok4: r4.ok, deja4: r4.deja, devKeys: devKeys.length, integree: (E67.parcours670().find(x => x.id === s0.id) || {}).integree === true };
  });
  console.log('IDEM680', JSON.stringify(r));
  expect(r.nbSelSansPlan).toBe(0);            // pas de sélecteur sans plan (brouillon proposé à la place)
  expect(r.nbSelAvecPlan).toBe(1);            // UN SEUL sélecteur, hors des cartes
  expect(r.ok1).toBe(true); expect(r.brouillon).toBe(true);
  expect(r.ok2).toBe(true); expect(r.deja2).toBe(true); expect(r.memeObj).toBe(true);
  expect(r.nbProps).toBe(1);                  // un seul brouillon créé (réutilisé ensuite)
  expect(r.ok3).toBe(true); expect(r.ok4).toBe(true); expect(r.deja4).toBe(true);
  expect(r.devKeys).toBe(1);                  // moyens : 1 seule entrée (pas de doublon)
  expect(r.integree).toBe(true);
});

// ---------- n°273 : moyens de développement lisibles partout (carte plan, export A4, restitutions 650 niveaux 1/2/3) — jamais « parcours670-… » ni objet brut ----------
test('v6.8.1 n°273 — moyens de développement en libellés humains (devMoyenLabel680) : carte plan + export A4/PDF + restitutions niveaux 1, 2 et 3 ; aucun id technique « parcours670- » affiché', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const d = objLoad600('employee', objSig600()) || { propositions: [] };
    d.propositions = [{ id: 'P-DEV-680', intitule: 'Objectif test fictif', description: 'desc', exerciceCible: exPlan630(), statut: 'validee_manuellement',
      indicateurs: [],
      devMoyens: { formation: true, autre: 'codéveloppement', 'parcours670-S670-abc': { type: 'formation', action: 'Montée en compétence sécurité chantier', moyens: 'formation + tutorat', echeance: '2027-06-30' } } }];
    objSave600(d, 'employee', objSig600());
    renderPlan630();
    const planHtml = document.getElementById('planannuel630').innerHTML;
    const expHtml = planExportHtml630(false);
    const r1 = restitutionHtml650(1), r2 = restitutionHtml650(2), r3 = restitutionHtml650(3);
    const label = devMoyenLabel680('parcours670-S670-abc', d.propositions[0].devMoyens['parcours670-S670-abc']);
    const brut = (s) => s.includes('parcours670-') || /\[object/.test(s);
    return { label, planHtml, expHtml, r1, r2, r3, planOK: planHtml.includes('Montée en compétence sécurité chantier') && !brut(planHtml), expOK: expHtml.includes('Montée en compétence sécurité chantier') && !brut(expHtml), r1OK: r1.includes('Montée en compétence') && !brut(r1), r2OK: r2.includes('Montée en compétence') && !brut(r2), r3OK: r3.includes('Montée en compétence') && !brut(r3) };
  });
  console.log('DEV680', JSON.stringify({ label: r.label, planOK: r.planOK, expOK: r.expOK, r1OK: r.r1OK, r2OK: r.r2OK, r3OK: r.r3OK }));
  expect(r.label).toContain('Montée en compétence sécurité chantier');
  expect(r.label).toContain('formation + tutorat');
  expect(r.planOK).toBe(true); expect(r.expOK).toBe(true);
  expect(r.r1OK).toBe(true); expect(r.r2OK).toBe(true); expect(r.r3OK).toBe(true);
});

// ---------- n°274 : bilan — constat qualitatif neutre = non évaluable (JAMAIS « non atteint ») ; « pas réalisé » = non atteint ----------
test('v6.8.1 n°274 — bilan : constat qualitatif neutre → etat « constate » + statut « non_evaluable » (jamais « non_atteint ») ; commentaire « pas réalisé » → etat/statut « non_atteint »', async ({ page }) => {
  const r = await page.evaluate(() => {
    const ex = exPlan630();
    const d = objLoad600('employee', objSig600()) || { propositions: [] };
    d.propositions = [
      { id: 'P-NEUTRE-680', intitule: 'Obj neutre fictif', description: '', exerciceCible: ex, statut: 'validee_manuellement',
        indicateurs: [{ libelle: 'Indicateur qualitatif', unite: '', valeurInitiale: 0, valeurInitialeSource: 'documentee', cible: 1 }],
        suivi: [{ ind: 0, at: ex + '-06-30', valeur: null, commentaire: 'constaté sur le terrain, à qualifier humainement' }] },
      { id: 'P-NONREAL-680', intitule: 'Obj non réalisé fictif', description: '', exerciceCible: ex, statut: 'validee_manuellement',
        indicateurs: [{ libelle: 'Indicateur', unite: '%', valeurInitiale: 0, valeurInitialeSource: 'documentee', cible: 100 }],
        suivi: [{ ind: 0, at: ex + '-06-30', valeur: null, commentaire: 'pas réalisé' }] }
    ];
    objSave600(d, 'employee', objSig600());
    const b = bilan650(ex);
    const neutre = b.find(o => o.id === 'P-NEUTRE-680');
    const nonreal = b.find(o => o.id === 'P-NONREAL-680');
    return { statutNeutre: neutre.statut, etatNeutre: neutre.lignes[0].etat, statutNonReal: nonreal.statut, etatNonReal: nonreal.lignes[0].etat };
  });
  console.log('BILAN680', JSON.stringify(r));
  expect(r.etatNeutre).toBe('constate');
  expect(r.statutNeutre).toBe('non_evaluable');   // constat neutre JAMAIS « non atteint »
  expect(r.etatNonReal).toBe('non_atteint');
  expect(r.statutNonReal).toBe('non_atteint');
});

// ---------- n°275 : réimport DIRECTE du fichier exporté (forme store {schemaVersion,libs[]}) sans manipulation JSON ----------
test('v6.8.1 n°275 — cycle export/import : le fichier exporté (forme store) se réimporte TEL QUEL (remplacement par id, 0 doublon) ; store vide refusé proprement', async ({ page }) => {
  const r = await page.evaluate((fix) => {
    const E6 = window.__EAP660;
    const imp = E6.biblioImporter660(fix, 'enedis-pih2030-v1.1.0.json');
    const exp = E6.biblioExporterJson660();                          // ← fichier exporté, tel quel
    const avant = biblioStore660().libs.length;
    const r1 = E6.biblioImporter660(exp, 'mon-export.json');          // réimport directe du store
    const apres = biblioStore660().libs.length;
    const rVide = E6.biblioImporter660('{"schemaVersion":"1.0.0","libs":[]}', 'vide.json');
    const rNonStore = E6.biblioImporter660('{"schemaVersion":"1.0.0"}', 'incomplet.json');
    return { impOK: imp.ok, ok: r1.ok, errors: r1.errors, avant, apres, nbLibs: (r1.libs || []).length, videOK: rVide.ok, incompletOK: rNonStore.ok };
  }, FIXS);
  console.log('STORE680', JSON.stringify(r));
  expect(r.impOK).toBe(true);
  expect(r.ok).toBe(true);                 // forme store acceptée sans manip
  expect(r.avant).toBe(1); expect(r.apres).toBe(1); expect(r.nbLibs).toBe(1); // remplacement, pas de doublon
  expect(r.videOK).toBe(false); expect(r.incompletOK).toBe(false);
});

// ---------- n°276 : « à valider » JAMAIS transmissible ; version importée valide (même id) REMPLACE l'embarquée ; retour à l'embarquée après retrait ----------
test('v6.8.1 n°276 — ressources « à valider / en attente » non transmissibles à l’IA (hors démo) ; import v9.9.9 du même id = remplace effectivement l’embarqué (1.1.0) ; retrait = retour à l’embarqué', async ({ page }) => {
  const r = await page.evaluate((fix) => {
    const E6 = window.__EAP660, E680 = window.__EAP680;
    const tAValider = E6.biblioTransmissible660({ statut: 'à valider' });
    const tAttente = E6.biblioTransmissible660({ statut: 'en attente de validation' });
    const tPublic = E6.biblioTransmissible660({ statut: 'public' });
    const tValide = E6.biblioTransmissible660({ statut: 'validé métier' });
    const f = JSON.parse(fix); f.meta.version = '9.9.9';
    const imp = E6.biblioImporter660(JSON.stringify(f), 'enedis-pih2030-v9.9.9.json');
    const vApres = (E680.stratOrientations680().find(o => o.id === 'STRAT-SEC-01') || {}).version;
    writeLocal410(BIBLIO_KEY660, { schemaVersion: '1.0.0', libs: [] }); // retrait de l'import
    const vRetrait = (E680.stratOrientations680().find(o => o.id === 'STRAT-SEC-01') || {}).version;
    return { tAValider, tAttente, tPublic, tValide, impOK: imp.ok, vApres, vRetrait, nb: E680.stratOrientations680().length };
  }, FIXS);
  console.log('TRANS680', JSON.stringify(r));
  expect(r.tAValider).toBe(false); expect(r.tAttente).toBe(false);
  expect(r.tPublic).toBe(true); expect(r.tValide).toBe(true);
  expect(r.impOK).toBe(true);
  expect(r.vApres).toBe('9.9.9');    // l'importé gagne effectivement
  expect(r.vRetrait).toBe('1.1.0');  // retour à l'embarqué après retrait
  expect(r.nb).toBe(10);
});

// ---------- n°277 : matching par MOT ENTIER (pas de correspondances accidentelles) ----------
test('v6.8.1 n°277 — stratMotPresent680 : « poste » matche « un poste de travail » mais PAS « posteur » ; « client » matche « accueil client » mais PAS « clientèle » ; pertinence sans match partiel', async ({ page }) => {
  const r = await page.evaluate(() => {
    const E = window.__EAP680;
    return {
      posteOK: E.stratMotPresent680('poste', 'un poste de travail à pourvoir'),
      posteurNON: E.stratMotPresent680('poste', 'le posteur arrive à 8 h'),
      clientOK: E.stratMotPresent680('client', 'accueil du client au téléphone'),
      clienteleNON: E.stratMotPresent680('client', 'toute la clientèle est servie'),
      epiOK: E.stratMotPresent680('epi', 'porter les EPI obligatoires sur chantier'),
      pertPosteur: E.stratPertinentes680('le posteur gère les tournées du secteur', 3).map(o => o.id),
      pertClientele: E.stratPertinentes680('toute la clientèle est servie sur le territoire', 3).map(o => o.id),
    };
  });
  console.log('MOT680', JSON.stringify(r));
  expect(r.posteOK).toBe(true); expect(r.posteurNON).toBe(false);
  expect(r.clientOK).toBe(true); expect(r.clienteleNON).toBe(false);
  expect(r.epiOK).toBe(true);
  expect(r.pertPosteur).not.toContain('STRAT-RES-01');   // « poste » (réseau) ne matche pas « posteur »
  expect(r.pertClientele).not.toContain('STRAT-CLI-01'); // « client » ne matche pas « clientèle »
});

// ---------- n°278 : lisibilité — aucun id « CPT-… » affiché dans l'évaluation GPEC (info-bulle), 320/390/430 px sans débordement, devise exacte, compte des contrôles visibles par onglet ----------
test('v6.8.1 n°278 — lisibilité : évaluation GPEC sans id « CPT-… » visible (title « réf. … » uniquement) ; onglets 5 ; compte des contrôles visibles journalisé ; devise exacte conservée ; mobile 320/390/430 px sans débordement horizontal', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    window.__calls = 0;
    const ref = refLoad611(); const ev = compLoad611(objSig600(), currentRole) || { evaluations: {} };
    const c0 = (ref.competences || [])[0];
    ev.evaluations = ev.evaluations || {}; ev.evaluations[c0.id] = { requis: 3, auto: 1, manager: null, cible: 0, statutValidation: 'a_valider' };
    compSave611(ev);
    window.__EAP611.renderEval611();
    const host = document.getElementById('gpec-eval-list611');
    const txt = host ? host.textContent : '';
    const titles = host ? [...host.querySelectorAll('[title]')].map(e => e.getAttribute('title')).join(' | ') : '';
    const compte = {};
    for (const t of ['accueil', 'dossier', 'analyser', 'evopro', 'reglages']) {
      document.querySelector('.tabs [data-tab="' + t + '"]').click();
      compte[t] = [...document.querySelectorAll('button,input,select,textarea,details>summary')].filter(e => e.getClientRects().length > 0).length;
    }
    document.querySelector('.tabs [data-tab="evopro"]').click();
    return { calls: window.__calls, cptVisible: /CPT-/.test(txt), titleRef: /réf\. CPT-/.test(titles), compte, devise: (document.getElementById('sec-parcours670') || {}).textContent || '' };
  });
  const sw = {};
  for (const w of [320, 390, 430]) {
    await page.setViewportSize({ width: w, height: 844 });
    await page.waitForTimeout(250);
    sw[w] = await page.evaluate(() => document.documentElement.scrollWidth);
  }
  console.log('UX680', JSON.stringify({ calls: r.calls, cptVisible: r.cptVisible, titleRef: r.titleRef, compte: r.compte, sw }));
  expect(r.calls).toBe(0);
  expect(r.cptVisible).toBe(false);          // aucun id CPT- affiché
  expect(r.titleRef).toBe(true);             // id en info-bulle « réf. CPT-… »
  expect(r.devise).toContain('Le passé est utile pour éclairer l’avenir');
  expect(Object.keys(r.compte)).toEqual(['accueil', 'dossier', 'analyser', 'evopro', 'reglages']);
  for (const w of [320, 390, 430]) expect(sw[w]).toBeLessThanOrEqual(w + 1);
});
