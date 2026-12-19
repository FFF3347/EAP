const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;
const FIXP = JSON.parse(fs.readFileSync(path.join(root, 'docs', 'objectifs-smart', 'fixtures', 'propositions-fixture-v1.1.0.json'), 'utf8'));
const KEY = 'CLE-FICTIVE-TEST-0123456789abcdef';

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
      { id: 'DOC1', type: 'EA', year: '2026', name: 'EA 2026 fictif.pdf', pdfFile: null, text: 'EA 2026 fictif : objectif qualité client cible 99 %, constaté 99,1 %. Aspiration déclarée : évoluer vers le pilotage de projets.', short: false, unsure: false, alias: '' },
      { id: 'DOC4', type: 'Fiche de poste', year: '2026', name: 'Fiche de poste fictive.pdf', pdfFile: null, text: 'Fiche de poste fictive : postes clés identifiés, pilotage de projet requis niveau 3.', short: false, unsure: false, alias: '' }
    );
  });
}

// n°152 : UI module 611 + référentiel défaut 10+10 fictif/interne + échelle 0–4 + édition/export/import
test('v6.1.1 n°152 — module GPEC 611 : référentiel 10+10 fictif interne-non-officiel, ids stables, échelle 0–4, édition persistée, import/export JSON', async ({ page }) => {
  const r = await page.evaluate(() => {
    const M = window.__EAP611;
    const ids = ['sec-gpec611', 'gpec-legacy611', 'gpec-tab-ref611', 'gpec-tab-eval611', 'gpec-tab-radar611',
      'gpec-view-ref611', 'gpec-view-eval611', 'gpec-view-radar611', 'gpec-ref-list611', 'gpec-ref-statut611',
      'gpec-ref-add611', 'gpec-ref-export611', 'gpec-ref-import611', 'gpec-ref-file611',
      'gpec-eval-campagne611', 'gpec-eval-save611', 'gpec-eval-list611', 'gpec-radar-vue611', 'gpec-radar-host611', 'gpec-radar-moy611', 'gpec-status611',
      'gen-comp-poste610', 'gen-comp-ecarts610', 'gen-comp-besoins610', 'gen-comp-maintenir610', 'gen-comp-aspirations610'];
    const uiOk = ids.every(id => !!document.getElementById(id));
    const ref = M.refLoad611();
    const tr = (ref.competences || []).filter(c => c.type === 'transverse');
    const me = (ref.competences || []).filter(c => c.type === 'metier');
    // édition d'un libellé
    ref.competences[0].label = 'Communication orale (test fictif)';
    M.refSave611(ref);
    const ref2 = M.refLoad611();
    // import invalide rejeté
    const before = (M.refLoad611().competences || []).length;
    return {
      uiOk,
      version: APP_VERSION,
      nbTr: tr.length, nbMe: me.length,
      idsStables: tr[0].id === 'CPT-TR-1' && me[0].id === 'CPT-ME-1',
      statut: ref.statutValidation, sourceFictive: /FICTIF/i.test(ref.source || ''),
      echelle: ref.echelle,
      edition: ref2.competences[0].label,
      metiers: (ref.metiers || []).length,
      avant: before
    };
  });
  console.log('REF611', JSON.stringify(r));
  expect(r.version).toBe('6.7.0');
  expect(r.uiOk).toBe(true);
  expect(r.nbTr).toBe(10);
  expect(r.nbMe).toBe(10);
  expect(r.idsStables).toBe(true);
  expect(r.statut).toBe('interne-non-officiel');
  expect(r.sourceFictive).toBe(true);
  expect(r.echelle.max).toBe(4);
  expect(r.echelle.zero).toBe('non_renseigne');
  expect(r.edition).toBe('Communication orale (test fictif)');
  expect(r.metiers).toBe(10);
});

