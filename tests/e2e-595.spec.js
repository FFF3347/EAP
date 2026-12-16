const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;
const appVer = (fs.readFileSync(path.join(root, appFile), 'utf8').match(/APP_VERSION='([\d.]+)'/) || [])[1];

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

async function setProviderNvidia(page) {
  await page.evaluate(() => {
    const p = document.getElementById('prov');
    p.value = 'nvidia';
    p.dispatchEvent(new Event('change'));
    const k = document.getElementById('key');
    k.value = 'nvapi-TESTKEY0123456789ABCDEFGHIJ';
    k.dispatchEvent(new Event('input'));
  });
  await page.waitForTimeout(200);
}

// n°112 : option NVIDIA dans le sélecteur, avertissement visible, placeholder nvapi, persistance eap_prov571
test('v5.9.5 n°112 — fournisseur NVIDIA : option, avertissements, libellés, persistance (reload)', async ({ page }) => {
  const r = await page.evaluate(() => {
    const opts = [...document.getElementById('prov').options].map(o => o.value);
    return { opts, ver: typeof APP_VERSION !== 'undefined' ? APP_VERSION : window.APP_VERSION };
  });
  expect(r.opts).toEqual(['local', 'gemini', 'nvidia', 'custom']); // v5.9.6 : option endpoint perso ajoutée
  expect(r.ver).toBe(appVer);
  await setProviderNvidia(page);
  const r2 = await page.evaluate(() => ({
    warn: !document.getElementById('nvidia-warn595').hidden,
    warnTxt: document.getElementById('nvidia-warn595').textContent,
    see: !document.getElementById('nvidia-see595').hidden,
    h2: document.getElementById('prov-h2595').textContent,
    ph: document.getElementById('key').placeholder,
    phExtra: document.getElementById('keys-extra').placeholder,
    keyLabel: document.querySelector('label[for="key"]').textContent,
    persisted: localStorage.getItem('eap_prov571'),
    gemShown: !document.getElementById('gem').hidden,
    locHidden: document.getElementById('loc').hidden,
    kind: provKind595(),
  }));
  console.log('NVIDIA595-UI', JSON.stringify(r2));
  expect(r2.warn).toBe(true);
  expect(r2.warnTxt).toMatch(/journalis/i);
  expect(r2.warnTxt).toMatch(/jamais de vraies données RH/i);
  expect(r2.see).toBe(true);
  expect(r2.h2).toContain('NVIDIA');
  expect(r2.ph).toMatch(/^nvapi-/);
  expect(r2.phExtra).toMatch(/^nvapi-/);
  expect(r2.keyLabel).toMatch(/NVIDIA/);
  expect(r2.persisted).toBe('nvidia');
  expect(r2.gemShown).toBe(true);
  expect(r2.locHidden).toBe(true);
  expect(r2.kind).toBe('nvidia');
  // persistance au rechargement
  await page.reload();
  await page.waitForTimeout(900);
  const r3 = await page.evaluate(() => ({
    prov: document.getElementById('prov').value,
    warn: !document.getElementById('nvidia-warn595').hidden,
  }));
  expect(r3.prov).toBe('nvidia');
  expect(r3.warn).toBe(true);
  // retour Gemini : avertissements masqués, placeholder AIza
  await page.evaluate(() => { const p = document.getElementById('prov'); p.value = 'gemini'; p.dispatchEvent(new Event('change')); });
  const r4 = await page.evaluate(() => ({
    warn: !document.getElementById('nvidia-warn595').hidden,
    ph: document.getElementById('key').placeholder,
    h2: document.getElementById('prov-h2595').textContent,
    persisted: localStorage.getItem('eap_prov571'),
  }));
  expect(r4.warn).toBe(false);
  expect(r4.ph).toMatch(/^AIza/);
  expect(r4.h2).toContain('Gemini');
  expect(r4.persisted).toBe('gemini');
});

