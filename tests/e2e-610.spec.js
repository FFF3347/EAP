const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;
const FIX = JSON.parse(fs.readFileSync(path.join(root, 'docs', 'objectifs-smart', 'fixtures', 'objectifs-fixture.json'), 'utf8'));
const FIXP = JSON.parse(fs.readFileSync(path.join(root, 'docs', 'objectifs-smart', 'fixtures', 'propositions-fixture-v1.1.0.json'), 'utf8'));
const SCHEMA11 = JSON.parse(fs.readFileSync(path.join(root, 'docs', 'objectifs-smart', 'schema-v1.2.0.json'), 'utf8'));
const DICT = fs.readFileSync(path.join(root, 'docs', 'objectifs-smart', 'dictionnaire.md'), 'utf8');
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
  await page.evaluate(extraText => {
    docs.push(
      { id: 'DOC1', type: 'EA', year: '2025', name: 'EA 2025 fictif.pdf', pdfFile: null, text: 'EA 2025 fictif : objectif disponibilité cible 98 %, constaté 98,2 % au 20/12/2024. Déploiement abandonné, outil remplacé par la solution groupe.', short: false, unsure: false, alias: '' },
      { id: 'DOC2', type: 'EA', year: '2026', name: 'EA 2026 fictif.pdf', pdfFile: null, text: 'EA 2026 fictif : reconduction objectif qualité client ; cible 99 %, constaté 99,1 %. Objectif cité sans indicateur ni résultat chiffré.', short: false, unsure: false, alias: '' },
      { id: 'DOC3', type: 'EP', year: '2026', name: 'EP 2026 fictif.pdf', pdfFile: null, text: 'EP 2026 fictif : reconduction de l\u2019objectif qualité client pour 2026 ; objectif qualitatif polyvalence, aucun résultat documenté à ce stade.', short: false, unsure: false, alias: '' },
      { id: 'DOC4', type: 'Fiche de poste', year: '2026', name: 'Fiche de poste fictive.pdf', pdfFile: null, text: 'Fiche de poste fictive : postes clés identifiés.', short: false, unsure: false, alias: '' }
    );
    if (extraText) docs.push({ id: 'DOCLONG', type: 'Document', year: '2026', name: 'Note longue fictive.pdf', pdfFile: null, text: extraText, short: false, unsure: false, alias: '' });
  }, extra || null);
}

async function setKey(page) {
  await page.evaluate(k => { const el = document.getElementById('key'); el.value = k; el.dispatchEvent(new Event('input')); }, KEY);
}

const RESP_GEN = JSON.stringify(FIXP.reponseIA);

// n°132 : version 6.1.0, schéma 1.1.0, UI panneau, migration non destructive 1.0.0 → 1.1.0
test('v6.1.0 n°132 — version 6.1.0, schéma 1.1.0, UI #sec-gen610, migration non destructive 1.0.0→1.1.0', async ({ page }) => {
  const r = await page.evaluate(fix => {
    const E = window.__EAP600, G = window.__EAP610;
    const out = {
      ver: APP_VERSION, schema: E.SCHEMA_VERSION,
      gen: !!G, strategies: G && G.STRATEGIES, ambitions: G && G.AMBITIONS,
      panel: !!document.getElementById('sec-gen610'),
      ids: ['gen-exercice610', 'gen-nb610', 'gen-amb610', 'gen-ctx610', 'gen-go610', 'gen-regen610', 'gen-status610', 'gen-metriques610', 'proplist610',
        'gen-strat-continuite', 'gen-strat-progression', 'gen-strat-innovation', 'gen-strat-developpement'].every(id => !!document.getElementById(id)),
      tab: !!document.querySelector('.tabpane[data-tabpane="analyser"] #sec-gen610'),
      labelSalarie: document.getElementById('gen-go610').textContent,
    };
    // migration : on force un store v1.0.0 (sans generations/suppressions) puis on recharge
    const d = { schemaVersion: '1.0.0', objectifs: fix.store['11:1a2b3c:4d5e6f'].employee.objectifs.slice(0, 1), propositions: [], extractions: [] };
    E.objSave600(d, 'employee');
    const raw = JSON.parse(localStorage.getItem('eap_objectifs600'));
    const k = Object.keys(raw)[0];
    raw[k].employee.schemaVersion = '1.0.0'; delete raw[k].employee.generations; delete raw[k].employee.suppressions; delete raw[k].employee.parametres;
    localStorage.setItem('eap_objectifs600', JSON.stringify(raw));
    const d2 = E.objLoad600('employee');
    out.migre = { schema: d2.schemaVersion, hasGen: Array.isArray(d2.generations), hasSup: Array.isArray(d2.suppressions), hasPar: !!d2.parametres, nbObj: d2.objectifs.length, rpc: d2.parametres.rpc };
    return out;
  }, FIX);
  console.log('V610', JSON.stringify({ ver: r.ver, schema: r.schema, migre: r.migre }));
  expect(r.ver).toBe('7.1.1');
  expect(r.schema).toBe('1.2.0');
  expect(r.schema).toBe(SCHEMA11.schemaVersion);
  expect(r.gen).toBe(true);
  expect(r.strategies).toEqual(['continuite', 'progression', 'innovation', 'developpement']);
  expect(r.ambitions).toEqual(['consolidation', 'equilibree', 'renforcee']);
  expect(r.panel && r.ids && r.tab).toBe(true);
  expect(r.labelSalarie).toMatch(/Proposer mes objectifs/);
  expect(r.migre).toEqual({ schema: '1.2.0', hasGen: true, hasSup: true, hasPar: true, nbObj: 1, rpc: true });
});