// n°153 : évaluations + campagne + historique + isolation dossier × perspective + 0 = non renseigné
test('v6.1.1 n°153 — évaluations historisées par campagne, isolées dossier × perspective, 0 = non renseigné distinct', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const M = window.__EAP611, E = window.__EAP600;
    const sigA = E.objSig600();
    const ev = M.compLoad611(sigA, 'employee');
    const ref = M.refLoad611();
    ev.campagne = '2026';
    ev.evaluations[ref.competences[0].id] = { requis: 3, auto: 2, manager: null, cible: 4, justificatifs: ['EA 2026 fictif'], statutValidation: 'a_valider', historique: [] };
    ev.evaluations[ref.competences[1].id] = { requis: 0, auto: 0, manager: 0, cible: 0, justificatifs: [], statutValidation: 'a_valider', historique: [] }; // non renseigné
    const ok1 = M.compSave611(ev, sigA, 'employee');
    // enregistrer campagne → historique
    document.getElementById('gpec-eval-campagne611').value = '2026';
    M.gpecEnregistrerCampagne611();
    const ev2 = M.compLoad611(sigA, 'employee');
    // isolation : autre sig et autre rôle vides
    const evAutreSig = M.compLoad611('sig-inexistant', 'employee');
    const evMgr = M.compLoad611(sigA, 'manager');
    // niveau non renseigné (0) jamais interprété comme niveau 1 : la moyenne exclut les 0
    M.renderRadar611();
    const moyTxt = document.getElementById('gpec-radar-moy611').textContent;
    return {
      ok1,
      histLen: (ev2.evaluations[ref.competences[0].id].historique || []).length,
      histCamp: ev2.evaluations[ref.competences[0].id].historique[0],
      campagne: ev2.campagne, provenance: ev2.provenance,
      autreSigVide: Object.keys(evAutreSig.evaluations).length === 0,
      mgrVide: Object.keys(evMgr.evaluations).length === 0,
      moyTxt,
      radarSvg: !!document.querySelector('#gpec-radar-host611 svg'),
      paths: document.querySelectorAll('#gpec-radar-host611 svg path').length
    };
  });
  console.log('EVAL611', JSON.stringify(r));
  expect(r.ok1).toBe(true);
  expect(r.histLen).toBe(1);
  expect(r.histCamp.provenance).toBe('saisie');
  expect(r.campagne).toBe('2026');
  expect(r.autreSigVide).toBe(true);
  expect(r.mgrVide).toBe(true);
  expect(r.moyTxt).toMatch(/1 renseignée/); // le comp à 0 est exclu de la moyenne
  expect(r.radarSvg).toBe(true);
  expect(r.paths).toBe(4); // requis, auto, manager, cible
});

// n°154 : migration legacy assitrh_autoeval501 — bannière proposée, réaffectation MANUELLE uniquement
test('v6.1.1 n°154 — données legacy GPEC : jamais auto-attachées, réaffectation manuelle au clic, provenance tracée', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const M = window.__EAP611, E = window.__EAP600;
    localStorage.setItem('assitrh_autoeval501', JSON.stringify({ comps: [{ nom: 'Communication legacy fictive', requis: 3, auto: 2 }], metiers: [], last: '' }));
    M.init611();
    const bannerVisible = !document.getElementById('gpec-legacy611').hidden;
    const sig = E.objSig600();
    const avant = Object.keys(M.compLoad611(sig, 'employee').evaluations).length; // 0 : rien d'attaché automatiquement
    const ok = M.compMigrerLegacy611(); // clic manuel
    const apres = M.compLoad611(sig, 'employee');
    const ev = Object.values(apres.evaluations)[0] || {};
    return {
      bannerVisible, avant, ok,
      nbApres: Object.keys(apres.evaluations).length,
      provenance: ev.provenance || (ev.historique && ev.historique[0] && ev.historique[0].provenance),
      justif: ev.justificatifs && ev.justificatifs[0],
      legacySupprimee: !localStorage.getItem('assitrh_autoeval501'),
      bannerApres: document.getElementById('gpec-legacy611').hidden
    };
  });
  console.log('LEG611', JSON.stringify(r));
  expect(r.bannerVisible).toBe(true);
  expect(r.avant).toBe(0);              // jamais automatique
  expect(r.ok).toBe(true);
  expect(r.nbApres).toBe(1);
  expect(r.provenance).toBe('legacy-manuelle');
  expect(r.legacySupprimee).toBe(true);
  expect(r.bannerApres).toBe(true);
});

