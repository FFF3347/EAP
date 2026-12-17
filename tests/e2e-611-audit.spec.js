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

async function pushDocs(page, extra) {
  await page.evaluate(extraText => {
    docs.push(
      { id: 'DOC1', type: 'EA', year: '2025', name: 'EA 2025 fictif.pdf', pdfFile: null, text: 'EA 2025 fictif : objectif disponibilité cible 98 %, constaté 98,2 % au 20/12/2024. Déploiement abandonné, outil remplacé par la solution groupe.', short: false, unsure: false, alias: '' },
      { id: 'DOC2', type: 'EA', year: '2026', name: 'EA 2026 fictif.pdf', pdfFile: null, text: 'EA 2026 fictif : reconduction objectif qualité client ; cible 99 %, constaté 99,1 %. Objectif cité sans indicateur ni résultat chiffré.', short: false, unsure: false, alias: '' },
      { id: 'DOC3', type: 'EP', year: '2026', name: 'EP 2026 fictif.pdf', pdfFile: null, text: 'EP 2026 fictif : reconduction de l’objectif qualitatif client pour 2026 ; objectif qualitatif polyvalence, aucun résultat documenté à ce stade.', short: false, unsure: false, alias: '' },
      { id: 'DOC4', type: 'Fiche de poste', year: '2026', name: 'Fiche de poste fictive.pdf', pdfFile: null, text: 'Fiche de poste fictive : postes clés identifiés.', short: false, unsure: false, alias: '' }
    );
    if (extraText) docs.push({ id: 'DOCSENS', type: 'Document', year: '2026', name: 'Note sensible fictive.pdf', pdfFile: null, text: extraText, short: false, unsure: false, alias: '' });
  }, extra || null);
}

async function setKey(page) {
  await page.evaluate(k => { const el = document.getElementById('key'); el.value = k; el.dispatchEvent(new Event('input')); }, KEY);
}

const DOC_SENS = [
  'Note fictive — données professionnelles : objectif disponibilité 99 %, constaté 99,1 %.',
  'MDPH notifiée le 12/03/2024 — taux d’invalidité 80 %.',
  'Situation familiale : 2 enfants à charge.',
  'NNI : 1 80 01 15 123 456 78.',
  'Contact : jean.dupont@example.com — 06 12 34 56 78.',
  'Résultat constaté 99,1 % au 31/12/2026.'
].join('\n');

// n°144 : minimisation AVANT transmission (fournisseur en ligne, case anon DÉCOCHÉE) — charges utiles réellement transmises (données fictives)
test('contre-audit n°144 — minimisation des payloads IA en ligne : lignes sensibles exclues, identifiants masqués, pro conservé (anon décoché)', async ({ page }) => {
  await pushDocs(page, DOC_SENS);
  await setKey(page);
  const r = await page.evaluate(async (docSens) => {
    document.getElementById('prov').value = 'gemini';
    document.getElementById('anon').checked = false; // la case anon ne doit PAS désactiver la minimisation SMART en ligne
    const E = window.__EAP600, G = window.__EAP610;
    window.__caps = [];
    window.geminiIndexOnce = async (messages) => { window.__caps.push(JSON.stringify(messages)); return '{"objectifs":[]}'; };
    window.routeGemini = async (job, request) => ({ result: await request('modele-fictif', null), model: 'modele-fictif' });
    const res1 = await E.extraireObjectifs600();
    window.geminiIndexOnce = async (messages) => { window.__caps.push(JSON.stringify(messages)); return JSON.stringify({ propositions: [] }); };
    const res2 = await G.genererPropositions610(true);
    const payload = window.__caps.join('\n');
    return {
      caps: window.__caps.length,
      min1: res1 && res1.rapport && res1.rapport.minimisation,
      min2: res2 && res2.rapport && res2.rapport.minimisation,
      aLigneMed: payload.includes('MDPH notifiée'),
      aInvalidite: payload.includes('invalidité'),
      aFamille: payload.includes('enfants à charge'),
      aNNI: payload.includes('1 80 01 15 123 456 78'),
      aEmail: payload.includes('jean.dupont@example.com'),
      aTel: payload.includes('06 12 34 56 78'),
      aExclue: payload.includes('[ligne exclue'),
      aId: payload.includes('[identifiant]') || payload.includes('[NNI]'),
      proConserve: payload.includes('99,1'), // données professionnelles conservées
      metriques: document.getElementById('gen-metriques610').textContent
    };
  }, DOC_SENS);
  console.log('MIN611', JSON.stringify({ caps: r.caps, min1: r.min1, aLigneMed: r.aLigneMed, aFamille: r.aFamille, aNNI: r.aNNI, aEmail: r.aEmail, aTel: r.aTel, aExclue: r.aExclue, aId: r.aId, proConserve: r.proConserve }));
  expect(r.caps).toBe(2);
  expect(r.aLigneMed).toBe(false);
  expect(r.aInvalidite).toBe(false);
  expect(r.aFamille).toBe(false);
  expect(r.aNNI).toBe(false);
  expect(r.aEmail).toBe(false);
  expect(r.aTel).toBe(false);
  expect(r.aExclue).toBe(true);
  expect(r.aId).toBe(true);
  expect(r.proConserve).toBe(true);
  expect(r.min1.lignesExclues).toBeGreaterThanOrEqual(3);
  expect(r.min1.identifiants).toBeGreaterThanOrEqual(3);
  expect(r.min1.mode).toBe('online');
  expect(r.min2.lignesExclues).toBeGreaterThanOrEqual(3);
  expect(r.metriques).toMatch(/masquage/);
});

