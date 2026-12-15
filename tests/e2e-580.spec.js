const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const os = require('os');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;

function makePdf(lines) {
  const BS = String.fromCharCode(92);
  const esc = s => String(s).split(BS).join(BS + BS).split('(').join(BS + '(').split(')').join(BS + ')');
  let content = 'BT /F1 11 Tf 40 800 Td 15 TL\n';
  lines.forEach(l => { content += '(' + esc(l) + ') Tj T*\n'; });
  content += 'ET';
  const objs = [];
  objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objs[2] = '<< /Type /Pages /Kids [3 0 R] /Count 1 >>';
  objs[3] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>';
  objs[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objs[5] = '<< /Length ' + Buffer.byteLength(content, 'latin1') + ' >>\nstream\n' + content + '\nendstream';
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (let i = 1; i <= 5; i++) { offsets[i] = Buffer.byteLength(pdf, 'latin1'); pdf += i + ' 0 obj\n' + objs[i] + '\nendobj\n'; }
  const xrefPos = Buffer.byteLength(pdf, 'latin1');
  pdf += 'xref\n0 6\n0000000000 65535 f \n';
  for (let i = 1; i <= 5; i++) pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  pdf += 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF';
  return Buffer.from(pdf, 'latin1');
}

const INIT = () => {
  try {
    localStorage.setItem('eap-assistant420', 'false');
    localStorage.setItem('eap-welcome420', 'true');
    localStorage.setItem('eap_adv439', '1');
    localStorage.setItem('eap_adv520', '1');
  } catch (e) {}
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(INIT);
  page.on('dialog', d => d.accept());
  await page.goto(appUrl);
  await page.waitForTimeout(700);
});

// ---------- n°82 : page d'accueil — 3 gros boutons de mode de lancement, défaut Normal, persistance ----------
test('v5.8.0 n°82 — accueil : 3 cartes de mode (normal/assisté/ultra), défaut normal appliqué, choix persisté', async ({ page }) => {
  test.setTimeout(120000);
  const st = await page.evaluate(() => ({
    cards: document.querySelectorAll('.lm-card580').length,
    labels: [...document.querySelectorAll('.lm-card580')].map(b => b.dataset.launch),
    bodyClass: document.body.className.match(/launch-\w+/)?.[0],
    stored: localStorage.getItem('eap_launch_mode580'),
    pressed: [...document.querySelectorAll('.lm-card580')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.launch),
    ultraHidden: getComputedStyle(document.getElementById('ultra-actions580')).display === 'none',
    fabHidden: getComputedStyle(document.getElementById('launch-fab580')).display === 'none',
  }));
  expect(st.cards).toBe(3);
  expect(st.labels).toEqual(['normal', 'assiste', 'ultra']);
  expect(st.bodyClass).toBe('launch-normal');
  expect(st.stored).toBe('normal');
  expect(st.pressed).toEqual(['normal']);
  expect(st.ultraHidden).toBe(true);
  expect(st.fabHidden).toBe(true);
  // choix ultra
  await page.evaluate(() => { document.querySelector('.lm-card580[data-launch="ultra"]').click(); });
  await page.waitForTimeout(300);
  const st2 = await page.evaluate(() => ({
    bodyClass: document.body.className.match(/launch-\w+/)?.[0],
    stored: localStorage.getItem('eap_launch_mode580'),
    ultraDisplay: getComputedStyle(document.getElementById('ultra-actions580')).display,
    fabDisplay: getComputedStyle(document.getElementById('launch-fab580')).display,
    bigBtns: [...document.querySelectorAll('.ultra-btn580')].map(b => b.id),
    advHidden: getComputedStyle(document.querySelector('.adv520')).display === 'none',
    accueilSectionsHidden: [...document.querySelectorAll('.tabpane[data-tabpane="accueil"]>section:not(#sec-launch580)')].every(s => getComputedStyle(s).display === 'none'),
    tab: document.querySelector('.tabpane[data-tabpane="accueil"]').classList.contains('active') || document.querySelector('[data-tab="accueil"]').getAttribute('aria-pressed') === 'true',
  }));
  expect(st2.bodyClass).toBe('launch-ultra');
  expect(st2.stored).toBe('ultra');
  expect(st2.ultraDisplay).toBe('flex');
  expect(st2.fabDisplay).toBe('block');
  expect(st2.bigBtns).toEqual(['ultra-import580', 'ultra-analyse580', 'ultra-rapports580']);
  expect(st2.advHidden).toBe(true);
  expect(st2.accueilSectionsHidden).toBe(true); // ultra simple = seulement les gros boutons sur l'accueil
  // persistance au rechargement
  await page.reload();
  await page.waitForTimeout(700);
  const st3 = await page.evaluate(() => ({
    bodyClass: document.body.className.match(/launch-\w+/)?.[0],
    stored: localStorage.getItem('eap_launch_mode580'),
    ultraDisplay: getComputedStyle(document.getElementById('ultra-actions580')).display,
  }));
  expect(st3.bodyClass).toBe('launch-ultra');
  expect(st3.stored).toBe('ultra');
  expect(st3.ultraDisplay).toBe('flex');
});

