const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;
const FIX = JSON.parse(fs.readFileSync(path.join(root, 'docs', 'objectifs-smart', 'fixtures', 'objectifs-fixture.json'), 'utf8'));
const SCHEMA = JSON.parse(fs.readFileSync(path.join(root, 'docs', 'objectifs-smart', 'schema-v1.0.0.json'), 'utf8'));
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

// insère 2 documents fictifs directement en mémoire (pick() les voit, aucun re-parse)
async function pushDocs(page) {
  await page.evaluate(() => {
    docs.push(
      { id: 'DOC1', type: 'EA', year: '2025', name: 'EA 2025 fictif.pdf', pdfFile: null, text: 'EA 2025 fictif : objectif disponibilité cible 98 %, constaté 98,2 % au 20/12/2024.', short: false, unsure: false, alias: '' },
      { id: 'DOC2', type: 'EA', year: '2026', name: 'EA 2026 fictif.pdf', pdfFile: null, text: 'EA 2026 fictif : reconduction objectif qualité client ; constat 99,6 % vs cible 99,5 %.', short: false, unsure: false, alias: '' },
      { id: 'DOC3', type: 'EP', year: '2026', name: 'EP 2026 fictif.pdf', pdfFile: null, text: 'EP 2026 fictif : objectif qualitatif polyvalence, aucun résultat documenté.', short: false, unsure: false, alias: '' }
    );
  });
}

async function setKey(page) {
  await page.evaluate(k => { const el = document.getElementById('key'); el.value = k; el.dispatchEvent(new Event('input')); }, KEY);
}

const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// n°123 : socle v6.0.0 présent (version, module __EAP600, enums, UI panneau Dossier)
test('v6.0.0 n°123 — socle Objectifs & SMART : APP_VERSION 6.0.0, module __EAP600, énumérations, UI #objpanel600', async ({ page }) => {
  const r = await page.evaluate(() => ({
    ver: APP_VERSION,
    mod: !!window.__EAP600,
    schema: window.__EAP600 && window.__EAP600.SCHEMA_VERSION,
    key: window.__EAP600 && window.__EAP600.OBJ_KEY600,
    statuts: window.__EAP600 && window.__EAP600.OBJ_STATUTS,
    indTypes: window.__EAP600 && window.__EAP600.IND_TYPES,
    indSens: window.__EAP600 && window.__EAP600.IND_SENS,
    propStatuts: window.__EAP600 && window.__EAP600.PROP_STATUTS,
    panel: !!document.getElementById('objpanel600'),
    btn: !!document.getElementById('obj-extract600'),
    status: document.getElementById('obj-status600') && document.getElementById('obj-status600').textContent,
    fns: ['objLoad600', 'objSave600', 'validateObjectif600', 'validateIndicateur600', 'smartCritere600', 'analyseHistorique600', 'nouvelleProposition600', 'validerProposition600', 'objectifsSourcesCassees600', 'exerciceEvalue600', 'extraireObjectifs600', 'promptObjectifs600'].every(f => typeof window.__EAP600[f] === 'function'),
  }));
  console.log('SOCLE600', JSON.stringify(r));
  expect(r.ver).toBe(appFile.replace(/^.*-v([\d_]+)\.html$/, '$1').replace(/_/g, '.')); // version courante (fichier app)
  expect(r.mod).toBe(true);
  expect(r.schema).toBe(JSON.parse(fs.readFileSync(path.join(root, 'docs', 'objectifs-smart', 'schema-v' + r.schema + '.json'), 'utf8')).schemaVersion); // schéma courant (v1.1.0 en v6.1.0)
  expect(r.key).toBe('eap_objectifs600');
  expect(r.statuts).toContain('non_documente');
  expect(r.statuts).toContain('reformule');
  expect(r.indTypes).toEqual(['resultat', 'realisation', 'qualite', 'delai', 'qualitatif', 'progression']);
  expect(r.indSens).toEqual(['hausse', 'baisse', 'plage', 'jalon', 'qualitatif']);
  expect(r.propStatuts).toEqual(['proposee', 'editee', 'convenue', 'validee_manuellement', 'ecartee']); // v6.1.0 : + ecartee
  expect(r.panel && r.btn).toBe(true);
  expect(r.status).toMatch(/Non extrait/);
  expect(r.fns).toBe(true);
});