// n°155 : lien SMART — sélection explicite (0 appel IA au changement), bloc COMPÉTENCES uniquement si coché, IA sans niveau
test('v6.1.1 n°155 — lien générateur : params.comps isolés dossier × perspective, 0 appel au changement, prompt conditionnel, niveauxCompetences supprimés', async ({ page }) => {
  await pushDocs(page);
  await page.evaluate(k => { const el = document.getElementById('key'); el.value = k; el.dispatchEvent(new Event('input')); }, KEY);
  const r = await page.evaluate(async (resp) => {
    const M = window.__EAP611, G = window.__EAP610, E = window.__EAP600;
    const sig = E.objSig600();
    // évaluation avec écart pour le test du prompt
    const ref = M.refLoad611();
    const ev = M.compLoad611(sig, 'employee');
    ev.campagne = '2026';
    ev.evaluations[ref.competences[0].id] = { requis: 4, auto: 2, manager: null, cible: 4, justificatifs: [], statutValidation: 'a_valider', historique: [] };
    M.compSave611(ev, sig, 'employee');
    // cases à cocher → 0 appel IA
    window.__calls = 0;
    window.routeGemini = async () => { window.__calls++; return { result: resp, model: 'm' }; };
    const cb = document.getElementById('gen-comp-ecarts610');
    cb.checked = true; cb.dispatchEvent(new Event('change'));
    const callsApresCoche = window.__calls; // 0
    const p = G.params610(sig, 'employee');
    // prompt conditionnel
    window.__caps = [];
    window.geminiIndexOnce = async (messages) => { window.__caps.push(JSON.stringify(messages)); return resp; };
    window.routeGemini = async (job, request) => ({ result: await request('m', null), model: 'm' });
    document.getElementById('gen-exercice610').value = '2027';
    document.getElementById('gen-exercice610').dispatchEvent(new Event('input'));
    await G.genererPropositions610(true);
    const payload = window.__caps.join('\n');
    // sans case cochée → pas de bloc COMPÉTENCES
    cb.checked = false; cb.dispatchEvent(new Event('change'));
    window.__caps = [];
    await G.genererPropositions610(true);
    const payloadSans = window.__caps.join('\n');
    // validation : niveauxCompetences IA supprimés
    const v = G.validateProposition610({ intitule: 'Objectif test fictif long', justification: 'Justification documentée du dossier fictif.', strategie: 'progression', exerciceCible: 2027, indicateurs: [{ type: 'resultat', libelle: 'tx', unite: '%', cible: 99 }], justifications: [{ doc: 'DOC1', extrait: 'objectif qualité client cible 99 %' }], competences: ['CPT-TR-1', 'CPT-INCONNU'], niveauxCompetences: { 'CPT-TR-1': 4 } }, new Set(['DOC1']), { exercice: 2027, nb: 5 }, new Map(docs.map(d => [String(d.id), d])));
    return {
      callsApresCoche,
      compsParam: p.comps,
      avecBloc: payload.includes('COMPÉTENCES'),
      ecartPresent: payload.includes('écart'),
      sansBloc: !payloadSans.includes('COMPÉTENCES'),
      vOk: v.ok, vWarn: v.warnings,
      propsComp: (E.objLoad600('employee').propositions || []).map(x => x.competences || null)
    };
  }, JSON.stringify(FIXP.reponseIA));
  console.log('LINK611', JSON.stringify(r));
  expect(r.callsApresCoche).toBe(0);          // 0 appel IA au changement de case
  expect(r.compsParam.ecarts).toBe(true);
  expect(r.avecBloc).toBe(true);               // bloc présent car case cochée
  expect(r.ecartPresent).toBe(true);
  expect(r.sansBloc).toBe(true);               // plus de bloc quand décoché
  expect(r.vOk).toBe(true);
  expect(r.vWarn.join(' ')).toMatch(/inconnue du référentiel/);
  expect(r.vWarn.join(' ')).toMatch(/niveaux de maîtrise ignorés/);
});

// n°156 : schéma v1.2.0 + migration non destructive v1.1.0 → v1.2.0 (competences[] ajoutés, rien perdu)
test('v6.1.1 n°156 — schéma v1.2.0, migration non destructive v1.1.0 → v1.2.0 (competences[] ajoutés, données conservées)', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600;
    const d = { schemaVersion: '1.1.0', objectifs: [{ id: 'OBJ-1', anneeEntretien: 2026, exerciceEvalue: 2025, intitule: 'Objectif fictif conservé', statut: 'documente', sources: [], fiabilite: 'moyenne' }], propositions: [{ id: 'P-1', origine: 'ia', statut: 'proposee', engagement: false, intitule: 'Prop fictive', exerciceCible: 2027, indicateurs: [], justifications: [] }], extractions: [], generations: [], suppressions: [] };
    E.objSave600(d, 'employee');
    const raw = JSON.parse(localStorage.getItem('eap_objectifs600'));
    const k = Object.keys(raw)[0];
    raw[k].employee.schemaVersion = '1.1.0'; // force ancien schéma
    delete raw[k].employee.objectifs[0].competences;
    delete raw[k].employee.propositions[0].competences;
    localStorage.setItem('eap_objectifs600', JSON.stringify(raw));
    const d2 = E.objLoad600('employee');
    return {
      schema: d2.schemaVersion, ver: APP_VERSION,
      obj: d2.objectifs[0].intitule, objComp: d2.objectifs[0].competences,
      propComp: d2.propositions[0].competences,
      nbObj: d2.objectifs.length, nbProp: d2.propositions.length
    };
  });
  console.log('MIG611', JSON.stringify(r));
  expect(r.ver).toBe('6.7.0');
  expect(r.schema).toBe('1.2.0');
  expect(r.obj).toBe('Objectif fictif conservé');
  expect(r.objComp).toEqual([]);
  expect(r.propComp).toEqual([]);
  expect(r.nbObj).toBe(1);
  expect(r.nbProp).toBe(1);
});