// n°113 : loadModels NVIDIA via endpoint simulé (aucun appel réel) — liste, défaut nemotron, header Bearer
test('v5.9.5 n°113 — loadModels NVIDIA : GET /v1/models simulé, modèle par défaut, 0 appel Gemini', async ({ page }) => {
  const seen = { nvidia: [], gemini: 0 };
  await page.route('**://integrate.api.nvidia.com/**', route => {
    seen.nvidia.push({ url: route.request().url(), auth: route.request().headers()['authorization'] || '' });
    if (route.request().url().endsWith('/models')) {
      route.fulfill({ contentType: 'application/json', body: JSON.stringify({ object: 'list', data: [
        { id: 'nvidia/nemotron-3.5-lightning-30b-a3b', object: 'model' },
        { id: 'nvidia/other-model-8b', object: 'model' },
      ] }) });
    } else route.fulfill({ contentType: 'application/json', body: '{}' });
  });
  await page.route('**://generativelanguage.googleapis.com/**', route => { seen.gemini++; route.abort(); });
  await setProviderNvidia(page);
  const r = await page.evaluate(async () => {
    await loadModels(true);
    return {
      models: verifiedGeminiModels,
      sel: document.getElementById('gmodel').value,
      stat: document.getElementById('gmstat').textContent,
    };
  });
  console.log('NVIDIA595-MODELS', JSON.stringify(r));
  expect(r.models).toContain('nvidia/nemotron-3.5-lightning-30b-a3b');
  expect(r.sel).toBe('nvidia/nemotron-3.5-lightning-30b-a3b'); // tri : défaut en premier
  expect(r.stat).toMatch(/en direct/);
  expect(seen.nvidia.length).toBe(1);
  expect(seen.nvidia[0].url).toBe('https://integrate.api.nvidia.com/v1/models');
  expect(seen.nvidia[0].auth).toBe('Bearer nvapi-TESTKEY0123456789ABCDEFGHIJ');
  expect(seen.gemini).toBe(0);
});

// n°114 : geminiStream NVIDIA — POST chat/completions stream, conversion body Gemini -> messages, parsing SSE
test('v5.9.5 n°114 — geminiStream NVIDIA : SSE simulé, Bearer, conversion messages, max_tokens, response_format', async ({ page }) => {
  let captured = null;
  await page.route('**://integrate.api.nvidia.com/v1/chat/completions', route => {
    captured = { auth: route.request().headers()['authorization'] || '', body: JSON.parse(route.request().postData() || '{}') };
    route.fulfill({
      contentType: 'text/event-stream',
      body: 'data: {"choices":[{"delta":{"content":"Bonjour"}}]}\n\n' +
            'data: {"choices":[{"delta":{"content":" le monde"},"finish_reason":"stop"}]}\n\n' +
            'data: [DONE]\n\n',
    });
  });
  await setProviderNvidia(page);
  const r = await page.evaluate(async () => {
    const body = {
      systemInstruction: { parts: [{ text: 'SYS595' }] },
      contents: [
        { role: 'user', parts: [{ text: 'Q1' }] },
        { role: 'model', parts: [{ text: 'A1' }] },
        { role: 'user', parts: [{ text: 'Q2' }] },
      ],
      generationConfig: { maxOutputTokens: 100, temperature: 0.2, responseMimeType: 'application/json' },
    };
    const out = await geminiStream('nvidia/nemotron-3.5-lightning-30b-a3b', body, () => {}, null);
    return { text: out.text, fin: out.fin };
  });
  console.log('NVIDIA595-STREAM', JSON.stringify(r), JSON.stringify(captured));
  expect(r.text).toBe('Bonjour le monde');
  expect(r.fin).toBe('stop');
  expect(captured.auth).toBe('Bearer nvapi-TESTKEY0123456789ABCDEFGHIJ');
  expect(captured.body.model).toBe('nvidia/nemotron-3.5-lightning-30b-a3b');
  expect(captured.body.stream).toBe(true);
  expect(captured.body.messages).toEqual([
    { role: 'system', content: 'SYS595' },
    { role: 'user', content: 'Q1' },
    { role: 'assistant', content: 'A1' },
    { role: 'user', content: 'Q2' },
  ]);
  expect(captured.body.max_tokens).toBe(100);
  expect(captured.body.temperature).toBe(0.2);
  expect(captured.body.response_format).toEqual({ type: 'json_object' });
});

