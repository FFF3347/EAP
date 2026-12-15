const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const os = require('os');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('eap-assistant420', 'false');
      localStorage.setItem('eap-welcome420', 'true');
      localStorage.setItem('eap_adv439', '1');
      localStorage.setItem('eap_adv520', '1');
      window.__perfSim531 = 1;
    } catch (e) {}
  });
  await page.goto(appUrl);
});

async function waitIdle551(page, minRuns) {
  const t0 = Date.now();
  for (;;) {
    const st = await page.evaluate(() => ({
      runs: window.perfRuns531 ? window.perfRuns531().length : 0,
      busy: typeof busy !== 'undefined' ? busy : null,
      batch: typeof batchRunning !== 'undefined' ? batchRunning : null
    }));
    if (st.runs >= minRuns && st.busy === false && st.batch === false) return st;
    if (Date.now() - t0 > 150000) throw new Error('waitIdle551 timeout ' + JSON.stringify(st));
    await page.waitForTimeout(800);
  }
}

// Mesures ergonomiques v5.5.1 — version-agnostique : tourne aussi sur v5.5.0 (PR #57) pour le comparatif avant/après.
// Compte les clics réels de chaque parcours (depuis l'accueil) et mesure le temps de navigation entre écrans.
test('mesures : clics par parcours + temps de navigation entre écrans', async ({ page }) => {
  test.setTimeout(150000);
  page.on('dialog', d => d.accept());
  await page.evaluate(() => {
    const p = document.getElementById('prov'); if (p) p.value = 'gemini';
    const k = document.getElementById('key'); if (k) k.value = 'AIza'+'FAKEKEY0000000000000000';
    const pa = document.getElementById('pause'); if (pa) pa.value = '0';
    window.__perfSim531 = 1; window.__calls = 0;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const NL = String.fromCharCode(10);
    window.ensureGeminiModel = async () => 'modele-fictif';
    window.geminiWithRetries = async (body, onText, job) => {
      window.__calls++;
      await sleep(100);
      if (job === 'evidence') return { text: JSON.stringify([{ segment: 'S1', facts: ['Fait fictif [S1:L1]'] }]), fin: 'STOP', model: 'm' };
      return { text: ['Bilan 2025 fictif : constat documenté et sourcé pour la mesure.', '| Objectif X | 2025 | 100 | Cible 10 | Résultat 9 |', 'Compétence à développer : test.', '- point [D1:L1]'].join(NL), fin: 'STOP', model: 'm' };
    };
    window.routeGemini = async () => { window.__calls++; await sleep(100); return { result: { text: '[]', fin: 'STOP' } }; };
  });
  await page.evaluate(() => { if (window.setMode551) window.setMode551('approfondi'); }); // v5.5.2+ : 7 chapitres -> l'arrêt à 500 ms tombe en cours de lot (déterministe) ; no-op sur v5.5.0/5.5.1
  const ver = await page.evaluate(() => (typeof APP_VERSION !== 'undefined' ? APP_VERSION : '?'));
  const J = {};
  let clicks = 0;
  const click = async (loc) => { await loc.click(); clicks++; };
  const hasHero = () => page.evaluate(() => !!document.getElementById('hero-cta550'));
  const ctaText = () => page.evaluate(() => (document.getElementById('hero-cta550') || {}).textContent || '');
  const running = () => page.evaluate(() => (typeof busy !== 'undefined' && busy) || (typeof batchRunning !== 'undefined' && batchRunning));
  const goAccueil = async () => { await page.locator('.tabs [data-tab="accueil"]').click(); await expect(page.locator('.tabpane[data-tabpane="accueil"]')).toBeVisible(); };

  // --- 1) importer un dossier (depuis l'accueil) ---
  await goAccueil(); clicks = 0;
  if (await hasHero()) await click(page.locator('#hero-cards550 .hero-card550').first());
  else await click(page.locator('.tabs [data-tab="dossier"]'));
  await expect(page.locator('.tabpane[data-tabpane="dossier"]')).toBeVisible();
  const f1 = path.join(os.tmpdir(), 'mesure-551.txt');
  fs.writeFileSync(f1, 'EA 2025 — Entretien annuel fictif\nPoste : mesure 551.\nRéalisations : test.\n', 'utf8');
  await page.setInputFiles('#dfile', f1);
  await expect(page.locator('#docs li')).toHaveCount(1);
  J.importer_dossier = clicks;

  // --- 2) lancer une analyse (depuis l'accueil) ---
  await goAccueil(); clicks = 0;
  if (await hasHero()) {
    await click(page.locator('#hero-cta550')); // v5.5.1 : lance directement ; v5.5.0 : va sur l'onglet analyser
    await page.waitForTimeout(500);
    if (!(await running())) await click(page.locator('#all')); // v5.5.0 : clic « Tout analyser » en plus
  } else {
    await click(page.locator('.tabs [data-tab="analyser"]'));
    await click(page.locator('#all'));
  }
  await waitIdle551(page, 1);
  J.lancer_analyse = clicks;

  // --- 3) consulter les résultats existants (depuis l'accueil) ---
  await goAccueil(); clicks = 0;
  if (await hasHero() && /Consulter/.test(await ctaText())) await click(page.locator('#hero-cta550'));
  else await click(page.locator('.tabs [data-tab="analyser"]'));
  await expect(page.locator('.tabpane[data-tabpane="analyser"]')).toBeVisible();
  J.consulter_resultats = clicks;

  // --- 4) reprendre une analyse interrompue (depuis l'accueil) ---
  await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('analyser'); window.runAll(false); });
  await page.waitForTimeout(500);
  await page.evaluate(() => { const b = document.getElementById('stop'); if (b) b.click(); });
  await waitIdle551(page, 2);
  await goAccueil(); clicks = 0;
  const cta4 = await ctaText();
  console.log('MESURE551 j4 cta=', JSON.stringify(cta4), 'pane=', await page.evaluate(() => (document.querySelector('.tabpane:not([hidden])')||{dataset:{}}).dataset.tabpane));
  if (/Reprendre/.test(cta4)) await click(page.locator('#hero-cta550'));
  else { await click(page.locator('.tabs [data-tab="analyser"]')); await click(page.locator('#resumeall')); }
  await waitIdle551(page, 3);
  J.reprendre_interrompue = clicks;

  // --- 5) accéder à la fiche A4 (depuis l'accueil) ---
  await goAccueil(); clicks = 0;
  if (await hasHero()) {
    const card = page.locator('#hero-cards550 .hero-card550', { hasText: /Ma fiche A4/ }); // titre exact (le sous-titre v5.5.0 contient « fiche A4 »)
    if (await card.count()) await click(card.first());
    else await click(page.locator('.tabs [data-tab="dossier"]')); // v5.5.0 : pas de carte fiche A4 -> onglet dossier
  } else await click(page.locator('.tabs [data-tab="dossier"]'));
  console.log('MESURE551 j5 pane=', await page.evaluate(() => (document.querySelector('.tabpane:not([hidden])')||{dataset:{}}).dataset.tabpane), 'cardCount=', await page.locator('#hero-cards550 .hero-card550', { hasText: /Ma fiche A4/ }).count());
  await expect(page.locator('.tabpane[data-tabpane="dossier"]')).toBeVisible();
  await expect(page.locator('#sec-fiche531')).toBeVisible();
  J.acceder_fiche_A4 = clicks;

  // --- 6) exporter un rapport (palette Ctrl+K, depuis n'importe où) ---
  clicks = 0;
  console.log('MESURE551 j6 start');
  await page.keyboard.press('Control+k'); clicks++;
  await page.locator('#cmdk-input432').fill('exporter');
  console.log('MESURE551 j6 palette ouverte, items=', await page.locator('#cmdk-list432 .cmdk-item').count());
  await page.locator('#cmdk-list432 .cmdk-item', { hasText: 'Word' }).first().click(); clicks++; // export Word = téléchargement, non bloquant en headless
  console.log('MESURE551 j6 item cliqué');
  await page.keyboard.press('Escape');
  // ferme l'éventuelle fenêtre d'export restée ouverte (sinon elle bloque les clics suivants)
  await page.evaluate(() => { const m = document.getElementById('exportmodal'); if (m) m.hidden = true; });
  await page.locator('#export-close').click({ timeout: 3000 }).catch(() => {});
  J.exporter_rapport = clicks;
  console.log('MESURE551 j6 ok clicks=', clicks);

  // --- 7) outils de mobilité / accompagnement (depuis l'accueil) ---
  await goAccueil(); clicks = 0;
  if (await hasHero()) {
    const card = page.locator('#hero-cards550 .hero-card550', { hasText: /Ma mobilit|Accompagnement/i }); // v5.5.0: « Ma mobilité » ; v5.5.1: « Ma mobilité et mes candidatures »
    if (await card.count()) await click(card.first());
    else await click(page.locator('.tabs [data-tab="evopro"]'));
  } else await click(page.locator('.tabs [data-tab="evopro"]'));
  await expect(page.locator('.tabpane[data-tabpane="evopro"]')).toBeVisible();
  J.outils_mobilite = clicks;
  console.log('MESURE551 j7 ok clicks=', clicks);

  // --- temps de navigation entre les 5 écrans (mesure in-page, 2 rAF après switchTab) ---
  const times = {};
  for (const t of ['accueil', 'dossier', 'analyser', 'evopro', 'reglages']) {
    times[t] = Math.round(await page.evaluate((tt) => new Promise(res => {
      const t0 = performance.now();
      switchTab(tt);
      requestAnimationFrame(() => requestAnimationFrame(() => res(performance.now() - t0)));
    }), t));
  }
  console.log('MESURE551 ' + JSON.stringify({ version: ver, clics: J, navMs: times }));
  expect(Object.values(times).every(ms => ms < 200)).toBe(true); // cible indicative < 200 ms hors traitement
});
