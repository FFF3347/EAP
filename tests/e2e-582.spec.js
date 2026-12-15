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
  await page.goto(appUrl);
  await page.waitForTimeout(700);
});

// n°89 : message d'échec ciblé quand le pilote rejette les shaders WebGPU (Invalid ShaderModule)
test('v5.8.2 n°89 — lloadErrorText582 : erreur shader → message ciblé (carte + Gemini), autre erreur → message générique', async ({ page }) => {
  const r = await page.evaluate(() => {
    window.__EAP_GPU_DESC = 'amd gcn-4';
    const shader = window.lloadErrorText582(new Error('[Invalid ShaderModule (unlabeled)] is invalid due to a previous error. - While validating compute stage, entryPoint: "batch_prefill_paged_kv_kernel"'));
    const other = window.lloadErrorText582(new Error('network down'));
    return { shader, other, hasFn: typeof window.lloadErrorText582 === 'function' };
  });
  console.log('ERR582', JSON.stringify(r).slice(0, 500));
  expect(r.hasFn).toBe(true);
  expect(r.shader).toContain('Invalid ShaderModule');
  expect(r.shader).toContain('amd gcn-4');
  expect(r.shader).toContain('Gemini');
  expect(r.shader).toContain('batch_prefill_paged_kv_kernel'); // détail conservé
  expect(r.other).toContain('network down');
  expect(r.other).toContain('téléchargement bloqué'); // repli générique conservé
});

// n°90 : avertissement préventif sur les architectures anciennes connues (GCN/Polaris, vieilles iGPU)
test('v5.8.2 n°90 — gpuAgeWarning582 : avertit sur gcn-4 / RX 580 / haswell, rien sur carte récente', async ({ page }) => {
  const r = await page.evaluate(() => ({
    gcn: window.gpuAgeWarning582('amd gcn-4'),
    rx580: window.gpuAgeWarning582('Radeon RX 580 Series'),
    haswell: window.gpuAgeWarning582('intel haswell'),
    rtx: window.gpuAgeWarning582('nvidia rtx 4060'),
    m2: window.gpuAgeWarning582('apple m2'),
  }));
  console.log('GPU582', JSON.stringify(r).slice(0, 400));
  expect(r.gcn.length).toBeGreaterThan(10);
  expect(r.gcn).toContain('Invalid ShaderModule');
  expect(r.rx580.length).toBeGreaterThan(10);
  expect(r.haswell.length).toBeGreaterThan(10);
  expect(r.rtx).toBe('');
  expect(r.m2).toBe('');
});

// n°91 : version 5.8.2, FAQ dédiée, carte mémorisée pour le diagnostic, gpuinfo présent
test('v5.8.2 n°91 — APP_VERSION x.y.z (agnostique), entrée FAQ « Invalid ShaderModule », __EAP_GPU_DESC renseigné, #gpuinfo existe', async ({ page }) => {
  const r = await page.evaluate(() => ({
    ver: (typeof APP_VERSION !== 'undefined' ? APP_VERSION : (window.APP_VERSION || '')),
    faq: document.body.innerHTML.includes('Invalid ShaderModule'),
    gpuDesc: typeof window.__EAP_GPU_DESC,
    gpuinfo: !!document.getElementById('gpuinfo'),
    lload: !!document.getElementById('lload'),
    lstat: !!document.getElementById('lstat'),
  }));
  console.log('V582', JSON.stringify(r));
  expect(r.ver).toMatch(/^\d+\.\d+\.\d+$/); // version courante (x.y.z, agnostique)
  expect(r.faq).toBe(true);
  expect(r.gpuDesc).toBe('string'); // renseigné par la sonde requestAdapter au chargement
  expect(r.gpuinfo).toBe(true);
  expect(r.lload).toBe(true);
  expect(r.lstat).toBe(true);
});