// n°145 : filet de sécurité minimiserInline600 + mode local = aucun masquage (rien ne quitte l'appareil, 0 appel cloud)
test('contre-audit n°145 — minimiserInline600 masque en ligne ; en mode local le texte reste intégral et aucun appel cloud', async ({ page }) => {
  await pushDocs(page, DOC_SENS);
  const r = await page.evaluate(async (docSens) => {
    const E = window.__EAP600;
    document.getElementById('prov').value = 'gemini';
    const inline = E.minimiserInline600('{"a":"MDPH notifiée, NNI 1 80 01 15 123 456 78, mail jean.dupont@example.com"}');
    // mode local : aucun masquage, moteur local seul
    document.getElementById('prov').value = 'local';
    window.__localCaps = [];
    window.__calls = 0;
    window.routeGemini = async () => { window.__calls++; return { result: 'x', model: 'm' }; };
    engine = { chat: { completions: { create: async ({ messages }) => { window.__localCaps.push(JSON.stringify(messages)); return { choices: [{ message: { content: '{"objectifs":[]}' } }] }; } } } };
    const res = await E.extraireObjectifs600();
    const localPayload = window.__localCaps.join('\n');
    const minLocal = E.minimiser600(docSens);
    return {
      inlineOk: !inline.includes('MDPH') && !inline.includes('1 80 01 15') && inline.includes('[identifiant]') && inline.includes('[exclu]'),
      callsCloud: window.__calls,
      localRaw: localPayload.includes('MDPH notifiée') && localPayload.includes('1 80 01 15 123 456 78'),
      minLocalMode: minLocal.stats.mode,
      minLocalRaw: minLocal.texte.includes('MDPH notifiée'),
      resOk: !!res
    };
  }, DOC_SENS);
  console.log('LOC611', JSON.stringify(r));
  expect(r.inlineOk).toBe(true);
  expect(r.callsCloud).toBe(0);      // aucun appel cloud en mode local
  expect(r.localRaw).toBe(true);    // texte intégral en local (rien ne quitte l'appareil)
  expect(r.minLocalMode).toBe('local');
  expect(r.minLocalRaw).toBe(true);
  expect(r.resOk).toBe(true);
});