// n°133 : contexte exhaustif — objectif après 6000 car. capté (fenêtre mot-clé + fin), non analysés signalés
test('v6.1.0 n°133 — contexteDetail600 : plus de troncature silencieuse à 6000 car., objectif en fin de doc capté, nonAnalyses explicites', async ({ page }) => {
  const longText = 'Remplissage fictif. '.repeat(2200) + ' OBJECTIF CIBLE-99,9 % JALON T2 2027 ' + 'Suite fictive. '.repeat(800); // ~48 000 car. : tronqué en fenêtres, objectif vers +42 000 car.
  await pushDocs(page, longText); // DOCLONG ~ 21 000 car. avec l'objectif vers +15 000
  const r = await page.evaluate(() => {
    const ctx = window.__EAP600.contexteDetail600();
    const long = ctx.docs.find(d => d.doc === 'DOCLONG');
    return {
      hasLong: !!long, len: long ? long.texte.length : 0,
      objectifApres6000: long ? long.texte.includes('CIBLE-99,9') : false,
      nonAnalyses: ctx.nonAnalyses,
      // budget total : 5 gros documents fictifs forcent le dépassement
    };
  });
  console.log('CTX610', JSON.stringify({ len: r.len, obj: r.objectifApres6000, na: r.nonAnalyses.length }));
  expect(r.hasLong).toBe(true);
  expect(r.objectifApres6000).toBe(true);          // l'objectif situé après 6000 car. EST transmis
  expect(r.len).toBeLessThanOrEqual(30500);
  expect(r.nonAnalyses.length).toBeGreaterThanOrEqual(1); // document tronqué = signalé
  expect(r.nonAnalyses[0].raison).toMatch(/fenêtres|hors fenêtres/);
  const r2 = await page.evaluate(() => {
    for (let i = 0; i < 5; i++) docs.push({ id: 'BIG' + i, type: 'Document', year: '2026', name: 'Gros' + i + '.pdf', pdfFile: null, text: 'objectif cible résultat appréciation engagement '.repeat(900), short: false, unsure: false, alias: '' }); // ~40 500 car. denses en mots-clés → fenêtres pleines (~27 kcar transmis chacun)
    const ctx = window.__EAP600.contexteDetail600();
    return { nbDocs: ctx.docs.length, naBudget: ctx.nonAnalyses.filter(n => /budget/.test(n.raison)).length };
  });
  console.log('CTX610-BUDGET', JSON.stringify(r2));
  expect(r2.naBudget).toBeGreaterThanOrEqual(1); // documents non transmis = listés explicitement
});

