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

async function pushDocs(page) {
  await page.evaluate(() => {
    docs.push(
      { id: 'DOC1', type: 'EA', year: '2025', name: 'EA 2025 fictif.pdf', pdfFile: null, text: 'EA 2025 fictif : objectif disponibilité cible 98 %, constaté 98,2 % au 20/12/2024. Déploiement abandonné, outil remplacé par la solution groupe.', short: false, unsure: false, alias: '' },
      { id: 'DOC2', type: 'EA', year: '2026', name: 'EA 2026 fictif.pdf', pdfFile: null, text: 'EA 2026 fictif : reconduction objectif qualité client ; disponibilité constatée 99,1 %, cible 99 %. Objectif cité sans indicateur ni résultat chiffré.', short: false, unsure: false, alias: '' },
      { id: 'DOC3', type: 'EP', year: '2026', name: 'EP 2026 fictif.pdf', pdfFile: null, text: 'EP 2026 fictif : reconduction de l’objectif qualité client pour 2026 ; objectif qualitatif polyvalence, aucun résultat documenté à ce stade.', short: false, unsure: false, alias: '' },
      { id: 'DOC4', type: 'Fiche de poste', year: '2026', name: 'Fiche de poste fictive.pdf', pdfFile: null, text: 'Fiche de poste fictive : postes clés identifiés.', short: false, unsure: false, alias: '' }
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
    window.routeGemini = async () => { window.__calls++; return { result: r, model: 'modele-fictif-test' }; };
    await window.__EAP610.genererPropositions610(true);
    return { calls: window.__calls, props: window.__EAP600.objLoad600('employee').propositions.map(p => p.id) };
  }, resp || RESP_GEN);
}

// ---------- n°178 : v6.2.0 — version, fichier, parcours en 3 temps, devise exacte, ids historiques conservés ----------
test('v6.2.0 n°178 — version 6.2.0, fichier v6_2_0, 3 temps dans #sec-gen610, devise exacte, ids existants conservés, __EAP620 exposé', async ({ page }) => {
  const r = await page.evaluate(() => ({
    ver: APP_VERSION,
    hist: !!document.getElementById('gen-hist610'),
    histResume: !!document.getElementById('gen-hist-resume610'),
    motto: (document.getElementById('gen-motto620') || {}).textContent || '',
    steps: [(document.querySelector('#gen-hist610 summary')||{textContent:''}).textContent.trim(), ...[...document.querySelectorAll('#sec-gen610 .step610-label')].map(e => e.textContent.trim())],
    ids: ['gen-exercice610', 'gen-ctx610', 'gen-go610', 'gen-regen610', 'gen-preview610', 'gen-apercu610', 'gen-adv610', 'gen-status610', 'gen-metriques610', 'proplist610', 'gen-ctx-legacy613'].every(id => !!document.getElementById(id)),
    e620: !!window.__EAP620 && typeof window.__EAP620.repere620 === 'function' && typeof window.__EAP620.atelierSave620 === 'function' && typeof window.__EAP620.majHistResume610 === 'function',
    resumeInit: document.getElementById('gen-hist-resume610').textContent,
    techLabels: [...document.querySelectorAll('#sec-gen610 h2,#sec-gen610 h3,#sec-gen610 summary,#sec-gen610 button,#sec-gen610 legend')].map(e => e.textContent.trim()).filter(t => /v\d+\.\d+(\.\d+)?/.test(t)),
  }));
  console.log('V620', JSON.stringify(r));
  expect(appFile).toMatch(/AssistRH-v7_1_0\.html$/);
  expect(r.ver).toBe('7.1.0');
  expect(r.hist && r.histResume && r.ids).toBe(true);
  expect(r.motto).toBe('Le passé est utile pour éclairer l’avenir');
  expect(r.steps.length).toBe(3);
  expect(r.steps[0]).toContain('Comprendre mon historique');
  expect(r.steps[1]).toContain('Préparer mes futurs objectifs');
  expect(r.steps[2]).toContain('Construire mes objectifs');
  expect(r.e620).toBe(true);
  expect(r.resumeInit).toMatch(/objectif\(s\) documenté\(s\)/);
  expect(r.techLabels).toEqual([]);
});

// ---------- n°179 : génération stubée → atelier : boutons, repère synthétique, iaOriginal, 1 appel ----------
test('v6.2.0 n°179 — génération : 1 appel IA, cartes avec Modifier/Confirmer/Conserver/Écarter, repère local, iaOriginal conservé, résumé historique', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  const g = await genStub(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, M = window.__EAP620;
    const d = E.objLoad600('employee');
    const p = d.propositions.find(x => x.indicateurs && x.indicateurs[0] && x.indicateurs[0].valeurInitiale === 99.1) || d.propositions[0];
    const card = document.querySelector('#proplist610 .card600[data-id="' + p.id + '"]');
    return {
      calls: window.__calls,
      nbProps: d.propositions.length,
      iaOriginal: !!(p.iaOriginal && p.iaOriginal.intitule === p.intitule),
      histModifsVide: Array.isArray(p.historiqueModifs) && p.historiqueModifs.length === 0,
      acts: card ? [...card.querySelectorAll('button[data-act]')].map(b => b.dataset.act) : [],
      repere: card ? (card.querySelector('.repere620') || {}).textContent : '',
      repereFn: M.repere620(p),
      actsSmart: M.smartActionnable620(p),
      resume: document.getElementById('gen-hist-resume610').textContent,
      statut: p.statut, engagement: p.engagement,
    };
  });
  console.log('ATELIER620', JSON.stringify(r));
  expect(g.calls).toBe(1);
  expect(r.nbProps).toBeGreaterThanOrEqual(4);
  expect(r.iaOriginal).toBe(true);
  expect(r.histModifsVide).toBe(true);
  expect(r.acts.sort()).toEqual(['confirm', 'drop', 'edit', 'keep']); // v6.2.1 : Modifier/Confirmer visibles, Conserver/Écarter dans « Comprendre cette proposition »
  expect(r.repere).toContain('dernière valeur connue (documentée) : 99.1 %'); // v6.3.0 : source documentée distinguée
  expect(r.repere).toContain('cible proposée : 99.5 %');
  expect(r.repere).toContain('progression de +0,4 points de pourcentage'); // v6.2.1 : points de pourcentage, pas variation relative
  expect(r.repere).not.toContain('écart : +0.4 %');
  expect(r.repere).not.toContain('ambitieuse'); // écart faible
  expect(r.actsSmart).toEqual([]); // proposition complète (échéance + valeur + mesure)
  expect(r.resume).toMatch(/proposition\(s\)/);
  expect(r.statut).toBe('proposee');
  expect(r.engagement).toBe(false);
});