// n°146 : eap_gen610 isolé par dossier × perspective (migration non destructive du format plat)
test('contre-audit n°146 — eap_gen610 isolé dossier × perspective, migration legacy plate vers __defaut', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const G = window.__EAP610, E = window.__EAP600;
    localStorage.setItem('eap_gen610', JSON.stringify({ exercice: 2027, nb: 3, ambition: 'renforcee', strategies: ['continuite'], ctx: 'LEGACY' })); // ancien format plat
    const sigA = E.objSig600();
    const pDef = G.params610(sigA, 'employee');
    G.paramsSave610({ exercice: 2028, nb: 7, ambition: 'equilibree', strategies: ['progression', 'innovation'], ctx: 'CTX-A' }, sigA, 'employee');
    const raw = JSON.parse(localStorage.getItem('eap_gen610'));
    const pA = G.params610(sigA, 'employee');
    const pAMgr = G.params610(sigA, 'manager');
    const pB = G.params610('sig-inexistant', 'employee');
    G.paramsSave610({ exercice: 2029, nb: 5, ambition: 'consolidation', strategies: ['continuite'], ctx: 'CTX-B' }, 'sig-inexistant', 'manager');
    const pB2 = G.params610('sig-inexistant', 'manager');
    return {
      defCtx: pDef.ctx, defEx: pDef.exercice,
      hasDefaut: !!raw.__defaut, hasSigA: !!raw[sigA], hasEmployee: !!(raw[sigA] && raw[sigA].employee),
      pACtx: pA.ctx, pAEx: pA.exercice, pANb: pA.nb,
      pAMgrCtx: pAMgr.ctx,   // manager non pollué par employee
      pBCtx: pB.ctx,         // autre dossier = défaut legacy, pas CTX-A
      pB2Ctx: pB2.ctx
    };
  });
  console.log('ISO611', JSON.stringify(r));
  expect(r.defCtx).toBe('LEGACY');
  expect(r.defEx).toBe(2027);
  expect(r.hasDefaut).toBe(true);
  expect(r.hasSigA).toBe(true);
  expect(r.pACtx).toBe('CTX-A');
  expect(r.pAEx).toBe(2028);
  expect(r.pAMgrCtx).toBe('LEGACY');
  expect(r.pBCtx).toBe('LEGACY');
  expect(r.pB2Ctx).toBe('CTX-B');
});

// n°147 : changement de perspective PENDANT l'appel IA → affichage de la partition COURANTE, jamais celle d'origine
test('contre-audit n°147 — changement de perspective en cours d’appel : rendu partition courante, sauvegarde partition d’origine', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  const r = await page.evaluate(async (resp) => {
    const E = window.__EAP600, G = window.__EAP610;
    document.getElementById('gen-exercice610').value = '2027';
    document.getElementById('gen-exercice610').dispatchEvent(new Event('input'));
    window.routeGemini = async (job, request) => {
      await new Promise(res => setTimeout(res, 400)); // fenêtre pour changer de perspective pendant l'appel
      return { result: await request('m', null), model: 'm' };
    };
    window.geminiIndexOnce = async () => resp;
    const pr = G.genererPropositions610(true);
    await new Promise(res => setTimeout(res, 120));
    document.getElementById('role-manager').click(); // changement de perspective PENDANT l'appel
    const res = await pr;
    await new Promise(res2 => setTimeout(res2, 300));
    const dataEmp = E.objLoad600('employee');
    const dataMgr = E.objLoad600('manager');
    return {
      savedEmp: (dataEmp.propositions || []).length,   // enregistré dans la partition d'ORIGINE (employee)
      savedMgr: (dataMgr.propositions || []).length,   // manager vide (séparation)
      cards: document.querySelectorAll('#proplist610 .card600').length, // affichage = partition COURANTE (manager → 0)
      status: document.getElementById('gen-status610').textContent
    };
  }, JSON.stringify(FIXP.reponseIA));
  console.log('PART611', JSON.stringify(r));
  expect(r.savedEmp).toBe(4);
  expect(r.savedMgr).toBe(0);
  expect(r.cards).toBe(0); // jamais les résultats de la partition d'origine affichés dans la nouvelle
  expect(r.status).toMatch(/ORIGINE/);
});