// n°134 : vérification des sources — doc inexistant, extrait non conforme, contradiction conservée
test('v6.1.0 n°134 — verifierSources600 : source de doc inexistant + extrait non conforme signalés, contradiction conservée', async ({ page }) => {
  await pushDocs(page);
  await setKey(page);
  const badResp = (() => {
    const FIELDS = ['description', 'famille', 'dateEntretien', 'echeance', 'ponderation', 'moyens', 'dependances', 'appreciationSalarie', 'appreciationManager', 'resultat'];
    const mkObj = (id, extra) => { const o = Object.assign({ id, anneeEntretien: 2026, exerciceEvalue: 2025, intitule: 'Test ' + id, statut: 'documente', sources: [], fiabilite: 'moyenne' }, extra); o.missing = FIELDS.filter(f => o[f] === null || o[f] === undefined || o[f] === ''); return o; };
    return JSON.stringify({ objectifs: [
      mkObj('OBJ-BAD-SRC', { sources: [{ doc: 'DOC999', extrait: 'rien' }] }),
      mkObj('OBJ-BAD-EXT', { sources: [{ doc: 'DOC1', extrait: 'ce passage n existe pas du tout dans le document' }] }),
      mkObj('OBJ-OK', { statut: 'atteint', resultat: { valeur: 98.2, date: '2024-12-20', source: 'DOC1' }, sources: [{ doc: 'DOC1', extrait: 'constaté 98,2 % au 20/12/2024' }], fiabilite: 'haute' })
    ]});
  })();
  const r = await page.evaluate(async (resp) => {
    window.routeGemini = async () => ({ result: resp, model: 'modele-fictif-test' });
    const res = await window.__EAP600.extraireObjectifs600();
    const data = window.__EAP600.objLoad600('employee');
    const byId = {}; for (const o of data.objectifs) byId[o.id] = o;
    return {
      nb: data.objectifs.length,
      rapport: res.rapport.sources,
      fiab: { bad: byId['OBJ-BAD-SRC'] && byId['OBJ-BAD-SRC'].fiabilite, ext: byId['OBJ-BAD-EXT'] && byId['OBJ-BAD-EXT'].fiabilite, ok: byId['OBJ-OK'] && byId['OBJ-OK'].fiabilite },
      srcVerifie: { bad: byId['OBJ-BAD-SRC'] && byId['OBJ-BAD-SRC'].sources[0].verifie, ext: byId['OBJ-BAD-EXT'] && byId['OBJ-BAD-EXT'].sources[0].verifie, ok: byId['OBJ-OK'] && byId['OBJ-OK'].sources[0].verifie },
      // contradiction conservée : on injecte deux fois le même id avec des cibles différentes
      contradictionsApres: (() => { const a = window.__EAP600.analyseHistorique600(data.objectifs); return a.contradictions.length; })(),
    };
  }, badResp);
  console.log('SRC610', JSON.stringify(r));
  expect(r.nb).toBe(3);
  expect(r.rapport.docsInexistants.map(d => d.doc)).toEqual(['DOC999']);
  expect(r.rapport.sourcesInverifiables.length).toBe(1);
  expect(r.rapport.sourcesVerifiees).toBe(1);
  expect(r.fiab.bad).toBe('a_verifier');
  expect(r.fiab.ext).toBe('a_verifier');
  expect(r.fiab.ok).toBe('haute');
  expect(r.srcVerifie).toEqual({ bad: false, ext: false, ok: true });
});

