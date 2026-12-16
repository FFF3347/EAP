const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const os = require('os');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;
const appVer = (fs.readFileSync(path.join(root, appFile), 'utf8').match(/APP_VERSION='([\d.]+)'/) || [])[1]; // version agnostique (v5.9.5+)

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

async function importTxt(page) {
  await page.locator('.tabs [data-tab="dossier"]').click(); // v5.9.3 : le boot ouvre l'Accueil
  const tmp = path.join(os.tmpdir(), 'e2e-rpc-2025.txt');
  fs.writeFileSync(tmp, 'EAP 2025 — Entretien annuel\nDate de l\'entretien : 10/03/2026.\nPoste : fixture E2E Playwright. Réalisations : test automatisé.\n', 'utf8');
  await page.setInputFiles('#dfile', tmp);
  await expect(page.locator('#docs li')).toHaveCount(1);
  await page.waitForTimeout(400);
}

// n°109 : le champ « Mot de passe des PDF protégés » est supprimé partout (UI Réglages + FAQ) — v5.9.4
test('v5.9.4 n°109 — plus aucun champ/label/FAQ « Mot de passe des PDF protégés », version 5.9.4', async ({ page }) => {
  const r = await page.evaluate(() => ({
    el: !!document.getElementById('pdf-pw'),
    label: [...document.querySelectorAll('label')].some(l => /Mot de passe des PDF/i.test(l.textContent || '')),
    faq: [...document.querySelectorAll('.faq-item summary')].some(s => /protégé par mot de passe/i.test(s.textContent || '')),
    pwdInputs: [...document.querySelectorAll('input[type="password"]')].map(i => i.id),
    ver: typeof APP_VERSION !== 'undefined' ? APP_VERSION : window.APP_VERSION,
    title: document.title,
  }));
  console.log('PDFPW594', JSON.stringify(r));
  expect(r.el).toBe(false);
  expect(r.label).toBe(false);
  expect(r.faq).toBe(false);
  expect(r.pwdInputs).toEqual(['key']); // seul le champ « Clé API Gemini » reste en type=password
  expect(r.ver).toBe(appVer);
  expect(r.title).toContain('V' + appVer);
});

// n°110 : case « l'entretien d'une année porte sur l'exercice précédent » COCHÉE PAR DÉFAUT (nouveau dossier, rien d'enregistré)
test('v5.9.4 n°110 — #rpc-enabled432 cochée par défaut dès qu\'un document est présent', async ({ page }) => {
  await importTxt(page);
  const r = await page.evaluate(() => {
    if (typeof syncPay432 === 'function') syncPay432();
    const c = document.getElementById('rpc-enabled432');
    return {
      pick: typeof pick === 'function' ? pick().length : -1,
      checked: c.checked,
      disabled: c.disabled,
      rpc: typeof payOptions432 === 'function' ? payOptions432().rpc : null,
      saved: localStorage.getItem('moulinette-eap-v432-pay'),
    };
  });
  console.log('RPC594-default', JSON.stringify(r));
  expect(r.pick).toBe(1);
  expect(r.checked).toBe(true);   // v5.9.4 : cochée par défaut
  expect(r.disabled).toBe(false);
  expect(r.rpc).toBe(true);
  expect(r.saved).toBe(null);     // rien de persisté tant que l'utilisateur ne touche à rien
});

// n°111 : décocher la case persiste rpc:false, et ce false explicite est respecté après rechargement
test('v5.9.4 n°111 — décochage explicite persisté (rpc:false) et respecté au rechargement', async ({ page }) => {
  await importTxt(page);
  const saved = await page.evaluate(() => {
    if (typeof syncPay432 === 'function') syncPay432();
    const c = document.getElementById('rpc-enabled432');
    c.checked = false;
    c.dispatchEvent(new Event('change'));
    const all = JSON.parse(localStorage.getItem('moulinette-eap-v432-pay') || '{}');
    return all[typeof dossierSignature === 'function' ? dossierSignature() : ''] || null;
  });
  console.log('RPC594-saved', JSON.stringify(saved));
  expect(saved).not.toBe(null);
  expect(saved.rpc).toBe(false);  // v5.9.4 : le décochage explicite est enregistré

  await page.reload();
  await page.waitForTimeout(1500); // restauration IndexedDB des documents
  const after = await page.evaluate(() => {
    if (typeof syncPay432 === 'function') syncPay432();
    const c = document.getElementById('rpc-enabled432');
    return {
      checked: c.checked,
      rpc: typeof payOptions432 === 'function' ? payOptions432().rpc : null,
      docs: typeof docs !== 'undefined' ? docs.length : -1,
    };
  });
  console.log('RPC594-reload', JSON.stringify(after));
  expect(after.docs).toBe(1);     // document restauré depuis IndexedDB
  expect(after.checked).toBe(false); // v5.9.4 : false explicite respecté (et non « recoché » par défaut)
  expect(after.rpc).toBe(false);
});
