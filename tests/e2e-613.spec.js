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

async function pushDocs(page, extra) {
  await page.evaluate(extraText => {
    docs.push(
      { id: 'DOC1', type: 'EA', year: '2025', name: 'EA 2025 fictif.pdf', pdfFile: null, text: 'EA 2025 fictif : objectif disponibilité cible 98 %, constaté 98,2 % au 20/12/2024. Déploiement abandonné, outil remplacé par la solution groupe.', short: false, unsure: false, alias: '' },
      { id: 'DOC2', type: 'EA', year: '2026', name: 'EA 2026 fictif.pdf', pdfFile: null, text: 'EA 2026 fictif : reconduction objectif qualité client ; cible 99 %, constaté 99,1 %. Objectif cité sans indicateur ni résultat chiffré.', short: false, unsure: false, alias: '' }
    );
    if (extraText) docs.push({ id: 'DOCSENS', type: 'Document', year: '2026', name: 'Note sensible fictive.pdf', pdfFile: null, text: extraText, short: false, unsure: false, alias: '' });
  }, extra || null);
}

async function setKey(page) {
  await page.evaluate(k => { const el = document.getElementById('key'); el.value = k; el.dispatchEvent(new Event('input')); }, KEY);
}

// ---------- n°165 : C01 — isolation des anciens paramètres SMART (ctx jamais hérité automatiquement) ----------
test('v6.1.3 n°165 — C01 : ctx legacy jamais hérité automatiquement, réaffectation manuelle explicite via le sélecteur', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const G = window.__EAP610, E = window.__EAP600;
    const sig = E.objSig600();
    localStorage.setItem('eap_gen610', JSON.stringify({ exercice: 2027, nb: 3, ambition: 'renforcee', strategies: ['continuite'], ctx: 'CONTEXTE-LEGACY-FICTIF' })); // ancien format plat
    const p1 = G.params610(sig, 'employee');
    const p2 = G.params610('AUTRE-SIG-FICTIF', 'manager');
    const legacy = E.ctxLegacy613();
    const sel = document.getElementById('gen-ctx-legacy613');
    sel.dispatchEvent(new Event('focus'));
    const nbOpt = sel.options.length;
    sel.value = 'CONTEXTE-LEGACY-FICTIF';
    sel.dispatchEvent(new Event('change')); // réaffectation MANUELLE explicite
    const ctxUI = document.getElementById('gen-ctx610').value;
    const pApres = G.params610(sig, 'employee');
    return { ctxP1: p1.ctx, ctxP2: p2.ctx, exP1: p1.exercice, legacy, nbOpt, ctxUI, ctxApres: pApres.ctx };
  });
  console.log('C01-613', JSON.stringify(r));
  expect(r.ctxP1).toBe('');                                 // jamais d'héritage auto du texte libre
  expect(r.ctxP2).toBe('');                                 // idem autre dossier × perspective
  expect(r.exP1).toBe(2027);                                // les autres champs legacy restent des défauts (comportement params)
  expect(r.legacy).toContain('CONTEXTE-LEGACY-FICTIF');     // récupérable manuellement
  expect(r.nbOpt).toBeGreaterThanOrEqual(2);                // « — aucun — » + la valeur legacy
  expect(r.ctxUI).toBe('CONTEXTE-LEGACY-FICTIF');           // réaffectation manuelle explicite
  expect(r.ctxApres).toBe('CONTEXTE-LEGACY-FICTIF');        // et persistée dans la bonne partition
});