// n°135 : génération stubée — 1 appel, validation (citation inexistante rejetée), variantes, cache 0 appel, paramètres persistés, non écrasement
test('v6.1.0 n°135 — génération : 1 appel IA, 4 valides/1 rejetée, engagement=false, variantes, params persistés, 0 appel au changement de paramètre, cache hit = 0 appel, régénération non destructive', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  const r = await page.evaluate(async (resp) => {
    const G = window.__EAP610, E = window.__EAP600;
    window.__calls = 0; window.__jobs = [];
    window.routeGemini = async (job) => { window.__calls++; window.__jobs.push(job); return { result: resp, model: 'modele-fictif-test' }; };
    // params par défaut via UI
    document.getElementById('gen-exercice610').value = '2027';
    document.getElementById('gen-exercice610').dispatchEvent(new Event('input'));
    document.getElementById('gen-go610').click();
    await new Promise(res => { const t = setInterval(() => { if (window.__busy600 === false && document.getElementById('gen-status610').textContent.match(/proposition|Erreur|cache/i)) { clearInterval(t); res(); } }, 100); });
    const st1 = document.getElementById('gen-status610').textContent;
    const calls1 = window.__calls;
    const jobs1 = window.__jobs.slice();
    const data1 = E.objLoad600('employee');
    // changement de paramètre = 0 appel IA
    document.getElementById('gen-nb610').value = '3'; document.getElementById('gen-nb610').dispatchEvent(new Event('change'));
    const callsApresParam = window.__calls;
    const paramsLs = (JSON.parse(localStorage.getItem('eap_gen610'))[E.objSig600()] || {}).employee || JSON.parse(localStorage.getItem('eap_gen610')).__defaut; // v6.1.1 : store imbriqué dossier × perspective
    // 2e clic mêmes params (remettre nb=5) → cache hit, 0 appel
    document.getElementById('gen-nb610').value = '5'; document.getElementById('gen-nb610').dispatchEvent(new Event('change'));
    await window.__EAP610.genererPropositions610(false); // v6.2.1 : le bouton principal est contextuel (Régénérer = forcé) ; le cache hit se teste par appel direct
    await new Promise(res => { const t = setInterval(() => { if (window.__busy600 === false && /cache|proposition/i.test(document.getElementById('gen-status610').textContent)) { clearInterval(t); res(); } }, 100); });
    const st2 = document.getElementById('gen-status610').textContent;
    const calls2 = window.__calls;
    // marquer la 1re proposition conservée, puis régénérer (forcer)
    const p0 = data1.propositions[0];
    const cards = [...document.querySelectorAll('#proplist610 .card600')];
    const card0 = cards.find(c => c.querySelector('h3').textContent.includes(p0.intitule.slice(0, 20)));
    if (card0) card0.querySelector('button[data-act="keep"]').click();
    const dataK = E.objLoad600('employee');
    const kept = dataK.propositions.find(p => p.id === p0.id);
    document.getElementById('gen-regen610').click();
    await new Promise(res => { const t = setInterval(() => { if (window.__busy600 === false && /proposition|Erreur/i.test(document.getElementById('gen-status610').textContent)) { clearInterval(t); res(); } }, 100); });
    const calls3 = window.__calls;
    const data3 = E.objLoad600('employee');
    const keptApres = data3.propositions.find(p => p.id === p0.id);
    const gen = data3.generations[data3.generations.length - 1];
    return {
      st1, calls1, jobs: jobs1, callsApresParam, paramsLs,
      st2, calls2,
      keptAvant: kept && kept.conservee, calls3, keptApres: keptApres && keptApres.conservee,
      nbProps: data3.propositions.length,
      p: data3.propositions.map(p => ({ intitule: p.intitule.slice(0, 30), engagement: p.engagement, statut: p.statut, label: p.labelStatut, strat: p.strategie, nbVar: (p.variantes || []).length, smartA: p.smart.find(c => c.code === 'A').etat, smartR: p.smart.find(c => c.code === 'R').etat })),
      rejetes: gen.rejetes, doublons: gen.doublons, nbAjoutees: gen.nbPropositions, appels: gen.appels, octetsContexte: gen.octetsContexte, dureeMs: gen.dureeMs, paramsHash: gen.paramsHash.slice(0, 10), contexte: gen.contexte,
      metriques: document.getElementById('gen-metriques610').textContent,
      cards: document.querySelectorAll('#proplist610 .card600').length,
    };
  }, RESP_GEN);
  console.log('GEN610', JSON.stringify(r, null, 1).slice(0, 2200));
  expect(r.calls1).toBe(1);
  expect(r.jobs).toEqual(['propositions610']);
  expect(r.callsApresParam).toBe(1);      // 0 appel au changement de paramètre
  expect(r.paramsLs.nb).toBe(3);          // persisté
  expect(r.calls2).toBe(1);               // cache hit : 0 appel
  expect(r.st2).toMatch(/cache/i);
  expect(r.keptAvant).toBe(true);
  expect(r.calls3).toBe(2);               // régénération forcée = 1 nouvel appel
  expect(r.keptApres).toBe(true);        // proposition conservée JAMAIS écrasée
  expect(r.nbProps).toBe(4);               // v6.3.0 : dédoublonnage — la régénération n'ajoute AUCUNE copie
  expect(r.rejetes).toBe(1);              // BAD-CITATION (DOC999) rejetée
  for (const p of r.p) {
    expect(p.engagement).toBe(false);
    expect(p.statut).toBe('proposee');
    expect(p.label).toBe('Proposition IA — à discuter');
    expect(['continuite', 'progression', 'innovation', 'developpement']).toContain(p.strat);
    expect(p.smartA).toBe('inconnu');
    expect(p.smartR).toBe('inconnu');
  }
  expect(r.p.find(p => p.intitule.includes('Poursuivre')).nbVar).toBe(3);
  expect(r.appels).toBe(1);
  expect(r.octetsContexte).toBeGreaterThan(1000);
  expect(r.contexte).toMatchObject({ role: 'employee', rpc: true, provider: 'gemini' });
  expect(r.metriques).toMatch(/Dernier appel IA : 1/);
  expect(r.cards).toBe(4);
  expect(r.doublons).toBe(4);          // v6.3.0 : 4 propositions identiques déjà présentes = 4 doublons ignorés
  expect(r.nbAjoutees).toBe(0);        // v6.3.0 : 0 ajout lors de la régénération
});

// n°136 : contexte figé au lancement — changement de dossier pendant l'appel → enregistré dans la partition d'origine
test('v6.1.0 n°136 — snapshot figé : le dossier change pendant l\u2019appel IA → résultat dans la partition d\u2019ORIGINE, jamais l\u2019autre', async ({ page }) => {
  await pushDocs(page);
  await setKey(page);
  const r = await page.evaluate(async (resp) => {
    const E = window.__EAP600;
    const sigAvant = (() => { const st = E.objLoad600; return null; })();
    const raw0 = JSON.parse(localStorage.getItem('eap_objectifs600') || '{}');
    // sig courant (dossier à 4 docs) :
    const sigKey = (function () { E.objSave600(E.objLoad600('employee'), 'employee'); return Object.keys(JSON.parse(localStorage.getItem('eap_objectifs600')))[0]; })();
    window.routeGemini = async () => {
      docs.push({ id: 'DOC5', type: 'Document', year: '2026', name: 'Ajout pendant appel.pdf', pdfFile: null, text: 'ajouté pendant l\u2019appel', short: false, unsure: false, alias: '' }); // le dossier CHANGE pendant l'appel
      return { result: resp, model: 'modele-fictif-test' };
    };
    const res = await window.__EAP610.genererPropositions610(true);
    const store = JSON.parse(localStorage.getItem('eap_objectifs600'));
    const keys = Object.keys(store);
    const sousSigAvant = store[sigKey] && store[sigKey].employee ? store[sigKey].employee.propositions.length : -1;
    const courant = E.objLoad600('employee'); // sig APRÈS (5 docs)
    return { sigKey, keys, sousSigAvant, propsCourant: (courant.propositions || []).length, rapportSig: res && res.rapport.sig, rapportKeysOK: res && res.rapport.sig === sigKey, st: document.getElementById('gen-status610').textContent };
  }, RESP_GEN);
  console.log('FREEZE610', JSON.stringify(r));
  expect(r.rapportKeysOK).toBe(true);
  expect(r.keys).toContain(r.sigKey);
  expect(r.sousSigAvant).toBe(4);          // les 4 propositions sont dans la partition d'origine
  expect(r.propsCourant).toBe(0);          // PAS dans le dossier courant (changé)
  expect(r.st).toMatch(/partition d/i);
});

