const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;

// n°106 : mode Assistant — sur l'écran 🏠 Accueil, la barre de navigation (.eap-tabs410) est EN HAUT, au-dessus du contenu docké
test('v5.9.2 n°106 — mode Assistant : le menu d\u2019onglets reste en haut de l\u2019écran Accueil (pas en bas)', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.addInitScript(() => { try { localStorage.setItem('eap-assistant420', 'true'); localStorage.setItem('eap-welcome420', 'true'); localStorage.setItem('eap_adv439', '1'); localStorage.setItem('eap_adv520', '1'); } catch (e) {} });
  await page.goto(appUrl);
  await page.waitForTimeout(1600);
  expect(await page.evaluate(() => document.body.classList.contains('eap410'))).toBe(true);
  // clic sur l'onglet 🏠 Accueil du mode Assistant
  await page.evaluate(() => { const t = document.querySelector('.eap-tabs410 button[data-k360]'); if (t) t.click(); });
  await page.waitForTimeout(600);
  const r = await page.evaluate(() => {
    const nav = document.querySelector('.eap-tabs410');
    const screen = document.getElementById('assitrh-accueil500-screen');
    const nr = nav.getBoundingClientRect();
    const sr = screen.getBoundingClientRect();
    return {
      navText: nav.textContent.replace(/\s+/g, ' ').trim(),
      navTop: Math.round(nr.top), navBottom: Math.round(nr.bottom),
      screenTop: Math.round(sr.top),
      navAboveScreen: nr.bottom <= sr.top + 1,
      navInViewportTop: nr.top >= 0 && nr.top < 200,
      ver: typeof APP_VERSION !== 'undefined' ? APP_VERSION : window.APP_VERSION,
    };
  });
  console.log('NAV592', JSON.stringify(r));
  expect(r.navText).toContain('Accueil');
  expect(r.navAboveScreen).toBe(true);   // la barre de navigation est AU-DESSUS du contenu
  expect(r.navInViewportTop).toBe(true); // et visible en haut de la fenêtre
  expect(r.ver).toMatch(/^\d+\.\d+\.\d+$/);
});
