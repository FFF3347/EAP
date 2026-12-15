const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const os = require('os');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;

// PDF fictif minimal mais valide (texte extractible, pas d'OCR) — même générateur que les benchs précédents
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

test.beforeEach(async ({ page }) => {
  await page.addInitScript(INIT);
  page.on('dialog', d => d.accept());
  await page.goto(appUrl);
});

// API simulée + compteurs (mêmes compteurs que e2e-560)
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
      return { text: ['Bilan fictif : constat documenté et sourcé pour le test 561.', 'Analyse détaillée de la période avec citations [D1:L1].', '| Objectif X | 2025 | 100 | Cible 10 | Résultat 9 |', 'Compétence observée : communication, étayée par [D1:L2].', '- point retenu [D1:L1]', '- second point [D1:L3]', 'Conclusion provisoire avec éléments à vérifier [D1:L4].'].join(NL), fin: 'STOP', model: 'm' };
    };
    window.routeGemini = async (job) => { window.__calls++; if (job === 'index') window.__idx++; await sleep(delay); return { result: { text: '[]', fin: 'STOP' } }; };
    try { if (window.refresh) refresh(); } catch (e) {}
  }, delayMs || 10);
}

async function import10Pdf561(page, tag, marker) {
  await page.locator('.tabs [data-tab="dossier"]').click();
  const files = [];
  for (let y = 2016; y <= 2025; y++) {
    const f = path.join(os.tmpdir(), 'eap561-' + tag + '-EA-' + y + '.pdf');
    fs.writeFileSync(f, makePdf([
      'EA ' + y + ' - Entretien annuel fictif ' + (marker || ''),
      'Date de l entretien : 12/03/' + y,
      'Poste : fixture 561. Realisations : projet ' + y + ' documente.',
      y === 2016 ? 'Fait ancien 2016 : incident documente et resolu, a conserver dans la synthese.' : 'Objectifs ' + y + ' : cible 10, resultat 9 mesure.',
      y === 2020 ? 'Contradiction : prime 2020 declaree dans le bilan mais absente du releve de paie (A VERIFIER).' : 'Formation ' + y + ' : atelier suivi.'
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
  return page.evaluate(() => ({ idx: window.__idx }));
}

async function waitRunDone561(page, timeoutMs) {
  const t0 = Date.now();
  for (;;) {
    const st = await page.evaluate(() => ({ busy: typeof busy !== 'undefined' ? busy : null, batch: typeof batchRunning !== 'undefined' ? batchRunning : null, runS: typeof runStarting560 !== 'undefined' ? runStarting560 : null }));
    if (st.busy === false && st.batch === false && !st.runS) return;
    if (Date.now() - t0 > (timeoutMs || 240000)) throw new Error('waitRunDone561 timeout');
    await page.waitForTimeout(150);
  }
}

async function runMode561(page, mode, resume) {
  await page.evaluate((m) => { window.setMode551(m); }, mode);
  await page.evaluate((r) => { window.runAll(r); }, !!resume);
  await waitRunDone561(page);
}

const FICHE_FIELDS = ['position', 'results', 'career', 'actions', 'checks'];

async function ficheKeys561(page) { // nombre de clés eap-fiche-v1-* dans le store records (base INDEX_DB de l'app)
  return page.evaluate(async () => {
    const db = await new Promise((res, rej) => { const r = indexedDB.open(INDEX_DB); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    const keys = await new Promise((res, rej) => { const tx = db.transaction('records').objectStore('records').getAllKeys(); tx.onsuccess = () => res(tx.result); tx.onerror = () => rej(tx.error); });
    return keys.filter(k => String(k).indexOf('eap-fiche-v1-') === 0).length;
  });
}

// ---------- n°65 : cache local de la liste des modèles Gemini (TTL 1 h, empreinte des clés, ↻ en direct) ----------
test('v5.6.1 n°65 — liste des modèles : 1 seul appel en direct, puis cache local au rechargement (TTL 1 h), bouton ↻ force le direct, aucune clé en clair', async ({ page }) => {
  test.setTimeout(300000);
  let modelsCalls = 0, genCalls = 0;
  const MODELS_BODY = JSON.stringify({ models: [
    { name: 'models/gemini-2.5-flash', supportedGenerationMethods: ['generateContent'] },
    { name: 'models/gemini-2.5-flash-lite', supportedGenerationMethods: ['generateContent'] }
  ] });
  await page.route('**://generativelanguage.googleapis.com/**', r => { genCalls++; r.abort(); }); // attrape-tout d'abord
  await page.route('**://generativelanguage.googleapis.com/v1beta/models**', r => { modelsCalls++; r.fulfill({ status: 200, contentType: 'application/json', body: MODELS_BODY }); }); // plus spécifique ensuite = prioritaire
  const KEY = 'AIza'+'FAKEKEY0000000000000000';

  // saisie de la clé (événement change -> loadModels en direct, 1er appel)
  await page.evaluate((k) => {
    const el = document.getElementById('key');
    el.value = k;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, KEY);
  await page.waitForFunction(() => typeof verifiedGeminiModels !== 'undefined' && verifiedGeminiModels.length === 2, null, { timeout: 30000 });
  expect(modelsCalls).toBe(1);
  const cache1 = await page.evaluate(() => localStorage.getItem('eap_models561'));
  expect(cache1).toBeTruthy();
  const parsed = JSON.parse(cache1);
  expect(parsed.ids.length).toBe(2);
  expect(parsed.at).toBeGreaterThan(0);
  expect(cache1.includes(KEY)).toBe(false); // jamais de clé API en clair dans le cache
  expect(cache1.includes('AIza')).toBe(false);

  // rechargement : la clé est en sessionStorage -> démarrage avec liste en cache -> 0 appel réseau supplémentaire
  await page.reload();
  await page.waitForFunction(() => window.__perf561 && window.__perf561.modelsCacheHit >= 1, null, { timeout: 30000 });
  expect(modelsCalls).toBe(1); // toujours 1 : le rechargement a réutilisé le cache local
  const gmstat = await page.evaluate(() => document.getElementById('gmstat').textContent);
  expect(gmstat).toContain('cache local');

  // bouton ↻ (actualiser) -> chargement EN DIRECT malgré le cache
  await page.evaluate(() => document.getElementById('grefresh').click());
  await page.waitForFunction((n) => window.__perf561.modelsLive >= n, 1, { timeout: 30000 });
  expect(modelsCalls).toBe(2);

  // TTL expiré (at > 1 h) -> rechargement = appel en direct
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('eap_models561') || '{}');
    s.at = Date.now() - 3700000;
    localStorage.setItem('eap_models561', JSON.stringify(s));
  });
  await page.reload();
  await page.waitForFunction(() => window.__perf561 && window.__perf561.modelsLive >= 1, null, { timeout: 30000 }); // page neuve : compteur remis à 0, 1 chargement direct (cache périmé)
  expect(modelsCalls).toBe(3);

  // changement de clé -> empreinte différente -> cache invalidé (purge + rechargement direct)
  await page.evaluate((k) => {
    const el = document.getElementById('key');
    el.value = k;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, 'AIzaAUTREFAKEKEY00000000000000');
  await page.waitForFunction((n) => window.__perf561 && window.__perf561.modelsLive >= n, 2, { timeout: 30000 }); // page rechargée (TTL) : 1 live au reload + 1 live au changement de clé = 2
  expect(modelsCalls).toBe(4);
  const cache2 = await page.evaluate(() => localStorage.getItem('eap_models561') || '');
  expect(cache2.includes(KEY)).toBe(false);
  expect(cache2.includes('AIzaAUTRE')).toBe(false);

  expect(genCalls).toBe(0); // aucune requête generateContent pendant ce test
});

// ---------- n°66/67/68 : fiche A4 — cache L3 (0 appel au relancement), régénération si dossier modifié, bouton manuel en direct ----------
test('v5.6.1 n°66-68 — fiche A4 : cache L3 (relance sans brouillon = 0 appel), dossier modifié = 1 appel, bouton manuel = toujours en direct', async ({ page }) => {
  test.setTimeout(600000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message.slice(0, 160)));
  let net = 0;
  await page.route('**://generativelanguage.googleapis.com/**', r => { net++; r.abort(); });
  await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 60000 });
  await stub561(page, 5);
  await import10Pdf561(page, 'F', 'collab-A');
  const a = await index561(page, 10);
  expect(a.idx).toBe(10);

  // 1er lancement standard : fiche générée (1 appel) et mise en cache L3
  await runMode561(page, 'standard', false);
  let fiche = await page.evaluate(() => window.__fiche);
  console.log('BENCH561 run1-standard = ' + JSON.stringify(await page.evaluate(() => ({ fiche: window.__fiche, chap: window.__chap, ev: window.__ev, idx: window.__idx, calls: window.__calls }))));
  expect(fiche).toBe(1);
  const ficheKeyCount1 = await ficheKeys561(page);
  expect(ficheKeyCount1).toBe(1); // entrée de cache L3 écrite

  // brouillon vidé (l'utilisateur a tout effacé) -> relance : la fiche revient DU CACHE, 0 appel
  await page.evaluate(() => { localStorage.removeItem('moulinette-eap-v410-drafts'); window.__fiche = 0; });
  await runMode561(page, 'standard', true);
  fiche = await page.evaluate(() => window.__fiche);
  const hit = await page.evaluate(() => window.__perf561.ficheCacheHit);
  const status = await page.evaluate(() => document.getElementById('summary-status').textContent);
  const filled = await page.evaluate((fields) => fields.filter(id => { const el = document.getElementById('summary-' + id); return el && el.value.trim(); }), FICHE_FIELDS);
  console.log('BENCH561 relance-sans-brouillon = ' + JSON.stringify({ fiche, hit, status: status.slice(0, 60), filled: filled.length }));
  expect(fiche).toBe(0);          // 0 appel Gemini pour la fiche
  expect(hit).toBeGreaterThanOrEqual(1);
  expect(status).toContain('cache local');
  expect(filled.length).toBeGreaterThanOrEqual(3); // fiche restaurée et complète

  // dossier modifié (ajout d'un 11e PDF + réindexation) -> nouvelle empreinte -> fiche régénérée (1 appel)
  const f11 = path.join(os.tmpdir(), 'eap561-F-EA-2026.pdf');
  fs.writeFileSync(f11, makePdf(['EA 2026 - Entretien annuel fictif (ajout 561)', 'Date de l entretien : 05/03/2026', 'Poste : fixture 561.', 'Objectifs 2026 : cible 30, resultat 29.']));
  await page.setInputFiles('#dfile', [f11]);
  await expect(page.locator('#docs li')).toHaveCount(11);
  const d = await index561(page, 11);
  expect(d.idx).toBe(1);
  await page.evaluate(() => { localStorage.removeItem('moulinette-eap-v410-drafts'); window.__fiche = 0; });
  await runMode561(page, 'standard', true);
  fiche = await page.evaluate(() => window.__fiche);
  console.log('BENCH561 dossier-modifie = ' + JSON.stringify({ fiche }));
  expect(fiche).toBe(1); // nouvelle fiche générée car empreinte du dossier changée

  // bouton manuel « Proposer la fiche avec Gemini » -> toujours un appel en direct, même avec le cache plein
  await page.evaluate(() => { window.__fiche = 0; });
  await page.evaluate(() => document.getElementById('summary-generate').click());
  await page.waitForFunction(() => window.__fiche >= 1, null, { timeout: 60000 });
  expect(await page.evaluate(() => window.__fiche)).toBe(1);

  expect(net).toBe(0);
  expect(errors).toEqual([]);
});

// ---------- n°69 : « Effacer de cet appareil » purge aussi le cache L3 de la fiche ----------
test('v5.6.1 n°69 — effacement de l’appareil : aucune clé eap-fiche-v1-* ne reste dans IndexedDB', async ({ page }) => {
  test.setTimeout(600000);
  let net = 0;
  await page.route('**://generativelanguage.googleapis.com/**', r => { net++; r.abort(); });
  await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 60000 });
  await stub561(page, 5);
  await import10Pdf561(page, 'G', 'collab-A');
  await index561(page, 10);
  await runMode561(page, 'express', false);
  expect(await page.evaluate(() => window.__fiche)).toBe(1);
  const before = await ficheKeys561(page);
  expect(before).toBe(1);

  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.locator('#docs-clear435').click(); // dialogue auto-accepté (beforeEach)
  await page.waitForFunction(() => /Dossier vid|Effacement incomplet/.test([...document.querySelectorAll('.toast, [class*=toast]')].map(e => e.textContent).join(' ')) || document.querySelector('#docs li') === null, null, { timeout: 60000 });
  await page.waitForTimeout(1000);
  const after = await ficheKeys561(page);
  console.log('BENCH561 effacement = ' + JSON.stringify({ ficheKeysAvant: before, ficheKeysApres: after }));
  expect(after).toBe(0); // cache L3 de la fiche purgé avec le dossier
  expect(net).toBe(0);
});
