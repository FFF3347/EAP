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
      localStorage.setItem('eap_adv520', '1'); // v5.2.0+ : options avancées visibles
    } catch (e) {}
  });
  await page.goto(appUrl);
});

// Captures d'écran de l'accueil, les deux perspectives, desktop + mobile.
// Version-agnostique : sur les branches sans hero v5.5.0, on retombe sur #role-employee / #role-manager.
test('captures accueil — salarié et manager (desktop 1280x800 + mobile 390x844)', async ({ page }) => {
  test.setTimeout(120000);
  page.on('dialog', d => d.accept());
  fs.mkdirSync(shotsDir, { recursive: true });
  const shot = (name, opts) => page.screenshot(Object.assign({ path: path.join(shotsDir, name) }, opts || {}));
  const hasHero = await page.locator('#persp-manager550').count() > 0;
  const goEmployee = () => hasHero ? page.locator('#persp-employee550').click() : page.locator('#role-employee').click();
  const goManager = () => hasHero ? page.locator('#persp-manager550').click() : page.locator('#role-manager').click();

  await expect(page.locator('.tabpane[data-tabpane="accueil"]')).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 800 });
  await goEmployee();
  await page.waitForTimeout(300);
  await shot('accueil-salarie-1280.png', { fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await shot('accueil-salarie-mobile.png', { fullPage: true });
  await page.setViewportSize({ width: 1280, height: 800 });
  await goManager(); // aucun document -> pas de modale de confirmation
  await page.waitForTimeout(300);
  await shot('accueil-manager-1280.png', { fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await shot('accueil-manager-mobile.png', { fullPage: true });
  console.log('SHOTS550 hero=' + hasHero + ' -> shots/: accueil-salarie-1280.png, accueil-salarie-mobile.png, accueil-manager-1280.png, accueil-manager-mobile.png');
});