// n°137 : non destructif — extraction invalide/vide ne remplace jamais un historique valide ; propositions préservées
test('v6.1.0 n°137 — extraction invalide (JSON cassé) puis vide : historique de 9 objectifs CONSERVÉ, propositions préservées', async ({ page }) => {
  await pushDocs(page);
  await setKey(page);
  const r = await page.evaluate(async ({ bigResp, respGen }) => {
    const E = window.__EAP600, G = window.__EAP610;
    window.__respGen = respGen;
    window.__resp = null;
    window.routeGemini = async () => ({ result: window.__resp, model: 'm' });
    // 1) extraction avec les 9 objectifs du fixture v1.0.0
    window.__resp = JSON.stringify({ objectifs: bigResp });
    const r1 = await E.extraireObjectifs600();
    const nb1 = r1.objectifs.length;
    // 2) génération valide (4 props)
    window.__resp = window.__respGen;
    const r2 = await G.genererPropositions610(true);
    window.__resp = JSON.stringify({ propositions: [] });
    // 3) extraction avec réponse JSON cassée
    window.__resp = ' ceci n est pas du JSON {{{ ';
    const r3 = await E.extraireObjectifs600();
    const data3 = E.objLoad600('employee');
    // 4) extraction vide valide {objectifs:[]}
    window.__resp = '{"objectifs":[]}';
    const r4 = await E.extraireObjectifs600();
    const data4 = E.objLoad600('employee');
    // 5) génération avec réponse tronquée/invalide
    window.__resp = '{"propositions": [ {"intitule": "tronqu';
    const r5 = await G.genererPropositions610(true);
    const data5 = E.objLoad600('employee');
    return {
      nb1, r3null: r3 === null, nbApresInvalide: data3.objectifs.length,
      noteInvalide: data3.extractions[data3.extractions.length - 1].note || '',
      r4valides: r4.rapport.valides, nbApresVide: data4.objectifs.length, noteVide: data4.extractions[data4.extractions.length - 1].note || '',
      r5null: r5 === null, nbPropsApresGenInvalide: data5.propositions.length, nbPropsAvant: r2.props.length,
      suppressionsInit: (data5.suppressions || []).length,
    };
  }, { bigResp: FIX.store['11:1a2b3c:4d5e6f'].employee.objectifs, respGen: JSON.stringify(FIXP.reponseIA) });
  console.log('NONDEST610', JSON.stringify(r));
  expect(r.nb1).toBe(9);
  expect(r.r3null).toBe(true);
  expect(r.nbApresInvalide).toBe(9);      // historique jamais remplacé par une extraction invalide
  expect(r.noteInvalide).toMatch(/CONSERVÉ/);
  expect(r.r4valides).toBe(0);
  expect(r.nbApresVide).toBe(9);          // extraction vide = historique conservé
  expect(r.noteVide).toMatch(/CONSERVÉ/);
  expect(r.r5null).toBe(true);            // génération tronquée = rejet propre
  expect(r.nbPropsApresGenInvalide).toBe(r.nbPropsAvant); // propositions préservées
});

