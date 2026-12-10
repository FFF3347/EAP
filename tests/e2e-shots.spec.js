const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;
const shotsDir = path.join(root, 'shots');

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('eap-assistant420', 'false');
      localStorage.setItem('eap-welcome420', 'true');
      localStorage.setItem('eap_adv439', '1');
      localStorage.setItem('eap_adv520', '1'); // v5.2.0+ : options avancees visibles
    } catch (e) {}
  });
  await page.goto(appUrl);
});

// Captures d'ecran de l'accueil, les deux perspectives, desktop + mobile.
// Version-agnostique : hero v5.5.0 (#persp-*) sinon boutons historiques #role-* ;
// clics via evaluate (pas d'attente d'actionabilite) pour fonctionner sur toutes les versions.
test('captures accueil — salarie et manager (desktop 1280x800 + mobile 390x844)', async ({ page }) => {
  test.setTimeout(120000);
  page.on('dialog', d => d.accept());
  fs.mkdirSync(shotsDir, { recursive: true });
  const shot = (name) => page.screenshot({ path: path.join(shotsDir, name), fullPage: true });
  const click = (id) => page.evaluate((i) => { const b = document.getElementById(i); if (b) b.click(); }, id);
  const goTab = (t) => page.evaluate((tt) => { const b = document.querySelector('.tabs [data-tab="' + tt + '"]'); if (b) b.click(); }, t);
  const goPersp = (p) => page.evaluate((pp) => {
    const b = document.getElementById('persp-' + pp + '550') || document.getElementById('role-' + (pp === 'manager' ? 'manager' : 'employee'));
    if (b) b.click();
  }, p);

  await goTab('accueil');
  await page.waitForTimeout(700);
  await page.setViewportSize({ width: 1280, height: 800 });
  await goPersp('employee');
  await page.waitForTimeout(400);
  await shot('accueil-salarie-1280.png');
  await page.setViewportSize({ width: 390, height: 844 });
  await shot('accueil-salarie-mobile.png');
  await page.setViewportSize({ width: 1280, height: 800 });
  await goPersp('manager'); // aucun document -> pas de modale de confirmation
  await page.waitForTimeout(400);
  await shot('accueil-manager-1280.png');
  await page.setViewportSize({ width: 390, height: 844 });
  await shot('accueil-manager-mobile.png');
  const hero = await page.evaluate(() => !!document.getElementById('persp-manager550'));
  console.log('SHOTS550 hero=' + hero + ' -> shots/: accueil-salarie-1280.png, accueil-salarie-mobile.png, accueil-manager-1280.png, accueil-manager-mobile.png');
});
