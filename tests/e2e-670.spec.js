const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;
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

async function setGpec(page, evals) {
  await page.evaluate((ev) => {
    const sig = objSig600();
    const st = JSON.parse(localStorage.getItem('eap_competences611') || '{}');
    st[sig] = { employee: { campagne: 'C2026-fictive', dateEvaluation: '2026-12-01', provenance: 'test-fictif', evaluations: ev } };
    localStorage.setItem('eap_competences611', JSON.stringify(st));
  }, evals);
}

async function setCtx(page, txt) {
  await page.evaluate((t) => {
    const p = params610(objSig600(), currentRole);
    p.ctx = t;
    paramsSave610(p);
  }, txt);
}

async function pushBilan(page) {
  await page.evaluate(() => {
    const E6 = window.__EAP600;
    const exN = exPlan630();
    const d = E6.objLoad600('employee');
    d.propositions.push(
      { id: 'P-1', intitule: 'Objectif disponibilité fictif', description: '', statut: 'validee_manuellement', aReconfirmer: false, exerciceCible: exN, echeance: exN + '-12-31',
        indicateurs: [{ libelle: 'Disponibilité', unite: '%', valeurInitiale: 50, valeurInitialeSource: 'documentee', cible: 100, sens: 'hausse' }],
        suivi: [{ id: 'm1', at: exN + '-06-30', ind: 0, valeur: 60, commentaire: '', provenance: 'saisie', remplace: null, remplacePar: null }], jalons: [], justifications: [] },
      { id: 'P-2', intitule: 'Objectif qualité fictif', description: '', statut: 'validee_manuellement', aReconfirmer: false, exerciceCible: exN, echeance: exN + '-12-31',
        indicateurs: [{ libelle: 'Qualité', unite: '%', valeurInitiale: 80, valeurInitialeSource: 'documentee', cible: 100, sens: 'hausse' }],
        suivi: [{ id: 'm2', at: exN + '-06-30', ind: 0, valeur: 100, commentaire: '', provenance: 'saisie', remplace: null, remplacePar: null }], jalons: [], justifications: [] }
    );
    E6.objSave600(d);
  });
}

const LIB_REELLE = JSON.stringify({
  schemaVersion: '1.0.0', id: 'biblio-metier-reel', famille: { id: 'agences-interventions', label: 'Agences Interventions' }, source: 'source-autorisee-fictive',
  meta: { version: '2.1.0', dateMaj: '2026-11-30', perimetre: 'périmètre fictif autorisé', statutValidation: 'validé métier', autorisationEcrite: 'LIC-FICT-001', conditionsReutilisation: 'test uniquement' },
  ressources: [{ id: 'AI-MOY-REEL-01', type: 'moyen-dev', label: 'Accompagnement renforcé (fictif autorisé)', contenu: 'Moyen fictif autorisé : tutorat + mise en pratique.', motsCles: ['intervention'], competencesRefs: ['CPT-ME-1'] }]
});

// ---------- n°255 : v7.0.0 — module exposé, section dans l'onglet evopro (pas de nouvel onglet), devise exacte, 0 appel IA à l'ouverture ----------
test('v7.0.0 n°255 — version 7.0.0, __EAP670 exposé, section #sec-parcours670 dans l’onglet « Mon évolution » (5 onglets inchangés), devise exacte, 0 appel IA à l’ouverture de l’onglet', async ({ page }) => {
  const r = await page.evaluate(() => {
    window.__calls = 0;
    const E = window.__EAP670;
    const ok = !!E && ['parcours670', 'parcCalculer670', 'parcoursSetStatut670', 'parcoursIntegrer670', 'parcoursIA670', 'renderParcours670', 'majParcours670'].every(k => typeof E[k] === 'function');
    document.querySelector('.tabs [data-tab="evopro"]').click();
    const pane = document.querySelector('.tabpane[data-tabpane="evopro"]');
    return {
      ver: APP_VERSION, ok, calls: window.__calls,
      tabs: [...document.querySelectorAll('.tabs [data-tab]')].map(b => b.getAttribute('data-tab')),
      section: !!document.getElementById('sec-parcours670'),
      paneVisible: pane && !pane.hidden,
      devise: (document.getElementById('sec-parcours670') || {}).textContent || '',
      hostRendu: (document.getElementById('parcours670') || { innerHTML: '' }).innerHTML.length,
      btnRecalc: !!document.getElementById('parcours-recalc670'), btnIA: !!document.getElementById('parcours-ia670'),
    };
  });
  console.log('V670', JSON.stringify(r));
  expect(appFile).toMatch(/AssistRH-v7_0_0\.html$/);
  expect(r.ver).toBe('7.0.0');
  expect(r.ok).toBe(true);
  expect(r.calls).toBe(0);
  expect(r.tabs).toEqual(['accueil', 'dossier', 'analyser', 'evopro', 'reglages']);
  expect(r.section).toBe(true); expect(r.paneVisible).toBe(true);
  expect(r.devise).toContain('Le passé est utile pour éclairer l’avenir');
  expect(r.hostRendu).toBeGreaterThan(0);
  expect(r.btnRecalc).toBe(true); expect(r.btnIA).toBe(true);
});