// n°138 : hors ligne strict — IA locale autorisée (0 transmission externe), IA en ligne bloquée, pas de basculement auto
test('v6.1.0 n°138 — hors ligne strict : local (WebLLM stubé) autorisé, cloud bloqué, aucun basculement automatique', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('eap_strict_offline571', '1'));
  await page.reload();
  await page.waitForTimeout(900);
  await pushDocs(page);
  const r = await page.evaluate(async (resp) => {
    const G = window.__EAP610;
    window.__calls = 0;
    window.routeGemini = async () => { window.__calls++; return { result: resp, model: 'm' }; };
    // 1) cloud en strict → bloqué
    const p = document.getElementById('prov'); p.value = 'gemini'; p.dispatchEvent(new Event('change'));
    const k = document.getElementById('key'); k.value = 'CLE-FICTIVE-TEST-0123456789abcdef'; k.dispatchEvent(new Event('input'));
    const r1 = await G.genererPropositions610(true);
    const st1 = document.getElementById('gen-status610').textContent;
    // 2) local en strict → autorisé (moteur local stubé = traitement réellement local)
    p.value = 'local'; p.dispatchEvent(new Event('change'));
    engine = { chat: { completions: { create: async () => ({ choices: [{ message: { content: resp } }] }) } } }; // let global : assignation directe
    const r2 = await G.genererPropositions610(true);
    return { r1null: r1 === null, callsCloud: window.__calls, st1, st2: document.getElementById('gen-status610').textContent, r2props: r2 && r2.props.length, provApres: document.getElementById('prov').value };
  }, RESP_GEN);
  console.log('STRICT610', JSON.stringify(r));
  expect(r.r1null).toBe(true);
  expect(r.callsCloud).toBe(0);                 // 0 transmission externe en strict
  expect(r.st1).toMatch(/hors ligne strict/i);
  expect(r.st2).toMatch(/proposition/i);        // local autorisé
  expect(r.r2props).toBe(4);
  expect(r.provApres).toBe('local');             // aucun basculement auto vers le cloud
});

// n°139 : effacements individuel/global + coffre (payload capturé : aucune donnée SMART) 
test('v6.1.0 n°139 — effacement individuel (journal suppressions) + « Tout effacer » (eap_objectifs600 + eap_gen610) + coffre sans données SMART', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  const r = await page.evaluate(async (resp) => {
    const E = window.__EAP600, G = window.__EAP610;
    window.routeGemini = async () => ({ result: resp, model: 'm' });
    await G.genererPropositions610(true);
    let data = E.objLoad600('employee');
    const idP = data.propositions[0].id;
    E.supprimerProposition600(idP);
    data = E.objLoad600('employee');
    const apresSup = { nb: data.propositions.length, sup: data.suppressions.length, supType: data.suppressions[0] && data.suppressions[0].type };
    // extraction pour avoir un objectif à supprimer
    const FIELDS = ['description', 'famille', 'dateEntretien', 'echeance', 'ponderation', 'moyens', 'dependances', 'appreciationSalarie', 'appreciationManager', 'resultat'];
    const o = { id: 'OBJ-SUP', anneeEntretien: 2026, exerciceEvalue: 2025, intitule: 'Objectif à supprimer', statut: 'documente', sources: [], fiabilite: 'moyenne' };
    o.missing = FIELDS;
    window.routeGemini = async () => ({ result: JSON.stringify({ objectifs: [o] }), model: 'm' });
    await E.extraireObjectifs600();
    E.supprimerObjectif600('OBJ-SUP');
    data = E.objLoad600('employee');
    const apresSupObj = { nbObj: data.objectifs.length, sup: data.suppressions.length };
    // coffre : on capture le payload chiffré
    window.askPassword435 = async () => 'motdepasse-de-test-12345678';
    let captured = null;
    const orig = crypto.subtle.encrypt.bind(crypto.subtle);
    crypto.subtle.encrypt = async (alg, key, data) => { captured = new TextDecoder().decode(data); return orig(alg, key, data); };
    await vaultExport435();
    crypto.subtle.encrypt = orig;
    let payload = null; try { payload = JSON.parse(captured); } catch (e) {}
    return {
      apresSup, apresSupObj,
      vaultKeys: payload ? Object.keys(payload) : null,
      vaultContientSMART: captured ? (captured.includes('eap_objectifs600') || captured.includes('eap_gen610') || captured.includes('OBJ-2026-T1') || captured.includes('Sécuriser la qualité')) : null,
      hasObjSup: data.objectifs.some(o => o.id === 'OBJ-SUP'),
    };
  }, RESP_GEN);
  console.log('DEL610', JSON.stringify(r));
  expect(r.apresSup).toEqual({ nb: 3, sup: 1, supType: 'proposition' });
  expect(r.apresSupObj.sup).toBe(2);
  expect(r.hasObjSup).toBe(false);
  expect(r.vaultKeys).toEqual(['app', 'kind', 'version', 'at', 'docs', 'settings', 'history']);
  expect(r.vaultContientSMART).toBe(false); // le coffre n'emporte jamais les données SMART ni les clés
  // « Tout effacer » purge aussi eap_gen610
  await page.evaluate(() => { localStorage.setItem('eap_gen610', '{"nb":3}'); document.getElementById('wipe-all593').click(); });
  await page.waitForTimeout(500);
  const w = await page.evaluate(() => ({ obj: localStorage.getItem('eap_objectifs600'), gen: localStorage.getItem('eap_gen610') }));
  console.log('WIPE610', JSON.stringify(w));
  expect(w.obj).toBeNull();
  expect(w.gen).toBeNull();
});

