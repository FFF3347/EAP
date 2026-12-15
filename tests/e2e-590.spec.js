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

// n°98 : nettoyage code mort — #quickanalyse/#quickstop supprimés, #stop/#all/quality-toggle intacts
test('v5.9.0 n°98 — code mort supprimé : quickanalyse/quickstop absents, stop/all/quality-toggle présents', async ({ page }) => {
  const r = await page.evaluate(() => ({
    quickanalyse: !!document.getElementById('quickanalyse'),
    quickstop: !!document.getElementById('quickstop'),
    stop: !!document.getElementById('stop'),
    all: !!document.getElementById('all'),
    quality: !!document.getElementById('quality-toggle'),
    qualityInToolbar: !!(document.getElementById('quality-toggle') && document.getElementById('quality-toggle').closest('.toolbar-extra')),
    ver: typeof APP_VERSION !== 'undefined' ? APP_VERSION : window.APP_VERSION,
  }));
  console.log('CLEAN590', JSON.stringify(r));
  expect(r.quickanalyse).toBe(false);
  expect(r.quickstop).toBe(false);
  expect(r.stop).toBe(true);
  expect(r.all).toBe(true);
  expect(r.quality).toBe(true);
  expect(r.qualityInToolbar).toBe(true);
  expect(r.ver).toMatch(/^\d+\.\d+\.\d+$/); // version courante (x.y.z, agnostique)
});

// n°99 : pré-test WebGPU — si le pré-test échoue, aucun téléchargement de poids (CreateMLCEngine jamais appelé) et message ciblé
test('v5.9.0 n°99 — pré-test WebGPU : échec => CreateMLCEngine non appelé, lstat ciblé « Invalid ShaderModule »', async ({ page }) => {
  test.setTimeout(120000);
  await page.evaluate(() => {
    // simule un poste avec WebGPU présent (le handler s'arrête sinon avant le pré-test)
    try { Object.defineProperty(navigator, 'gpu', { value: { requestAdapter: async () => ({}) }, configurable: true }); } catch (e) {}
    const p = document.getElementById('prov'); if (p) p.value = 'local';
    if (typeof setProv === 'function') setProv();
    window.__engineCalled = false;
    window.importWebLLM570 = async () => ({ CreateMLCEngine: async () => { window.__engineCalled = true; throw new Error('ne doit pas arriver'); } });
    window.webgpuPreflight590 = async () => ({ ok: false, msg: 'le pilote rejette les shaders de calcul (Invalid ShaderModule) — test' });
    window.gpuAgeWarning582 = window.gpuAgeWarning582 || (() => '');
  });
  await page.evaluate(() => document.getElementById('lload').click());
  await page.waitForTimeout(1200);
  const r = await page.evaluate(() => ({
    stat: document.getElementById('lstat').textContent,
    engineCalled: window.__engineCalled,
    preFn: typeof window.webgpuPreflight590,
  }));
  console.log('PRE590', JSON.stringify(r));
  expect(r.preFn).toBe('function');
  expect(r.engineCalled).toBe(false);          // aucun poids téléchargé
  expect(r.stat).toContain('Invalid ShaderModule');
  expect(r.stat).toContain('Gemini');          // message ciblé v5.8.2
});

// n°100 : relevé commun — réponse tronquée (MAX_TOKENS) => lot scindé en 2, note explicite, tous les segments finissent validés
test('v5.9.0 n°100 — relevé commun : MAX_TOKENS => scission du lot + note « scindé », 6/6 segments validés à la fin', async ({ page }) => {
  test.setTimeout(240000);
  await page.evaluate(() => {
    const p = document.getElementById('prov'); if (p) p.value = 'gemini';
    const k = document.getElementById('key'); if (k) k.value = 'AIza' + 'FAKEKEY590000000000000';
    const pa = document.getElementById('pause'); if (pa) pa.value = '0';
    window.ensureGeminiModel = async () => 'modele-fictif';
    window.__notes = [];
    window.geminiRoutingNotice = (m) => { window.__notes.push(String(m)); };
    let evCalls = 0; window.__evCalls = () => evCalls;
    window.geminiWithRetries = async (body, onText, job) => {
      if (job === 'evidence') {
        evCalls++;
        const text = body.contents[0].parts[0].text;
        const slots = [...text.matchAll(/SEGMENT S(\d+)/g)].map(m => +m[1]);
        const truncated = evCalls <= 2; // simule une troncature sur les 2 premiers appels
        const use = truncated ? slots.slice(0, Math.max(1, Math.ceil(slots.length / 2))) : slots;
        const arr = use.map(s => ({ segment: 'S' + s, facts: ['Fait fictif [S' + s + ':L1]'] }));
        return { text: JSON.stringify(arr), fin: truncated ? 'MAX_TOKENS' : 'STOP', model: 'm' };
      }
      return { text: 'Chapitre fictif - point [D1:L1]', fin: 'STOP', model: 'm' };
    };
    // 6 documents fictifs -> 6 segments -> lots de 4 puis 2 (v5.9.0 : pack >= 4)
    for (let d = 0; d < 6; d++) {
      const lines = [];
      for (let i = 1; i <= 40; i++) lines.push('Doc ' + d + ' ligne ' + i + ' EA 2025 fictif.');
      window.addDoc('EA202' + (d + 1) + '.txt', lines.join('\n'));
    }
    if (window.refresh) window.refresh();
  });
  await page.waitForTimeout(400);
  await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('analyser'); window.runAll(false); });
  await page.waitForFunction(() => (typeof busy !== 'undefined' && busy === false && (typeof batchRunning === 'undefined' || batchRunning === false)), null, { timeout: 180000 });
  const r = await page.evaluate(() => ({
    evCalls: window.__evCalls(),
    notes: window.__notes.filter(m => /scind|MAX_TOKENS|segments valid/.test(m)).slice(0, 12),
    gaps: (typeof deepStats !== 'undefined' ? deepStats.gaps : null),
    segs: typeof deepStats !== 'undefined' ? deepStats.segments : null,
  }));
  console.log('EVID590', JSON.stringify(r, null, 1));
  expect(r.segs).toBe(6);
  expect(r.evCalls).toBeGreaterThanOrEqual(4);          // 2 lots initiaux + scissions
  expect(r.notes.some(m => m.includes('scindé'))).toBe(true); // note explicite de scission
  expect(r.notes.some(m => m.includes('MAX_TOKENS'))).toBe(true);
  expect((r.gaps || []).length).toBe(0);                    // tout a été validé à la fin
});

// n°101 : pré-test WebGPU exposé et typé (sans plantage en headless), version 5.9.0
test('v5.9.0 n°101 — webgpuPreflight590 exposé, renvoie {ok:boolean}, APP_VERSION 5.9.0', async ({ page }) => {
  const r = await page.evaluate(async () => {
    const out = { fn: typeof window.webgpuPreflight590 };
    try { const p = await window.webgpuPreflight590(); out.okType = typeof p.ok; out.hasMsg = 'msg' in p; } catch (e) { out.err = String(e); }
    out.ver = typeof APP_VERSION !== 'undefined' ? APP_VERSION : window.APP_VERSION;
    return out;
  });
  console.log('PRE590b', JSON.stringify(r));
  expect(r.fn).toBe('function');
  expect(r.okType).toBe('boolean');
  expect(r.ver).toMatch(/^\d+\.\d+\.\d+$/); // version courante (x.y.z, agnostique)
});
