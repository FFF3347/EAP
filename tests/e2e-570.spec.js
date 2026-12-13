const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('eap-assistant420', 'false');
      localStorage.setItem('eap-welcome420', 'true');
      localStorage.setItem('eap_adv439', '1');
      localStorage.setItem('eap_adv520', '1');
    } catch (e) {}
  });
  page.on('dialog', d => d.accept());
  await page.goto(appUrl);
});

// ---------- n°70 : UI du mode local — visibilité, message WebGPU, chargement impossible sans WebGPU = 0 appel réseau ----------
test('v5.7.0 n°70 — mode local : #loc visible, message WebGPU clair, sans WebGPU aucun appel réseau au clic « Charger »', async ({ page }) => {
  test.setTimeout(120000);
  let cdn = 0;
  await page.route('**://cdn.jsdelivr.net/**', r => { cdn++; r.abort(); });
  await page.locator('.tabs [data-tab="reglages"]').click(); // #loc vit dans l'onglet Réglages
  await page.evaluate(() => { const p = document.getElementById('prov'); p.value = 'local'; p.dispatchEvent(new Event('change', { bubbles: true })); if (typeof setProv === 'function') setProv(); });
  const vis = await page.evaluate(() => ({ loc: document.getElementById('loc').hidden, gem: document.getElementById('gem').hidden }));
  expect(vis.loc).toBe(false); // #loc affiché en mode local
  expect(vis.gem).toBe(true);  // #gem masqué
  const lstat = await page.evaluate(() => document.getElementById('lstat').textContent);
  expect(lstat).toMatch(/WebGPU/); // message d'état WebGPU affiché dès l'ouverture du mode local
  const hasGpu = await page.evaluate(() => !!navigator.gpu);
  await page.evaluate(() => document.getElementById('lload').click());
  await page.waitForTimeout(1000);
  const after = await page.evaluate(() => ({ stat: document.getElementById('lstat').textContent, engine: typeof engine !== 'undefined' ? !!engine : null }));
  expect(after.engine).toBe(false); // CDN bloqué dans ce test -> aucun moteur chargé
  if (!hasGpu) {
    expect(after.stat).toContain('WebGPU indisponible');
    expect(cdn).toBe(0); // sans WebGPU : aucun téléchargement du tout
  } else {
    expect(after.stat).toContain('Échec'); // WebGPU présent mais import CDN bloqué -> erreur claire, moteur non chargé
    expect(cdn).toBeGreaterThanOrEqual(1);   // tentative de chargement du module (puis repli)
  }
});

// ---------- n°71 : ordre des candidats de chargement (lib/ d'abord si présent et servi en http, CDN sinon) ----------
test('v5.7.0 n°71 — webllmCandidates570 : lib/ en tête quand __EAP_LIB_WEBLLM=1, CDN en tête sinon, jamais de doublon', async ({ page }) => {
  const r = await page.evaluate(() => {
    const out = {};
    window.__EAP_LIB_WEBLLM = 1;
    out.withLib = webllmCandidates570();
    delete window.__EAP_LIB_WEBLLM;
    out.withoutLib = webllmCandidates570();
    return out;
  });
  expect(r.withLib[0]).toBe('lib/web-llm-0.2.79.mjs');
  expect(r.withLib[r.withLib.length - 1]).toContain('cdn.jsdelivr.net/npm/@mlc-ai/web-llm');
  expect(new Set(r.withLib).size).toBe(r.withLib.length);
  expect(r.withoutLib[0]).toContain('cdn.jsdelivr.net/npm/@mlc-ai/web-llm'); // sans lib/ -> CDN directement
  expect(r.withoutLib.length).toBe(1);
});