// ---------- n°180 : édition → brouillon local : 0 appel IA, champs modifiés, historique, SMART recalculé ----------
test('v6.2.0 n°180 — atelier : Modifier → Enregistrer le brouillon (0 appel IA), champs persistés, historiqueModifs, diagnostic SMART recalculé', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, M = window.__EAP620;
    const d0 = E.objLoad600('employee');
    const p0 = d0.propositions[0];
    const id = p0.id;
    // ouvrir le mode édition via le bouton
    document.querySelector('#proplist610 .card600[data-id="' + id + '"] button[data-act="edit"]').click();
    const card = document.querySelector('#proplist610 .card600[data-id="' + id + '"]');
    const formOk = !!card.querySelector('form.edit620');
    const f = n => card.querySelector('[data-f="' + n + '"]');
    f('intitule').value = 'Objectif modifié manuellement (fictif)';
    f('ind-cible').value = '99,7';
    f('ind-valeur').value = ''; // jamais inventée : vide = null
    f('echeance').value = '2027-06-30';
    f('moyens').value = 'Moyens fictifs revus';
    const callsAvant = window.__calls;
    card.querySelector('button[data-act="save"]').click();
    const d1 = E.objLoad600('employee');
    const p1 = d1.propositions.find(x => x.id === id);
    const smartT = p1.smart.find(c => c.code === 'T');
    const cardApres = document.querySelector('#proplist610 .card600[data-id="' + id + '"]');
    return {
      formOk, callsAvant, callsApres: window.__calls,
      intitule: p1.intitule, cible: p1.indicateurs[0].cible, unite: p1.indicateurs[0].unite,
      valeurInitiale: p1.indicateurs[0].valeurInitiale, echeance: p1.echeance, moyens: p1.moyens,
      nbModifs: p1.historiqueModifs.length, statut: p1.statut,
      smartT: smartT.etat, smartM: p1.smart.find(c => c.code === 'M').etat,
      titreCarte: cardApres.querySelector('h3').textContent,
      repere: (cardApres.querySelector('.repere620') || {}).textContent,
      formFerme: !cardApres.querySelector('form.edit620'),
      actsApres: [...cardApres.querySelectorAll('button[data-act]')].map(b => b.dataset.act),
    };
  });
  console.log('EDIT620', JSON.stringify(r));
  expect(r.formOk).toBe(true);
  expect(r.callsApres).toBe(r.callsAvant); // 0 appel IA pour une modification manuelle
  expect(r.intitule).toBe('Objectif modifié manuellement (fictif)');
  expect(r.cible).toBe(99.7); // virgule comprise
  expect(r.valeurInitiale).toBe(null); // vide = null, jamais inventé
  expect(r.echeance).toBe('2027-06-30');
  expect(r.moyens).toBe('Moyens fictifs revus');
  expect(r.nbModifs).toBe(1);
  expect(r.statut).toBe('proposee'); // pas encore confirmée : pas de reconfirmation requise
  expect(r.smartT).toBe('ok'); // échéance renseignée → T ok (recalcul local)
  expect(r.titreCarte).toContain('Objectif modifié manuellement');
  expect(r.repere).toContain('valeur de départ à confirmer'); // plus de valeur initiale → jamais inventée
  expect(r.repere).toContain('cible proposée : 99.7 %');
  expect(r.formFerme).toBe(true);
  expect(r.actsApres.sort()).toEqual(['confirm', 'drop', 'edit', 'keep']);
});