// ---------- n°166 : C02 — confidentialité du contexte IA (valeurs sensibles, alias, aperçu) ----------
test('v6.1.3 n°166 — C02 : « Diagnostic : X » ne laisse plus X (tous modes), noms de fichiers remplacés par des alias, aperçu de l’envoi sans envoi', async ({ page }) => {
  await pushDocs(page, 'Diagnostic : PATHOLOGIE_FICTIVE\nNNI : 1 80 01 15 123 456 78\nSituation familiale : 2 enfants à charge.\nObjectif pro fictif : disponibilité 99 %.');
  const r = await page.evaluate(() => {
    const E = window.__EAP600;
    document.getElementById('prov').value = 'gemini';
    const vOnline = E.minimiser600('Diagnostic : PATHOLOGIE_FICTIVE');
    const ctx = E.contexteDetail600();
    const noms = ctx.docs.map(d => d.name);
    const allTxt = ctx.docs.map(d => d.texte).join('\n');
    const ap = E.apercuEnvoi610();
    document.getElementById('prov').value = 'local';
    const vLocal = E.minimiser600('Diagnostic : PATHOLOGIE_FICTIVE');
    const inlineLocal = E.minimiserInline600('{"a":"Diagnostic : PATHOLOGIE_FICTIVE"}');
    return {
      vOnline: vOnline.texte, modeO: vOnline.stats.mode,
      noms, allSens: allTxt.includes('PATHOLOGIE_FICTIVE') || allTxt.includes('1 80 01 15') || allTxt.includes('enfants à charge'),
      proConserve: allTxt.includes('99'),
      apApercu: ap.apercu || '', apTaille: ap.taille, apStats: ap.stats,
      apSens: (ap.apercu || '').includes('PATHOLOGIE_FICTIVE') || (ap.apercu || '').includes('.pdf') || (ap.apercu || '').includes('1 80 01 15'),
      vLocal: vLocal.texte, modeL: vLocal.stats.mode, vLocalId: vLocal.stats.identifiants,
      inlineLocalSens: inlineLocal.includes('PATHOLOGIE_FICTIVE')
    };
  });
  console.log('C02-613', JSON.stringify({ modeO: r.modeO, noms: r.noms, allSens: r.allSens, proConserve: r.proConserve, apSens: r.apSens, apTaille: r.apTaille, modeL: r.modeL, vLocalId: r.vLocalId, inlineLocalSens: r.inlineLocalSens }));
  expect(r.vOnline).not.toContain('PATHOLOGIE_FICTIVE');   // la valeur après « Diagnostic : » ne survit plus
  expect(r.modeO).toBe('online');
  expect(r.noms.every(n => !n.includes('.pdf'))).toBe(true); // alias neutres, jamais le nom de fichier réel
  expect(r.allSens).toBe(false);                            // passages sensibles exclus du contexte transmis
  expect(r.proConserve).toBe(true);                         // données professionnelles conservées
  expect(r.apSens).toBe(false);                             // l'aperçu local ne contient ni valeur sensible ni nom de fichier
  expect(r.apTaille).toBeGreaterThan(0);
  expect(r.apStats && r.apStats.lignesExclues).toBeGreaterThanOrEqual(1);
  expect(r.vLocal).not.toContain('PATHOLOGIE_FICTIVE');     // idem en mode IA locale
  expect(r.modeL).toBe('local');
  expect(r.vLocalId).toBe(0);                               // identifiants masqués UNIQUEMENT en ligne
  expect(r.inlineLocalSens).toBe(false);                    // filet de sécurité aussi en local
});