// n°115 : routeGemini de bout en bout (geminiWithRetries) en NVIDIA simulé
test('v5.9.5 n°115 — routeGemini/geminiWithRetries NVIDIA : bout en bout SSE simulé, modèle retenu', async ({ page }) => {
  await page.route('**://integrate.api.nvidia.com/**', route => {
    const u = route.request().url();
    if (u.endsWith('/models')) {
      route.fulfill({ contentType: 'application/json', body: JSON.stringify({ object: 'list', data: [{ id: 'nvidia/nemotron-3.5-lightning-30b-a3b', object: 'model' }] }) });
    } else {
      const b = JSON.parse(route.request().postData() || '{}');
      if (b.stream) {
        route.fulfill({ contentType: 'text/event-stream', body: 'data: {"choices":[{"delta":{"content":"NOTE-595"}}]}\n\ndata: [DONE]\n\n' });
      } else {
        route.fulfill({ contentType: 'application/json', body: JSON.stringify({ choices: [{ message: { content: 'NOTE-595' } }] }) });
      }
    }
  });
  await setProviderNvidia(page);
  const r = await page.evaluate(async () => {
    await loadModels(true);
    const out = await geminiWithRetries(
      { systemInstruction: { parts: [{ text: 'SYS' }] }, contents: [{ role: 'user', parts: [{ text: 'Q' }] }], generationConfig: { maxOutputTokens: 50 } },
      () => {}, 'analysis');
    return { text: out.text, model: out.model };
  });
  console.log('NVIDIA595-E2E', JSON.stringify(r));
  expect(r.text).toBe('NOTE-595');
  expect(r.model).toBe('nvidia/nemotron-3.5-lightning-30b-a3b');
});

// n°116 : hors ligne strict bloque NVIDIA (routeGemini + loadModels), 0 requête externe
test('v5.9.5 n°116 — hors ligne strict : aucun appel NVIDIA autorisé, message explicite fournisseur', async ({ page }) => {
  let nvidiaCalls = 0;
  await page.route('**://integrate.api.nvidia.com/**', route => { nvidiaCalls++; route.abort(); });
  await page.evaluate(() => { localStorage.setItem('eap_strict_offline571', '1'); });
  await page.reload();
  await page.waitForTimeout(900);
  await setProviderNvidia(page);
  const r = await page.evaluate(async () => {
    let err = '';
    try { await routeGemini('analysis', async () => ({ result: 'x', model: 'm' })); } catch (e) { err = e.message; }
    await loadModels(true);
    return { err, stat: document.getElementById('gmstat').textContent, blocked: (window.__EAP_NET571 || {}).blocked || 0 };
  });
  console.log('NVIDIA595-STRICT', JSON.stringify(r));
  expect(r.err).toMatch(/hors ligne strict/i);
  expect(r.err).toMatch(/NVIDIA/);
  expect(r.stat).toMatch(/hors ligne strict/i);
  expect(nvidiaCalls).toBe(0);
});

// n°117 : masquage anon() appliqué à tout fournisseur EN LIGNE (NVIDIA inclus), pas en local ; clé jamais persistée en clair par défaut
test('v5.9.5 n°117 — anon() masque en mode NVIDIA (comme Gemini), pas en local ; clé nvapi en session uniquement', async ({ page }) => {
  await setProviderNvidia(page);
  const r = await page.evaluate(() => {
    const t = 'contact a@b.fr, tél 0612345678, matricule X12, NNI 123';
    const maskedNvidia = anon(t);
    const p = document.getElementById('prov'); p.value = 'local'; p.dispatchEvent(new Event('change'));
    const maskedLocal = anon(t);
    p.value = 'gemini'; p.dispatchEvent(new Event('change'));
    const maskedGemini = anon(t);
    return {
      maskedNvidia, maskedLocal, maskedGemini,
      sessKey: sessionStorage.getItem('eap_key') ? sessionStorage.getItem('eap_key').slice(0, 10) : null,
      locKey: localStorage.getItem('eap_key'),
      bannerTxt: document.getElementById('key-banner').textContent.slice(0, 60),
    };
  });
  console.log('NVIDIA595-ANON', JSON.stringify(r));
  expect(r.maskedNvidia).toContain('[e-mail]');
  expect(r.maskedNvidia).toContain('[téléphone]');
  expect(r.maskedNvidia).not.toContain('a@b.fr');
  expect(r.maskedGemini).toBe(r.maskedNvidia); // même masquage Gemini / NVIDIA
  expect(r.maskedLocal).toContain('a@b.fr'); // local : pas de masquage (rien ne sort)
  expect(r.sessKey).toBe('nvapi-TEST');
  expect(r.locKey).toBeNull(); // « Mémoriser » non coché -> jamais en localStorage
});
