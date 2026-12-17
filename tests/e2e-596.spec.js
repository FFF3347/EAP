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
  await page.addInitScript(INIT);
  await page.goto(appUrl);
  await page.waitForTimeout(900);
});

async function setProviderCustom(page, base, model) {
  await page.evaluate(({ base, model }) => {
    const p = document.getElementById('prov');
    p.value = 'custom';
    p.dispatchEvent(new Event('change'));
    const cb = document.getElementById('cbase'); cb.value = base; cb.dispatchEvent(new Event('input'));
    const cm = document.getElementById('cmodel'); cm.value = model; cm.dispatchEvent(new Event('input'));
    const k = document.getElementById('key');
    k.value = 'CLE-FICTIVE-TEST-0123456789abcdef';
    k.dispatchEvent(new Event('input'));
  }, { base, model });
  await page.waitForTimeout(200);
}

const BASE = 'https://api.fictive-test.local/v1';
const MODEL = 'mon-modele-test-27b';

// n°118 : option « custom », bloc UI, avertissement, libellés, persistance prov + base/modèle (reload)
test('v5.9.6 n°118 — fournisseur « endpoint perso » : option, bloc #custom-box596, avertissement, persistance (reload)', async ({ page }) => {
  await page.route('**://api.fictive-test.local/**', r => r.abort());
  const r = await page.evaluate(() => ({
    opts: [...document.getElementById('prov').options].map(o => o.value),
    ver: typeof APP_VERSION !== 'undefined' ? APP_VERSION : window.APP_VERSION,
  }));
  expect(r.opts).toEqual(['local', 'gemini', 'nvidia', 'custom']);
  expect(r.ver).toBe(appFile.replace(/^.*-v([\d_]+)\.html$/, '$1').replace(/_/g, '.')); // version courante (fichier app)
  await setProviderCustom(page, BASE, MODEL);
  const r2 = await page.evaluate(() => ({
    box: !document.getElementById('custom-box596').hidden,
    warn: document.getElementById('custom-warn596').textContent,
    nvidiaHidden: document.getElementById('nvidia-warn595').hidden,
    h2: document.getElementById('prov-h2595').textContent,
    ph: document.getElementById('key').placeholder,
    keyLabel: document.querySelector('label[for="key"]').textContent,
    provLs: localStorage.getItem('eap_prov571'),
    baseLs: localStorage.getItem('eap_custom_base596'),
    modelLs: localStorage.getItem('eap_custom_model596'),
    gemShown: !document.getElementById('gem').hidden,
    kind: provKind595(),
    isOai: isOaic595(),
    base: provBase595(),
    defModel: provDefaultModel595(),
  }));
  console.log('CUSTOM596-UI', JSON.stringify(r2));
  expect(r2.box).toBe(true);
  expect(r2.warn).toMatch(/fournisseur choisi/i);
  expect(r2.warn).toMatch(/jamais de vraies données RH/i);
  expect(r2.nvidiaHidden).toBe(true);
  expect(r2.h2).toMatch(/perso/i);
  expect(r2.ph).toMatch(/fournisseur/i);
  expect(r2.keyLabel).toMatch(/fournisseur/i);
  expect(r2.provLs).toBe('custom');
  expect(r2.baseLs).toBe(BASE);
  expect(r2.modelLs).toBe(MODEL);
  expect(r2.gemShown).toBe(true);
  expect(r2.kind).toBe('custom');
  expect(r2.isOai).toBe(true);
  expect(r2.base).toBe(BASE);
  expect(r2.defModel).toBe(MODEL);
  // persistance au rechargement
  await page.reload();
  await page.waitForTimeout(900);
  const r3 = await page.evaluate(() => ({
    prov: document.getElementById('prov').value,
    box: !document.getElementById('custom-box596').hidden,
    base: document.getElementById('cbase').value,
    model: document.getElementById('cmodel').value,
  }));
  expect(r3.prov).toBe('custom');
  expect(r3.box).toBe(true);
  expect(r3.base).toBe(BASE);
  expect(r3.model).toBe(MODEL);
});

// n°119 : pré-réglages remplissent base + modèle et persistent
test('v5.9.6 n°119 — pré-réglages (#cpreset) : Groq remplit base/modèle, persistance localStorage', async ({ page }) => {
  await page.route('**://api.groq.com/**', r => r.abort());
  await page.route('**://api.fictive-test.local/**', r => r.abort());
  await setProviderCustom(page, BASE, MODEL);
  await page.evaluate(() => { const cp = document.getElementById('cpreset'); cp.value = 'groq'; cp.dispatchEvent(new Event('change')); });
  await page.waitForTimeout(200);
  const r = await page.evaluate(() => ({
    base: document.getElementById('cbase').value,
    model: document.getElementById('cmodel').value,
    baseLs: localStorage.getItem('eap_custom_base596'),
    modelLs: localStorage.getItem('eap_custom_model596'),
  }));
  console.log('CUSTOM596-PRESET', JSON.stringify(r));
  expect(r.base).toBe('https://api.groq.com/openai/v1');
  expect(r.model).toBe('openai/gpt-oss-120b');
  expect(r.baseLs).toBe('https://api.groq.com/openai/v1');
  expect(r.modelLs).toBe('openai/gpt-oss-120b');
  const presets = await page.evaluate(() => [...document.getElementById('cpreset').options].map(o => o.value));
  expect(presets).toEqual(['', 'groq', 'openrouter', 'cloudflare', 'ovh', 'scaleway', 'cerebras', 'nvidia']);
});