// ---------- n°167 : C03 — migration GPEC non destructive (échec conservé, succès vérifié + archivé, réexécutable) ----------
test('v6.1.3 n°167 — C03 : échec d’écriture = legacy CONSERVÉ ; succès = relecture + intégrité + archive réversible ; réexécution sans doublon', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const M = window.__EAP611, E = window.__EAP600;
    const sig = E.objSig600();
    localStorage.setItem('assitrh_autoeval501', JSON.stringify({ comps: [{ nom: 'Communication legacy fictive', requis: 3, auto: 2 }], metiers: [] }));
    const oldWrite = window.writeLocal410;
    window.writeLocal410 = () => false; // simule un stockage plein
    const okFail = M.compMigrerLegacy611();
    const legacyApresFail = !!localStorage.getItem('assitrh_autoeval501');
    const archApresFail = !!localStorage.getItem('eap_competences611_archive');
    const evApresFail = Object.keys(M.compLoad611(sig, 'employee').evaluations).length;
    const stFail = document.getElementById('gpec-status611').textContent;
    window.writeLocal410 = oldWrite;
    const okOk = M.compMigrerLegacy611();
    const legacyApresOk = !!localStorage.getItem('assitrh_autoeval501');
    const arch = JSON.parse(localStorage.getItem('eap_competences611_archive') || 'null');
    const ev = M.compLoad611(sig, 'employee');
    const ids = Object.keys(ev.evaluations);
    const ev0 = ev.evaluations[ids[0]] || {};
    const stOk = document.getElementById('gpec-status611').textContent;
    const ok2 = M.compMigrerLegacy611(); // réexécution depuis l'archive
    const ids2 = Object.keys(M.compLoad611(sig, 'employee').evaluations);
    const st2 = document.getElementById('gpec-status611').textContent;
    return { okFail, legacyApresFail, archApresFail, evApresFail, stFail, okOk, legacyApresOk, archOk: !!(arch && Array.isArray(arch.comps) && arch.comps.length === 1), nbEv: ids.length, statut: ev0.statutValidation, prov: ev0.provenance || ((ev0.historique || [])[0] || {}).provenance, stOk, ok2, nbEv2: ids2.length, st2 };
  });
  console.log('C03-613', JSON.stringify(r));
  expect(r.okFail).toBe(false);
  expect(r.legacyApresFail).toBe(true);      // C03 : anciennes données CONSERVÉES en cas d'échec
  expect(r.archApresFail).toBe(false);
  expect(r.evApresFail).toBe(0);
  expect(r.stFail).toMatch(/CONSERV/i);
  expect(r.okOk).toBe(true);
  expect(r.legacyApresOk).toBe(false);      // supprimée UNIQUEMENT après écriture vérifiée
  expect(r.archOk).toBe(true);              // archive réversible conservée
  expect(r.nbEv).toBe(1);
  expect(r.statut).toBe('a_valider');       // réaffectation manuelle = à valider, jamais auto-validée
  expect(r.prov).toBe('legacy-manuelle');
  expect(r.stOk).toMatch(/ajout/i);
  expect(r.ok2).toBe(true);                 // réexécutable
  expect(r.nbEv2).toBe(1);                  // aucun doublon, aucune annotation écrasée
  expect(r.st2).toMatch(/déjà présentes|aucun doublon/i);
});

// ---------- n°168 : C04 — fiabilité des citations (nombres/unités/dates contrôlés, pas de validation silencieuse) ----------
test('v6.1.3 n°168 — C04 : « 90 % » vs source « 10 % » rejeté, extrait exact vs reformulé distingué, validateProposition610 rejette la contradiction', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, G = window.__EAP610;
    const doc = 'EA fictif : objectif « réduire les délais de 10 % » sur le traitement des dossiers, constaté 31/12/2026.';
    const d90 = E.extraitDetail600('Réduire les délais de 90 %', doc);
    const d10 = E.extraitDetail600('Réduire les délais de 10 %', doc);
    const dRef = E.extraitDetail600('Diminuer les délais de 10 %', doc);
    const mk = (extrait) => ({ intitule: 'Réduire les délais fictifs', justification: 'Justification documentée du dossier fictif.', strategie: 'progression', exerciceCible: 2027, indicateurs: [{ type: 'resultat', libelle: 'délai moyen', unite: 'jours', cible: 10 }], justifications: [{ doc: 'DOC1', extrait }] });
    const params = { exercice: 2027, nb: 5 };
    const v90 = G.validateProposition610(mk('réduire les délais de 90 %'), new Set(['DOC1']), params, new Map([['DOC1', { id: 'DOC1', text: doc }]]));
    const v10 = G.validateProposition610(mk('réduire les délais de 10 %'), new Set(['DOC1']), params, new Map([['DOC1', { id: 'DOC1', text: doc }]]));
    return { d90: { ok: d90.ok, type: d90.type, manquantes: d90.manquantes }, d10: { ok: d10.ok, type: d10.type }, dRef: { ok: dRef.ok, type: dRef.type }, v90ok: v90.ok, v90err: v90.errors.concat(v90.warnings), v10ok: v10.ok };
  });
  console.log('C04-613', JSON.stringify(r));
  expect(r.d90.ok).toBe(false);                              // aucune validation silencieuse d'une contradiction
  expect(r.d90.manquantes.join(' ')).toContain('90');
  expect(r.d90.type).toBe('non_verifiable');
  expect(r.d10.ok).toBe(true);
  expect(r.d10.type).toBe('exacte');                         // citation exacte
  expect(r.dRef.ok).toBe(true);
  expect(r.dRef.type).toBe('reformulee');                    // reformulation distinguée de l'exacte
  expect(r.v90ok).toBe(false);                               // validateProposition610 rejette
  expect(r.v90err.join(' ')).toMatch(/90/);
  expect(r.v10ok).toBe(true);
});

