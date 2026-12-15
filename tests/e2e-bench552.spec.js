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

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('eap-assistant420', 'false');
      localStorage.setItem('eap-welcome420', 'true');
      localStorage.setItem('eap_adv439', '1');
      localStorage.setItem('eap_adv520', '1');
      window.__perfSim531 = 1;
    } catch (e) {}
  });
  await page.goto(appUrl);
});

async function waitDone552(page, timeoutMs) {
  const t0 = Date.now();
  for (;;) {
    const st = await page.evaluate(() => ({
      busy: typeof busy !== 'undefined' ? busy : null,
      batch: typeof batchRunning !== 'undefined' ? batchRunning : null
    }));
    if (st.busy === false && st.batch === false) return st;
    if (Date.now() - t0 > (timeoutMs || 200000)) throw new Error('waitDone timeout ' + JSON.stringify(st));
    await page.waitForTimeout(600);
  }
}

async function stubBench552(page, delay) {
  await page.evaluate((dly) => {
    const p = document.getElementById('prov'); if (p) p.value = 'gemini';
    const k = document.getElementById('key'); if (k) k.value = 'AIza'+'FAKEKEY0000000000000000';
    const pa = document.getElementById('pause'); if (pa) pa.value = '0';
    window.__perfSim531 = 1; window.__calls = 0; window.__idx = 0; window.__chap = 0;
    window.__chapAsk = 0; const oa = window.ask; window.ask = async function (...a) { window.__chapAsk++; return oa.apply(this, a); }; // compte UNIQUEMENT les ask() (chapitres), pas NEXUS
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const NL = String.fromCharCode(10);
    window.ensureGeminiModel = async () => 'modele-fictif';
    window.geminiWithRetries = async (body, onText, job) => {
      window.__calls++;
      await sleep(dly);
      if (job === 'evidence') { window.__idx++; return { text: JSON.stringify(Array.from({ length: 8 }, (_, j) => ({ segment: 'S' + (j + 1), facts: ['Fait fictif [S' + (j + 1) + ':L1]'] }))), fin: 'STOP', model: 'm' }; }
      const s = JSON.stringify(body || {});
      if (s.includes('fiche A4')) return { text: JSON.stringify({ position: 'Poste fictif [D1:L1]', results: ['R [D1:L2]'], career: ['P [D1:L3]'], actions: ['A [D1:L4]'], checks: ['C [D1:L5]'] }), fin: 'STOP', model: 'm' };
      window.__chap++;
      return { text: ['Bilan 2025 fictif : constat documenté et sourcé pour le bench 552.', '| Objectif X | 2025 | 100 | Cible 10 | Résultat 9 |', 'Compétence à développer : test.', '- point [D1:L1]'].join(NL), fin: 'STOP', model: 'm' };
    };
    window.routeGemini = async (job) => { window.__calls++; if (job === 'index') window.__idx++; await sleep(dly); return { result: { text: '[]', fin: 'STOP' } }; };
  }, delay);
}

async function import10Pdf(page) {
  await page.locator('.tabs [data-tab="dossier"]').click();
  const files = [];
  for (let y = 2016; y <= 2025; y++) {
    const f = path.join(os.tmpdir(), 'bench552-EA-' + y + '.pdf');
    fs.writeFileSync(f, makePdf([
      'EA ' + y + ' - Entretien annuel fictif (bench 552)',
      'Date de l entretien : 12/03/' + y,
      'Poste : fixture 552. Realisations : projet ' + y + ' documente.',
      'Fait ancien 2016 : incident documente et resolu.',
      'Contradiction : prime 2020 declaree vs non versee (A VERIFIER).',
      'Objectifs ' + y + ' : cible 10, resultat 9 mesure.'
    ]));
    files.push(f);
  }
  await page.setInputFiles('#dfile', files);
  await expect(page.locator('#docs li')).toHaveCount(10);
}