// ---------- n°181 : confirmer puis modifier → nouvelle confirmation humaine requise ----------
test('v6.2.0 n°181 — Confirmer (0 appel) puis modification substantielle d’un objectif confirmé → statut editee + aReconfirmer', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600;
    const id = E.objLoad600('employee').propositions[0].id;
    const calls0 = window.__calls;
    document.querySelector('#proplist610 .card600[data-id="' + id + '"] button[data-act="confirm"]').click();
    const pC = E.objLoad600('employee').propositions.find(x => x.id === id);
    const apresConfirm = { statut: pC.statut, dateValidation: !!pC.dateValidation, conservee: pC.conservee, calls: window.__calls };
    // modification substantielle ensuite
    document.querySelector('#proplist610 .card600[data-id="' + id + '"] button[data-act="edit"]').click();
    const card = document.querySelector('#proplist610 .card600[data-id="' + id + '"]');
    card.querySelector('[data-f="ind-cible"]').value = '97,5';
    card.querySelector('button[data-act="save"]').click();
    const pE = E.objLoad600('employee').propositions.find(x => x.id === id);
    return {
      calls0, apresConfirm,
      apresEdit: { statut: pE.statut, aReconfirmer: pE.aReconfirmer, cible: pE.indicateurs[0].cible, calls: window.__calls, nbModifs: pE.historiqueModifs.length },
      label: window.__EAP620.statutLabel620(pE),
    };
  });
  console.log('CONFIRM620', JSON.stringify(r));
  expect(r.apresConfirm.statut).toBe('validee_manuellement');
  expect(r.apresConfirm.dateValidation).toBe(true);
  expect(r.apresConfirm.conservee).toBe(true);
  expect(r.apresConfirm.calls).toBe(r.calls0); // 0 appel IA
  expect(r.apresEdit.statut).toBe('editee');
  expect(r.apresEdit.aReconfirmer).toBe(true); // nouvelle confirmation humaine requise
  expect(r.apresEdit.cible).toBe(97.5);
  expect(r.apresEdit.calls).toBe(r.calls0); // toujours 0 appel IA
  expect(r.apresEdit.nbModifs).toBe(1);
  expect(r.label).toContain('à reconfirmer');
});

// ---------- n°182 : restaurer la proposition initiale ----------
test('v6.2.0 n°182 — ↺ Proposition initiale : restaure l’original IA généré, trace dans l’historique, 0 appel IA', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  await genStub(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP600;
    const d0 = E.objLoad600('employee');
    const p0 = d0.propositions[0]; const id = p0.id;
    const orig = JSON.parse(JSON.stringify(p0.iaOriginal));
    const calls0 = window.__calls;
    document.querySelector('#proplist610 .card600[data-id="' + id + '"] button[data-act="edit"]').click();
    const card = document.querySelector('#proplist610 .card600[data-id="' + id + '"]');
    card.querySelector('[data-f="intitule"]').value = 'Brouillon jetable fictif';
    card.querySelector('[data-f="ind-cible"]').value = '80';
    card.querySelector('button[data-act="save"]').click();
    document.querySelector('#proplist610 .card600[data-id="' + id + '"] button[data-act="edit"]').click();
    const card2 = document.querySelector('#proplist610 .card600[data-id="' + id + '"]');
    card2.querySelector('button[data-act="restore"]').click();
    const p1 = E.objLoad600('employee').propositions.find(x => x.id === id);
    return {
      calls: window.__calls, calls0,
      intituleRestaure: p1.intitule, intituleOrig: orig.intitule,
      cibleRestaure: p1.indicateurs[0].cible, cibleOrig: (orig.indicateurs[0] || {}).cible,
      restaurationTracee: p1.historiqueModifs.some(h => h.type === 'restauration'),
      nbModifs: p1.historiqueModifs.length,
    };
  });
  console.log('RESTORE620', JSON.stringify(r));
  expect(r.calls).toBe(r.calls0); // 0 appel IA
  expect(r.intituleRestaure).toBe(r.intituleOrig);
  expect(r.cibleRestaure).toBe(r.cibleOrig);
  expect(r.restaurationTracee).toBe(true);
  expect(r.nbModifs).toBe(2); // 1 brouillon + 1 restauration
});