// ---------- n°256 : profil complet — pistes déterministes justifiées (GPEC + bilan + biblio validée), plafond 3, points forts ----------
test('v7.0.0 n°256 — profil fictif complet : ≤ 3 pistes, chacune avec type autorisé + action/intérêt/résultat/moyens/échéance/justification ; écart GPEC + biblio validée ; points forts = compétences au niveau ; 0 appel IA', async ({ page }) => {
  await pushDocs(page);
  await setKey(page);
  await setGpec(page, {
    'CPT-ME-1': { requis: 4, auto: 2, manager: 2, cible: 4, justificatifs: [], statutValidation: '', historique: [] },
    'CPT-TR-1': { requis: 3, auto: 3, manager: 3, cible: 3, justificatifs: [], statutValidation: '', historique: [] }
  });
  await pushBilan(page);
  await page.evaluate((lib) => { window.__EAP660.biblioImporter660(lib, 'biblio-reelle.json'); }, LIB_REELLE);
  const r = await page.evaluate(() => {
    window.__calls = 0;
    const E = window.__EAP670;
    const sug = E.parcoursRecalculer670().suggestions;
    E.renderParcours670();
    const html = document.getElementById('parcours670').innerHTML;
    return {
      calls: window.__calls, nb: sug.length, sug: sug.map(s => ({ type: s.type, action: s.action, hasI: !!s.interet, hasR: !!s.resultat, hasM: !!s.moyens, hasE: !!s.echeance, hasJ: (s.justification || '').length > 10, statut: s.statut, competences: s.competences || [], justification: s.justification, objectifId: s.objectifId || null })),
      forts: html.includes('≥ requis'), fort0: (html.match(/Mes points forts[\s\S]{0,300}/) || [''])[0].slice(0, 200),
      htmlOK: html.includes('Mes pistes de progression') && html.includes('suggestion (pas une décision)'),
      typesOK: sug.every(s => E.PARC_TYPES670.includes(s.type)),
    };
  });
  console.log('PARC670', JSON.stringify(r));
  expect(r.calls).toBe(0);
  expect(r.nb).toBeGreaterThan(0); expect(r.nb).toBeLessThanOrEqual(3);
  expect(r.typesOK).toBe(true);
  for (const s of r.sug) { expect(s.hasI && s.hasR && s.hasM && s.hasE && s.hasJ).toBe(true); expect(s.statut).toBe('suggeree'); }
  const ecart = r.sug.find(s => (s.competences || []).includes('CPT-ME-1'));
  expect(ecart).toBeTruthy();                                   // écart GPEC documenté
  expect(ecart.justification).toContain('CPT-ME-1');
  expect(ecart.justification).toContain('AI-MOY-REEL-01');        // ressource biblio validée mobilisée
  const bilanSug = r.sug.find(s => s.objectifId === 'P-1');
  expect(bilanSug).toBeTruthy();                                 // objectif non atteint -> consolidation
  expect(r.forts).toBe(true);                                     // point fort = compétence au niveau requis (CPT-TR-1 auto=3 ≥ requis=3)
  expect(r.fort0).toContain('niveau 3');
  expect(r.htmlOK).toBe(true);
});