// ---------- n°169 : UX — libellés orientés utilisateur, espaces unifiés, réglages techniques regroupés ----------
test('v6.1.3 n°169 — UX : « Mes compétences » unifié, générateur simplifié (1 bouton principal), aucun libellé interne (version/id) visible', async ({ page }) => {
  const r = await page.evaluate(() => ({
    ver: APP_VERSION,
    h2gen: document.querySelector('#sec-gen610 h2').textContent,
    go: document.getElementById('gen-go610').textContent,
    regenHidden: document.getElementById('gen-regen610').hidden,
    regenLabel: document.getElementById('gen-regen610').textContent,
    advClosed: !document.getElementById('gen-adv610').open,
    advLabel: document.querySelector('#gen-adv610 summary').textContent,
    previewBtn: !!document.getElementById('gen-preview610'),
    apercu: !!document.getElementById('gen-apercu610'),
    legacySel: !!document.getElementById('gen-ctx-legacy613'),
    h2gpec: document.querySelector('#sec-gpec611 h2').textContent,
    gpecSansAdv: !document.getElementById('sec-gpec611').classList.contains('adv520'),
    h2ae: document.querySelector('#sec-autoeval501 h2').textContent,
    tabRef: document.getElementById('gpec-tab-ref611').textContent,
    tabEval: document.getElementById('gpec-tab-eval611').textContent,
    tabRadar: document.getElementById('gpec-tab-radar611').textContent,
    refGestClosed: !document.getElementById('gpec-ref-gestion611').open,
    tabDossier: document.querySelector('[data-tab="dossier"]').textContent,
    tabEvopro: document.querySelector('[data-tab="evopro"]').textContent,
    iaTech: !!document.getElementById('ia-locale-tech613'),
    provH2: document.getElementById('prov-h2595').textContent,
    techLabels: [...document.querySelectorAll('h2,h3,summary,button,legend')].filter(e => e.id !== 'vertag' && e.id !== 'vercheck').map(e => e.textContent.trim()).filter(t => /v\d+\.\d+(\.\d+)?|\(D\d+\)/.test(t))
  }));
  const h2local = await page.evaluate(() => { const p = document.getElementById('prov'); p.value = 'local'; p.dispatchEvent(new Event('change')); if (typeof syncProvLabels595 === 'function') syncProvLabels595(); return document.getElementById('prov-h2595').textContent; });
  console.log('UX613', JSON.stringify(r), 'h2local=', h2local);
  expect(r.ver).toBe('7.0.0');
  expect(r.h2gen).toContain('Définir mes objectifs');
  expect(r.h2gen).not.toMatch(/v\d/);
  expect(r.go).toContain('Proposer mes objectifs');
  expect(r.go).not.toMatch(/appel IA|v\d/);           // le bouton principal ne porte plus de tech
  expect(r.regenHidden).toBe(true);                    // « Régénérer » caché tant qu'aucune proposition
  expect(r.advClosed).toBe(true);                      // personnalisation repliée par défaut
  expect(r.advLabel).toContain('Personnaliser mes objectifs');
  expect(r.previewBtn && r.apercu && r.legacySel).toBe(true);
  expect(r.h2gpec).toContain('Mes compétences');
  expect(r.h2gpec).not.toMatch(/v\d|GPEC/);
  expect(r.gpecSansAdv).toBe(true);                    // espace de premier niveau (plus caché derrière « avancé »)
  expect(r.tabRef).toContain('Référentiel');
  expect(r.tabEval).toContain('Mes niveaux');
  expect(r.tabRadar).toContain('Mon évolution');
  expect(r.refGestClosed).toBe(true);                  // gestion du référentiel repliée (avancé)
  expect(r.tabDossier).toContain('Mes documents');
  expect(r.tabEvopro).toContain('Mon évolution');
  expect(r.iaTech).toBe(true);                         // réglages techniques IA regroupés
  expect(h2local).toContain('IA locale');              // plus de « Google Gemini » en mode local
  expect(r.techLabels).toEqual([]);                    // aucun n° de version / id de données dans les libellés visibles
});

