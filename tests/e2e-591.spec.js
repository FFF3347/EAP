const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const os = require('os');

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

function makePdf(lines) {
  const BS = String.fromCharCode(92);
  const esc = s => String(s).split(BS).join(BS + BS).split('(').join(BS + '(').split(')').join(BS + ')');
  let content = 'BT /F1 11 Tf 40 800 Td 15 TL\n';
  lines.forEach(l => { content += '(' + esc(l) + ') Tj T*\n'; });
  content += 'ET';
  const objs = [];
  objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objs[2] = '<< /Type /Pages /Kids [3 0 R] /Count 1 >>';
  objs[3] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>';
  objs[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objs[5] = '<< /Length ' + Buffer.byteLength(content, 'latin1') + ' >>\nstream\n' + content + '\nendstream';
  let pdf = '%PDF-1.4\n';
  const offs = [];
  for (let i = 1; i <= 5; i++) { offs[i] = pdf.length; pdf += i + ' 0 obj\n' + objs[i] + '\nendobj\n'; }
  const xref = pdf.length;
  pdf += 'xref\n0 6\n0000000000 65535 f \n';
  for (let i = 1; i <= 5; i++) pdf += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
  pdf += 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';
  return pdf;
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(INIT);
  page.on('dialog', d => d.accept());
  await page.goto(appUrl);
  await page.waitForTimeout(700);
});

// n°102 : bandeau « clé API absente » — visible en mode Gemini sans clé, MASQUÉ en mode IA locale
test('v5.9.1 n°102 — updateKeyBanner : mode Gemini sans clé => bandeau ambre ; mode local => masqué', async ({ page }) => {
  const r = await page.evaluate(() => {
    const out = {};
    const p = document.getElementById('prov');
    p.value = 'gemini'; if (typeof setProv === 'function') setProv();
    if (typeof window.updateKeyBanner === 'function') window.updateKeyBanner();
    out.geminiNoKey = { hidden: document.getElementById('key-banner').hidden, txt: document.getElementById('key-banner').textContent.trim().slice(0, 40) };
    p.value = 'local'; if (typeof setProv === 'function') setProv();
    if (typeof window.updateKeyBanner === 'function') window.updateKeyBanner();
    out.localNoKey = { hidden: document.getElementById('key-banner').hidden, cls: document.getElementById('key-banner').className };
    return out;
  });
  console.log('BANNER591', JSON.stringify(r));
  expect(r.geminiNoKey.hidden).toBe(false);   // avertissement utile en mode Gemini
  expect(r.geminiNoKey.txt).toContain('Clé API Gemini absente');
  expect(r.localNoKey.hidden).toBe(true);     // v5.9.1 : plus d'inquiétude en mode local
});