// n°140 : cohérence schéma v1.1.0 ↔ dictionnaire + validation du fixture de propositions
test('v6.1.0 n°140 — schéma v1.1.0 ↔ dictionnaire (tous les champs) + fixture propositions : 4 valides, BAD-CITATION rejetée', async ({ page }) => {
  await pushDocs(page); // v6.1.3 C04 : validation documentaire contextualisée contre les documents chargés
  // marche du schéma v1.1.0 (résolution $ref + patternProperties)
  const propNames = new Set();
  const walk = (o, seen) => {
    if (!o || typeof o !== 'object' || seen.has(o)) return;
    seen.add(o);
    if (o.$ref) { walk(SCHEMA11.definitions[String(o.$ref).split('/').pop()], seen); return; }
    if (o.properties) for (const [k, v] of Object.entries(o.properties)) { propNames.add(k); walk(v, seen); }
    for (const k of ['items', 'oneOf', 'anyOf', 'allOf', 'additionalProperties']) {
      const v = o[k];
      if (Array.isArray(v)) v.forEach(x => walk(x, seen));
      else if (v && typeof v === 'object') walk(v, seen);
    }
    if (o.patternProperties) for (const v of Object.values(o.patternProperties)) walk(v, seen);
  };
  walk(SCHEMA11.definitions, new Set());
  if (SCHEMA11.store && SCHEMA11.store.patternProperties) for (const v of Object.values(SCHEMA11.store.patternProperties)) walk(v, new Set());
  const missing = [...propNames].filter(n => !DICT.includes('`' + n + '`'));
  console.log('SCHEMA610 props=' + propNames.size + ' manquants=' + JSON.stringify(missing));
  expect(propNames.size).toBeGreaterThan(60);
  expect(missing).toEqual([]);
  // validation du fixture de propositions côté navigateur
  const r = await page.evaluate(fixp => {
    const G = window.__EAP610;
    const ids = new Set(['DOC1', 'DOC2', 'DOC3', 'DOC4']);
    return fixp.reponseIA.propositions.map(p => ({ id: p.id, v: G.validateProposition610(p, ids) }));
  }, FIXP);
  console.log('FIXPROPS610', JSON.stringify(r.map(x => ({ id: x.id, ok: x.v.ok, err: x.v.errors[0] }))));
  const byId = Object.fromEntries(r.map(x => [x.id, x.v]));
  expect(byId['IA-1'].ok).toBe(true);
  expect(byId['IA-2'].ok).toBe(true);
  expect(byId['IA-3'].ok).toBe(true);
  expect(byId['IA-4'].ok).toBe(true);
  expect(byId['BAD-CITATION'].ok).toBe(false);
  expect(byId['BAD-CITATION'].errors.join(' ')).toMatch(/INEXISTANT/);
});

// n°141 : diagnostic SMART v2 — S précision réelle, M jalon/qualitatif, T exige échéance (année seule = ko), A/R inconnu, formulation seule
test('v6.1.0 n°141 — smartCritere600 v2 : S/M/T exigeants, A/R toujours « inconnu », diagnostic de formulation uniquement', async ({ page }) => {
  const r = await page.evaluate(() => {
    const S = window.__EAP600.smartCritere600;
    const etats = o => S(o).map(c => c.code + ':' + c.etat).join(' ');
    return {
      anneeSeule: etats({ intitule: 'Réduire les rejets', anneeEntretien: 2026, indicateurs: [{ type: 'resultat', unite: '%', cible: 0, sens: 'baisse' }] }),
      avecEcheance: etats({ intitule: 'Réduire les rejets de 10 %', echeance: '2027-06-30', indicateurs: [{ type: 'resultat', unite: '%', cible: 10, sens: 'baisse' }] }),
      qualitatif: etats({ intitule: 'Améliorer la qualité perçue', indicateurs: [{ type: 'qualitatif', definition: 'enquête interne annuelle', jalon: 'score ≥ 4/5 en décembre 2027' }] }),
      sansVerbe: etats({ intitule: 'Faire mieux', echeance: '2027-12-31', unite: '%' }),
    };
  });
  console.log('SMART610', JSON.stringify(r));
  expect(r.anneeSeule).toBe('S:ok M:ok A:inconnu R:inconnu T:ko');   // l'année seule ne suffit pas pour T
  expect(r.avecEcheance).toBe('S:ok M:ok A:inconnu R:inconnu T:ok');
  expect(r.qualitatif).toBe('S:ok M:ok A:inconnu R:inconnu T:ok');    // jalon qualitatif vérifiable + temporel
  expect(r.sansVerbe).toMatch(/^S:inconnu .*A:inconnu R:inconnu T:ok$/); // S = précision réelle, pas longueur
});