// ---------- n°170 : mobile 390px — aucun débordement horizontal + navigation clavier ----------
test('v6.1.3 n°170 — mobile 390 px : 0 débordement horizontal sur tous les onglets, onglets atteignables au clavier', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(400);
  const res = {};
  for (const t of ['accueil', 'dossier', 'analyser', 'evopro', 'reglages']) {
    await page.locator('.tabs [data-tab="' + t + '"]').click();
    await page.waitForTimeout(200);
    res[t] = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  }
  console.log('MOB613', JSON.stringify(res));
  for (const t of Object.keys(res)) expect(res[t].sw).toBeLessThanOrEqual(res[t].cw + 1); // aucun débordement horizontal à 390 px
  // navigation clavier : Tab atteint un onglet, Entrée l'active
  await page.locator('.tabs [data-tab="accueil"]').click();
  let atteint = false;
  for (let i = 0; i < 60 && !atteint; i++) {
    await page.keyboard.press('Tab');
    atteint = await page.evaluate(() => !!(document.activeElement && document.activeElement.matches && document.activeElement.matches('.tabs [data-tab]')));
  }
  expect(atteint).toBe(true);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(250);
  const actif = await page.evaluate(() => [...document.querySelectorAll('.tabs [data-tab]')].find(b => b.getAttribute('aria-pressed') === 'true')?.dataset.tab);
  expect(actif).toBeTruthy();
});

// ---------- n°171 : 0 appel IA à la navigation + « Régénérer » n'apparaît que si des propositions existent ----------
test('v6.1.3 n°171 — « Régénérer » visible uniquement après génération ; 0 appel IA à la navigation', async ({ page }) => {
  await pushDocs(page);
  await setKey(page);
  const RESP = JSON.stringify({ propositions: [{ id: 'P613', intitule: 'Objectif fictif de disponibilité', description: 'desc fictive', famille: 'exploitation', strategie: 'continuite', exerciceCible: 2027, justification: 'Justification documentée à partir du dossier fictif.', justifications: [{ doc: 'DOC1', extrait: 'objectif disponibilité cible 98 %' }], indicateurs: [{ type: 'resultat', libelle: 'disponibilité', unite: '%', cible: 99 }], echeance: '31/12/2027', jalons: [], moyens: '', dependances: '', risques: [], aConfirmer: [], variantes: [] }] });
  const r = await page.evaluate(async (resp) => {
    const G = window.__EAP610;
    window.__calls = 0;
    window.routeGemini = async () => { window.__calls++; return { result: resp, model: 'm' }; };
    const regenAvant = document.getElementById('gen-regen610').hidden;
    await G.genererPropositions610(true);
    const callsGen = window.__calls;
    const regenApres = document.getElementById('gen-regen610').hidden;
    const goLabel = document.getElementById('gen-go610').textContent; // v6.2.1 : bouton principal contextuel
    const cards = document.querySelectorAll('#proplist610 .card600').length;
    for (const t of ['accueil', 'dossier', 'analyser', 'evopro', 'reglages']) switchTab(t);
    const callsNav = window.__calls;
    return { regenAvant, callsGen, regenApres, goLabel, cards, callsNav };
  }, RESP);
  console.log('NAV613', JSON.stringify(r));
  expect(r.regenAvant).toBe(true);     // caché au départ
  expect(r.callsGen).toBe(1);          // 1 seul appel IA explicite pour la génération
  expect(r.cards).toBe(1);
  expect(r.regenApres).toBe(true);     // v6.2.1 : « Régénérer » est porté par le bouton principal contextuel (caché ici)
  expect(r.goLabel).toMatch(/Régénérer/); // v6.2.1 : après génération le bouton principal devient « Régénérer »
  expect(r.callsNav).toBe(1);          // 0 appel IA ajouté à la simple navigation
});