// ---------- n°183 : diagnostic SMART actionnable + repère jamais inventé + 0 appel IA sur tout l’atelier ----------
test('v6.2.0 n°183 — SMART actionnable (« Précisez la date de réalisation. », « La valeur de départ reste à confirmer. »), repère sans valeur inventée, 0 appel IA', async ({ page }) => {
  test.setTimeout(120000);
  await pushDocs(page);
  await setKey(page);
  const RESP = JSON.stringify({ propositions: [{ id: 'PX', intitule: 'Objectif incomplet fictif pour test', description: 'desc fictive', famille: 'qualité', strategie: 'continuite', exerciceCible: 2027, justification: 'Justification documentée à partir du dossier fictif.', justifications: [{ doc: 'DOC1', extrait: 'objectif disponibilité cible 98 %' }], indicateurs: [{ type: 'resultat', libelle: 'Taux de satisfaction fictif', cible: 95 }], echeance: '', jalons: [], moyens: '', dependances: '', risques: [], aConfirmer: [], variantes: [] }] });
  await genStub(page, RESP);
  const r = await page.evaluate(() => {
    const E = window.__EAP600, M = window.__EAP620;
    const p = E.objLoad600('employee').propositions[0];
    const card = document.querySelector('#proplist610 .card600[data-id="' + p.id + '"]');
    return {
      calls: window.__calls,
      acts: M.smartActionnable620(p),
      actsUI: (card.querySelector('.smart-act620') || {}).textContent || '',
      repere: M.repere620(p),
      repereUI: (card.querySelector('.repere620') || {}).textContent || '',
      smartT: p.smart.find(c => c.code === 'T').etat,
    };
  });
  console.log('SMART620', JSON.stringify(r));
  expect(r.calls).toBe(1); // un seul appel = la génération ; l'atelier n'en ajoute aucun
  expect(r.acts).toContain('Précisez la date de réalisation.');
  expect(r.acts).toContain('Comment mesurerez-vous ce résultat ?');
  expect(r.acts).toContain('La valeur de départ reste à confirmer.');
  expect(r.actsUI).toContain('Précisez la date de réalisation.');
  expect(r.repere).toContain('valeur de départ à confirmer'); // jamais inventée
  expect(r.repere).not.toMatch(/derni\xe8re valeur connue/); // v6.3.0 : aucune valeur « connue » si non vérifiée
  expect(r.smartT).toBe('ko'); // pas d'échéance
});

// ---------- n°184 : mobile 390 px + clavier sur l’atelier ----------
test('v6.2.0 n°184 — mobile 390 px : 0 débordement horizontal (cartes + mode édition), boutons de l’atelier atteignables au clavier', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 390, height: 844 });
  await pushDocs(page);
  await setKey(page);
  await page.locator('.tabs [data-tab="analyser"]').click();
  await page.waitForTimeout(300);
  await genStub(page);
  await page.evaluate(() => switchTab('analyser'));
  await page.waitForTimeout(200);
  const r1 = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  // ouvrir le mode édition de la 1re carte
  await page.evaluate(() => { const b = document.querySelector('#proplist610 .card600 button[data-act="edit"]'); if (b) b.click(); });
  await page.waitForTimeout(200);
  const r2 = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, form: !!document.querySelector('#proplist610 form.edit620') }));
  // clavier : Tab doit atteindre un bouton data-act de l'atelier
  await page.evaluate(() => { document.querySelector('#proplist610 form.edit620 [data-f="intitule"]').focus(); });
  let atteint = false;
  for (let i = 0; i < 40 && !atteint; i++) {
    await page.keyboard.press('Tab');
    atteint = await page.evaluate(() => !!(document.activeElement && document.activeElement.matches && document.activeElement.matches('#proplist610 button[data-act]')));
  }
  console.log('MOB620', JSON.stringify({ r1, r2, clavier: atteint }));
  expect(r1.sw).toBeLessThanOrEqual(r1.cw + 1);
  expect(r2.form).toBe(true);
  expect(r2.sw).toBeLessThanOrEqual(r2.cw + 1);
  expect(atteint).toBe(true);
});
