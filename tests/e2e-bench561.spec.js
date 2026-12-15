const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const os = require('os');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;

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
  const offsets = [0];
  for (let i = 1; i <= 5; i++) { offsets[i] = Buffer.byteLength(pdf, 'latin1'); pdf += i + ' 0 obj\n' + objs[i] + '\nendobj\n'; }
  const xrefPos = Buffer.byteLength(pdf, 'latin1');
  pdf += 'xref\n0 6\n0000000000 65535 f \n';
  for (let i = 1; i <= 5; i++) pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  pdf += 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF';
  return Buffer.from(pdf, 'latin1');
}

const INIT = () => {
  try {
    localStorage.setItem('eap-assistant420', 'false');
    localStorage.setItem('eap-welcome420', 'true');
    localStorage.setItem('eap_adv439', '1');
    localStorage.setItem('eap_adv520', '1');
    window.__perfSim531 = 1;
  } catch (e) {}
};

async function stub561(page, delayMs) {
  await page.evaluate((delay) => {
    const p = document.getElementById('prov'); if (p) p.value = 'gemini';
    const k = document.getElementById('key'); if (k) k.value = 'AIza'+'FAKEKEY0000000000000000';
    const pa = document.getElementById('pause'); if (pa) pa.value = '0';
    window.__perfSim531 = 1;
    window.__calls = 0; window.__model = 0; window.__idx = 0; window.__ev = 0; window.__chap = 0; window.__fiche = 0; window.__nexus = 0; window.__ask = 0; window.__pdfParses = 0;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const NL = String.fromCharCode(10);
    const oReadPdf = window.readPdf;
    window.readPdf = function (...a) { window.__pdfParses++; return oReadPdf.apply(this, a); };
    const oAsk = window.ask;
    window.ask = function (...a) { window.__ask++; return oAsk.apply(this, a); };
    window.ensureGeminiModel = async () => { window.__model++; return 'modele-fictif'; };
    window.geminiWithRetries = async (body, onText, job) => {
      window.__calls++;
      const s = JSON.stringify(body || {});
      if (job === 'evidence') { window.__ev++; await sleep(delay); return { text: JSON.stringify([{ segment: 'S1', facts: ['Fait fictif [S1:L1]'] }]), fin: 'STOP', model: 'm' }; }
      if (s.indexOf('pistes') >= 0 && s.indexOf('scenarios') >= 0) { window.__nexus++; await sleep(delay); return { text: '{"scenarios":[]}', fin: 'STOP', model: 'm' }; }
      if (s.indexOf('fiche A4') >= 0) {
        window.__fiche++; await sleep(delay);
        return { text: JSON.stringify({ position: 'Poste fictif [D1:L1]', results: ['R [D1:L2]'], career: ['P [D1:L3]'], actions: ['A [D1:L4]'], checks: ['C [D1:L5]'] }), fin: 'STOP', model: 'm' };
      }
      window.__chap++; await sleep(delay);
      return { text: ['Bilan fictif : constat documenté et sourcé pour le bench 561.', 'Analyse détaillée de la période avec citations [D1:L1].', '| Objectif X | 2025 | 100 | Cible 10 | Résultat 9 |', 'Compétence observée : communication, étayée par [D1:L2].', '- point retenu [D1:L1]', '- second point [D1:L3]', 'Conclusion provisoire avec éléments à vérifier [D1:L4].'].join(NL), fin: 'STOP', model: 'm' };
    };
    window.routeGemini = async (job) => { window.__calls++; if (job === 'index') window.__idx++; await sleep(delay); return { result: { text: '[]', fin: 'STOP' } }; };
    try { if (window.refresh) refresh(); } catch (e) {}
  }, delayMs || 10);
}

async function import10Pdf561(page, tag) {
  await page.locator('.tabs [data-tab="dossier"]').click();
  const files = [];
  for (let y = 2016; y <= 2025; y++) {
    const f = path.join(os.tmpdir(), 'eap561b-' + tag + '-EA-' + y + '.pdf');
    fs.writeFileSync(f, makePdf([
      'EA ' + y + ' - Entretien annuel fictif bench561',
      'Date de l entretien : 12/03/' + y,
      'Poste : fixture 561b. Realisations : projet ' + y + ' documente.',
      'Objectifs ' + y + ' : cible 10, resultat 9 mesure.',
      'Formation ' + y + ' : atelier suivi.'
    ]));
    files.push(f);
  }
  await page.setInputFiles('#dfile', files);
  await expect(page.locator('#docs li')).toHaveCount(10);
}