// ---------- n°257 : dossier incomplet — aucune invention, reste utilisable, 0 appel IA ----------
test('v7.0.0 n°257 — dossier incomplet (0 doc, 0 GPEC, 0 bilan, 0 aspiration) : 0 piste, aucune compétence inventée, interface utilisable, 0 appel IA', async ({ page }) => {
  const r = await page.evaluate(() => {
    window.__calls = 0;
    const E = window.__EAP670;
    const res = E.parcoursRecalculer670();
    E.renderParcours670();
    const html = document.getElementById('parcours670').innerHTML;
    return { calls: window.__calls, nb: res.suggestions.length, sug: res.suggestions, html, ok: res.ok };
  });
  console.log('VIDE670', JSON.stringify({ calls: r.calls, nb: r.nb, ok: r.ok }));
  expect(r.calls).toBe(0);
  expect(r.nb).toBe(0);
  expect(r.sug.every(s => !(s.competences || []).length)).toBe(true); // rien d'inventé
  expect(r.html).toContain('Aucune piste');
  expect(r.html).toContain('aucune compétence n’est inventée');
});

// ---------- n°258 : retenir / écarter = décisions persistées, distinctes des suggestions ----------
test('v7.0.0 n°258 — retenir/écarter une piste = décision utilisateur persistée (localStorage, isolée dossier × perspective), réaffichée après rechargement ; badge distinct ; 0 appel IA', async ({ page }) => {
  await pushDocs(page);
  await setGpec(page, { 'CPT-ME-1': { requis: 4, auto: 2, manager: 2, cible: 4, justificatifs: [], statutValidation: '', historique: [] } });
  const r1 = await page.evaluate(() => {
    window.__calls = 0;
    const E = window.__EAP670;
    const sug = E.parcoursRecalculer670().suggestions;
    E.parcoursSetStatut670(sug[0].id, 'retenue');
    if (sug[1]) E.parcoursSetStatut670(sug[1].id, 'ecartee');
    const gen = JSON.parse(localStorage.getItem(E.PARC_KEY670) || '{}');
    const h = objSig600();
    const st = (gen[h] && gen[h][currentRole] && gen[h][currentRole].suggestions || []).map(s => s.statut);
    return { calls: window.__calls, nb: sug.length, statuts: st };
  });
  await page.reload();
  await page.waitForTimeout(900);
  await pushDocs(page);
  await setGpec(page, { 'CPT-ME-1': { requis: 4, auto: 2, manager: 2, cible: 4, justificatifs: [], statutValidation: '', historique: [] } });
  const r2 = await page.evaluate(() => {
    const E = window.__EAP670;
    E.majParcours670();
    const sug = E.parcours670();
    return { statuts: sug.map(s => s.statut), html: document.getElementById('parcours670').innerHTML };
  });
  console.log('STAT670', JSON.stringify({ r1, r2stat: r2.statuts }));
  expect(r1.calls).toBe(0);
  expect(r1.statuts).toContain('retenue');
  expect(r2.statuts).toContain('retenue');                        // persisté après reload
  expect(r2.html).toContain('retenue par vous (décision validée)');
});

// ---------- n°259 : intégration au plan annuel / moyens d'un objectif existant — aucune double saisie, 0 appel IA ----------
test('v7.0.0 n°259 — « Ajouter à cet objectif » intègre la recommandation aux moyens de développement de l’objectif confirmé (plan annuel), sans double saisie ; sinon brouillon lié ; 0 appel IA', async ({ page }) => {
  await pushDocs(page);
  await setGpec(page, { 'CPT-ME-1': { requis: 4, auto: 2, manager: 2, cible: 4, justificatifs: [], statutValidation: '', historique: [] } });
  await pushBilan(page);
  const r = await page.evaluate(() => {
    window.__calls = 0;
    const E = window.__EAP670, E6 = window.__EAP600;
    const sug = E.parcoursRecalculer670().suggestions;
    const s = sug[0];
    const plan = planObjectifs630();
    const rInt = E.parcoursIntegrer670(s.id, 'P-1');              // objectif existant du plan
    const d = E6.objLoad600('employee');
    const p1 = d.propositions.find(p => p.id === 'P-1');
    const cleDM = Object.keys(p1.devMoyens || {}).find(k => k.startsWith('parcours670-'));
    const rBrouillon = E.parcoursIntegrer670(sug[1] ? sug[1].id : s.id, null); // sans objectif -> brouillon
    const nbProps = (d.propositions || []).length;
    const gen = JSON.parse(localStorage.getItem(E.PARC_KEY670) || '{}');
    const st = gen[objSig600()][currentRole].suggestions.find(x => x.id === s.id);
    return { calls: window.__calls, rInt, rBrouillon, cleDM: !!cleDM, devMoyen: cleDM ? p1.devMoyens[cleDM] : null, refs: p1.parcours670Refs || [], nbProps, statutSug: st.statut, integre: st.integree, plan: plan.map(p => p.id) };
  });
  console.log('INT670', JSON.stringify({ calls: r.calls, rInt: r.rInt, rBrouillon: r.rBrouillon.ok, cleDM: r.cleDM, statut: r.statutSug, nbProps: r.nbProps, plan: r.plan }));
  expect(r.calls).toBe(0);
  expect(r.plan).toContain('P-1');
  expect(r.rInt.ok).toBe(true); expect(r.rInt.objectifId).toBe('P-1'); expect(r.rInt.brouillon).toBe(false);
  expect(r.cleDM).toBe(true);                                     // moyen de développement ajouté à l'objectif existant
  expect(r.refs.length).toBeGreaterThan(0);                       // lien tracé vers la suggestion
  expect(r.statutSug).toBe('retenue');
  expect(r.rBrouillon.ok).toBe(true); expect(r.rBrouillon.brouillon).toBe(true);
});