// ---------- n°72 : miroir de poids — mapping pur, liste d'origine non modifiée, persistance localStorage ----------
test('v5.7.0 n°72 — mirrorModelList570 : remplace huggingface.co par le miroir, garde le reste, ne modifie pas l’original ; champ #lmirror persisté', async ({ page }) => {
  const r = await page.evaluate(() => {
    const list = [
      { model_id: 'A', model_url: 'https://huggingface.co/mlc-ai/A/resolve/main/config.json', weight_url: 'https://huggingface.co/mlc-ai/A/resolve/main/weights.bin' },
      { model_id: 'B', model_url: 'https://autre.exemple/B.json' }
    ];
    const mirror = 'https://miroir.interne/hf/';
    const out = mirrorModelList570(list, mirror);
    const noMirror = mirrorModelList570(list, '');
    return { out, original: list, noMirrorSame: noMirror === list, mirrorRaw: mirrorModelList570(list, mirror) };
  });
  expect(r.out[0].model_url).toBe('https://miroir.interne/hf/mlc-ai/A/resolve/main/config.json');
  expect(r.out[0].weight_url).toBe('https://miroir.interne/hf/mlc-ai/A/resolve/main/weights.bin');
  expect(r.out[1].model_url).toBe('https://autre.exemple/B.json'); // non-HF inchangé
  expect(r.original[0].model_url).toBe('https://huggingface.co/mlc-ai/A/resolve/main/config.json'); // original intact
  expect(r.noMirrorSame).toBe(true); // sans miroir -> même référence, aucun clonage inutile

  // persistance du champ
  await page.evaluate(() => {
    const el = document.getElementById('lmirror');
    el.value = 'https://miroir.interne/hf';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  expect(await page.evaluate(() => localStorage.getItem('eap_lmirror570'))).toBe('https://miroir.interne/hf');
  await page.reload();
  await page.waitForFunction(() => document.getElementById('lmirror') && document.getElementById('lmirror').value !== '');
  expect(await page.evaluate(() => document.getElementById('lmirror').value)).toBe('https://miroir.interne/hf');
});

// ---------- n°73 : webllmAppConfig570 applique le miroir du champ + force le cache IndexedDB ----------
test('v5.7.0 n°73 — webllmAppConfig570 : appConfig avec model_list miroirisé et useIndexedDBCache=true (hors-ligne ensuite)', async ({ page }) => {
  const r = await page.evaluate(() => {
    document.getElementById('lmirror').value = 'https://miroir.interne/hf';
    const w = { prebuiltAppConfig: { model_list: [{ model_id: 'A', model_url: 'https://huggingface.co/x/y' }], useIndexedDBCache: false } };
    const cfg = webllmAppConfig570(w);
    return { url: cfg.model_list[0].model_url, cache: cfg.useIndexedDBCache, originalCfgUntouched: w.prebuiltAppConfig.model_list[0].model_url, originalCache: w.prebuiltAppConfig.useIndexedDBCache };
  });
  expect(r.url).toBe('https://miroir.interne/hf/x/y');
  expect(r.cache).toBe(true);            // cache IndexedDB forcé -> poids en cache = hors-ligne ensuite
  expect(r.originalCfgUntouched).toBe('https://huggingface.co/x/y');
  expect(r.originalCache).toBe(false);   // prebuiltAppConfig d'origine non modifié
});

// ---------- n°74 : docs — feuille de route v5.7.0, PRIVACY §4, fetch-libs vendange web-llm ----------
test('v5.7.0 n°74 — docs à jour : README (route + changelog v5.7.0), PRIVACY §4 (web-llm vendangé), fetch-libs.sh télécharge web-llm', async ({ page }) => {
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  expect(readme).toContain('v5.7.0');
  expect(readme).toMatch(/Feuille de route/);
  const privacy = fs.readFileSync(path.join(root, 'PRIVACY.md'), 'utf8');
  expect(privacy).toMatch(/web-llm/);
  expect(privacy).toMatch(/lib\/web-llm-0\.2\.79\.mjs|web-llm.*lib\//s);
  const fetchlibs = fs.readFileSync(path.join(root, 'tools/fetch-libs.sh'), 'utf8');
  expect(fetchlibs).toContain('lib/web-llm-0.2.79.mjs');
  expect(fetchlibs).toContain('@mlc-ai/web-llm@0.2.79/+esm');
});