// ---------- n°172 : version + nom de fichier ----------
test('v6.1.3 n°172 — APP_VERSION courante et fichier AssistRH courant', async ({ page }) => {
  expect(appFile).toMatch(/AssistRH-v7_0_0\.html$/);
  const ver = await page.evaluate(() => APP_VERSION);
  expect(ver).toBe('7.0.0');
});

// ---------- n°173 : C03 renforcé — échec d'ARCHIVAGE après réussite des autres écritures => original CONSERVÉ ----------
test('v6.1.3 n°173 — C03 : échec d’archivage (setItem ARCH en erreur) => legacy conservée, rien supprimé ; retry => archive vérifiée, 0 doublon', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const M = window.__EAP611, E = window.__EAP600;
    const sig = E.objSig600();
    const LEGACY = 'assitrh_autoeval501', ARCH = 'eap_competences611_archive';
    localStorage.setItem(LEGACY, JSON.stringify({ comps: [{ nom: 'Communication legacy fictive', requis: 3, auto: 2 }], metiers: [] }));
    const oldSet = localStorage.setItem.bind(localStorage);
    localStorage.setItem = (k, v) => { if (k === ARCH) throw new Error('quota archive simulé'); return oldSet(k, v); };
    const okFail = M.compMigrerLegacy611();
    const legacyKept = !!localStorage.getItem(LEGACY);
    const archAbsent = !localStorage.getItem(ARCH);
    const nbEvApresFail = Object.keys(M.compLoad611(sig, 'employee').evaluations).length; // ref/évals écrits mais PAS supprimé
    const stFail = document.getElementById('gpec-status611').textContent;
    localStorage.setItem = oldSet;
    const okRetry = M.compMigrerLegacy611();
    const legacyGone = !localStorage.getItem(LEGACY);
    const archRaw = localStorage.getItem(ARCH);
    const archOK = !!archRaw && JSON.parse(archRaw).comps.length === 1 && archRaw === JSON.stringify({ comps: [{ nom: 'Communication legacy fictive', requis: 3, auto: 2 }], metiers: [] });
    const nbEvApres = Object.keys(M.compLoad611(sig, 'employee').evaluations).length;
    const ev = Object.values(M.compLoad611(sig, 'employee').evaluations)[0] || {};
    return { okFail, legacyKept, archAbsent, nbEvApresFail, stFail, okRetry, legacyGone, archOK, nbEvApres, requis: ev.requis, auto: ev.auto, statut: ev.statutValidation };
  });
  console.log('C03B-613', JSON.stringify(r));
  expect(r.okFail).toBe(false);
  expect(r.legacyKept).toBe(true);        // C03 : l'original n'est JAMAIS supprimé si l'archive n'est pas écrite+vérifiée
  expect(r.archAbsent).toBe(true);
  expect(r.nbEvApresFail).toBe(1);       // les autres écritures ont réussi (ref/évals) — migration réversible
  expect(r.stFail).toMatch(/CONSERV/i);
  expect(r.okRetry).toBe(true);
  expect(r.legacyGone).toBe(true);       // supprimé seulement après validation complète
  expect(r.archOK).toBe(true);           // archive relue à l'identique
  expect(r.nbEvApres).toBe(1);           // réexécution sans doublon
  expect(r.requis).toBe(3); expect(r.auto).toBe(2); expect(r.statut).toBe('a_valider'); // intégrité réelle des valeurs
});