async function index561(page, expectDocs) {
  await page.evaluate(() => { window.__idx = 0; });
  await page.waitForFunction(() => { const b = document.getElementById('buildindex'); return b && !b.disabled; }, null, { timeout: 30000 });
  await page.evaluate(() => document.getElementById('buildindex').click());
  await page.waitForFunction((n) => {
    const t = document.getElementById('indexstat').textContent;
    return !indexing && t.indexOf(n + '/' + n) >= 0;
  }, expectDocs, { timeout: 120000 });
  return page.evaluate(() => window.__idx);
}

async function waitRunDone561(page) {
  const t0 = Date.now();
  for (;;) {
    const st = await page.evaluate(() => ({ busy: typeof busy !== 'undefined' ? busy : null, batch: typeof batchRunning !== 'undefined' ? batchRunning : null, runS: typeof runStarting560 !== 'undefined' ? runStarting560 : null }));
    if (st.busy === false && st.batch === false && !st.runS) return;
    if (Date.now() - t0 > 240000) throw new Error('timeout run561');
    await page.waitForTimeout(150);
  }
}

async function setKey561(page) {
  await page.evaluate(() => {
    const el = document.getElementById('key');
    el.value = 'AIza'+'FAKEKEY0000000000000000';
    el.dispatchEvent(new Event('input', { bubbles: true })); // -> sessionStorage (persiste au rechargement)
    el.dispatchEvent(new Event('change', { bubbles: true }));  // -> loadModels en direct
  });
}