// n°148 : objSave600 renvoie {ok:false} quand writeLocal410 échoue silencieusement (retour false sans exception)
test('contre-audit n°148 — objSave600 : writeLocal410=false sans exception → {ok:false} + erreur tracée', async ({ page }) => {
  const r = await page.evaluate(() => {
    const E = window.__EAP600;
    const orig = window.writeLocal410;
    window.writeLocal410 = () => false; // échec silencieux (quota)
    window.__errStockage600 = null;
    const res = E.objSave600({ objectifs: [], propositions: [], extractions: [] }, 'employee');
    const err = window.__errStockage600;
    window.writeLocal410 = orig;
    const res2 = E.objSave600({ objectifs: [], propositions: [], extractions: [] }, 'employee');
    return { ok: res.ok, err: String(err), okApres: res2.ok, errApres: window.__errStockage600 };
  });
  console.log('SAVE611', JSON.stringify(r));
  expect(r.ok).toBe(false);
  expect(r.err).toMatch(/false/);
  expect(r.okApres).toBe(true);
  expect(r.errApres).toBe(null);
});

// n°149 : wipeAllDevice593 purge effectivement assitrh_autoeval501 (et préfixes insensibles à la casse)
test('contre-audit n°149 — « Tout effacer » purge assitrh_autoeval501 + préfixes assitrh_ en toute casse', async ({ page }) => {
  const r = await page.evaluate(async () => {
    localStorage.setItem('assitrh_autoeval501', '{"comps":[]}');
    localStorage.setItem('AssitRH_autre_casse', '1');
    localStorage.setItem('eap_gen610', '{}');
    localStorage.setItem('eap_objectifs600', '{}');
    localStorage.setItem('ma_cle_perso_intacte', '1'); // hors préfixes app → conservée
    await wipeAllDevice593(); // dialogues auto-acceptés (page.on dialog)
    return {
      ae: localStorage.getItem('assitrh_autoeval501'),
      casse: localStorage.getItem('AssitRH_autre_casse'),
      gen: localStorage.getItem('eap_gen610'),
      obj: localStorage.getItem('eap_objectifs600'),
      perso: localStorage.getItem('ma_cle_perso_intacte')
    };
  });
  console.log('WIPE611', JSON.stringify(r));
  expect(r.ae).toBe(null);
  expect(r.casse).toBe(null);
  expect(r.gen).toBe(null);
  expect(r.obj).toBe(null);
  expect(r.perso).toBe('1');
});

// n°150 : validateProposition610 renforcé — justification documentaire obligatoire, extrait vérifiable, doc inexistant rejeté, exercice tracé
test('contre-audit n°150 — validateProposition610 v2 : justification obligatoire + extrait vérifiable + INEXISTANT + avertissement exercice', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate((fixp) => {
    const G = window.__EAP610;
    const ids = new Set(['DOC1', 'DOC2', 'DOC3', 'DOC4']);
    const docsById = new Map(docs.map(d => [String(d.id), d]));
    const mk = (extra) => Object.assign({ id: 'P-T', intitule: 'Objectif test fic', justification: 'Justification documentée du dossier.', strategie: 'progression', exerciceCible: 2027, indicateurs: [{ type: 'resultat', libelle: 'tx', unite: '%', cible: 99, sens: 'hausse' }], justifications: [{ doc: 'DOC1', extrait: 'objectif disponibilité cible 98 %, constaté 98,2 % au 20/12/2024' }] }, extra);
    const noJust = mk({ justifications: [] });
    const badExtrait = mk({ justifications: [{ doc: 'DOC1', extrait: 'ce passage inventé n existe nulle part dans le document source' }] });
    const badDoc = mk({ justifications: [{ doc: 'DOC999', extrait: 'rien' }] });
    const sansJustifTexte = mk({ justification: '' });
    const pOk = mk({});
    const pEx = mk({ exerciceCible: 2028 });
    const params = { exercice: 2027, nb: 5 };
    return {
      noJust: G.validateProposition610(noJust, ids, params, docsById),
      badExtrait: G.validateProposition610(badExtrait, ids, params, docsById),
      badDoc: G.validateProposition610(badDoc, ids, params, docsById),
      sansTexte: G.validateProposition610(sansJustifTexte, ids, params, docsById),
      ok: G.validateProposition610(pOk, ids, params, docsById),
      ex: G.validateProposition610(pEx, ids, params, docsById),
      fixture: fixp.reponseIA.propositions.map(p => ({ id: p.id, ok: G.validateProposition610(p, ids).ok }))
    };
  }, FIXP);
  console.log('VAL611', JSON.stringify({ noJust: r.noJust.errors, badExtrait: r.badExtrait.errors, badDoc: r.badDoc.errors, sansTexte: r.sansTexte.errors, ok: r.ok.ok, ex: r.ex.warnings, fixture: r.fixture.map(x => x.id + '=' + x.ok) }));
  expect(r.noJust.ok).toBe(false);
  expect(r.noJust.errors.join(' ')).toMatch(/justification documentaire obligatoire/);
  expect(r.badExtrait.ok).toBe(false);
  expect(r.badExtrait.errors.join(' ')).toMatch(/non vérifiable/);
  expect(r.badDoc.ok).toBe(false);
  expect(r.badDoc.errors.join(' ')).toMatch(/INEXISTANT/);
  expect(r.sansTexte.ok).toBe(false);
  expect(r.ok.ok).toBe(true);
  expect(r.ex.ok).toBe(true);
  expect(r.ex.warnings.join(' ')).toMatch(/sera normalisé/);
  const byId = Object.fromEntries(r.fixture.map(x => [x.id, x.ok]));
  expect(byId['IA-1']).toBe(true);
  expect(byId['BAD-CITATION']).toBe(false);
});

