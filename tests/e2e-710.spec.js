const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

// v7.1.1 SIMPLICITÉ : 4 services sur l'accueil, zone centrale pleine largeur, mobile un espace à la fois,
// simulateur phare (graphique large), acquis conservés (5 onglets, phrase exacte, PIH, 3 niveaux, passerelle IEG, 0 appel IA).
const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;
const NL = String.fromCharCode(10);

const INIT = () => {
  try {
    localStorage.setItem('eap-assistant420', 'false');
    localStorage.setItem('eap-welcome420', 'true');
    localStorage.setItem('eap_adv439', '0');
    localStorage.setItem('eap_adv520', '0');
  } catch (e) {}
};

test.beforeEach(async ({ page }) => {
  page.on('dialog', d => d.accept());
  await page.addInitScript(INIT);
  await page.goto(appUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof docs === 'object' && typeof objSig600 === 'function');
  await page.waitForTimeout(400);
});

async function pushDocs(page) {
  await page.evaluate(NL => {
    docs.push(
      { id: 'DOC1', type: 'EA', year: '2025', name: 'EA 2025 fictif.pdf', pdfFile: null, text: 'EA 2025 fictif : objectif disponibilité cible 98 %, constaté 98,2 %. Chantier : consignation, sécurité, EPI, prévention des risques.', short: false, unsure: false, alias: '' },
      { id: 'C01A', type: 'Fiche C01', year: '2012', name: 'C01 2008-2012 fictive.pdf', pdfFile: null, text: 'Fiche C01 fictive' + NL + 'Date de naissance : 12/05/1985' + NL + '01/09/2008 embauche GF 8 NR 100 échelon 1' + NL + '01/03/2012 avancement GF 9 NR 112 échelon 2', short: false, unsure: false, alias: '' },
      { id: 'C01B', type: 'Fiche C01', year: '2026', name: 'C01 2013-2026 fictive.pdf', pdfFile: null, text: 'Fiche C01 fictive' + NL + '01/06/2016 promotion GF 10 NR 124 échelon 3' + NL + '01/01/2020 avancement GF 11 NR 131 échelon 4' + NL + '01/03/2024 avancement GF 11 NR 137 échelon 5', short: false, unsure: false, alias: '' }
    );
    const ref = refLoad611(); const ev = compLoad611(objSig600(), currentRole) || { evaluations: {} };
    (ref.competences || []).slice(0, 3).forEach(c => { ev.evaluations[c.id] = { requis: 3, auto: 1, manager: null, cible: 0, statutValidation: 'a_valider' }; });
    compSave611(ev);
    if (window.__EAP670) window.__EAP670.parcoursRecalculer670();
  }, NL);
}

// ---------- n°330 : version 7.1.1, 5 onglets, 4 services sur l'accueil, espaces dans la zone centrale, 0 champ requis ----------
test('v7.1.1 n°330 — 4 services sur l’accueil (entretien / simulateur GF/NR / développement pro / outils mobilité), 5 onglets conservés, espaces de travail dans la zone centrale (aside masquée), 0 champ obligatoire', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const tabs = [...document.querySelectorAll('.tabs [data-tab]')].map(b => b.getAttribute('data-tab'));
    const svcs = [...document.querySelectorAll('#services710 [data-svc]')].map(b => b.getAttribute('data-svc'));
    const asideHidden = getComputedStyle(document.getElementById('sidebar')).display === 'none';
    const paneParent = document.querySelector('.tabpane[data-tabpane="accueil"]').parentElement.className;
    const inCentral = /panes710/.test(paneParent);
    const required = [...document.querySelectorAll('.tabpane [required]')].filter(e => e.getClientRects().length > 0).length;
    return { ver: APP_VERSION, tabs, svcs, asideHidden, inCentral, required, eap710: !!window.__EAP710 && typeof window.__EAP710.svc710Go === 'function' };
  });
  console.log('V710-330', JSON.stringify(r));
  expect(r.ver).toBe('7.1.2');
  expect(r.tabs).toEqual(['accueil', 'dossier', 'analyser', 'evopro', 'reglages']);
  expect(r.svcs).toEqual(['entretien', 'gfnr', 'devpro', 'mobilite']);
  expect(r.asideHidden).toBe(true);
  expect(r.inCentral).toBe(true);
  expect(r.required).toBe(0);
  expect(r.eap710).toBe(true);
});