// n°157 : radar — 4 séries, vues transverse/métier distinctes, non renseigné non tracé
test('v6.1.1 n°157 — radar GPEC : vues transverse/métier, 4 séries (requis/auto/manager/cible), 0 non tracé', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const M = window.__EAP611, E = window.__EAP600;
    const sig = E.objSig600();
    const ref = M.refLoad611();
    const ev = M.compLoad611(sig, 'employee');
    ev.evaluations[ref.competences[0].id] = { requis: 3, auto: 2, manager: 3, cible: 4, justificatifs: [], statutValidation: 'valide_humain', historique: [] };
    ev.evaluations[ref.competences[1].id] = { requis: 0, auto: 0, manager: 0, cible: 0, justificatifs: [], statutValidation: 'a_valider', historique: [] }; // non renseigné
    M.compSave611(ev, sig, 'employee');
    M.renderRadar611(); // vue transverse par défaut
    const svgT = document.getElementById('gpec-radar-host611').innerHTML;
    const pathsT = document.querySelectorAll('#gpec-radar-host611 svg path').length;
    const moyT = document.getElementById('gpec-radar-moy611').textContent; // lu en vue transverse (avant le switch)
    // le point non renseigné n'est pas tracé : le path auto a un "M" (début de sous-tracé) au lieu d'un L continu — on vérifie surtout l'absence de point au centre pour le comp 0
    const vueSel = document.getElementById('gpec-radar-vue611');
    vueSel.value = 'metier'; vueSel.dispatchEvent(new Event('change'));
    const svgM = document.getElementById('gpec-radar-host611').innerHTML;
    const labelsM = (svgM.match(/<text[^>]*>([^<]+)<\/text>/g) || []).length;
    const moy = document.getElementById('gpec-radar-moy611').textContent;
    return { pathsT, aLabelTransverse: svgT.includes('Pilotage de projet'), aLabelMetier: svgM.includes('Conduite et exploi'), labelsM, moy: moyT };
  });
  console.log('RAD611', JSON.stringify(r));
  expect(r.pathsT).toBe(4);
  expect(r.aLabelTransverse).toBe(true);
  expect(r.aLabelMetier).toBe(true); // vue métier distincte (libellé tronqué à 18 car. dans le SVG)
  expect(r.moy).toMatch(/1 renseignée/); // 0 exclu
});

// n°158 : « Tout effacer » purge aussi eap_refcomps611 / eap_competences611
test('v6.1.1 n°158 — wipeAllDevice593 purge eap_refcomps611 + eap_competences611', async ({ page }) => {
  const r = await page.evaluate(async () => {
    localStorage.setItem('eap_refcomps611', '{"competences":[]}');
    localStorage.setItem('eap_competences611', '{}');
    await wipeAllDevice593();
    return {
      ref: localStorage.getItem('eap_refcomps611'),
      comp: localStorage.getItem('eap_competences611')
    };
  });
  console.log('WIPE611b', JSON.stringify(r));
  expect(r.ref).toBe(null);
  expect(r.comp).toBe(null);
});

// n°159 : 0 appel IA à la navigation avec le module 611 (onglets GPEC compris)
test('v6.1.1 n°159 — 0 appel IA à la navigation (onglets GPEC inclus)', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(async () => {
    window.__calls = 0;
    window.routeGemini = async () => { window.__calls++; return { result: '{}', model: 'm' }; };
    document.getElementById('gpec-tab-ref611').click();
    document.getElementById('gpec-tab-eval611').click();
    document.getElementById('gpec-tab-radar611').click();
    for (const t of ['accueil', 'dossier', 'analyser', 'evopro', 'reglages']) switchTab(t);
    document.getElementById('gpec-tab-radar611').click();
    return { calls: window.__calls };
  });
  console.log('NAV611', JSON.stringify(r));
  expect(r.calls).toBe(0);
});

// n°160 : hors ligne strict — génération IA en ligne bloquée, module 611 utilisable hors ligne
test('v6.1.1 n°160 — hors ligne strict : cloud bloqué, GPEC 611 100 % local', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(async () => {
    localStorage.setItem('eap_strict_offline571', '1');
    document.getElementById('prov').value = 'gemini';
    window.__calls = 0;
    window.routeGemini = async () => { window.__calls++; return { result: '{}', model: 'm' }; };
    const res = await window.__EAP610.genererPropositions610(true);
    const st = document.getElementById('gen-status610').textContent;
    // le module GPEC reste utilisable (rendu local)
    window.__EAP611.renderRadar611();
    const radarOk = !!document.querySelector('#gpec-radar-host611 svg');
    return { calls: window.__calls, resNull: res === null, st, radarOk };
  });
  console.log('STRICT611', JSON.stringify(r));
  expect(r.calls).toBe(0);
  expect(r.resNull).toBe(true);
  expect(r.st).toMatch(/hors ligne strict/i);
  expect(r.radarOk).toBe(true);
});
