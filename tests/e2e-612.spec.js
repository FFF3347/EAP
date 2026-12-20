const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');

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

function setProv(page, v) {
  return page.evaluate((val) => {
    const p = document.getElementById('prov');
    p.value = val;
    if (typeof setProv === 'function') setProv();
    p.dispatchEvent(new Event('change', { bubbles: true }));
    if (typeof window.updateKeyBanner === 'function') window.updateKeyBanner();
    if (typeof window.syncProvLabels612 === 'function') window.syncProvLabels612();
  }, v);
}

// ---------- n°161 : version 6.1.2 + ancres UI + FAQ relais + masquage « Google voit » hors mode Gemini ----------
test('v6.1.2 n°161 — APP_VERSION 6.1.2, ids présents, FAQ relais CORS NVIDIA, « Ce que Google voit » masqué hors Gemini', async ({ page }) => {
  await setProv(page, 'nvidia');
  const r = await page.evaluate(() => {
    const ids = ['indexpanel-title612', 'indexpanel-note612', 'index-note595', 'g520-key-label', 'faq-fiche-label612',
      'hero-prov612', 'prov427-auto-opt', 'gfb-label612', 'gfb-hint612', 'google-see-warn', 'faq-google612'];
    const html = document.body.innerHTML; // innerText exclut les <details> fermés
    return {
      ver: APP_VERSION,
      idsOk: ids.every(id => !!document.getElementById(id)),
      faqRelais: html.includes('tools/nvidia-relay.py') && html.includes('127.0.0.1:8787'),
      warnRelais: (document.getElementById('nvidia-warn595') || { textContent: '' }).textContent.includes('nvidia-relay.py'),
      googleWarnHidden: document.getElementById('google-see-warn').hidden,
      faqGoogleHidden: document.getElementById('faq-google612').hidden,
      hero: document.getElementById('hero-prov612').textContent,
      autoOpt: document.getElementById('prov427-auto-opt').textContent,
      hintFn: typeof window.netErrHint612 === 'function',
      shortFn: typeof window.provShort612 === 'function'
    };
  });
  expect(r.ver).toBe('7.1.0');
  expect(r.idsOk).toBe(true);
  expect(r.faqRelais).toBe(true);
  expect(r.warnRelais).toBe(true);
  expect(r.hintFn).toBe(true);
  expect(r.shortFn).toBe(true);
  expect(r.googleWarnHidden).toBe(true);   // plus de bloc « Google voit » en mode NVIDIA
  expect(r.faqGoogleHidden).toBe(true);
  expect(r.hero).toContain('NVIDIA NIM');
  expect(r.hero).not.toContain('Gemini');
  expect(r.autoOpt).toContain('NVIDIA NIM');
  await setProv(page, 'gemini');
  const g = await page.evaluate(() => ({
    googleWarnHidden: document.getElementById('google-see-warn').hidden,
    faqGoogleHidden: document.getElementById('faq-google612').hidden,
    hero: document.getElementById('hero-prov612').textContent
  }));
  expect(g.googleWarnHidden).toBe(false);    // restauré en mode Gemini
  expect(g.faqGoogleHidden).toBe(false);
  expect(g.hero).toContain('Gemini');
});

// ---------- n°162 : libellés UI dynamiques selon le fournisseur ----------
test('v6.1.2 n°162 — syncProvLabels612 : NVIDIA => « NVIDIA NIM », Gemini => « Gemini », local => « IA locale »', async ({ page }) => {
  await setProv(page, 'nvidia');
  const nvidia = await page.evaluate(() => ({
    idx: document.getElementById('indexpanel-title612').textContent,
    note: document.getElementById('indexpanel-note612').textContent,
    nexus: document.getElementById('nexus-suggest').textContent,
    brief: document.getElementById('brief510').textContent,
    fiche: document.getElementById('fiche-generate531').textContent,
    guide: document.getElementById('g520-key-label').textContent,
    banner: document.getElementById('key-banner').textContent,
    probe: document.getElementById('gem-probe-result439').textContent,
    gfb: document.getElementById('gfb-label612').textContent,
    gh: document.querySelector('#gem-health439 summary').textContent
  }));
  expect(nvidia.idx).toContain('NVIDIA NIM');
  expect(nvidia.idx).not.toContain('Gemini');
  expect(nvidia.nexus).toBe('Proposer des pistes avec NVIDIA NIM');
  expect(nvidia.brief).toContain('NVIDIA NIM');
  expect(nvidia.fiche).toContain('NVIDIA NIM');
  expect(nvidia.guide).toContain('NVIDIA NIM');
  expect(nvidia.banner).toContain('NVIDIA');
  expect(nvidia.banner).not.toContain('Gemini');
  expect(nvidia.probe).toContain('NVIDIA NIM');
  expect(nvidia.note).not.toContain('Gemini');
  expect(nvidia.gfb).toContain('NVIDIA NIM');
  expect(nvidia.gh).toBe('État des modèles NVIDIA NIM');

  await setProv(page, 'gemini');
  const gem = await page.evaluate(() => ({
    idx: document.getElementById('indexpanel-title612').textContent,
    brief: document.getElementById('brief510').textContent,
    banner: document.getElementById('key-banner').textContent,
    gh: document.querySelector('#gem-health439 summary').textContent
  }));
  expect(gem.idx).toContain('Gemini');
  expect(gem.brief).toContain('Gemini');
  expect(gem.banner).toContain('Clé API Gemini absente'); // inchangé pour le test n°102
  expect(gem.gh).toBe('État des modèles Gemini');

  await setProv(page, 'local');
  const loc = await page.evaluate(() => ({
    idx: document.getElementById('indexpanel-title612').textContent,
    brief: document.getElementById('brief510').textContent,
    hero: document.getElementById('hero-prov612').textContent
  }));
  expect(loc.idx).toContain('IA locale');
  expect(loc.brief).toContain('IA locale');
  expect(loc.brief).not.toContain('Gemini');
  expect(loc.hero).toContain('IA 100 % locale');
  await setProv(page, 'gemini');
});