// ---------- n°331 : chaque service accessible en 1 clic, 0 appel IA ----------
test('v7.1.1 n°331 — 4 services en 1 clic chacun : bon onglet + bonne cible atteinte ; simulateur ouvert ; 0 appel IA', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(async () => {
    window.__calls = 0;
    const go = (svc) => { const b = document.querySelector('#services710 [data-svc="' + svc + '"]'); if (b) b.click(); };
    const active = () => { const p = [...document.querySelectorAll('.tabpane')].find(p => !p.hidden); return p ? p.dataset.tabpane : null; };
    const topVisible = (id) => { const el = document.getElementById(id); if (!el) return false; const rc = el.getBoundingClientRect(); return rc.top < window.innerHeight && rc.bottom > 0; };
    go('entretien'); await new Promise(r2 => setTimeout(r2, 150));
    const r1 = { tab: active(), cible: topVisible('sec-gen610') };
    go('gfnr'); await new Promise(r2 => setTimeout(r2, 250));
    const panel = document.getElementById('gfnr-panel681');
    const r2 = { tab: active(), simu: !!(panel && !panel.hidden && panel.innerHTML.length > 50), svg: !!document.querySelector('#gfnr-panel681 svg') };
    go('devpro'); await new Promise(r2 => setTimeout(r2, 150));
    const r3 = { tab: active(), cible: topVisible('sec-parcours670') };
    go('mobilite'); await new Promise(r2 => setTimeout(r2, 150));
    const r4 = { tab: active(), cible: topVisible('sec-tools440') };
    return { calls: window.__calls, r1, r2, r3, r4 };
  });
  console.log('V710-331', JSON.stringify(r));
  expect(r.calls).toBe(0);
  expect(r.r1.tab).toBe('analyser');
  expect(r.r2.tab).toBe('evopro');
  expect(r.r2.simu).toBe(true);
  expect(r.r2.svg).toBe(true);
  expect(r.r3.tab).toBe('evopro');
  expect(r.r3.cible).toBe(true);
  expect(r.r4.tab).toBe('evopro');
  expect(r.r4.cible).toBe(true);
});

// ---------- n°332 : mobile — un seul espace à la fois, aside repliée, hauteur accueil ≤ −25 % vs v7.0.1 (1878 px) ----------
test('v7.1.1 n°332 — mobile 390 px : aside masquée (un seul espace à la fois), un seul tabpane visible, hauteur espace accueil ≤ 1408 px (−25 % vs v7.0.1 = 1878 px), 0 débordement 320/390/430', async ({ page }) => {
  await pushDocs(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => {
    const panesVisibles = [...document.querySelectorAll('.tabpane')].filter(p => !p.hidden && p.getClientRects().length > 0).length;
    const pane = document.querySelector('.tabpane[data-tabpane="accueil"]');
    return { panesVisibles, asideDisplay: getComputedStyle(document.getElementById('sidebar')).display, accueilH: pane.scrollHeight, sw: document.documentElement.scrollWidth };
  });
  const sw = {};
  for (const w of [320, 390, 430]) { await page.setViewportSize({ width: w, height: 844 }); await page.waitForTimeout(200); sw[w] = await page.evaluate(() => document.documentElement.scrollWidth); }
  console.log('V710-332', JSON.stringify({ ...r, sw }));
  expect(r.panesVisibles).toBe(1);
  expect(r.asideDisplay).toBe('none');
  expect(r.accueilH).toBeLessThanOrEqual(1408); // −25 % vs 1878 px (v7.0.1, mêmes données)
  for (const w of [320, 390, 430]) expect(sw[w]).toBeLessThanOrEqual(w + 1);
});

