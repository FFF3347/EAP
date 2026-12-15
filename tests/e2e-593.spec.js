const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;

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
});

// n°107 : au lancement, on arrive TOUJOURS sur l'Accueil, même si un autre onglet était mémorisé
test('v5.9.3 n°107 — lancement : onglet actif = accueil même si eap_tab_v1="analyser" était mémorisé', async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('eap-assistant420', 'false');
      localStorage.setItem('eap-welcome420', 'true');
      localStorage.setItem('eap_adv439', '1');
      localStorage.setItem('eap_adv520', '1');
      localStorage.setItem('eap_tab_v1', 'analyser'); // onglet mémorisé d'une session précédente
    } catch (e) {}
  });
  await page.goto(appUrl);
  await page.waitForTimeout(1200);
  const r = await page.evaluate(() => ({
    active: document.querySelector('.tabs [aria-pressed="true"]')?.dataset.tab,
    stored: localStorage.getItem('eap_tab_v1'),
    ver: typeof APP_VERSION !== 'undefined' ? APP_VERSION : window.APP_VERSION,
  }));
  console.log('BOOT593', JSON.stringify(r));
  expect(r.active).toBe('accueil');       // v5.9.3 : toujours l'Accueil au lancement
  expect(r.ver).toMatch(/^\d+\.\d+\.\d+$/);
});

// n°108 : bouton « Tout effacer (cet appareil) » dans Réglages — double confirmation, purge localStorage app + IndexedDB, rechargement à zéro
test('v5.9.3 n°108 — Réglages : #wipe-all593 purge tout le stockage local de l\u2019appareil puis recharge', async ({ page }) => {
  test.setTimeout(120000);
  await page.addInitScript(INIT);
  await page.goto(appUrl);
  await page.waitForTimeout(900);
  // données factices à purger
  await page.evaluate(() => {
    localStorage.setItem('eap_tab_v1', 'dossier');
    localStorage.setItem('moulinette-eap-v410-drafts', JSON.stringify({ 'sig-fictive': { a: 'fiche A4 fictive' } }));
    localStorage.setItem('assistrh_ana551', JSON.stringify({ employee: [{ sig: 'x' }] }));
    localStorage.setItem('cle-etrangere-autre-app', 'à-conserver'); // ne doit PAS être touchée (hors préfixes app)
  });
  await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('reglages'); });
  await page.waitForTimeout(300);
  const hasBtn = await page.evaluate(() => !!document.getElementById('wipe-all593'));
  expect(hasBtn).toBe(true);
  // clic -> 2 confirmations auto-acceptées -> purge -> rechargement
  await page.evaluate(() => document.getElementById('wipe-all593').click());
  await page.waitForTimeout(400); // avant le reload (700 ms)
  const after = await page.evaluate(() => ({
    appKeys: Object.keys(localStorage).filter(k => /^(eap_|eap-|moulinette-|assistrh_)/.test(k) || k === 'eap_tab_v1').length,
    etrangere: localStorage.getItem('cle-etrangere-autre-app'),
  }));
  console.log('WIPE593', JSON.stringify(after));
  expect(after.appKeys).toBe(0);                 // toutes les clés app supprimées (fiche A4 comprise)
  expect(after.etrangere).toBe('à-conserver');   // clés étrangères à l'app conservées
  // rechargement à zéro : l'app revient sur l'Accueil, sans documents
  await page.waitForLoadState('load');
  await page.waitForTimeout(1200);
  const boot = await page.evaluate(() => ({
    active: document.querySelector('.tabs [aria-pressed="true"]')?.dataset.tab,
    docs: typeof docs !== 'undefined' ? docs.length : -1,
    drafts: localStorage.getItem('moulinette-eap-v410-drafts'),
  }));
  console.log('REBOOT593', JSON.stringify(boot));
  expect(boot.active).toBe('accueil');
  expect(boot.docs).toBe(0);
  expect(boot.drafts).toBe(null);
});