// ---------- n°260 : aspiration mobilité/découverte — métier actuel vs envisagé distincts, jamais une obligation, absence de données = pas d'insuffisance ----------
test('v7.0.0 n°260 — aspiration « mobilité / autre métier » : piste « decouverte » avec poste actuel (fiche) et métier envisagé distincts, formulation « sans engagement » ; sans aspiration : aucune piste mobilité (absence de données ≠ insuffisance)', async ({ page }) => {
  await pushDocs(page);
  await setCtx(page, 'Dans mon projet je voudrais découvrir un autre métier : électricien du bâtiment, mobilité envisagée.');
  const r = await page.evaluate(() => {
    window.__calls = 0;
    const E = window.__EAP670;
    const sug = E.parcoursRecalculer670().suggestions;
    return { calls: window.__calls, dec: sug.find(s => s.type === 'decouverte' || s.type === 'mobilite'), all: sug.map(s => s.type) };
  });
  // sans aspiration
  await setCtx(page, '');
  const r2 = await page.evaluate(() => {
    const E = window.__EAP670;
    const sug = E.parcoursRecalculer670().suggestions;
    return { types: sug.map(s => s.type), dec: sug.filter(s => s.type === 'decouverte' || s.type === 'mobilite').length };
  });
  console.log('MOB670', JSON.stringify({ r: r.dec && { type: r.dec.type, action: r.dec.action, metierActuel: !!r.dec.metierActuel, metierEnvisage: r.dec.metierEnvisage, just: (r.dec.justification || '').slice(0, 120) }, r2 }));
  expect(r.calls).toBe(0);
  expect(r.dec).toBeTruthy();
  expect(r.dec.type).toBe('decouverte');
  expect(r.dec.metierActuel).toBeTruthy();                        // poste actuel (fiche de poste) distingué
  expect((r.dec.metierEnvisage || '')).toContain('lectricien');    // métier envisagé extrait du contexte
  expect(r.dec.action).toContain('sans engagement');
  expect(r.dec.resultat).toContain('aucune mobilité imposée');
  expect(r2.dec).toBe(0);                                          // pas d'aspiration = pas de piste mobilité inventée
});