// n°124 : règle RPC — année d'entretien ≠ exercice évalué (défaut rpc actif : N-1 ; rpc:false : N)
test('v6.0.0 n°124 — exerciceEvalue600 respecte le réglage RPC du dossier (défaut N-1, rpc=false → N)', async ({ page }) => {
  const r = await page.evaluate(() => {
    const E = window.__EAP600;
    const def = E.exerciceEvalue600(2026); // rpc par défaut = true (v5.9.4)
    const p = readLocal410('moulinette-eap-v432-pay', {});
    p[dossierSignature()] = { rpc: false };
    writeLocal410('moulinette-eap-v432-pay', p);
    const off = E.exerciceEvalue600(2026);
    delete p[dossierSignature()]; writeLocal410('moulinette-eap-v432-pay', p);
    const back = E.exerciceEvalue600(2026);
    return { def, off, back, bad: E.exerciceEvalue600('abc') };
  });
  console.log('RPC600', JSON.stringify(r));
  expect(r.def).toBe(2025);   // entretien 2026 → exercice 2025 (rpc actif par défaut)
  expect(r.off).toBe(2026);   // rpc désactivé → exercice = année d'entretien
  expect(r.back).toBe(2025);  // retour au défaut
  expect(r.bad).toBeNull();
});

// n°125 : validation du fixture — 9 objectifs valides acceptés, 4 cas invalides rejetés avec le bon motif
test('v6.0.0 n°125 — validateObjectif600/validateIndicateur600 sur le fixture (valides OK, invalides rejetés avec motif)', async ({ page }) => {
  const r = await page.evaluate(fix => {
    const E = window.__EAP600;
    const out = { valides: [], invalides: [] };
    for (const o of fix.store['11:1a2b3c:4d5e6f'].employee.objectifs) {
      const v = E.validateObjectif600(o);
      out.valides.push({ id: o.id, ok: v.ok, erreurs: v.errors });
    }
    for (const [nom, o] of Object.entries(fix.objectifsInvalides).filter(([k]) => !k.startsWith('_'))) {
      const v = E.validateObjectif600(o);
      out.invalides.push({ nom, ok: v.ok, erreurs: v.errors, attendu: o.erreurAttendue });
    }
    out.indBadType = E.validateIndicateur600({ type: 'inconnu', cible: 1 });
    out.indSansMesure = E.validateIndicateur600({ type: 'resultat' });
    out.indOk = E.validateIndicateur600({ type: 'delai', unite: 'jours', cible: 10, sens: 'baisse' });
    return out;
  }, FIX);
  console.log('VALID600', JSON.stringify(r));
  expect(r.valides.length).toBe(9);
  for (const v of r.valides) { expect(v.ok, v.id + ' : ' + v.erreurs.join('; ')).toBe(true); }
  expect(r.invalides.length).toBe(4);
  for (const v of r.invalides) {
    expect(v.ok, v.nom).toBe(false);
    const errs = norm(v.erreurs.join(' '));
    expect(errs).toContain(norm(v.attendu).split(' (')[0]);
  }
  expect(r.indBadType.ok).toBe(false);
  expect(r.indSansMesure.ok).toBe(false);
  expect(r.indOk.ok).toBe(true);
});