// n°120 : loadModels sur base perso simulée (slash final normalisé) — liste, modèle par défaut, Bearer, 0 appel NVIDIA/Gemini
test('v5.9.6 n°120 — loadModels endpoint perso : GET {base}/models simulé, modèle par défaut, Bearer, 0 appel nvidia/gemini', async ({ page }) => {
  const seen = { custom: [], nvidia: 0, gemini: 0 };
  await page.route('**://api.fictive-test.local/**', route => {
    seen.custom.push({ url: route.request().url(), auth: route.request().headers()['authorization'] || '' });
    if (route.request().url().endsWith('/models')) {
      route.fulfill({ contentType: 'application/json', body: JSON.stringify({ object: 'list', data: [
        { id: 'autre-modele-8b', object: 'model' }, { id: MODEL, object: 'model' },
      ] }) });
    } else route.fulfill({ contentType: 'application/json', body: '{}' });
  });
  await page.route('**://integrate.api.nvidia.com/**', r => { seen.nvidia++; r.abort(); });
  await page.route('**://generativelanguage.googleapis.com/**', r => { seen.gemini++; r.abort(); });
  // base avec slash final -> normalisée
  await setProviderCustom(page, BASE + '/', MODEL);
  const r = await page.evaluate(async () => {
    await loadModels(true);
    return { models: verifiedGeminiModels, sel: document.getElementById('gmodel').value, base: provBase595() };
  });
  console.log('CUSTOM596-MODELS', JSON.stringify(r));
  expect(r.base).toBe(BASE); // slash final retiré
  expect(r.models).toContain(MODEL);
  expect(r.sel).toBe(MODEL); // modèle par défaut (cmodel) trié en premier
  expect(seen.custom.length).toBe(1);
  expect(seen.custom[0].url).toBe(BASE + '/models');
  expect(seen.custom[0].auth).toBe('Bearer CLE-FICTIVE-TEST-0123456789abcdef');
  expect(seen.nvidia).toBe(0);
  expect(seen.gemini).toBe(0);
});

// n°121 : geminiStream sur base perso (SSE) — conversion body, max_tokens, modèle courant
test('v5.9.6 n°121 — geminiStream endpoint perso : SSE simulé sur {base}/chat/completions, conversion + modèle', async ({ page }) => {
  let captured = null;
  await page.route('**://api.fictive-test.local/**', route => { if(!route.request().url().endsWith('/chat/completions')) return route.abort(); });
  await page.route('**://api.fictive-test.local/v1/chat/completions', route => {
    captured = { auth: route.request().headers()['authorization'] || '', body: JSON.parse(route.request().postData() || '{}') };
    route.fulfill({ contentType: 'text/event-stream', body: 'data: {"choices":[{"delta":{"content":"OK-596"}}]}\n\ndata: [DONE]\n\n' });
  });
  await setProviderCustom(page, BASE, MODEL);
  const r2 = await page.evaluate(async (model) => {
    const body = { systemInstruction: { parts: [{ text: 'SYS596' }] }, contents: [{ role: 'user', parts: [{ text: 'Q' }] }], generationConfig: { maxOutputTokens: 42, responseMimeType: 'application/json' } };
    const out = await geminiStream(model, body, () => {}, null);
    return { text: out.text, fin: out.fin };
  }, MODEL);
  console.log('CUSTOM596-STREAM', JSON.stringify(r2), JSON.stringify(captured));
  expect(r2.text).toBe('OK-596');
  expect(captured.body.model).toBe(MODEL);
  expect(captured.body.stream).toBe(true);
  expect(captured.body.messages).toEqual([{ role: 'system', content: 'SYS596' }, { role: 'user', content: 'Q' }]);
  expect(captured.body.max_tokens).toBe(42);
  expect(captured.body.response_format).toEqual({ type: 'json_object' });
});

// n°122 : base invalide -> erreur claire ; hors ligne strict bloque le endpoint perso (0 requête)
test('v5.9.6 n°122 — base invalide = erreur claire ; hors ligne strict bloque l’endpoint perso', async ({ page }) => {
  let calls = 0;
  await page.route('**://api.fictive-test.local/**', r => { calls++; r.abort(); });
  // base invalide (pas http)
  await page.evaluate(() => {
    const p = document.getElementById('prov'); p.value = 'custom'; p.dispatchEvent(new Event('change'));
    const cb = document.getElementById('cbase'); cb.value = 'pas-une-url'; cb.dispatchEvent(new Event('input'));
  });
  const r1 = await page.evaluate(async () => {
    let err = '';
    try { await routeGemini('analysis', async () => ({ result: 'x', model: 'm' })); } catch (e) { err = e.message; }
    return err;
  });
  console.log('CUSTOM596-BADBASE', r1);
  expect(r1).toMatch(/Base URL invalide/i);
  expect(calls).toBe(0);
  // hors ligne strict
  await page.evaluate(() => { localStorage.setItem('eap_strict_offline571', '1'); });
  await page.reload();
  await page.waitForTimeout(900);
  await setProviderCustom(page, BASE, MODEL);
  const r2 = await page.evaluate(async () => {
    let err = '';
    try { await routeGemini('analysis', async () => ({ result: 'x', model: 'm' })); } catch (e) { err = e.message; }
    await loadModels(true);
    return { err, stat: document.getElementById('gmstat').textContent };
  });
  console.log('CUSTOM596-STRICT', JSON.stringify(r2));
  expect(r2.err).toMatch(/hors ligne strict/i);
  expect(r2.err).toMatch(/endpoint perso/i);
  expect(r2.stat).toMatch(/hors ligne strict/i);
  expect(calls).toBe(0);
});