// ---------- n°174 : C04 contextuel — cas 1 (90 % satisfaction citée comme délais => rejet) ----------
test('v6.1.3 n°174 — C04 : « délais de 90 % » citée pour une source « délais de 10 %, satisfaction 90 % » => REJET (contexte), citation exacte OK', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600;
    const doc = 'EA fictif 2026 : réduction des délais de 10 % et satisfaction de 90 % constatée.';
    return {
      rejet: E.extraitDetail600('réduction des délais de 90 %', doc),
      exact: E.extraitDetail600('réduction des délais de 10 % et satisfaction de 90 %', doc),
      satOK: E.extraitDetail600('satisfaction de 90 %', doc)
    };
  });
  console.log('C04A-613', JSON.stringify({ rejet: r.rejet.ok, contexteKO: r.rejet.contexteKO, exact: r.exact.ok + '/' + r.exact.type, satOK: r.satOK.ok }));
  expect(r.rejet.ok).toBe(false);                       // association erronée rejetée (valeur 90 % associée à « satisfaction », pas à « délais »)
  expect(r.rejet.contexteKO.join(' ')).toContain('90');
  expect(r.rejet.type).toBe('non_verifiable');          // doute => non vérifiable, jamais "établi"
  expect(r.exact.ok).toBe(true); expect(r.exact.type).toBe('exacte');
  expect(r.satOK.ok).toBe(true);                       // la bonne association passe
});

// ---------- n°175 : C04 — unités, signe, date, décimale ----------
test('v6.1.3 n°175 — C04 : unité (10 h vs 10 jours), signe (−5 % vs +5 %), date, décimale => rejets ; reformulation distinguée', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600;
    const docH = 'EA fictif 2026 : réduire les délais de 10 h par dossier.';
    const doc3 = 'EA fictif : taux constaté 98,2 % au 20/12/2024, objectif +5 %.';
    return {
      jours: E.extraitDetail600('réduire les délais de 10 jours', docH),
      heures: E.extraitDetail600('réduire les délais de 10 h', docH),
      reformH: E.extraitDetail600('diminuer les délais de 10 h', docH),
      signeKO: E.extraitDetail600('objectif −5 %', doc3),
      signeOK: E.extraitDetail600('objectif +5 %', doc3),
      dateKO: E.extraitDetail600('constaté au 31/12/2026', doc3),
      dateOK: E.extraitDetail600('constaté 98,2 % au 20/12/2024', doc3),
      decKO: E.extraitDetail600('taux constaté 98,3 %', doc3)
    };
  });
  console.log('C04B-613', JSON.stringify(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.ok + '/' + v.type]))));
  expect(r.jours.ok).toBe(false);                      // unité changée => rejet
  expect(r.heures.ok).toBe(true);
  expect(r.reformH.ok).toBe(true); expect(r.reformH.type).toBe('reformulee'); // reformulation explicitement distinguée de l'exacte
  expect(r.signeKO.ok).toBe(false);                     // changement de signe => rejet
  expect(r.signeOK.ok).toBe(true);
  expect(r.dateKO.ok).toBe(false);                    // date différente => rejet
  expect(r.dateOK.ok).toBe(true);
  expect(r.decKO.ok).toBe(false);                      // décimale différente => rejet
});