// n°126 : critères SMART individuels (A/R toujours 'inconnu') + proposition IA jamais engagement
test('v6.0.0 n°126 — smartCritere600 (5 critères, A/R=inconnu) + nouvelleProposition600 (origine ia → engagement=false)', async ({ page }) => {
  const r = await page.evaluate(fix => {
    const E = window.__EAP600;
    const o = fix.store['11:1a2b3c:4d5e6f'].employee.objectifs[0];
    const smart = E.smartCritere600(o);
    const pIA = E.nouvelleProposition600({ origine: 'ia', intitule: 'Proposition IA fictive', indicateurs: [{ type: 'resultat', unite: '%', cible: 99, sens: 'hausse' }] });
    const pUser = E.nouvelleProposition600({ origine: 'utilisateur', intitule: 'Saisie utilisateur fictive' });
    E.validerProposition600(pUser);
    const p0 = fix.store['11:1a2b3c:4d5e6f'].employee.propositions[0];
    return {
      smartCodes: smart.map(c => c.code + ':' + c.etat),
      pIA: { engagement: pIA.engagement, statut: pIA.statut, origine: pIA.origine, smartA: pIA.smart.find(c => c.code === 'A').etat, smartR: pIA.smart.find(c => c.code === 'R').etat },
      pUser: { engagement: pUser.engagement, statut: pUser.statut, dateValidation: !!pUser.dateValidation },
      fixturePropIA: { engagement: p0.engagement, statut: p0.statut, origine: p0.origine },
    };
  }, FIX);
  console.log('SMART600', JSON.stringify(r));
  expect(r.smartCodes).toEqual(['S:ok', 'M:ok', 'A:inconnu', 'R:inconnu', 'T:ok']);
  expect(r.pIA.engagement).toBe(false);      // cible IA = JAMAIS un engagement acté
  expect(r.pIA.statut).toBe('proposee');
  expect(r.pIA.smartA).toBe('inconnu');
  expect(r.pIA.smartR).toBe('inconnu');
  expect(r.pUser.statut).toBe('validee_manuellement');
  expect(r.pUser.dateValidation).toBe(true);
  expect(r.fixturePropIA).toEqual({ engagement: false, statut: 'proposee', origine: 'ia' });
});

// n°127 : analyse historique du fixture = attendus (récurrents, reconduits, contradictions, atteintes, sans résultat ≠ échec)
test('v6.0.0 n°127 — analyseHistorique600 sur le fixture : récurrents/reconduits/contradictions/atteintes conformes aux attendus', async ({ page }) => {
  const r = await page.evaluate(fix => {
    const E = window.__EAP600;
    const objs = fix.store['11:1a2b3c:4d5e6f'].employee.objectifs;
    const a = E.analyseHistorique600(objs);
    return {
      recurrentsNb: a.recurrents.length,
      titres: a.recurrents.map(x => x.titre),
      reconduitsNb: a.reconduits.length,
      contradictionsNb: a.contradictions.length,
      idContradiction: a.contradictions[0] && a.contradictions[0].id,
      atteintes: a.atteintes,
      abandonnes: a.abandonnes,
      sansIndicateur: a.sansIndicateur,
      indSansCible: a.indicateursSansCible.map(x => x.objectif + ':' + x.type),
      sansResultat: a.sansResultatDocumente,
      evol: a.evolutions.find(e => e.titre.includes('disponibilit')) ? a.evolutions.find(e => e.titre.includes('disponibilit')).parExercice : null,
    };
  }, FIX);
  console.log('ANALYSE600', JSON.stringify(r));
  expect(r.recurrentsNb).toBe(FIX.attendus.recurrentsNb);
  expect(r.titres.sort()).toEqual(FIX.attendus.titresRecurrents.slice().sort());
  expect(r.reconduitsNb).toBe(FIX.attendus.reconduitsNb);
  expect(r.contradictionsNb).toBe(FIX.attendus.contradictionsNb);
  expect(r.idContradiction).toBe(FIX.attendus.idContradiction);
  expect(r.atteintes.atteint).toBe(FIX.attendus.atteint);
  expect(r.atteintes.partiel).toBe(FIX.attendus.partiellementAtteint);
  expect(r.atteintes.nonAtteint).toBe(FIX.attendus.nonAtteint);
  expect(r.atteintes.nonDocumente).toBe(FIX.attendus.nonDocumente);
  expect(r.abandonnes).toBe(FIX.attendus.abandonnesOuReformules);
  expect(r.sansIndicateur.sort()).toEqual(FIX.attendus.sansIndicateur.slice().sort());
  expect(r.indSansCible).toContain('OBJ-2025-3:qualite');
  expect(r.sansResultat.sort()).toEqual(FIX.attendus.sansResultatDocumente.slice().sort());
  expect(r.evol.length).toBe(2); // 2 exercices pour l'objectif récurrent disponibilité
  expect(r.evol[0].exercice).toBe(2024);
  expect(r.evol[1].resultat).toBe(99.1);
});

