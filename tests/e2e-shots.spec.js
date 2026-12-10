const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;
const shotsDir = path.join(root, 'shots');
const RESOS = [[1920, 1080], [1366, 768], [390, 844]];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('eap-assistant420', 'false');
      localStorage.setItem('eap-welcome420', 'true');
      localStorage.setItem('eap_adv439', '1');
    } catch (e) {}
  });
  await page.goto(appUrl);
});

// Captures de l'accueil : 2 perspectives x 2 modes (essentiel / avancé) x 3 résolutions.
// Version-agnostique (tourne aussi sur v5.5.0 pour les captures « avant »).
test('captures accueil — salarié/manager × essentiel/avancé × 1920/1366/390', async ({ page }) => {
  test.setTimeout(240000);
  page.on('dialog', d => d.accept());
  fs.mkdirSync(shotsDir, { recursive: true });
  const goTab = (t) => page.evaluate((tt) => { const b = document.querySelector('.tabs [data-tab="' + tt + '"]'); if (b) b.click(); }, t);
  const goPersp = (p) => page.evaluate((pp) => {
    const b = document.getElementById('persp-' + pp + '550') || document.getElementById('role-' + (pp === 'manager' ? 'manager' : 'employee'));
    if (b) b.click();
  }, p);
  const setAdv = (on) => page.evaluate((v) => {
    try { localStorage.setItem('eap_adv520', v ? '1' : '0'); } catch (e) {}
    document.body.classList.toggle('adv-on520', !!v);
    const c = document.getElementById('adv-toggle520');
    if (c) { c.checked = !!v; c.dispatchEvent(new Event('change')); }
  }, on);
  await goTab('accueil');
  await page.waitForTimeout(700);
  for (const persp of ['salarie', 'manager']) {
    await goPersp(persp === 'manager' ? 'manager' : 'employee');
    for (const mode of ['essentiel', 'avance']) {
      await setAdv(mode === 'avance');
      await page.waitForTimeout(400);
      for (const [w, h] of RESOS) {
        await page.setViewportSize({ width: w, height: h });
        await page.waitForTimeout(300);
        await page.screenshot({ path: path.join(shotsDir, 'accueil-' + persp + '-' + mode + '-' + w + 'x' + h + '.png'), fullPage: true });
      }
    }
  }
  await setAdv(true);
  console.log('SHOTS551 -> shots/ : 12 captures (2 perspectives x 2 modes x 3 résolutions)');
});
