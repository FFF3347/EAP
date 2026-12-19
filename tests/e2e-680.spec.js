const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;
const FIXP = JSON.parse(fs.readFileSync(path.join(root, 'docs', 'objectifs-smart', 'fixtures', 'propositions-fixture-v1.1.0.json'), 'utf8'));
const FIXS = fs.readFileSync(path.join(root, 'docs', 'objectifs-smart', 'fixtures', 'enedis-pih2030-v1.0.0.json'), 'utf8');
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

// ---------- n°264 : socle v6.8.0 — version, module exposé, famille « strategie », 10 orientations publiques sourcées, fixture importable, 5 onglets, devise exacte, 0 appel IA ----------
test('v6.8.0 n°264 — version 6.8.0, __EAP680 exposé, famille « strategie » + type « orientation-strategique », socle public de 10 orientations (source/date/périmètre/version), fixture JSON valide (biblioValider660), 5 onglets, devise exacte, 0 appel IA', async ({ page }) => {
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
      tabs: [...document.querySelectorAll('.tabs [data-tab]')].map(b => b.getAttribute('data-tab')),
      devise: (document.getElementById('sec-parcours670') || {}).textContent || '',
      note: !!document.getElementById('biblio-strat680-note'),
    };
  }, FIXS);
  console.log('V680', JSON.stringify(r));
  expect(appFile).toMatch(/AssistRH-v6_8_0\.html$/);
  expect(r.ver).toBe('6.8.0');
  expect(r.ok).toBe(true);
  expect(r.calls).toBe(0);
  expect(r.fams).toEqual(['apa', 'qf', 'agences-interventions', 'strategie']);
  expect(r.types).toContain('orientation-strategique');
  expect(r.nbOr).toBe(10);
  expect(r.toutesSourcees).toBe(true);
  expect(r.ids).toContain('STRAT-SEC-01');
  expect(r.decl).toBe(true);
  expect(r.fixtureValide).toBe(true);
  expect(r.tabs).toEqual(['accueil', 'dossier', 'analyser', 'evopro', 'reglages']);
  expect(r.devise).toContain('Le passé est utile pour éclairer l’avenir');
  expect(r.note).toBe(true);
});

// ---------- n°265 : pertinence 100 % locale — match sécurité/réseau ; AUCUN rattachement artificiel sans match ----------
test('v6.8.0 n°265 — stratPertinentes680 déterministe : dossier sécurité/réseau → STRAT-SEC-01 + STRAT-RES-01 (≤ 3, hits) ; dossier sans rapport → [] (pas de rattachement artificiel) ; 0 appel IA', async ({ page }) => {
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
test('v6.8.0 n°266 — promptPropositions610 : bloc « ORIENTATIONS STRATÉGIQUES » + règle « ne JAMAIS transposer » quand pertinent, absent sinon ; biblio stratégie importée : incluse seulement si sélectionnée, NNI masqué en ligne, fictif exclu hors mode démo', async ({ page }) => {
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

// ---------- n°267 : génération IA (stub) — stratRefs locaux sur les propositions + détail version/source, affiché en détail replié ; 1 seul appel IA ----------
test('v6.8.0 n°267 — génération (1 appel IA stub) : chaque proposition a stratRefs ⊆ orientations pertinentes + stratRefsDetail (version/source/dateMaj) ; la carte affiche « Alignement stratégique » replié', async ({ page }) => {
  await pushDocs(page);
  await setKey(page);
  const r = await page.evaluate(async (resp) => {
    window.__calls = 0;
    window.routeGemini = async () => { window.__calls++; return { result: resp, model: 'modele-fictif-test' }; };
    await window.__EAP610.genererPropositions610(true);
    const d = window.__EAP600.objLoad600('employee');
    const props = (d.propositions || []).filter(p => p.generationId);
    const E680 = window.__EAP680;
    const pert = E680.stratPertinentes680(E680.stratTexteContexte610(window.__EAP600.contexteDetail600 ? window.__EAP600.contexteDetail600() : { docs: [] }), 3).map(o => o.id);
    return {
      calls: window.__calls, nb: props.length,
      stratRefs: props.map(p => p.stratRefs || []),
      detail: props.length ? props[0].stratRefsDetail : [],
      pert,
      html: document.getElementById('proplist610').innerHTML,
    };
  }, RESP_GEN);
  console.log('GEN680', JSON.stringify({ calls: r.calls, nb: r.nb, stratRefs: r.stratRefs, pert: r.pert, detail0: r.detail[0] }));
  expect(r.calls).toBe(1);
  expect(r.nb).toBeGreaterThan(0);
  expect(r.stratRefs.length).toBeGreaterThan(0);
  for (const sr of r.stratRefs) for (const id of sr) expect(r.pert).toContain(id); // jamais une orientation non pertinente
  expect(r.stratRefs[0]).toContain('STRAT-SEC-01');
  expect(r.detail[0].version).toBe('1.0.0');
  expect(r.detail[0].sourceUrl).toContain('enedis.fr');
  expect(r.html).toContain('Alignement stratégique');
  expect(r.html).toContain('transposée telle quelle');
});

// ---------- n°268 : parcours 670 — bloc « Alignements stratégiques publics détectés » replié (0 appel IA) ; personnalisation IA (1 appel) : payload + règle anti-transposition ----------
test('v6.8.0 n°268 — parcours : alignements affichés en replié (source publique, version, déclinaisons non officielles), 0 appel IA à la consultation ; bouton IA : 1 appel, payload orientationsStrategiques + règle « JAMAIS transposées »', async ({ page }) => {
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
test('v6.8.0 n°269 — import du socle : fixture valide ; JSON invalide refusé proprement ; réimport = remplacement sans doublon (biblioRessources660 dédoublonné) ; cycle export/import ; biblio existante préservée en cas d’échec', async ({ page }) => {
  const r = await page.evaluate((fix) => {
    const E6 = window.__EAP660, E680 = window.__EAP680;
    const avant = biblioStore660();
    const impBad = E6.biblioImporter660('{ json invalide !!!', 'casse.json');
    const impBad2 = E6.biblioImporter660(JSON.stringify({ schemaVersion: '9.9.9' }), 'bad2.json');
    const storeApresBad = biblioStore660();
    const impOK = E6.biblioImporter660(fix, 'enedis-pih2030-v1.0.0.json');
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
  expect(r.ficApres1erImp).toBe('enedis-pih2030-v1.0.0.json'); // 1er import : nom de fichier retenu
  expect(r.fichierImport).toBe('copie-export.json');          // réimport via export : remplacé, provenance (source) intacte
});

// ---------- n°270 : non-régression navigation/mobile — 0 appel IA, 390 px sans débordement avec le bloc stratégique rendu, devise exacte ----------
test('v6.8.0 n°270 — non-régression : navigation + parcours + bilan = 0 appel IA ; mobile 390 px sans débordement horizontal avec alignements rendus ; devise exacte conservée', async ({ page }) => {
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