// ---------- n°163 : indice relais uniquement en cas d'erreur réseau ET fournisseur NVIDIA ----------
test('v6.1.2 n°163 — netErrHint612 : « nvidia-relay.py / 127.0.0.1:8787 » seulement si prov=nvidia', async ({ page }) => {
  await setProv(page, 'nvidia');
  const hNvidia = await page.evaluate(() => window.netErrHint612());
  expect(hNvidia).toContain('nvidia-relay.py');
  expect(hNvidia).toContain('127.0.0.1:8787');
  expect(hNvidia).toContain('CORS');
  await setProv(page, 'gemini');
  expect(await page.evaluate(() => window.netErrHint612())).toBe('');
  await setProv(page, 'custom');
  expect(await page.evaluate(() => window.netErrHint612())).toBe('');
  await setProv(page, 'gemini');
});

// ---------- n°164 : relais CORS local E2E — preflight + POST forwardé (Authorization), contenu non journalisé ----------
test('v6.1.2 n°164 — tools/nvidia-relay.py : OPTIONS 204, POST /v1/chat/completions forwardé vers l’amont avec Authorization, stderr sans contenu', async ({ page }) => {
  test.setTimeout(90000);
  const UP_PORT = 8790, RELAY_PORT = 8791;
  const seen = [];
  const upstream = http.createServer((req, res) => {
    let body = '';
    req.on('data', c => { body += c; });
    req.on('end', () => {
      seen.push({ method: req.method, path: req.url, auth: req.headers.authorization || null, body });
      const data = req.method === 'GET'
        ? JSON.stringify({ object: 'list', data: [{ id: 'nvidia/nemotron-3.5-lightning-30b-a3b', object: 'model' }] })
        : JSON.stringify({ choices: [{ message: { role: 'assistant', content: 'OK' } }] });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(data);
    });
  });
  await new Promise(r => upstream.listen(UP_PORT, '127.0.0.1', r));

  const relayLog = [];
  const relay = spawn('python3', [path.join(root, 'tools', 'nvidia-relay.py')], {
    env: { ...process.env, PORT: String(RELAY_PORT), NVIDIA_UPSTREAM: 'http://127.0.0.1:' + UP_PORT }
  });
  relay.stderr.on('data', d => relayLog.push(String(d)));
  relay.stdout.on('data', d => relayLog.push(String(d)));
  try {
    let up = false;
    for (let i = 0; i < 40 && !up; i++) {
      try {
        // simple requête : si le relais répond 204, il est vivant (le navigateur bloque sinon, fetch lève)
        const r = await page.evaluate(async (port) => {
          const res = await fetch('http://127.0.0.1:' + port + '/v1/models', { method: 'OPTIONS' });
          return { status: res.status };
        }, RELAY_PORT);
        up = (r.status === 204);
      } catch (e) { await page.waitForTimeout(250); }
    }
    expect(up).toBe(true);

    // POST avec Authorization : le navigateur fait un VRAI preflight OPTIONS (relais -> 204 + ACAO) puis le POST.
    // Si le CORS échouait, fetch lèverait TypeError : recevoir 200 + le JSON prouve que tout passe.
    const r = await page.evaluate(async (port) => {
      const res = await fetch('http://127.0.0.1:' + port + '/v1/chat/completions', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer nvapi-FICTIF-TEST', 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'nvidia/nemotron-3.5-lightning-30b-a3b', messages: [{ role: 'user', content: 'Réponds OK' }] })
      });
      const json = await res.json();
      const models = await (await fetch('http://127.0.0.1:' + port + '/v1/models', { headers: { 'Authorization': 'Bearer nvapi-FICTIF-TEST' } })).json();
      return { status: res.status, content: json.choices[0].message.content, models: models.data.map(m => m.id) };
    }, RELAY_PORT);

    expect(r.status).toBe(200); // réponse lisible par le navigateur = CORS OK (sinon fetch aurait levé)
    expect(r.content).toBe('OK');
    expect(r.models).toContain('nvidia/nemotron-3.5-lightning-30b-a3b');

    const post = seen.find(x => x.method === 'POST' && x.path === '/v1/chat/completions');
    expect(post).toBeTruthy();
    expect(post.auth).toBe('Bearer nvapi-FICTIF-TEST');
    expect(post.body).toContain('Réponds OK');

    const log = relayLog.join('');
    expect(log).toContain('[relay] POST /v1/chat/completions');
    expect(log).not.toContain('Réponds OK');
    expect(log).not.toContain('nvapi-FICTIF-TEST');
  } finally {
    relay.kill('SIGTERM');
    upstream.close();
  }
});