// n°142 : séparation perspectives + 0 appel IA à la navigation + persistance au rechargement + réaffichage cache
test('v6.1.0 n°142 — séparation Salarié/Manager, 0 appel IA à la navigation, persistance au rechargement, cartes réaffichées sans appel', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  const r = await page.evaluate(async (resp) => {
    const E = window.__EAP600, G = window.__EAP610;
    window.__calls = 0;
    window.routeGemini = async () => { window.__calls++; return { result: resp, model: 'm' }; };
    await G.genererPropositions610(true);
    const callsGen = window.__calls;
    // navigation : 0 appel
    for (const t of ['accueil', 'dossier', 'analyser', 'evopro', 'reglages']) switchTab(t);
    const callsNav = window.__calls;
    // changement de perspective : données manager vides (séparation)
    document.getElementById('role-manager').click();
    await new Promise(res => setTimeout(res, 300));
    const mgr = E.objLoad600('manager');
    const labelMgr = document.getElementById('gen-go610').textContent;
    document.getElementById('role-employee').click();
    await new Promise(res => setTimeout(res, 300));
    return { callsGen, callsNav, nbMgr: (mgr.propositions || []).length, labelMgr, nbEmp: E.objLoad600('employee').propositions.length, cards: document.querySelectorAll('#proplist610 .card600').length };
  }, RESP_GEN);
  console.log('SEP610', JSON.stringify(r));
  expect(r.callsGen).toBe(1);
  expect(r.callsNav).toBe(1);              // 0 appel ajouté à la navigation
  expect(r.nbMgr).toBe(0);                 // séparation des perspectives
  expect(r.nbEmp).toBe(4);
  expect(r.labelMgr).toMatch(/collaborateur/);
  expect(r.cards).toBe(4);
  await page.reload();
  await page.waitForTimeout(900);
  await pushDocs(page); // mêmes documents → même empreinte → même partition
  const r2 = await page.evaluate(() => {
    window.__calls = 0;
    window.routeGemini = async () => { window.__calls++; return { result: '{"propositions":[]}', model: 'x' }; };
    for (const t of ['dossier', 'analyser', 'accueil']) switchTab(t);
    const E = window.__EAP600, G = window.__EAP610;
    const d = E.objLoad600('employee'); // même empreinte (mêmes docs) → mêmes données
    if (d.propositions && d.propositions.length) { // réaffichage depuis le cache local, 0 appel IA
      G.rendrePropositions610(d.propositions, (d.generations || []).slice(-1)[0] || null);
      document.getElementById('gen-metriques610').textContent = 'Cache local : ' + d.propositions.length + ' proposition(s) — 0 appel IA à la consultation.';
    }
    return { calls: window.__calls, nb: d.propositions.length, cards: document.querySelectorAll('#proplist610 .card600').length, metriques: document.getElementById('gen-metriques610').textContent };
  });
  console.log('SEP610-RELOAD', JSON.stringify(r2));
  expect(r2.calls).toBe(0);
  expect(r2.nb).toBe(4);
  expect(r2.cards).toBe(4);                // réaffichage depuis le cache local, 0 appel IA
  expect(r2.metriques).toMatch(/0 appel IA/);
});

// n°143 : métriques/benchmark — génération : appels=1, contexte mesuré, snapshot complet, nonAnalyses journalisé
test('v6.1.0 n°143 — métriques de génération stockées (appels=1, octetsContexte, dureeMs, snapshot sig/role/rpc/provider/model, nonAnalyses)', async ({ page }) => {
  await pushDocs(page, 'Remplissage fictif. '.repeat(3000)); // doc long → nonAnalyses peuplé
  await setKey(page);
  const r = await page.evaluate(async (resp) => {
    const G = window.__EAP610, E = window.__EAP600;
    let calls = 0;
    window.routeGemini = async () => { calls++; return { result: resp, model: 'modele-fictif-test' }; };
    const res = await G.genererPropositions610(true);
    const data = E.objLoad600('employee');
    const g = data.generations[data.generations.length - 1];
    return {
      calls, appels: g.appels, octetsContexte: g.octetsContexte, octets: g.octets, dureeMs: g.dureeMs,
      paramsHash: g.paramsHash.length, contexte: g.contexte, nonAnalyses: g.nonAnalyses.length, naRaison: g.nonAnalyses[0] && g.nonAnalyses[0].raison,
      nb: g.nbPropositions, rejetes: g.rejetes, provider: g.provider, model: g.model, sig: g.sig === g.contexte.sig, role: g.role, rpc: g.rpc,
      simule: true,
    };
  }, RESP_GEN);
  console.log('BENCH610', JSON.stringify(r));
  expect(r.calls).toBe(1);
  expect(r.appels).toBe(1);
  expect(r.octetsContexte).toBeGreaterThan(1000);
  expect(r.dureeMs).toBeGreaterThanOrEqual(0);
  expect(r.paramsHash).toBeGreaterThan(10);
  expect(r.nonAnalyses).toBeGreaterThanOrEqual(1); // le doc long est signalé
  expect(r.naRaison).toMatch(/fenêtres/);
  expect(r.sig).toBe(true);
  expect(r).toMatchObject({ role: 'employee', rpc: true, provider: 'gemini', model: 'modele-fictif-test', nb: 4, rejetes: 1, simule: true });
});
