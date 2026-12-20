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
  await page.addInitScript(INIT);
  page.on('dialog', d => d.accept());
});

async function tabsVisible(page) {
  return page.evaluate(() => {
    const tabs = document.querySelector('.tabs');
    if (!tabs) return { found: false };
    const r = tabs.getBoundingClientRect();
    const head = document.querySelector('.side-head582');
    const hr = head ? head.getBoundingClientRect() : null;
    return {
      found: true,
      top: Math.round(r.top), bottom: Math.round(r.bottom),
      inViewport: r.top >= 0 && r.bottom <= window.innerHeight && r.width > 0,
      headTop: hr ? Math.round(hr.top) : null,
      asideScrollTop: document.querySelector('aside').scrollTop,
      centralScrollTop: (document.querySelector('.panes710')||{}).scrollTop || 0,
    };
  });
}

// n°92 : bureau — au chargement sur l'accueil, le menu d'onglets est visible en haut (régression : il était scrollee hors vue)
test('v5.8.3 n°92 — bureau : menu d\u2019onglets visible en haut de la barre latérale au chargement (accueil)', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(appUrl);
  await page.waitForTimeout(1500);
  const r = await tabsVisible(page);
  console.log('T583-92', JSON.stringify(r));
  expect(r.found).toBe(true);
  expect(r.inViewport).toBe(true);   // le menu reste dans la zone visible
  expect(r.top).toBeGreaterThanOrEqual(0);
  expect(r.top).toBeLessThan(400);    // v7.1.0 : onglets en haut de la zone centrale, sous la barre .top
});

// n°93 : même après avoir scrollé la barre latérale en bas, le menu reste collé en haut (sticky)
test('v5.8.3 n°93 — après scroll de la barre latérale en bas, le menu d\u2019onglets reste visible en haut (sticky)', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(appUrl);
  await page.waitForTimeout(1200);
  await page.evaluate(() => { const p = document.querySelector('.panes710'); if (p) { p.scrollTop = p.scrollHeight; } else { const a = document.querySelector('aside'); a.scrollTop = a.scrollHeight; } });
  await page.waitForTimeout(400);
  const r = await tabsVisible(page);
  console.log('T583-93', JSON.stringify(r));
  expect(r.centralScrollTop).toBeGreaterThan(50); // v7.1.0 : la zone centrale est bien scrollée
  expect(r.inViewport).toBe(true);               // mais le menu reste visible
  expect(r.headTop).toBeLessThanOrEqual(340);    // l'en-tête sticky reste en haut de la zone centrale (sous la barre .top)
  // et après un changement d'onglet, idem
  await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('analyser'); });
  await page.waitForTimeout(400);
  const r2 = await tabsVisible(page);
  console.log('T583-93b', JSON.stringify(r2));
  expect(r2.inViewport).toBe(true);
});

// n°94 : mobile — le menu reste en haut aussi, et switchTab ne le masque pas
test('v5.8.3 n°94 — mobile (390px) : menu d\u2019onglets visible en haut, même après navigation entre onglets', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(appUrl);
  await page.waitForTimeout(1200);
  const r = await tabsVisible(page);
  console.log('T583-94', JSON.stringify(r));
  expect(r.found).toBe(true);
  expect(r.inViewport).toBe(true);
  await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('dossier'); });
  await page.waitForTimeout(400);
  const r2 = await tabsVisible(page);
  console.log('T583-94b', JSON.stringify(r2));
  expect(r2.inViewport).toBe(true);
});