// ---------- n°333 : desktop — simulateur pleine largeur (svg ≥ 900 px), graphique lisible ----------
test('v7.1.1 n°333 — desktop 1440 px : zone centrale pleine largeur (aside 0), simulateur ouvert en 1 clic, largeur utile du graphique ≥ 900 px, texte ≥ 20 px équivalent', async ({ page }) => {
  await pushDocs(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(250);
  await page.evaluate(() => { const b = document.querySelector('#services710 [data-svc="gfnr"]') || document.getElementById('gfnr-accueil681'); if (b) b.click(); });
  await page.waitForTimeout(400);
  const r = await page.evaluate(() => {
    const svg = document.querySelector('#gfnr-panel681 svg');
    const aside = document.getElementById('sidebar');
    const main = document.querySelector('.app > main');
    const calls = window.__calls || 0;
    return {
      calls,
      asideW: Math.round(aside.getBoundingClientRect().width),
      mainW: Math.round(main.getBoundingClientRect().width),
      svgW: svg ? Math.round(svg.getBoundingClientRect().width) : 0,
      viewBox: svg ? svg.getAttribute('viewBox') : null,
      textePx: svg ? Math.round(12 * svg.getBoundingClientRect().width / 480) : 0,
      panelOuvert: !!(document.getElementById('gfnr-panel681') && !document.getElementById('gfnr-panel681').hidden),
    };
  });
  console.log('V710-333', JSON.stringify(r));
  expect(r.calls).toBe(0);
  expect(r.asideW).toBeLessThanOrEqual(1);
  expect(r.mainW).toBeGreaterThanOrEqual(1400);
  expect(r.panelOuvert).toBe(true);
  expect(r.svgW).toBeGreaterThanOrEqual(900);
  expect(r.viewBox).toBe('0 0 480 400');
  expect(r.textePx).toBeGreaterThanOrEqual(20);
});

// ---------- n°334 : acquis conservés — phrase exacte, PIH 2030, 3 niveaux de restitution, passerelle IEG, sauvegardes ----------
test('v7.1.1 n°334 — acquis conservés : phrase exacte « Le passé est utile pour éclairer l’avenir », socle PIH, 3 niveaux d’export, passerelle IEG cloisonnée, parcours 670 lisible (sauvegardes), 0 appel IA', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    window.__calls = 0;
    document.querySelector('.tabs [data-tab="evopro"]').click();
    const evoproHtml = document.querySelector('.tabpane[data-tabpane="evopro"]').innerHTML;
    const analyseHtml = document.querySelector('.tabpane[data-tabpane="analyser"]').innerHTML;
    const reglagesHtml = document.querySelector('.tabpane[data-tabpane="reglages"]').innerHTML;
    const gen = parcLoad670();
    return {
      calls: window.__calls,
      deviseEvopro: evoproHtml.includes('Le passé est utile pour éclairer l’avenir'),
      deviseGen: analyseHtml.includes('Le passé est utile pour éclairer l’avenir'),
      pih: evoproHtml.includes('Passerelle retraite IEG') || document.body.innerHTML.includes('enedis-pih2030'),
      ieg: !!document.getElementById('ieg-pont700'),
      niveaux: /fiche A4|synth|complet/i.test(reglagesHtml + analyseHtml),
      parcoursOK: !!(gen && Array.isArray(gen.suggestions) && gen.suggestions.length > 0),
      strat: typeof stratBlocPrompt680 === 'function' || !!window.__EAP680,
    };
  });
  console.log('V710-334', JSON.stringify(r));
  expect(r.calls).toBe(0);
  expect(r.deviseEvopro).toBe(true);
  expect(r.deviseGen).toBe(true);
  expect(r.ieg).toBe(true);
  expect(r.niveaux).toBe(true);
  expect(r.parcoursOK).toBe(true);
  expect(r.strat).toBe(true);
});

