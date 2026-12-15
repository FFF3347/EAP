const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const os = require('os');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;
const appFileUrl = 'file://' + path.join(root, appFile);

// PDF fictif minimal valide (texte extractible) — même générateur que e2e-560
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
  } catch (e) {}
};
const INIT_STRICT = () => {
  try {
    localStorage.setItem('eap-assistant420', 'false');
    localStorage.setItem('eap-welcome420', 'true');
    localStorage.setItem('eap_adv439', '1');
    localStorage.setItem('eap_adv520', '1');
    localStorage.setItem('eap_strict_offline571', '1');
  } catch (e) {}
};

function countGemini(page) {
  const c = { n: 0 };
  page.route('**://generativelanguage.googleapis.com/**', r => { c.n++; r.abort(); });
  page.route('**://api.github.com/**', r => { c.n++; r.abort(); });
  return c;
}

// ---------- n°75 : boot en file:// (double-clic) — l'app démarre, le sélecteur IA est VISIBLE, le mode local est sélectionnable ----------
test('v5.7.1 n°75 — file:// : démarrage OK, sélecteur de fournisseur visible (plus caché/autoritaire), case hors ligne strict présente', async ({ page }) => {
  test.setTimeout(120000);
  await page.addInitScript(INIT);
  const ext = [];
  page.on('request', r => { const u = r.url(); if (/^https?:\/\//.test(u) && !/^(https?):\/\/(localhost|127\.0\.0\.1)/.test(u)) ext.push(u); });
  await page.goto(appFileUrl);
  await page.waitForTimeout(1500);
  const boot = await page.evaluate(() => {
    const p = document.getElementById('prov');
    const label = document.querySelector('label[for="prov"]');
    const wrap = label ? label.parentElement : null;
    return {
      title: document.title,
      provVisible: !!p && p.style.display === '' && (!label || label.style.display === '') && (!wrap || !/display\s*:\s*none/.test(wrap.getAttribute('style') || '')),
      strict: !!document.getElementById('strict571'),
      offlineBtn: !!document.getElementById('offline-check571'),
    };
  });
  expect(boot.title).toContain('Assist’RH');
  expect(boot.provVisible).toBe(true);          // v5.7.0 masquait le sélecteur : régression corrigée
  expect(boot.strict).toBe(true);
  expect(boot.offlineBtn).toBe(true);
  // bascule en mode local via l'UI
  await page.evaluate(() => { const p = document.getElementById('prov'); p.value = 'local'; p.dispatchEvent(new Event('change', { bubbles: true })); });
  const loc = await page.evaluate(() => ({ loc: document.getElementById('loc').hidden, gem: document.getElementById('gem').hidden, persisted: localStorage.getItem('eap_prov571') }));
  expect(loc.loc).toBe(false);
  expect(loc.gem).toBe(true);
  expect(loc.persisted).toBe('local');
  // sur file:// sans lib/ : les seuls appels externes éventuellement vus sont des CDN de secours (jamais Gemini/GitHub sans action)
  expect(ext.filter(u => /generativelanguage|api\.github/.test(u)).length).toBe(0);
});

// ---------- n°76 : mode hors ligne strict — 0 appel Gemini (même catalogue des modèles) avec une clé mémorisée ----------
test('v5.7.1 n°76 — hors ligne strict : aucune requête Gemini/GitHub même avec clé saisie, routeGemini refuse explicitement', async ({ page }) => {
  test.setTimeout(120000);
  await page.addInitScript(INIT_STRICT);
  const net = countGemini(page);
  await page.goto(appUrl);
  await page.waitForTimeout(800);
  // saisir une clé (déclenche loadModels en temps normal) + clic sur ↻ (chargement direct)
  await page.evaluate(() => {
    const k = document.getElementById('key');
    k.value = 'AIza'+'FAKEKEY571000000000000000';
    k.dispatchEvent(new Event('input', { bubbles: true }));
    k.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.evaluate(() => { document.getElementById('grefresh').click(); });
  await page.waitForTimeout(2500);
  expect(net.n).toBe(0); // 0 appel vers generativelanguage.googleapis.com / api.github.com
  const gm = await page.evaluate(() => document.getElementById('gmstat').textContent);
  expect(gm).toMatch(/hors ligne strict/i);
  const err = await page.evaluate(async () => {
    try { await routeGemini('analysis', async () => ({ result: { text: 'x' } })); return 'APPELÉ'; }
    catch (e) { return e.message; }
  });
  expect(err).toMatch(/hors ligne strict/i);
  expect(err).not.toBe('APPELÉ');
  // la case est persistée et rechargée
  const persisted = await page.evaluate(() => ({ ls: localStorage.getItem('eap_strict_offline571'), cb: document.getElementById('strict571').checked }));
  expect(persisted.ls).toBe('1');
  expect(persisted.cb).toBe(true);
});

// ---------- n°77 : mode IA locale SANS clé Gemini — indexation 100 % locale, 0 appel cloud (plus de basculement silencieux) ----------
test('v5.7.1 n°77 — mode local sans clé : « Indexer » activé, indexation via le moteur local, 0 requête Gemini', async ({ page }) => {
  test.setTimeout(180000);
  await page.addInitScript(INIT);
  const net = countGemini(page);
  await page.goto(appUrl);
  await page.waitForTimeout(600);
  // moteur local stubbé (test simulé : pas de vrais poids WebLLM en CI)
  await page.evaluate(() => {
    const p = document.getElementById('prov'); p.value = 'local'; p.dispatchEvent(new Event('change', { bubbles: true }));
    engine = { chat: { completions: { create: async () => ({ choices: [{ message: { content: 'NOTE-LOCALE-571' } }] }) } } };
  });
  const f = path.join(os.tmpdir(), 'eap571-ea2026.pdf');
  fs.writeFileSync(f, makePdf(['EA 2026 fictif 571', 'Date de l entretien : 05/03/2026', 'Poste : fixture 571.', 'Objectifs 2026 : cible 30, resultat 29.', 'contact fictif : jean.dupont571@exemple.fr 0612345678']));
  await page.setInputFiles('#dfile', [f]);
  await page.waitForFunction(() => docs.length === 1, null, { timeout: 60000 });
  const btn = await page.evaluate(() => ({ disabled: document.getElementById('buildindex').disabled }));
  expect(btn.disabled).toBe(false); // v5.7.0 : désactivé sans clé Gemini même en mode local
  await page.evaluate(() => { document.getElementById('buildindex').click(); });
  await page.waitForFunction(() => docIndex.size === 1, null, { timeout: 60000 });
  const rec = await page.evaluate(() => { const d = docs[0]; const r = docIndex.get(d.id); return { provider: r.provider, model: r.model, note: (r.notes || [])[0] }; });
  expect(rec.provider).toBe('local');
  expect(rec.note).toContain('NOTE-LOCALE-571');
  expect(net.n).toBe(0); // aucun appel cloud : pas de basculement silencieux vers Gemini
});

// ---------- n°78 : C01 — avertissement + confirmation obligatoires avant envoi de PDF/images ; strict bloque ----------
test('v5.7.1 n°78 — lecture C01 : envoi désactivé tant que la case de confirmation n’est pas cochée ; mode strict bloque l’envoi', async ({ page }) => {
  test.setTimeout(180000);
  await page.addInitScript(INIT);
  await page.goto(appUrl);
  await page.waitForTimeout(600);
  await page.evaluate(() => {
    const k = document.getElementById('key'); k.value = 'AIza'+'FAKEKEY571000000000000000'; k.dispatchEvent(new Event('change', { bubbles: true }));
  });
  const f = path.join(os.tmpdir(), 'C01_carriere_2025_fictive.pdf');
  fs.writeFileSync(f, makePdf(['C01 fictive 2025', 'Tableau de carriere : GF 3 NR 12 au 01/01/2025', 'Mobilite : aucune', 'Formation prevue : bureautique avancee']));
  await page.setInputFiles('#dfile', [f]);
  await page.waitForFunction(() => docs.length === 1, null, { timeout: 60000 });
  await page.evaluate(() => { openC01Review435(); });
  await page.waitForSelector('dialog.c01-review435 [data-send]', { timeout: 15000 });
  const st1 = await page.evaluate(() => {
    const dlg = document.querySelector('dialog.c01-review435');
    return { sendDisabled: dlg.querySelector('[data-send]').disabled, ack: !!dlg.querySelector('[name=ack-c01]'), warn: dlg.textContent.includes('ne s’applique PAS') };
  });
  expect(st1.ack).toBe(true);
  expect(st1.warn).toBe(true);          // avertissement explicite avant transmission
  expect(st1.sendDisabled).toBe(true); // bouton désactivé sans confirmation
  await page.evaluate(() => { const a = document.querySelector('dialog.c01-review435 [name=ack-c01]'); a.checked = true; a.dispatchEvent(new Event('change', { bubbles: true })); });
  const st2 = await page.evaluate(() => document.querySelector('dialog.c01-review435 [data-send]').disabled);
  expect(st2).toBe(false);
  // mode strict : l'envoi est refusé avec un message explicite (aucun appel externe)
  await page.evaluate(() => { localStorage.setItem('eap_strict_offline571', '1'); document.querySelector('dialog.c01-review435 [data-send]').click(); });
  await page.waitForTimeout(400);
  const st3 = await page.evaluate(() => document.querySelector('dialog.c01-review435 [role=status]').textContent);
  expect(st3).toMatch(/hors ligne strict/i);
  await page.evaluate(() => { document.querySelector('dialog.c01-review435 [data-close]').click(); });
});

// ---------- n°79 : verdict « hors ligne » — jamais « opérationnel » sans prérequis ; case persistée ----------
test('v5.7.1 n°79 — offlineVerdict571 : ok seulement si tous les prérequis ; en CI (pas de lib/GPU) le diagnostic réel dit NON', async ({ page }) => {
  test.setTimeout(120000);
  await page.addInitScript(INIT);
  await page.goto(appUrl);
  await page.waitForTimeout(600);
  const v = await page.evaluate(() => ({
    allOk: offlineVerdict571({ isHttpLocal: true, gpu: true, libWebllm: true, libOcr: true, libPdf: true, modelCached: true }),
    none: offlineVerdict571({ isHttpLocal: false, gpu: false, libWebllm: false, libOcr: false, libPdf: false, modelCached: false }),
  }));
  expect(v.allOk.ok).toBe(true);
  expect(v.none.ok).toBe(false);
  expect(v.none.missing.length).toBeGreaterThanOrEqual(5);
  // diagnostic réel dans ce contexte (localhost, lib/ absent en CI, pas d'adaptateur GPU headless)
  await page.evaluate(() => { document.getElementById('offline-check571').click(); });
  await page.waitForFunction(() => (document.getElementById('offline-result571').textContent || '').length > 10, null, { timeout: 20000 });
  const txt = await page.evaluate(() => document.getElementById('offline-result571').textContent);
  expect(txt).toContain('NON hors ligne opérationnel');
  expect(txt).not.toContain('HORS LIGNE OPÉRATIONNEL');
  // bascule de la case → persistée
  await page.evaluate(() => { const c = document.getElementById('strict571'); c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); });
  expect(await page.evaluate(() => localStorage.getItem('eap_strict_offline571'))).toBe('1');
});

// ---------- n°80 : garde réseau — fetch externe bloquée et comptée en strict, same-origin OK ----------
test('v5.7.1 n°80 — garde réseau : en strict, fetch externe rejeté + compté, fetch local OK', async ({ page }) => {
  test.setTimeout(120000);
  await page.addInitScript(INIT_STRICT);
  await page.goto(appUrl);
  await page.waitForTimeout(600);
  const r = await page.evaluate(async (app) => {
    const out = {};
    try { await fetch('https://example.com/x'); out.ext = 'PASSÉ (faille !)'; } catch (e) { out.ext = 'bloqué'; }
    try { const r = await fetch('/' + app); out.local = r.ok ? 'ok' : 'ko'; } catch (e) { out.local = 'ko'; }
    out.blocked = window.__EAP_NET571.blocked;
    out.urls = window.__EAP_NET571.urls.slice();
    out.strict = strictOffline571();
    return out;
  }, appFile);
  expect(r.strict).toBe(true);
  expect(r.ext).toBe('bloqué');
  expect(r.local).toBe('ok');       // localhost / same-origin autorisé
  expect(r.blocked).toBeGreaterThanOrEqual(1);
  expect(r.urls.join(' ')).toContain('example.com');
});

// ---------- n°81 : OCR — options locales (lib/ocr/) si __EAP_LIB_OCR + http, sinon CDN ; strict sans lib/ = erreur explicite (test simulé) ----------
test('v5.7.1 n°81 — OCR : chemins locaux passés à Tesseract si lib/ présent, sinon options vides (CDN) ; strict sans lib/ bloque', async ({ page }) => {
  test.setTimeout(120000);
  await page.addInitScript(INIT);
  await page.goto(appUrl);
  await page.waitForTimeout(600);
  // PDF factice défini côté page (les fonctions ne se sérialisent pas dans evaluate)
  await page.evaluate(() => {
    window.__fakePdf571 = { numPages: 1, getPage: async () => ({ getViewport: () => ({ width: 100, height: 100 }), render: async () => ({ promise: Promise.resolve() }) }) };
  });
  // 1) lib/ présent + http → chemins locaux
  let r = await page.evaluate(async () => {
    window.__EAP_LIB_OCR = 1;
    window.__ocrOpts = null;
    window.Tesseract = { createWorker: async (lang, o) => { window.__ocrOpts = o; return { recognize: async () => ({ data: { text: 'OCR-FICTIF' } }), terminate: async () => {} }; } };
    const out = await ocrPdf(window.__fakePdf571, 'scan-fictif.pdf');
    return { out, opts: window.__ocrOpts };
  });
  expect(r.out).toContain('OCR-FICTIF');
  expect(r.opts.workerPath).toBe('lib/ocr/tesseract-worker.min.js');
  expect(r.opts.corePath).toBe('lib/ocr/core');
  expect(r.opts.langPath).toBe('lib/ocr/lang/4.0.0_best_int');
  // 2) sans lib/ → options vides (repli CDN par défaut de tesseract.js)
  r = await page.evaluate(async () => {
    delete window.__EAP_LIB_OCR;
    window.__ocrOpts = null;
    window.Tesseract = { createWorker: async (lang, o) => { window.__ocrOpts = o; return { recognize: async () => ({ data: { text: 'OCR-CDN' } }), terminate: async () => {} }; } };
    const out = await ocrPdf(window.__fakePdf571, 'scan2.pdf');
    return { out, opts: window.__ocrOpts };
  });
  expect(r.out).toContain('OCR-CDN');
  expect(Object.keys(r.opts).length).toBe(0);
  // 3) mode strict sans lib/ → erreur explicite, aucun worker créé
  const err = await page.evaluate(async () => {
    localStorage.setItem('eap_strict_offline571', '1');
    let created = false;
    window.Tesseract = { createWorker: async () => { created = true; return { recognize: async () => ({}), terminate: async () => {} }; } };
    try { await ocrPdf(window.__fakePdf571, 'scan3.pdf'); return 'APPELÉ'; } catch (e) { return e.message + '|created=' + created; }
  });
  expect(err).toMatch(/hors ligne strict/i);
  expect(err).toContain('created=false');
});