// ---------- n°261 : personnalisation IA UNIQUEMENT sur action explicite (1 appel), prompt minimisé, whitelist de types, jamais de niveau ----------
test('v7.0.0 n°261 — bouton IA (replié) : sans clic 0 appel ; au clic 1 appel, types inconnus rejetés, origine « ia », NNI du contexte masqué dans le prompt, jamais de niveauCompetence', async ({ page }) => {
  await pushDocs(page);
  await setCtx(page, 'Contexte fictif avec NNI fictif 1 85 05 78 123 456 78 et aspiration mobilité.');
  const avant = await page.evaluate(() => {
    window.__calls = 0;
    window.__EAP670.majParcours670();
    return window.__calls;
  });
  const RESP = JSON.stringify({ suggestions: [
    { type: 'formation', action: 'Formation fictive IA', interet: 'i', resultat: 'r', moyens: 'm', echeance: '2027-12-31', justification: 'j' },
    { type: 'TYPE-INCONNU', action: 'bidon', interet: 'x', resultat: 'x', moyens: '', echeance: '', justification: '' },
    { type: 'mobilite', action: 'Mobilité fictive IA', interet: 'i', resultat: 'r', moyens: 'm', echeance: '2027-12-31', justification: 'j', niveauCompetence: 4 }
  ] });
  const r = await page.evaluate(async (resp) => {
    window.__calls = 0;
    window.geminiIndexOnce = (messages) => { window.__msgs670 = JSON.stringify(messages); return Promise.resolve(resp); };
    window.routeGemini = async (job, reqFn) => { window.__calls++; const raw = await reqFn('modele-fictif-test', null); return { result: raw, model: 'modele-fictif-test' }; };
    const rIA = await window.__EAP670.parcoursIA670();
    return { calls: window.__calls, nbIA: rIA.nbIA, types: rIA.suggestions.map(s => s.type), origines: rIA.suggestions.map(s => s.origine), statuts: rIA.suggestions.map(s => s.statut), niveaux: rIA.suggestions.map(s => ('niveau' in s) || ('niveauCompetence' in s)), msgs: window.__msgs670 || '' };
  }, RESP);
  console.log('IA670', JSON.stringify({ calls: r.calls, nbIA: r.nbIA, types: r.types, origines: r.origines }));
  expect(avant).toBe(0);                                            // 0 appel sans action explicite
  expect(r.calls).toBe(1);                                         // 1 seul appel explicite
  expect(r.nbIA).toBe(2);                                          // TYPE-INCONNU rejeté
  expect(r.types).toEqual(['formation', 'mobilite']);
  expect(r.origines).toEqual(['ia', 'ia']);
  expect(r.statuts).toEqual(['suggeree', 'suggeree']);
  expect(r.msgs).not.toContain('1 85 05 78');                     // NNI du contexte masqué dans le prompt IA
  expect(r.msgs).toMatch(/\[NNI\]|\[identifiant\]/);
  expect(r.niveaux).toEqual([false, false]);                      // jamais de niveau de compétence attribué par l'IA
  expect(r.msgs).toContain('ENVISAGÉE');                          // mobilité jamais imposée
});

// ---------- n°262 : non-régression — 0 appel IA à la navigation/consultation, bilan + 3 restitutions OK ----------
test('v7.0.0 n°262 — non-régression : navigation entre onglets + consultation parcours + bilan + 3 restitutions = 0 appel IA ; 5 onglets', async ({ page }) => {
  await pushDocs(page);
  await setKey(page);
  await pushBilan(page);
  const r = await page.evaluate(() => {
    window.__calls = 0;
    for (const t of ['evopro', 'analyser', 'dossier', 'accueil', 'evopro']) document.querySelector('.tabs [data-tab="' + t + '"]').click();
    window.__EAP670.majParcours670();
    const E = window.__EAP650;
    const h1 = E.restitutionHtml650(1), h2 = E.restitutionHtml650(2), h3 = E.restitutionHtml650(3);
    const b = E.bilan650(exPlan630());
    return {
      calls: window.__calls,
      tabs: [...document.querySelectorAll('.tabs [data-tab]')].map(x => x.getAttribute('data-tab')),
      t1: h1.length, t2: h2.length, t3: h3.length, bilan: b.length,
      parcours: window.__EAP670.parcours670().length,
    };
  });
  console.log('NR670', JSON.stringify(r));
  expect(r.calls).toBe(0);
  expect(r.tabs).toEqual(['accueil', 'dossier', 'analyser', 'evopro', 'reglages']);
  expect(r.t1).toBeLessThan(r.t2); expect(r.t2).toBeLessThan(r.t3);
  expect(r.bilan).toBe(2);
});

// ---------- n°263 : mobile 390 px sans débordement avec la section parcours rendue ----------
test('v7.0.0 n°263 — mobile 390 px : section parcours rendue sans débordement horizontal', async ({ page }) => {
  await pushDocs(page);
  await setGpec(page, { 'CPT-ME-1': { requis: 4, auto: 2, manager: 2, cible: 4, justificatifs: [], statutValidation: '', historique: [] } });
  await pushBilan(page);
  await page.evaluate(() => { document.querySelector('.tabs [data-tab="evopro"]').click(); window.__EAP670.majParcours670(); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  const cards = await page.evaluate(() => document.querySelectorAll('.parcours-card670').length);
  console.log('MOB670', sw, 'cards:', cards);
  expect(sw).toBeLessThanOrEqual(391);
  expect(cards).toBeGreaterThan(0);
});