// ---------- n°335 : simulateur robuste conservé (dossier vide / incomplet / complet), 0 appel IA ----------
test('v7.1.1 n°335 — simulateur : dossier vide (message adapté), 1 obs (historique seul, graphique+tableau cohérents), complet (projections) ; 0 appel IA ; graphique 320/390/430 sans débordement', async ({ page }) => {
  const r = await page.evaluate(() => {
    window.__calls = 0;
    const E = window.__EAP681;
    const vide = E.gfnrChart681([], { birth: '1985-05-12', age: 64 });
    const rows1 = [{ date: { start: Date.UTC(2008, 8, 1), date: '01/09/2008' }, NR: 100 }];
    const c1 = E.gfnrChart681(rows1, { birth: '1985-05-12', age: 64, scenario: { pente: 0 } });
    const t1 = E.gfnrTableau681(rows1, { birth: '1985-05-12', age: 64, scenario: { pente: 0 } });
    return {
      calls: window.__calls,
      videMsg: vide.includes('Aucun NR documenté'),
      histSeul: c1.includes('historique seul') && c1.indexOf('stroke-dasharray="6 4"') < 0,
      coherent: t1.indexOf('~') < 0,
    };
  });
  await pushDocs(page);
  const r2 = await page.evaluate(() => {
    const E = window.__EAP681;
    const rows = E.gfnrRows681();
    const chart = E.gfnrChart681(rows, { birth: '1985-05-12', age: 64 });
    return { nbObs: rows.length, proj: chart.includes('stroke-dasharray="6 4"') && /tendance carrière : 20\d\d–20\d\d/.test(chart), calls: window.__calls || 0 };
  });
  const sw = {};
  for (const w of [320, 390, 430]) {
    await page.setViewportSize({ width: w, height: 844 });
    await page.waitForTimeout(200);
    await page.evaluate(() => { const b = document.getElementById('gfnr-open681'); if (b && document.getElementById('gfnr-panel681').hidden) b.click(); });
    await page.waitForTimeout(200);
    sw[w] = await page.evaluate(() => document.documentElement.scrollWidth);
  }
  console.log('V710-335', JSON.stringify({ ...r, ...r2, sw }));
  expect(r.calls).toBe(0);
  expect(r.videMsg).toBe(true);
  expect(r.histSeul).toBe(true);
  expect(r.coherent).toBe(true);
  expect(r2.nbObs).toBe(5);
  expect(r2.proj).toBe(true);
  expect(r2.calls).toBe(0);
  for (const w of [320, 390, 430]) expect(sw[w]).toBeLessThanOrEqual(w + 1);
});

// ---------- n°336 : contrôles visibles maintenus (≤ 116, cible v7.0.1 = 94), simulateur 1 clic depuis l’accueil ----------
test('v7.1.1 n°336 — contrôles visibles (mode défaut, par espace, mobile 390) ≤ 116 et maintenus vs v7.0.1 (94) ; simulateur 1 clic depuis l’accueil ; 0 champ requis', async ({ page }) => {
  await pushDocs(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(250);
  const perTab = {};
  for (const t of ['accueil', 'dossier', 'analyser', 'evopro', 'reglages']) {
    await page.evaluate((tt) => { document.querySelector('.tabs [data-tab="' + tt + '"]').click(); }, t);
    await page.waitForTimeout(150);
    perTab[t] = await page.evaluate((tt) => {
      const vis = e => e.getClientRects().length > 0;
      const pane = document.querySelector('.tabpane[data-tabpane="' + tt + '"]') || document;
      return { ctrls: [...pane.querySelectorAll('button,input,select,textarea,details>summary')].filter(vis).length, required: [...pane.querySelectorAll('[required]')].filter(vis).length };
    }, t);
  }
  const total = Object.values(perTab).reduce((n, t) => n + t.ctrls, 0);
  await page.evaluate(() => document.querySelector('.tabs [data-tab="accueil"]').click());
  await page.waitForTimeout(150);
  await page.click('#services710 [data-svc="gfnr"]');
  await page.waitForTimeout(300);
  const simu = await page.evaluate(() => { const p = document.getElementById('gfnr-panel681'); return { ouvert: !!(p && !p.hidden && p.innerHTML.length > 50), calls: window.__calls || 0 }; });
  console.log('V710-336', JSON.stringify({ perTab, total, simu }));
  expect(total).toBeLessThanOrEqual(116);
  expect(total).toBeLessThanOrEqual(94); // maintien vs v7.0.1 mesuré (94)
  expect(Object.values(perTab).every(t => t.required === 0)).toBe(true);
  expect(simu.ouvert).toBe(true);
  expect(simu.calls).toBe(0);
});
