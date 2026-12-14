const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;

async function visiblePerspButtons(page) {
  return page.evaluate(() => {
    const out = [];
    document.querySelectorAll('button').forEach(b => {
      if (!/salari|manager/i.test(b.textContent)) return;
      const q = b.getBoundingClientRect();
      let anc = b, hid = null;
      while (anc) { const c = getComputedStyle(anc); if (c.display === 'none' || c.visibility === 'hidden') { hid = anc.id || anc.className || anc.tagName; break; } anc = anc.parentElement; }
      if (q.width > 0 && q.height > 0 && !hid) out.push({ id: b.id, text: b.textContent.trim().slice(0, 16), x: Math.round(q.x), y: Math.round(q.y) });
    });
    return out;
  });
}

// n°95 : mode Assistant (eap410) — sur l'écran 🏠 Accueil, une seule paire Salarié/Manager visible (en-tête 410), le sélecteur du hero est masqué
test('v5.8.4 n°95 — mode assistant : plus de doublon Salarié/Manager sur l\u2019écran Accueil (sélecteur hero masqué)', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.addInitScript(() => { try { localStorage.setItem('eap-assistant420', 'true'); localStorage.setItem('eap-welcome420', 'true'); localStorage.setItem('eap_adv439', '1'); localStorage.setItem('eap_adv520', '1'); } catch (e) {} });
  await page.goto(appUrl);
  await page.waitForTimeout(1600);
  expect(await page.evaluate(() => document.body.classList.contains('eap410'))).toBe(true);
  await page.evaluate(() => { const t = document.querySelector('.eap-tabs410 button[data-k360]'); if (t) t.click(); });
  await page.waitForTimeout(600);
  const vis = await visiblePerspButtons(page);
  console.log('P584-95', JSON.stringify(vis));
  const ids = vis.map(b => b.id);
  expect(ids).toEqual(['role-employee', 'role-manager']); // une seule paire : celle de l'en-tête
  expect(vis.every(b => b.y < 60)).toBe(true);
});

// n°96 : mode classique — sur l'onglet Accueil, la paire du hero reste visible (et unique), le panneau analyser est masqué
test('v5.8.4 n°96 — mode classique : accueil = une seule paire visible (hero), le doublon n\u2019est pas réintroduit', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.addInitScript(() => { try { localStorage.setItem('eap-assistant420', 'false'); localStorage.setItem('eap-welcome420', 'true'); localStorage.setItem('eap_adv439', '1'); localStorage.setItem('eap_adv520', '1'); } catch (e) {} });
  await page.goto(appUrl);
  await page.waitForTimeout(1600);
  expect(await page.evaluate(() => document.body.classList.contains('eap-classic420'))).toBe(true);
  const vis = await visiblePerspButtons(page);
  console.log('P584-96', JSON.stringify(vis));
  expect(vis.map(b => b.id).sort()).toEqual(['persp-employee550', 'persp-manager550']);
  // le sélecteur hero reste visible en mode classique
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('.hero550-switch')).display !== 'none')).toBe(true);
});

// n°97 : la perspective change toujours correctement via les deux entrées (hero en classique, en-tête en assistant)
test('v5.8.4 n°97 — changement de perspective toujours fonctionnel (boutons cliquables, aria-pressed synchronisé)', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.addInitScript(() => { try { localStorage.setItem('eap-assistant420', 'false'); localStorage.setItem('eap-welcome420', 'true'); localStorage.setItem('eap_adv439', '1'); localStorage.setItem('eap_adv520', '1'); } catch (e) {} });
  await page.goto(appUrl);
  await page.waitForTimeout(1400);
  await page.evaluate(() => document.getElementById('persp-manager550').click());
  await page.waitForTimeout(400);
  let st = await page.evaluate(() => ({
    badge: (document.getElementById('persp-badge550') || {}).textContent,
    hero: document.getElementById('persp-manager550').getAttribute('aria-pressed'),
    role: document.getElementById('role-manager').getAttribute('aria-pressed'),
  }));
  console.log('P584-97 manager', JSON.stringify(st));
  expect(st.hero).toBe('true');
  expect(st.role).toBe('true');
  expect(/manager/i.test(st.badge || '')).toBe(true);
  await page.evaluate(() => document.getElementById('persp-employee550').click());
  await page.waitForTimeout(400);
  st = await page.evaluate(() => ({
    hero: document.getElementById('persp-employee550').getAttribute('aria-pressed'),
    role: document.getElementById('role-employee').getAttribute('aria-pressed'),
  }));
  expect(st.hero).toBe('true');
  expect(st.role).toBe('true');
});