// n°103 : C01 PDF en mode local — note calme « non envoyée en mode IA locale », aucune erreur rouge « clé API / interrompue »
test('v5.9.1 n°103 — runAll en mode local avec une C01 PDF : pas d’appel cloud C01, message informatif (pas d’erreur)', async ({ page }) => {
  test.setTimeout(240000);
  const f = path.join(os.tmpdir(), 'fiche-c01-2025-fictive.pdf');
  fs.writeFileSync(f, makePdf(['C01 fictive 2025', 'Tableau de carrière : GF 3 NR 12 au 01/01/2025', 'Formation prévue : bureautique avancée']));
  await page.evaluate(() => {
    const p = document.getElementById('prov'); p.value = 'local'; p.dispatchEvent(new Event('change', { bubbles: true }));
    if (typeof setProv === 'function') setProv();
    if (typeof window.updateKeyBanner === 'function') window.updateKeyBanner();
    engine = { chat: { completions: { create: async () => ({ choices: [{ message: { content: 'Réponse fictive [D1:L1]' } }] }) } } };
    window.loadedModel = 'modele-fictif';
    if (window.refresh) window.refresh();
  });
  await page.setInputFiles('#dfile', [f]);
  await page.waitForFunction(() => typeof docs !== 'undefined' && docs.length === 1, null, { timeout: 60000 });
  const docs = await page.evaluate(() => docs.map(d => ({ name: d.name, isC01: /C01/i.test(d.name + ' ' + (d.type || '')) && !!d.pdfFile })));
  console.log('DOCS591', JSON.stringify(docs));
  expect(docs.some(d => d.isC01)).toBe(true);
  await page.evaluate(() => window.runAll(false));
  await page.waitForFunction(() => (typeof busy !== 'undefined' && busy === false && (typeof batchRunning === 'undefined' || batchRunning === false)), null, { timeout: 200000 });
  const r2 = await page.evaluate(() => {
    const errs = [...document.querySelectorAll('#thread .msg.err')].map(e => e.textContent);
    return { thread: document.getElementById('thread').textContent, errs };
  });
  console.log('THREAD591', JSON.stringify(r2.thread.slice(0, 300)), 'ERRS591', JSON.stringify(r2.errs));
  expect(r2.thread).toContain('non envoyée en mode IA locale');   // note calme v5.9.1
  expect(r2.thread).not.toContain('Renseigne ta clé API Gemini');    // plus de message alarmant
  expect(r2.errs.some(t => t.includes('Lecture C01'))).toBe(false);   // plus d'erreur rouge C01
});

// n°104 : version 5.9.1
test('v5.9.1 n°104 — APP_VERSION x.y.z (agnostique)', async ({ page }) => {
  const ver = await page.evaluate(() => (typeof APP_VERSION !== 'undefined' ? APP_VERSION : window.APP_VERSION));
  console.log('VER591', ver);
  expect(ver).toMatch(/^\d+\.\d+\.\d+$/); // version courante (x.y.z, agnostique)
});

// n°105 : en mode local, plus aucune mention « Gemini » dans le titre d'activité ni le KPI fournisseur
test('v5.9.1 n°105 — mode local : titre d’activité « IA locale … travaille sur tes documents » et providerLabel427 = « IA locale (WebGPU) » ; mode Gemini inchangé', async ({ page }) => {
  await page.evaluate(() => {
    const p = document.getElementById('prov');
    p.value = 'local'; p.dispatchEvent(new Event('change', { bubbles: true }));
    if (typeof setProv === 'function') setProv();
    loadedModel = 'Qwen 2.5 0,5B (fictif)';
    document.getElementById('ptext').textContent = 'Test 591';
    document.getElementById('prog').hidden = false; // déclenche le MutationObserver -> sync()
  });
  await page.waitForTimeout(400);
  const local = await page.evaluate(() => ({
    title: document.getElementById('activity-title591').textContent,
    kpiLabel: providerLabel427(),
    activityHidden: document.getElementById('gemini-activity').hidden,
  }));
  await page.evaluate(() => {
    const p = document.getElementById('prov');
    p.value = 'gemini'; p.dispatchEvent(new Event('change', { bubbles: true }));
    if (typeof setProv === 'function') setProv();
    document.getElementById('prog').hidden = true;
  });
  await page.waitForTimeout(250);
  await page.evaluate(() => {
    document.getElementById('ptext').textContent = 'Test 591 gemini';
    document.getElementById('prog').hidden = false; // re-déclenche l'observer
  });
  await page.waitForTimeout(400);
  const gemini = await page.evaluate(() => ({
    title: document.getElementById('activity-title591').textContent,
    kpiLabel: providerLabel427(),
  }));
  console.log('TITLES591', JSON.stringify({ local, gemini }));
  expect(local.title).toContain('IA locale');
  expect(local.title).toContain('Qwen 2.5 0,5B (fictif)');
  expect(local.title).toContain('travaille sur tes documents');
  expect(local.title).not.toContain('Gemini');
  expect(local.kpiLabel).toBe('IA locale (WebGPU)');
  expect(local.activityHidden).toBe(false);
  expect(gemini.title).toBe('Gemini travaille sur tes documents');
  expect(gemini.kpiLabel).toBe('Gemini');
});