async function runMode552(page, mode) {
  const before = await page.evaluate(() => ({ c: getBatch() ? getBatch().completed.length : 0, chap: window.__chapAsk || 0 }));
  await page.evaluate((m) => { window.setMode551(m); if (typeof switchTab === 'function') switchTab('analyser'); window.runAll(true); }, mode);
  await waitDone552(page);
  return page.evaluate((b4) => {
    const r = window.perfRuns531()[0]; // le plus récent (newRun unshift)
    const b = getBatch();
    return {
      mode: window.MODE551, chapters: (b ? b.completed.length : 0) - b4.c, chapCalls: (window.__chapAsk || 0) - b4.chap, // deltas : chapitres produits pendant CE run (ask() uniquement)
      indexCalls: r.index.calls, cacheHit: r.index.cacheHit, cacheMiss: r.index.cacheMiss,
      totalCalls: r.calls, waitMs: Math.round(r.waitMs), reportMs: Math.round(r.report.ms),
      completed: b.completed.length, status: r.status, sim: r.simulated
    };
  }, before);
}

// Benchmark 3 modes x 2 perspectives sur le même dossier de 10 PDF fictifs (API simulée : durées indicatives, pas des perfs Gemini réelles)
test('bench552 salarié : Express -> Standard -> Approfondi (montée en profondeur) + relance cache + fiche A4', async ({ page }) => {
  test.setTimeout(300000);
  page.on('dialog', d => d.accept());
  await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 45000 });
  await import10Pdf(page);
  await stubBench552(page, 15);
  const out = { perspective: 'salarie', simule: true };
  // fiche A4 en premier (mesure du délai jusqu'à la 1re fiche)
  await page.evaluate(() => { if (window.refresh) window.refresh(); });
  await page.locator('#fiche-generate531').click();
  await expect(page.locator('#fiche-preview531')).toContainText('Poste fictif');
  out.fiche = await page.evaluate(() => (window.perfRuns531()[0] || {}).fiche || null);
  // montée en profondeur
  out.express = await runMode552(page, 'express');
  out.standard = await runMode552(page, 'standard');
  out.approfondi = await runMode552(page, 'approfondi');
  // relance avec cache après rechargement
  await page.reload();
  await stubBench552(page, 15);
  await page.locator('.tabs [data-tab="dossier"]').click();
  await expect(page.locator('#docs li')).toHaveCount(10);
  out.relanceComplete = await runMode552(page, 'approfondi'); // lot complet : repris tel quel, RIEN n'est régénéré
  await page.evaluate(() => { if (window.wipeBatch551) window.wipeBatch551(); }); // lot neuf -> mesure de l'indexation seule
  out.relanceCache = await runMode552(page, 'approfondi');
  console.log('BENCH552 ' + JSON.stringify(out));
  expect(out.express.chapters).toBe(2);
  expect(out.standard.chapters).toBe(3);   // incrémental : seulement les 3 manquants
  expect(out.approfondi.chapters).toBe(2); // incrémental : seulement [4,5]
  expect(out.relanceComplete.chapters).toBe(0);   // lot complet après rechargement : 0 chapitre régénéré
  expect(out.relanceComplete.chapCalls).toBe(0);
  expect(out.relanceCache.indexCalls).toBe(0);    // 100 % cache
  expect(out.relanceCache.cacheHit).toBeGreaterThan(0);
});

test('bench552 manager : Express -> Standard -> Approfondi + Approfondi direct (frais) comparatif', async ({ page }) => {
  test.setTimeout(300000);
  page.on('dialog', d => d.accept());
  await page.locator('#persp-manager550').click(); // avant import : pas de modale
  await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 45000 });
  await import10Pdf(page);
  await stubBench552(page, 15);
  const out = { perspective: 'manager', simule: true };
  out.express = await runMode552(page, 'express');
  out.standard = await runMode552(page, 'standard');
  out.approfondi = await runMode552(page, 'approfondi');
  console.log('BENCH552 ' + JSON.stringify(out));
  expect(out.express.chapters).toBe(3);   // [0,4,7]
  expect(out.standard.chapters).toBe(3);  // +[1,2,3]
  expect(out.approfondi.chapters).toBe(1); // +[5]
});
