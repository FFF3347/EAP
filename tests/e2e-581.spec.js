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

// Stub IA lent : la run reste "en cours" plusieurs secondes (phase fiche/releve puis chapitres).
async function stubSlow(page, delayMs) {
  await page.evaluate((delay) => {
    const p = document.getElementById('prov'); if (p) p.value = 'gemini';
    const k = document.getElementById('key'); if (k) k.value = 'AIza'+'FAKEKEY0000000000000000';
    const pa = document.getElementById('pause'); if (pa) pa.value = '0';
    window.__calls = 0;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    window.ensureGeminiModel = async () => 'modele-fictif';
    window.geminiWithRetries = async (body, onText, job) => {
      window.__calls++;
      await sleep(delay);
      if (job === 'evidence') return { text: JSON.stringify([{ segment: 'S1', facts: ['Fait fictif [S1:L1]'] }]), fin: 'STOP', model: 'm' };
      return { text: 'Chapitre fictif - point [D1:L1]', fin: 'STOP', model: 'm' };
    };
    window.routeGemini = async (job, req, signal, prog) => {
      window.__calls++;
      await sleep(delay);
      return { result: { text: 'Chapitre fictif - point [D1:L1]', fin: 'STOP' }, model: 'modele-fictif' };
    };
  }, delayMs);
}

async function addDoc(page) {
  await page.evaluate(() => {
    if (typeof docs !== 'undefined' && docs.length === 0 && window.addDoc) {
      const lines = [];
      for (let i = 1; i <= 40; i++) lines.push('Ligne fictive ' + i + ' de EA 2025, realisation test.');
      window.addDoc('EA2025.txt', lines.join('\n'));
    }
    if (window.refresh) window.refresh();
  });
}

// Sonde : la barre #prog et le bouton #stop sont-ils visibles ET cliquables ?
async function probeStop(page) {
  return page.evaluate(() => {
    const prog = document.getElementById('prog');
    const stop = document.getElementById('stop');
    const r = stop.getBoundingClientRect();
    return {
      busy: typeof busy !== 'undefined' ? busy : null,
      batch: typeof batchRunning !== 'undefined' ? batchRunning : null,
      indexing: typeof indexing !== 'undefined' ? indexing : null,
      progHidden: prog.hidden,
      stopInViewport: r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= window.innerHeight && r.right <= window.innerWidth,
      progText: (document.getElementById('ptext') || {}).textContent || '',
    };
  });
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(INIT);
  page.on('dialog', d => d.accept());
  await page.goto(appUrl);
  await page.waitForTimeout(700);
});

// n°86 : pendant « Tout analyser » (phase fiche A4 / relevé commun), la barre #prog et le bouton Arrêter sont visibles ; le clic interrompt.
test('v5.8.1 n°86 — bouton Arrêter visible pendant toute l’analyse (phase fiche/relevé), clic → abort', async ({ page }) => {
  test.setTimeout(180000);
  page.on('pageerror', e => console.log('PAGEERROR581', e.message));
  await stubSlow(page, 9000);
  await addDoc(page);
  await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('analyser'); });
  await page.evaluate(() => { window.runAll(false); });
  // attendre la phase fiche (busy=true, lot pas encore lancé)
  await page.waitForFunction(() => (typeof busy !== 'undefined' && busy === true && (typeof batchRunning === 'undefined' || batchRunning === false)), null, { timeout: 30000 });
  await page.waitForTimeout(1500); // laisser le ticker tourner
  const during = await probeStop(page);
  console.log('DURING581', JSON.stringify(during));
  expect(during.busy).toBe(true);
  expect(during.progHidden).toBe(false);       // la barre est affichée
  expect(during.stopInViewport).toBe(true);    // le bouton Arrêter est visible et cliquable
  expect(during.progText.length).toBeGreaterThan(3); // avancement affiché
  await page.evaluate(() => document.getElementById('stop').click());
  await page.waitForTimeout(800);
  const after = await page.evaluate(() => ({ aborted: typeof aborted !== 'undefined' ? aborted : null }));
  expect(after.aborted).toBe(true);             // l'arrêt est bien pris en compte
  // attendre la fin propre de la run
  await page.waitForFunction(() => (typeof busy !== 'undefined' && busy === false && (typeof batchRunning === 'undefined' || batchRunning === false)), null, { timeout: 60000 });
  const end = await probeStop(page);
  expect(end.progHidden).toBe(true);           // barre masquée en fin de traitement
});

// n°87 : idem en mode de lancement « ultra simple »
test('v5.8.1 n°87 — bouton Arrêter visible aussi en mode ultra simple pendant l’analyse', async ({ page }) => {
  test.setTimeout(180000);
  await page.addInitScript(() => { try { localStorage.setItem('eap_launch_mode580', 'ultra'); } catch (e) {} });
  await page.reload();
  await page.waitForTimeout(900);
  await stubSlow(page, 9000);
  await addDoc(page);
  await page.evaluate(() => { window.runAll(false); });
  await page.waitForFunction(() => (typeof busy !== 'undefined' && busy === true && (typeof batchRunning === 'undefined' || batchRunning === false)), null, { timeout: 30000 });
  await page.waitForTimeout(1200);
  const during = await probeStop(page);
  console.log('ULTRA581', JSON.stringify(during), await page.evaluate(() => document.body.className));
  expect(await page.evaluate(() => document.body.className.includes('launch-ultra'))).toBe(true);
  expect(during.progHidden).toBe(false);
  expect(during.stopInViewport).toBe(true);
  await page.evaluate(() => document.getElementById('stop').click());
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => (typeof aborted !== 'undefined' ? aborted : null))).toBe(true);
  await page.waitForFunction(() => (typeof busy !== 'undefined' && busy === false && (typeof batchRunning === 'undefined' || batchRunning === false)), null, { timeout: 60000 });
});

// n°88 : pendant l’indexation des documents, barre + Arrêter visibles ; le clic arrête l’indexation proprement.
test('v5.8.1 n°88 — bouton Arrêter visible pendant l’indexation, clic → indexAbort, barre masquée ensuite', async ({ page }) => {
  test.setTimeout(180000);
  page.on('pageerror', e => console.log('PAGEERROR581b', e.message));
  await stubSlow(page, 9000);
  await addDoc(page);
  await page.evaluate(() => { buildIndex(); });
  await page.waitForFunction(() => (typeof indexing !== 'undefined' && indexing === true), null, { timeout: 30000 });
  await page.waitForTimeout(1200);
  const during = await probeStop(page);
  console.log('INDEX581', JSON.stringify(during));
  expect(during.indexing).toBe(true);
  expect(during.progHidden).toBe(false);
  expect(during.stopInViewport).toBe(true);
  await page.evaluate(() => document.getElementById('stop').click());
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => (typeof indexAbort !== 'undefined' ? indexAbort : null))).toBe(true);
  await page.waitForFunction(() => (typeof indexing !== 'undefined' && indexing === false), null, { timeout: 60000 });
  const end = await probeStop(page);
  console.log('INDEX581-end', JSON.stringify(end));
  expect(end.progHidden).toBe(true);
});