// n°128 : persistance + séparation dossier × perspective + 0 appel IA à la navigation
test('v6.0.0 n°128 — store eap_objectifs600 : séparation employee/manager, persistance au rechargement, 0 appel IA à la navigation', async ({ page }) => {
  const r = await page.evaluate(() => {
    const E = window.__EAP600;
    window.__calls600 = 0;
    window.routeGemini = async () => { window.__calls600++; return { result: '', model: 'x' }; };
    const dE = E.objLoad600('employee'); dE.objectifs.push({ id: 'T-EMP', anneeEntretien: 2026, exerciceEvalue: 2025, intitule: 'Test perspective salarié', statut: 'documente', sources: [], missing: ['resultat'], fiabilite: 'moyenne' });
    E.objSave600(dE, 'employee');
    const dM = E.objLoad600('manager'); dM.objectifs.push({ id: 'T-MGR', anneeEntretien: 2026, exerciceEvalue: 2025, intitule: 'Test perspective manager', statut: 'documente', sources: [], missing: ['resultat'], fiabilite: 'moyenne' });
    E.objSave600(dM, 'manager');
    const store = JSON.parse(localStorage.getItem('eap_objectifs600'));
    const sig = Object.keys(store)[0];
    const nav = (typeof switchTab === 'function') ? (switchTab('accueil'), switchTab('dossier'), switchTab('analyser'), switchTab('resultats'), switchTab('carriere'), switchTab('reglages'), true) : false;
    return {
      sigKeys: Object.keys(store).length,
      roles: Object.keys(store[sig] || {}),
      emp: E.objLoad600('employee').objectifs.map(o => o.id),
      mgr: E.objLoad600('manager').objectifs.map(o => o.id),
      schemaV: store[sig].employee.schemaVersion,
      nav,
      callsApresNav: window.__calls600,
    };
  });
  console.log('STORE600', JSON.stringify(r));
  expect(r.sigKeys).toBe(1);
  expect(r.roles.sort()).toEqual(['employee', 'manager']);
  expect(r.emp).toContain('T-EMP');
  expect(r.mgr).toContain('T-MGR');
  expect(r.emp).not.toContain('T-MGR'); // séparation des perspectives
  expect(r.schemaV).toBe(JSON.parse(fs.readFileSync(path.join(root, 'docs', 'objectifs-smart', 'schema-v' + r.schemaV + '.json'), 'utf8')).schemaVersion);
  expect(r.callsApresNav).toBe(0); // aucune navigation ne déclenche d'appel IA
  await page.reload();
  await page.waitForTimeout(900);
  const r2 = await page.evaluate(() => {
    window.__calls600 = 0;
    window.routeGemini = async () => { window.__calls600++; return { result: '', model: 'x' }; };
    if (typeof switchTab === 'function') { switchTab('accueil'); switchTab('dossier'); switchTab('analyser'); }
    const E = window.__EAP600;
    return { emp: E.objLoad600('employee').objectifs.map(o => o.id), mgr: E.objLoad600('manager').objectifs.map(o => o.id), calls: window.__calls600 };
  });
  console.log('STORE600-RELOAD', JSON.stringify(r2));
  expect(r2.emp).toContain('T-EMP');
  expect(r2.mgr).toContain('T-MGR');
  expect(r2.calls).toBe(0);
});