// ---------- n°83 : mode assisté — guide visible + FAQ ouverte ; retour normal restaure l'interface ----------
test('v5.8.0 n°83 — mode assisté : guide pas à pas + FAQ ouverts ; retour en normal restaure tout', async ({ page }) => {
  test.setTimeout(120000);
  await page.evaluate(() => { document.querySelector('.lm-card580[data-launch="assiste"]').click(); });
  await page.waitForTimeout(300);
  const st = await page.evaluate(() => ({
    bodyClass: document.body.className.match(/launch-\w+/)?.[0],
    guideVisible: !!document.getElementById('guide-panel') && getComputedStyle(document.getElementById('guide-panel')).display !== 'none' && !document.getElementById('guide-panel').hidden,
    faqOpen: document.getElementById('faq-panel').open,
    stored: localStorage.getItem('eap_launch_mode580'),
  }));
  expect(st.bodyClass).toBe('launch-assiste');
  expect(st.guideVisible).toBe(true);
  expect(st.faqOpen).toBe(true);
  expect(st.stored).toBe('assiste');
  // retour normal
  await page.evaluate(() => { applyLaunchMode580('normal'); });
  await page.waitForTimeout(200);
  const st2 = await page.evaluate(() => ({
    bodyClass: document.body.className.match(/launch-\w+/)?.[0],
    ultraDisplay: getComputedStyle(document.getElementById('ultra-actions580')).display,
    advDisplay: getComputedStyle(document.querySelector('.adv520')).display,
  }));
  expect(st2.bodyClass).toBe('launch-normal');
  expect(st2.ultraDisplay).toBe('none');
  expect(st2.advDisplay).not.toBe('none'); // interface complète restaurée (adv520 visible car eap_adv520=1)
});

// ---------- n°84 : ultra simple — les 3 gros boutons sont câblés (import réel via filechooser, runAll appelé, rapports → onglet analyser) ----------
test('v5.8.0 n°84 — ultra simple : « Importer » ouvre le sélecteur de fichiers (import réel), « Lancer » appelle runAll, « Rapports » va sur l’onglet analyse', async ({ page }) => {
  test.setTimeout(180000);
  await page.evaluate(() => { applyLaunchMode580('ultra'); });
  await page.waitForTimeout(300);
  // 1) import réel via le gros bouton (filechooser intercepté)
  const f = path.join(os.tmpdir(), 'eap580-ea2026.pdf');
  fs.writeFileSync(f, makePdf(['EA 2026 fictif 580', 'Date de l entretien : 05/03/2026', 'Poste : fixture 580.', 'Objectifs 2026 : cible 30, resultat 29.']));
  const chooserP = page.waitForEvent('filechooser', { timeout: 10000 });
  await page.evaluate(() => { document.getElementById('ultra-import580').click(); });
  const chooser = await chooserP;
  await chooser.setFiles([f]);
  await page.waitForFunction(() => docs.length === 1, null, { timeout: 60000 });
  expect(await page.evaluate(() => docs.length)).toBe(1);
  // 2) « Lancer l’analyse » appelle bien runAll
  await page.evaluate(() => {
    const o = window.runAll;
    window.__runAllCalls580 = 0;
    window.runAll = function (...a) { window.__runAllCalls580++; return o.apply(this, a); };
    const k = document.getElementById('key'); if (k) { k.value = 'AIza'+'FAKEKEY580000000000000'; k.dispatchEvent(new Event('change', { bubbles: true })); }
    window.routeGemini = async () => ({ result: { text: 'BRIEF FICTIF\n1) Poste fixture\n', fin: 'STOP' } });
  });
  await page.evaluate(() => { document.getElementById('ultra-analyse580').click(); });
  await page.waitForFunction(() => window.__runAllCalls580 === 1, null, { timeout: 15000 });
  // 3) « Voir mes rapports » bascule sur l'onglet analyser
  await page.evaluate(() => { document.getElementById('ultra-rapports580').click(); });
  await page.waitForTimeout(400);
  const tab = await page.evaluate(() => document.querySelector('[data-tab="analyser"]').getAttribute('aria-pressed'));
  expect(tab).toBe('true');
  // le bouton ⚙ Mode rouvre le choix des 3 modes en ultra
  await page.evaluate(() => { applyLaunchMode580('ultra'); document.getElementById('launch-fab580').click(); });
  await page.waitForTimeout(200);
  const pickerVisible = await page.evaluate(() => getComputedStyle(document.querySelector('#sec-launch580 .lm-cards580')).display !== 'none');
  expect(pickerVisible).toBe(true);
});

// ---------- n°85 : non-régression — le sélecteur de profondeur d’analyse (Express/Standard/Approfondi) et le hero restent fonctionnels ----------
test('v5.8.0 n°85 — non-régression : mode-picker551 (Express/Standard/Approfondi) et hero intacts en mode normal', async ({ page }) => {
  test.setTimeout(120000);
  await page.evaluate(() => { applyLaunchMode580('normal'); });
  await page.waitForTimeout(300);
  const st = await page.evaluate(() => ({
    modeCards: document.querySelectorAll('#mode-cards551 .mode-card551').length,
    heroCta: !!document.getElementById('hero-cta550'),
    persp: document.querySelectorAll('#sec-hero550 .hero550-switch button').length,
    launchCards: document.querySelectorAll('.lm-card580').length,
    bodyClass: document.body.className.match(/launch-\w+/)?.[0],
  }));
  expect(st.modeCards).toBe(3);
  expect(st.heroCta).toBe(true);
  expect(st.persp).toBe(2);
  expect(st.launchCards).toBe(3);
  expect(st.bodyClass).toBe('launch-normal');
});