// BENCH561 : comparaison v5.6.0 -> v5.6.1 sur les scénarios B (relance) et C (réouverture navigateur, profil persistant)
test('BENCH561 — B relance + C réouverture : 0 index, 0 parse, 0 chapitre, 0 fiche, liste des modèles en cache (1 appel direct par profil)', async ({ browser }) => {
  test.setTimeout(600000);
  const { chromium } = require('@playwright/test');
  const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'eap561-prof-'));
  let modelsCalls = 0, genCalls = 0;
  const MODELS_BODY = JSON.stringify({ models: [
    { name: 'models/gemini-2.5-flash', supportedGenerationMethods: ['generateContent'] },
    { name: 'models/gemini-2.5-flash-lite', supportedGenerationMethods: ['generateContent'] }
  ] });
  const armRoutes = (page) => {
    page.route('**://generativelanguage.googleapis.com/**', r => { genCalls++; r.abort(); });
    page.route('**://generativelanguage.googleapis.com/v1beta/models**', r => { modelsCalls++; r.fulfill({ status: 200, contentType: 'application/json', body: MODELS_BODY }); });
  };

  // ---- session 1 : import + index + run standard (référence « frais ») ----
  let ctx = await chromium.launchPersistentContext(userDir, { headless: true, timeout: 90000 });
  await ctx.addInitScript(INIT);
  let page = await ctx.newPage();
  page.on('dialog', d => d.accept());
  armRoutes(page);
  await page.goto('http://127.0.0.1:8123' + appUrl);
  await setKey561(page);
  await page.waitForFunction(() => typeof verifiedGeminiModels !== 'undefined' && verifiedGeminiModels.length === 2, null, { timeout: 30000 });
  // « Mémoriser la clé » -> la clé passe en localStorage (profil persistant) : la réouverture la restaure
  await page.evaluate(() => {
    localStorage.setItem('eap_key_mem', '1');
    localStorage.setItem('eap_key', 'AIza'+'FAKEKEY0000000000000000');
    const kr = document.getElementById('key-remember'); if (kr) kr.checked = true;
  });
  expect(modelsCalls).toBe(1); // 1er chargement en direct, puis écriture du cache local
  await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 60000 });
  await stub561(page, 5);
  await import10Pdf561(page, 'B');
  const idxA = await index561(page, 10);
  await page.evaluate(() => { window.setMode551('standard'); window.runAll(false); });
  await waitRunDone561(page);
  const runA = await page.evaluate(() => ({ idx: window.__idx, ev: window.__ev, chap: window.__chap, fiche: window.__fiche, nexus: window.__nexus, calls: window.__calls, pdfParses: window.__pdfParses, perf: window.__perf561 }));
  console.log('BENCH561 A frais-standard = ' + JSON.stringify({ modelsCalls, idx: idxA, ...runA }));
  expect(idxA).toBe(10);
  expect(runA.chap).toBe(5);
  expect(runA.fiche).toBe(1);

  // ---- scénario B : rechargement de la page (même profil) ----
  await page.reload();
  await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 60000 });
  await page.waitForFunction(() => window.__perf561 && window.__perf561.modelsCacheHit >= 1, null, { timeout: 30000 });
  const modelsAfterReload = modelsCalls;
  await page.waitForFunction(() => document.querySelectorAll('#docs li').length === 10, null, { timeout: 30000 });
  await stub561(page, 5);
  const idxB = await index561(page, 10);
  await page.evaluate(() => { window.setMode551('standard'); window.runAll(true); });
  await waitRunDone561(page);
  const runB = await page.evaluate(() => ({ idx: window.__idx, ev: window.__ev, chap: window.__chap, fiche: window.__fiche, calls: window.__calls, pdfParses: window.__pdfParses, perf: window.__perf561 }));
  console.log('BENCH561 B relance = ' + JSON.stringify({ modelsCalls, modelsAfterReload, idx: idxB, ...runB }));
  expect(modelsCalls).toBe(1);      // v5.6.1 : la liste des modèles vient du cache local -> 0 appel réseau
  expect(idxB).toBe(0);
  expect(runB.pdfParses).toBe(0);
  expect(runB.chap).toBe(0);
  expect(runB.fiche).toBe(0);      // brouillon valide -> pas de régénération
  await ctx.close();

  // ---- scénario C : fermeture + réouverture du navigateur (profil persistant) ----
  ctx = await chromium.launchPersistentContext(userDir, { headless: true, timeout: 90000 });
  await ctx.addInitScript(INIT);
  page = await ctx.newPage();
  page.on('dialog', d => d.accept());
  armRoutes(page);
  await page.goto('http://127.0.0.1:8123' + appUrl);
  // la clé est restaurée (sessionStorage du profil) -> démarrage : loadModels() servi par le cache local
  await page.waitForFunction(() => window.__perf561 && window.__perf561.modelsCacheHit >= 1, null, { timeout: 30000 });
  const modelsAfterReopen = modelsCalls;
  await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 60000 });
  await page.waitForFunction(() => document.querySelectorAll('#docs li').length === 10, null, { timeout: 30000 });
  await stub561(page, 5);
  const idxC = await index561(page, 10);
  // brouillon vidé -> la fiche doit revenir du cache L3 (0 appel)
  await page.evaluate(() => { localStorage.removeItem('moulinette-eap-v410-drafts'); });
  await page.evaluate(() => { window.setMode551('standard'); window.runAll(true); });
  await waitRunDone561(page);
  const runC = await page.evaluate(() => ({ idx: window.__idx, ev: window.__ev, chap: window.__chap, fiche: window.__fiche, calls: window.__calls, pdfParses: window.__pdfParses, perf: window.__perf561 }));
  console.log('BENCH561 C reouverture = ' + JSON.stringify({ modelsCalls, modelsAfterReopen, idx: idxC, ...runC }));
  expect(modelsCalls).toBe(1);      // toujours 1 : profil neuf mais cache local déjà écrit -> 0 appel au 1er démarrage
  expect(modelsAfterReopen).toBe(1);
  expect(idxC).toBe(0);
  expect(runC.pdfParses).toBe(0);
  expect(runC.chap).toBe(0);
  expect(runC.fiche).toBe(0);       // fiche restaurée du cache L3 (brouillon vidé) — 0 appel
  expect(runC.perf.ficheCacheHit).toBeGreaterThanOrEqual(1);
  await ctx.close();

  expect(genCalls).toBe(0); // aucune requête generateContent réelle
});