// n°129 : extraction stubée — exactement 1 appel 'objectifs600', résultat stocké, persistant au rechargement
test('v6.0.0 n°129 — extraireObjectifs600 : 1 appel IA explicite (job objectifs600), validation, stockage, persistance', async ({ page }) => {
  await pushDocs(page);
  await setKey(page);
  const resp = JSON.stringify(FIX.objectifsReponseIA);
  const r = await page.evaluate(async (respStr) => {
    window.__calls600 = 0; window.__jobs600 = [];
    window.routeGemini = async (job) => { window.__calls600++; window.__jobs600.push(job); return { result: respStr, model: 'modele-fictif-test' }; };
    const res = await window.__EAP600.extraireObjectifs600();
    const st = document.getElementById('obj-status600').textContent;
    const store = JSON.parse(localStorage.getItem('eap_objectifs600'));
    const sig = Object.keys(store)[0];
    return {
      res: res && { nb: res.objectifs.length, valides: res.rapport.valides, rejetes: res.rapport.rejetes, provider: res.rapport.provider, model: res.rapport.model, analyse: { contradictions: res.analyse.contradictions.length } },
      calls: window.__calls600, jobs: window.__jobs600, st,
      stored: store[sig].employee.objectifs.map(o => o.id), extractions: store[sig].employee.extractions.length,
    };
  }, resp);
  console.log('EXTRACT600', JSON.stringify(r));
  expect(r.calls).toBe(1);                    // exactement 1 appel IA
  expect(r.jobs).toEqual(['objectifs600']);
  expect(r.res.nb).toBe(2);
  expect(r.res.valides).toBe(2);
  expect(r.res.rejetes).toBe(0);
  expect(r.res.provider).toBe('gemini');
  expect(r.stored).toEqual(['OBJ-2026-T1', 'OBJ-2026-T2']);
  expect(r.extractions).toBe(1);
  expect(r.st).toMatch(/2 objectif/);
  // rechargement : persistance + toujours 0 appel à la navigation
  await page.reload();
  await page.waitForTimeout(900);
  await pushDocs(page); // mêmes documents (même empreinte) → même signature de dossier → même sigHash
  const r2 = await page.evaluate(() => {
    window.__calls600 = 0;
    window.routeGemini = async () => { window.__calls600++; return { result: '{"objectifs":[]}', model: 'x' }; };
    if (typeof switchTab === 'function') { switchTab('dossier'); switchTab('accueil'); }
    const E = window.__EAP600;
    return { nb: E.objLoad600('employee').objectifs.length, calls: window.__calls600, status: document.getElementById('obj-status600').textContent };
  });
  console.log('EXTRACT600-RELOAD', JSON.stringify(r2));
  expect(r2.nb).toBe(2);
  expect(r2.calls).toBe(0);
});

// n°130 : hors ligne strict → extraction IA bloquée (0 appel), données locales restent lisibles
test('v6.0.0 n°130 — mode hors ligne strict : extraireObjectifs600 bloquée (0 appel IA, message explicite)', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('eap_strict_offline571', '1'));
  await page.reload();
  await page.waitForTimeout(900);
  await pushDocs(page);
  const r = await page.evaluate(async () => {
    window.__calls600 = 0;
    window.routeGemini = async () => { window.__calls600++; return { result: '{"objectifs":[]}', model: 'x' }; };
    const res = await window.__EAP600.extraireObjectifs600();
    return { res, calls: window.__calls600, st: document.getElementById('obj-status600').textContent, strict: strictOffline571() };
  });
  console.log('STRICT600', JSON.stringify(r));
  expect(r.strict).toBe(true);
  expect(r.res).toBeNull();
  expect(r.calls).toBe(0);
  expect(r.st).toMatch(/hors ligne strict/i);
});