// n°151 : nb demandé respecté (troncature tracée) + exercice cible normalisé + recalcul SMART après échéance/jalons
test('contre-audit n°151 — nb demandé respecté (nbTronque), exerciceCible normalisé, diagnostic SMART recalculé après échéance/jalons', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  const r = await page.evaluate(async (resp) => {
    const E = window.__EAP600, G = window.__EAP610;
    document.getElementById('gen-exercice610').value = '2027';
    document.getElementById('gen-nb610').value = '3';
    document.getElementById('gen-exercice610').dispatchEvent(new Event('input'));
    document.getElementById('gen-nb610').dispatchEvent(new Event('change'));
    window.routeGemini = async (job, request) => ({ result: await request('m', null), model: 'm' });
    window.geminiIndexOnce = async () => resp;
    const res = await G.genererPropositions610(true);
    const data = E.objLoad600('employee');
    const g = data.generations[data.generations.length - 1];
    // recalcul SMART après affectation d'échéance/jalons
    const p = E.nouvelleProposition600({ intitule: 'Améliorer la qualité de service client', indicateurs: [{ type: 'resultat', libelle: 'taux de satisfaction', unite: '%', cible: 99, sens: 'hausse' }] });
    const avant = E.smartCritere600(p).map(c => c.code + ':' + c.etat).join(' ');
    p.echeance = '2027-12-31';
    p.jalons = ['Revue à T2 2027'];
    const apres = E.smartCritere600(p).map(c => c.code + ':' + c.etat).join(' ');
    G.rendrePropositions610([p], null);
    const cardHtml = document.getElementById('proplist610').innerHTML;
    return {
      nbProps: (data.propositions || []).length, nbTronque: g.nbTronque, nbDemande: g.nbDemande,
      exCibles: (data.propositions || []).map(p => p.exerciceCible), ecarts: g.ecartsExercice,
      smartAvant: avant, smartApres: apres, cardTok: cardHtml.includes('T·ok'), cardAvant: null
    };
  }, JSON.stringify(FIXP.reponseIA));
  console.log('NB611', JSON.stringify(r));
  expect(r.nbProps).toBe(3);          // 4 valides tronquées à 3 (nb demandé)
  expect(r.nbTronque).toBe(1);
  expect(r.nbDemande).toBe(3);
  expect(r.exCibles.every(x => x === 2027)).toBe(true); // exercice cible demandé respecté
  expect(r.smartAvant).toMatch(/T:ko/);
  expect(r.smartApres).toMatch(/T:ok/);  // recalcul effectif après échéance/jalons
  expect(r.cardTok).toBe(true);           // badge affiché recalculé (jamais périmé)
});
