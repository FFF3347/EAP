const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const os = require('os');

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

// v5.5.3 : captures des résultats progressifs (pendant l'analyse puis terminé) pour les 2 perspectives.
test('captures v5.5.3 résultats progressifs — en cours (fiche A4 + 1er chapitre ✔ + rédaction en cours) et terminé, salarié/manager', async ({ page }) => {
  test.setTimeout(400000);
  page.on('dialog', d => d.accept());
  page.on('pageerror', e => console.log('SHOTS553 pageerror', e.message.slice(0, 120)));
  fs.mkdirSync(shotsDir, { recursive: true });
  const stub553 = async (p, dly) => {
    await p.evaluate((delay) => {
      const pr = document.getElementById('prov'); if (pr) pr.value = 'gemini';
      const k = document.getElementById('key'); if (k) k.value = 'AIza'+'FAKEKEY0000000000000000';
      const pa = document.getElementById('pause'); if (pa) pa.value = '0';
      window.__perfSim531 = 1; window.__calls = 0;
      const sleep = ms => new Promise(r => setTimeout(r, ms));
      const NL = String.fromCharCode(10);
      window.ensureGeminiModel = async () => 'modele-fictif';
      window.geminiWithRetries = async (body, onText, job) => {
        window.__calls++;
        const s = JSON.stringify(body || {});
        if (job === 'evidence') { await sleep(delay); return { text: JSON.stringify([{ segment: 'S1', facts: ['Fait fictif [S1:L1]'] }]), fin: 'STOP', model: 'm' }; }
        if (s.indexOf('pistes') >= 0 && s.indexOf('scenarios') >= 0) { await sleep(delay); return { text: '{"scenarios":[]}', fin: 'STOP', model: 'm' }; }
        if (s.indexOf('fiche A4') >= 0) { await sleep(delay); return { text: JSON.stringify({ position: 'Poste fictif [D1:L1]', results: ['R [D1:L2]'], career: ['P [D1:L3]'], actions: ['A [D1:L4]'], checks: ['C [D1:L5]'] }), fin: 'STOP', model: 'm' }; }
        await sleep(delay);
        return { text: ['Bilan 2025 fictif : constat documenté et sourcé.', 'Analyse détaillée de la période avec citations [D1:L1].', '| Objectif X | 2025 | 100 | Cible 10 | Résultat 9 |', 'Compétence observée : communication, étayée par [D1:L2].', '- point retenu [D1:L1]', '- second point [D1:L3]', 'Conclusion provisoire avec éléments à vérifier [D1:L4].'].join(NL), fin: 'STOP', model: 'm' };
      };
      window.routeGemini = async () => { window.__calls++; await sleep(delay); return { result: { text: '[]', fin: 'STOP' } }; };
    }, dly);
  };
  const waitDone = async (p) => {
    const t0 = Date.now();
    for (;;) {
      const st = await p.evaluate(() => ({ busy: typeof busy !== 'undefined' ? busy : null, batch: typeof batchRunning !== 'undefined' ? batchRunning : null }));
      if (st.busy === false && st.batch === false) return;
      if (Date.now() - t0 > 200000) throw new Error('shots waitDone timeout');
      await p.waitForTimeout(300);
    }
  };
  const poll = async (p, fn, tmo) => {
    const t0 = Date.now();
    for (;;) {
      if (await p.evaluate(fn)) return true;
      if (Date.now() - t0 > (tmo || 90000)) return false;
      await p.waitForTimeout(150);
    }
  };
  await page.setViewportSize({ width: 1366, height: 768 });
  for (const persp of ['salarie', 'manager']) {
    // v5.6.0 : chaque itération part d'un dossier vide (sinon le 2e import s'ajoute aux 3 premiers -> count non déterministe)
    await page.evaluate(() => { docs = []; docIndex.clear(); if (typeof docKeyMemo560 !== 'undefined') docKeyMemo560.clear(); refresh(); });
    if (persp === 'manager') {
      await page.locator('.tabs [data-tab="accueil"]').click();
      await page.locator('#persp-manager550').click();
      const dlg = page.locator('dialog#eap-role420');
      if (await dlg.count()) await page.locator('dialog#eap-role420 button', { hasText: 'Non' }).click();
      await expect(page.locator('#persp-badge550')).toContainText('Vision manager');
    }
    await page.locator('.tabs [data-tab="dossier"]').click();
    const files = [];
    for (let y = 2023; y <= 2025; y++) {
      const f = path.join(os.tmpdir(), 'shots553-' + persp + '-EA-' + y + '.txt');
      fs.writeFileSync(f, 'EA ' + y + ' — Entretien annuel fictif (capture 553 ' + persp + ')\nDate de l’entretien : 12/03/' + y + '.\nPoste : fixture 553.\nRéalisations : capture progressive.\n', 'utf8');
      files.push(f);
    }
    await page.setInputFiles('#dfile', files);
    await expect(page.locator('#docs li')).toHaveCount(3);
    await stub553(page, 800); // lent : on capture l'état intermédiaire
    await page.evaluate(() => { if (window.setMode551) window.setMode551('standard'); if (typeof switchTab === 'function') switchTab('analyser'); window.runAll(true); });
    // attendre : fiche visible + au moins 1 chapitre validé + un chapitre en rédaction
    const mid = await poll(page, () => {
      const rows = [...document.querySelectorAll('#chaplist553 li')].map(li => li.textContent);
      return !document.getElementById('fiche-preview531').hidden && rows.some(t => t.indexOf('Validé') >= 0) && rows.some(t => t.indexOf('Rédaction en cours') >= 0);
    });
    console.log('SHOTS553 ' + persp + ' etat intermediaire atteint =', mid);
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(shotsDir, 'progress553-' + persp + '-en-cours.png'), fullPage: true });
    await page.locator('.tabs [data-tab="dossier"]').click(); // la fiche A4 est éditable/consultable pendant l'analyse
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(shotsDir, 'progress553-' + persp + '-fiche-en-cours.png'), fullPage: true });
    await page.locator('.tabs [data-tab="analyser"]').click();
    await waitDone(page);
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(shotsDir, 'progress553-' + persp + '-termine.png'), fullPage: true });
    await expect(page.locator('#prog553-head')).toContainText('Termin');
  }
  console.log('SHOTS553 -> shots/ : progress553-{salarie,manager}-{en-cours,fiche-en-cours,termine}.png');
});