// ---------- n°176 : C04 validation — sans extrait / extrait vide / doc inaccessible / non transmis => proposition rejetée ----------
test('v6.1.3 n°176 — C04 : justifications sans extrait/vide, doc inaccessible ou non transmis => rejet ; doc sélectionné seul autorisé ; valeurInitiale non documentée => avertissement', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const G = window.__EAP610, E = window.__EAP600;
    const doc2 = 'EA fictif 2026 : réduction des délais de 10 h par dossier.';
    const mk = (extra) => Object.assign({ intitule: 'Objectif test fictif long', justification: 'Justification documentée du dossier fictif.', strategie: 'progression', exerciceCible: 2027, indicateurs: [{ type: 'resultat', libelle: 'délai', unite: 'h', cible: 8, valeurInitiale: 10 }], justifications: [{ doc: 'DOC1', extrait: 'réduction des délais de 10 h' }] }, extra);
    const ids = new Set(['DOC1']);
    const byId = new Map([['DOC1', { id: 'DOC1', text: doc2 }], ['DOC2', { id: 'DOC2', text: doc2 }]]);
    const params = { exercice: 2027, nb: 5 };
    const vSans = G.validateProposition610(mk({ justifications: [{ doc: 'DOC1' }] }), ids, params, byId);
    const vVide = G.validateProposition610(mk({ justifications: [{ doc: 'DOC1', extrait: '   ' }] }), ids, params, byId);
    const vInaccessible = G.validateProposition610(mk({ justifications: [{ doc: 'DOC9', extrait: 'réduction des délais de 10 h' }] }), ids, params, byId);
    const vNonTransmis = G.validateProposition610(mk({ justifications: [{ doc: 'DOC2', extrait: 'réduction des délais de 10 h' }] }), ids, params, byId); // DOC2 existe mais PAS dans idsDocs (non sélectionné)
    const vOK = G.validateProposition610(mk({}), ids, params, byId);
    const vInitKO = G.validateProposition610(mk({ indicateurs: [{ type: 'resultat', libelle: 'délai', unite: 'h', cible: 8, valeurInitiale: 7 }] }), ids, params, byId);
    return {
      sans: { ok: vSans.ok, err: vSans.errors, warn: vSans.warnings },
      vide: { ok: vVide.ok, err: vVide.errors },
      inacc: { ok: vInaccessible.ok, err: vInaccessible.errors },
      nonTransmis: { ok: vNonTransmis.ok, err: vNonTransmis.errors },
      ok: vOK.ok,
      initKO: vInitKO.warnings.join(' ')
    };
  });
  console.log('C04C-613', JSON.stringify(r));
  expect(r.sans.ok).toBe(false);   expect(r.sans.err.join(' ')).toMatch(/aucune preuve documentaire valide/);
  expect(r.vide.ok).toBe(false);
  expect(r.inacc.ok).toBe(false); expect(r.inacc.err.join(' ')).toMatch(/INEXISTANT|inaccessible/);
  expect(r.nonTransmis.ok).toBe(false); expect(r.nonTransmis.err.join(' ')).toMatch(/non transmis/); // références limitées aux documents sélectionnés/transmis
  expect(r.ok).toBe(true);
  expect(r.initKO).toMatch(/NON documenté|non retrouvée/); // résultat historique non documenté = avertissement, jamais inventé
});

// ---------- n°177 : C04 — 0 appel IA pour ces contrôles (pur local) ----------
test('v6.1.3 n°177 — C04 : les contrôles de citations se font en local, 0 appel IA', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    window.__calls = 0;
    window.routeGemini = async () => { window.__calls++; return { result: '{}', model: 'm' }; };
    window.geminiIndexOnce = async () => { window.__calls++; return '{}'; };
    const E = window.__EAP600, G = window.__EAP610;
    const doc = 'EA fictif : réduction des délais de 10 % et satisfaction de 90 %.';
    E.extraitDetail600('réduction des délais de 90 %', doc);
    E.extraitDetail600('satisfaction de 90 %', doc);
    G.validateProposition610({ intitule: 'Objectif test fictif long', justification: 'Justification documentée.', strategie: 'progression', exerciceCible: 2027, indicateurs: [{ type: 'resultat', libelle: 'tx', unite: '%', cible: 99 }], justifications: [{ doc: 'DOC1', extrait: 'satisfaction de 90 %' }] }, new Set(['DOC1']), { exercice: 2027, nb: 5 }, new Map([['DOC1', { id: 'DOC1', text: doc }]]));
    return { calls: window.__calls };
  });
  expect(r.calls).toBe(0); // aucun appel IA pour les contrôles de fiabilité documentaire
});