// n°131 : source documentaire supprimée détectée + « Tout effacer » purge eap_objectifs600 + cohérence schéma ↔ dictionnaire
test('v6.0.0 n°131 — source supprimée (objectifsSourcesCassees600), purge « Tout effacer », cohérence schéma v1.0.0 ↔ dictionnaire', async ({ page }) => {
  // schéma ↔ dictionnaire (côté Node, hors navigateur)
  const propNames = new Set();
  const walk = (o, seen) => {
    if (!o || typeof o !== 'object' || seen.has(o)) return;
    seen.add(o);
    if (o.$ref) { walk(SCHEMA.definitions[String(o.$ref).split('/').pop()], seen); return; }
    if (o.properties) for (const [k, v] of Object.entries(o.properties)) { propNames.add(k); walk(v, seen); }
    for (const k of ['items', 'oneOf', 'anyOf', 'allOf', 'additionalProperties']) {
      const v = o[k];
      if (Array.isArray(v)) v.forEach(x => walk(x, seen));
      else if (v && typeof v === 'object') walk(v, seen);
    }
    if (o.patternProperties) for (const v of Object.values(o.patternProperties)) walk(v, seen);
  };
  walk(SCHEMA.definitions, new Set());
  Object.values(SCHEMA.definitions).forEach(dd => walk(dd, new Set()));
  walkStore();
  function walkStore() { const st = SCHEMA.store; if (st.patternProperties) for (const v of Object.values(st.patternProperties)) walkRef(v, new Set()); }
  function walkRef(o, seen) {
    if (!o || typeof o !== 'object' || seen.has(o)) return;
    seen.add(o);
    if (o.$ref) { const d = SCHEMA.definitions[String(o.$ref).split('/').pop()]; if (d.properties) for (const [k, v] of Object.entries(d.properties)) { propNames.add(k); walkRef(v, seen); } return; }
    if (o.properties) for (const [k, v] of Object.entries(o.properties)) { propNames.add(k); walkRef(v, seen); }
  }
  const missing = [...propNames].filter(n => !DICT.includes('`' + n + '`'));
  console.log('SCHEMA600 props=' + propNames.size + ' manquantsDansDictionnaire=' + JSON.stringify(missing));
  expect(propNames.size).toBeGreaterThan(30);
  expect(missing).toEqual([]);
  expect(SCHEMA.schemaVersion).toBe('1.0.0');

  // extraction puis suppression d'un document source
  await pushDocs(page);
  await setKey(page);
  const r = await page.evaluate(async (respStr) => {
    window.routeGemini = async () => ({ result: respStr, model: 'modele-fictif-test' });
    await window.__EAP600.extraireObjectifs600();
    const E = window.__EAP600;
    // partition d'extraction (sigHash au moment de l'extraction ; la signature change si on retire un doc)
    const raw = JSON.parse(localStorage.getItem('eap_objectifs600'));
    const sig0 = Object.keys(raw)[0];
    const data = raw[sig0].employee;
    const avant = E.objectifsSourcesCassees600(data);
    // suppression du document DOC2 du dossier courant
    const i = docs.findIndex(d => String(d.id) === 'DOC2');
    docs.splice(i, 1);
    const apres = E.objectifsSourcesCassees600(data); // même partition, docs courants sans DOC2
    return { avant, apres, nbObj: data.objectifs.length };
  }, JSON.stringify(FIX.objectifsReponseIA));
  console.log('CASSEES600', JSON.stringify(r));
  expect(r.avant).toEqual([]);
  expect(r.apres.map(c => c.doc).sort()).toEqual(['DOC2']); // OBJ-2026-T1 cite DOC2
  expect(r.apres[0].objectif).toBe('OBJ-2026-T1');

  // « Tout effacer » purge eap_objectifs600
  const w = await page.evaluate(() => {
    document.getElementById('wipe-all593').click();
    return true;
  });
  await page.waitForTimeout(500); // purge avant le rechargement (700 ms)
  const after = await page.evaluate(() => localStorage.getItem('eap_objectifs600'));
  console.log('WIPE600', JSON.stringify({ w, after }));
  expect(after).toBeNull();
});
