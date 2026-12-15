const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const os = require('os');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;

// PDF fictif minimal mais valide (texte extractible, pas d'OCR)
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
  await page.goto(appUrl);
});

async function freshPage553(browser, netCounter) {
  const ctx = await browser.newContext();
  await ctx.addInitScript(INIT);
  const p = await ctx.newPage();
  p.on('dialog', d => d.accept());
  p.on('pageerror', e => console.log('BENCH553 pageerror', e.message.slice(0, 120)));
  await p.route('**://generativelanguage.googleapis.com/**', r => { netCounter.n++; r.abort(); }); // compte les VRAIES requêtes réseau IA
  await p.goto(appUrl);
  return p;
}

// API simulée : compte chaque catégorie d'appel IA (modèle, index, évidence, fiche, chapitre, NEXUS)
async function stubBench553(page, dly) {
  await page.evaluate((delay) => {
    const p = document.getElementById('prov'); if (p) p.value = 'gemini';
    const k = document.getElementById('key'); if (k) k.value = 'AIza'+'FAKEKEY0000000000000000';
    const pa = document.getElementById('pause'); if (pa) pa.value = '0';
    window.__perfSim531 = 1;
    window.__calls = 0; window.__model = 0; window.__idx = 0; window.__ev = 0; window.__chap = 0; window.__fiche = 0; window.__nexus = 0;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const NL = String.fromCharCode(10);
    window.ensureGeminiModel = async () => { window.__model++; return 'modele-fictif'; };
    window.geminiWithRetries = async (body, onText, job) => {
      window.__calls++;
      const s = JSON.stringify(body || {});
      if (job === 'evidence') { window.__ev++; await sleep(delay); return { text: JSON.stringify(Array.from({ length: 8 }, (_, j) => ({ segment: 'S' + (j + 1), facts: ['Fait fictif [S' + (j + 1) + ':L1]'] }))), fin: 'STOP', model: 'm' }; }
      if (s.indexOf('pistes') >= 0 && s.indexOf('scenarios') >= 0) { window.__nexus++; await sleep(delay); return { text: '{"scenarios":[]}', fin: 'STOP', model: 'm' }; }
      if (s.indexOf('fiche A4') >= 0) {
        window.__fiche++; await sleep(delay);
        return { text: JSON.stringify({ position: 'Poste fictif [D1:L1]', results: ['R [D1:L2]'], career: ['P [D1:L3]'], actions: ['A [D1:L4]'], checks: ['C [D1:L5]'] }), fin: 'STOP', model: 'm' };
      }
      window.__chap++; await sleep(delay);
      return { text: ['Bilan 2025 fictif : constat documenté et sourcé pour le bench 553.', 'Analyse détaillée de la période avec citations [D1:L1].', '| Objectif X | 2025 | 100 | Cible 10 | Résultat 9 |', 'Compétence observée : communication, étayée par [D1:L2].', '- point retenu [D1:L1]', '- second point [D1:L3]', 'Conclusion provisoire avec éléments à vérifier [D1:L4].'].join(NL), fin: 'STOP', model: 'm' };
    };
    window.routeGemini = async (job) => { window.__calls++; if (job === 'index') window.__idx++; await sleep(delay); return { result: { text: '[]', fin: 'STOP' } }; };
  }, dly);
}

// Le même dossier de 10 PDF fictifs (2016-2025) que les benchmarks précédents : fait ancien, contradiction, pièce attendue absente
async function import10Pdf553(page, tag) {
  await page.locator('.tabs [data-tab="dossier"]').click();
  const files = [];
  for (let y = 2016; y <= 2025; y++) {
    const f = path.join(os.tmpdir(), 'bench553-' + tag + '-EA-' + y + '.pdf');
    fs.writeFileSync(f, makePdf([
      'EA ' + y + ' - Entretien annuel fictif (bench 553)',
      'Date de l entretien : 12/03/' + y,
      'Poste : fixture 553. Realisations : projet ' + y + ' documente.',
      y === 2016 ? 'Fait ancien 2016 : incident documente et resolu, a conserver dans la synthese.' : 'Objectifs ' + y + ' : cible 10, resultat 9 mesure.',
      y === 2020 ? 'Contradiction : prime 2020 declaree dans le bilan mais absente du releve de paie (A VERIFIER).' : 'Formation ' + y + ' : atelier suivi.'
    ]));
    files.push(f);
  }
  await page.setInputFiles('#dfile', files);
  await expect(page.locator('#docs li')).toHaveCount(10);
}

// Lance un mode, remet à zéro les compteurs d'appels AVANT le lancement, mesure clic->fiche / clic->1er chapitre / clic->rapport
async function runBench553(page, mode, resume, netCounter) {
  await page.evaluate(() => { window.__calls = 0; window.__model = 0; window.__idx = 0; window.__ev = 0; window.__chap = 0; window.__fiche = 0; window.__nexus = 0; });
  const t0 = Date.now();
  let firstFicheMs = null, firstChapMs = null;
  await page.evaluate((m) => { if (window.setMode551) window.setMode551(m); if (typeof switchTab === 'function') switchTab('analyser'); }, mode);
  await page.evaluate((r) => window.runAll(r), resume);
  for (;;) {
    const st = await page.evaluate(() => ({
      fiche: !document.getElementById('fiche-preview531').hidden,
      done: getBatch() ? getBatch().completed.length : 0,
      busy: typeof busy !== 'undefined' ? busy : null,
      batch: typeof batchRunning !== 'undefined' ? batchRunning : null
    }));
    const now = Date.now() - t0;
    if (st.fiche && firstFicheMs === null) firstFicheMs = now;
    if (st.done > 0 && firstChapMs === null) firstChapMs = now;
    if (st.busy === false && st.batch === false) break;
    await page.waitForTimeout(50);
  }
  const totalMs = Date.now() - t0;
  const m = await page.evaluate(() => {
    const c = { calls: window.__calls, model: window.__model, idx: window.__idx, ev: window.__ev, chap: window.__chap, fiche: window.__fiche, nexus: window.__nexus };
    const pc = window.__perfCur541 ? window.__perfCur541() : null;
    return {
      counters: c,
      autre: c.calls - c.idx - c.ev - c.chap - c.fiche - c.nexus, // appels via geminiWithRetries/routeGemini hors catégories (model est compté à part)
      indexCalls: pc && pc.index ? pc.index.calls : 0, cacheHit: pc && pc.index ? pc.index.cacheHit : 0, cacheMiss: pc && pc.index ? pc.index.cacheMiss : 0,
      ficheFirstMs: pc && pc.fiche ? pc.fiche.firstMs : null, reportMs: pc && pc.report ? Math.round(pc.report.ms) : 0,
      waitMs: pc ? Math.round(pc.waitMs || 0) : 0, quotaWaitS: pc ? (pc.quotaWaitS || 0) : 0,
      status: pc ? pc.status : '', sim: pc ? !!pc.simulated : true,
      completed: getBatch() ? getBatch().completed.length : 0, mode: window.MODE551
    };
  });
  return {
    mode, resume, totalMs,
    clicFicheMs: firstFicheMs, clicFirstChapitreMs: firstChapMs, clicRapportMs: totalMs,
    perfReportMs: m.reportMs, perfFicheFirstMs: m.ficheFirstMs, waitMs: m.waitMs, quotaWaitS: m.quotaWaitS,
    calls: m.counters.calls, model: m.counters.model, index: m.counters.idx, evidence: m.counters.ev, fiche: m.counters.fiche, chapitres: m.counters.chap, nexus: m.counters.nexus, autre: m.autre,
    indexCalls: m.indexCalls, cacheHit: m.cacheHit, cacheMiss: m.cacheMiss,
    nbChapitres: m.counters.chap, completed: m.completed, status: m.status, simule: m.sim, networkCalls: netCounter.n
  };
}

// ---------- v5.5.3 : benchmark comparatif complet (API simulée en CI : durées indicatives, PAS des perfs Gemini réelles) ----------

test('bench553 salarié : Express/Standard/Approfondi lancés INDÉPENDAMMENT sans cache (contexte neuf par mode)', async ({ page }) => {
  test.setTimeout(600000);
  const browser = page.context().browser();
  const net = { n: 0 };
  const out = { perspective: 'salarie', scenario: 'modes-frais-sans-cache', simule: true, runs: [] };
  for (const mode of ['express', 'standard', 'approfondi']) {
    const p = await freshPage553(browser, net);
    await p.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 60000 });
    await import10Pdf553(p, 'frais-' + mode);
    await stubBench553(p, 40);
    const r = await runBench553(p, mode, false, net); // runAll(false) : lot neuf, contexte neuf (IDB vide)
    out.runs.push(r);
    console.log('BENCH553 frais salarie ' + mode + ' = ' + JSON.stringify(r));
    await p.context().close();
  }
  console.log('BENCH553 ' + JSON.stringify(out));
  const [ex, st, ap] = out.runs;
  expect(ex.nbChapitres).toBe(2); expect(st.nbChapitres).toBe(5); expect(ap.nbChapitres).toBe(7);
  expect(ex.chapitres).toBeLessThan(st.chapitres); // Express significativement moins coûteux que Standard
  expect(st.chapitres).toBeLessThan(ap.chapitres); // Standard moins coûteux qu'Approfondi
  expect(ex.calls).toBeLessThan(st.calls); expect(st.calls).toBeLessThan(ap.calls);
  expect(ap.nexus).toBe(1); expect(ex.nexus).toBe(0); expect(st.nexus).toBe(0); // NEXUS uniquement en Approfondi
  expect(ex.fiche).toBe(1); // fiche A4 auto-générée dans le lancement explicite
  expect(out.runs.every(r => r.simule)).toBe(true);
  expect(out.runs.every(r => r.networkCalls === 0)).toBe(true); // aucune vraie requête réseau (API simulée)
  for (const r of out.runs) {
    expect(r.clicFicheMs).not.toBeNull();
    expect(r.clicFicheMs).toBeLessThanOrEqual(r.clicRapportMs); // fiche A4 disponible au plus tard à la fin
    expect(r.clicFirstChapitreMs).not.toBeNull();
    expect(r.clicFirstChapitreMs).toBeLessThanOrEqual(r.clicRapportMs); // 1er chapitre validé avant le rapport complet
  }
});

test('bench553 salarié : les 3 modes AVEC cache d’indexation (Approfondi d’abord, rechargement, puis lot neuf par mode)', async ({ page }) => {
  test.setTimeout(600000);
  page.on('pageerror', e => console.log('BENCH553 pageerror', e.message.slice(0, 120)));
  const net = { n: 0 };
  await page.route('**://generativelanguage.googleapis.com/**', r => { net.n++; r.abort(); });
  await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 60000 });
  await import10Pdf553(page, 'chaud');
  await stubBench553(page, 40);
  const warm = await runBench553(page, 'approfondi', false, net); // réchauffe le cache d'indexation (IndexedDB)
  const out = { perspective: 'salarie', scenario: 'modes-avec-cache-index', simule: true, warmup: warm, runs: [] };
  await page.reload(); // IndexedDB conservé, mémoire d'évidence vidée : mesure du cache seul
  await stubBench553(page, 40);
  await page.locator('.tabs [data-tab="dossier"]').click();
  await expect(page.locator('#docs li')).toHaveCount(10);
  for (const mode of ['express', 'standard', 'approfondi']) {
    await page.evaluate(() => { if (window.wipeBatch551) window.wipeBatch551(); }); // lot neuf, cache d'index conservé
    const r = await runBench553(page, mode, false, net);
    out.runs.push(r);
    console.log('BENCH553 chaud salarie ' + mode + ' = ' + JSON.stringify(r));
  }
  console.log('BENCH553 ' + JSON.stringify(out));
  for (const r of out.runs) {
    expect(r.evidence).toBe(0);        // 100 % cache d'indexation : plus aucun appel d'évidence
    expect(r.cacheHit).toBeGreaterThan(0);
    expect(r.cacheMiss).toBe(0);
  }
});

test('bench553 salarié : Express → Standard → Approfondi (montée en profondeur, coûts incrémentaux) + consultation à 0 appel', async ({ page }) => {
  test.setTimeout(600000);
  page.on('pageerror', e => console.log('BENCH553 pageerror', e.message.slice(0, 120)));
  const net = { n: 0 };
  await page.route('**://generativelanguage.googleapis.com/**', r => { net.n++; r.abort(); });
  await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 60000 });
  await import10Pdf553(page, 'montee');
  await stubBench553(page, 40);
  const out = { perspective: 'salarie', scenario: 'express-standard-approfondi', simule: true, runs: [] };
  const r1 = await runBench553(page, 'express', true, net);
  const r2 = await runBench553(page, 'standard', true, net);   // reprend le lot : seulement les manquants
  const r3 = await runBench553(page, 'approfondi', true, net);
  out.runs = [r1, r2, r3];
  console.log('BENCH553 ' + JSON.stringify(out));
  console.log('BENCH553 montée salarie: ex=', JSON.stringify(r1), 'st+', JSON.stringify({ chap: r2.chapitres, calls: r2.calls, ev: r2.evidence, fiche: r2.fiche }), 'ap+', JSON.stringify({ chap: r3.chapitres, calls: r3.calls, ev: r3.evidence, nexus: r3.nexus }));
  expect(r1.nbChapitres).toBe(2);
  expect(r2.chapitres).toBe(3);  // incrémental : +[1,2,3] seulement
  expect(r3.chapitres).toBe(2);  // incrémental : +[4,5] seulement
  expect(r2.fiche).toBe(0);      // fiche jamais régénérée
  expect(r3.fiche).toBe(0);
  expect(r2.nexus).toBe(0); expect(r3.nexus).toBe(1);
  // consultation des résultats validés : 0 appel IA (compteur + réseau)
  const c0 = await page.evaluate(() => window.__calls);
  for (const t of ['accueil', 'analyser', 'dossier', 'evopro', 'reglages']) await page.locator('.tabs [data-tab="' + t + '"]').click();
  await page.locator('.tabs [data-tab="analyser"]').click(); // revenir sur l'onglet Entretien (zone de résultats visible)
  await expect(page.locator('#sec-progress553')).toBeVisible();
  await page.locator('#chaplist553 li').first().click();
  await page.evaluate(() => window.exportBanner553());
  expect(await page.evaluate(() => window.__calls)).toBe(c0);
  expect(net.n).toBe(0);
  out.consultationCalls = 0;
});

test('bench553 salarié : Approfondi → Express → Approfondi (zéro régénération, résultats conservés)', async ({ page }) => {
  test.setTimeout(600000);
  page.on('pageerror', e => console.log('BENCH553 pageerror', e.message.slice(0, 120)));
  const net = { n: 0 };
  await page.route('**://generativelanguage.googleapis.com/**', r => { net.n++; r.abort(); });
  await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 60000 });
  await import10Pdf553(page, 'descente');
  await stubBench553(page, 40);
  const out = { perspective: 'salarie', scenario: 'approfondi-express-approfondi', simule: true, runs: [] };
  const r1 = await runBench553(page, 'approfondi', true, net);
  const r2 = await runBench553(page, 'express', true, net);
  const r3 = await runBench553(page, 'approfondi', true, net);
  out.runs = [r1, r2, r3];
  const c2 = await page.evaluate(() => ({ completed: getBatch().completed.length }));
  const c3 = await page.evaluate(() => ({ completed: getBatch().completed.length }));
  console.log('BENCH553 ' + JSON.stringify(out));
  console.log('BENCH553 descente salarie: r1 chap=', r1.chapitres, 'r2 chap=', r2.chapitres, 'fiche=', r2.fiche, 'nexus=', r2.nexus, 'completed=', c2.completed, ' r3 chap=', r3.chapitres, 'completed=', c3.completed);
  expect(r2.chapitres).toBe(0);  // Express après Approfondi : 0 chapitre régénéré
  expect(r2.fiche).toBe(0);      // fiche conservée
  expect(r2.nexus).toBe(0);      // pas de NEXUS en Express
  expect(c2.completed).toBe(7);  // tous les chapitres validés conservés
  expect(r3.chapitres).toBe(0);  // retour Approfondi : 0 régénération
  expect(r3.nexus).toBe(0);      // NEXUS dédupliqué (pas de 2e appel)
  expect(c3.completed).toBe(7);
});

test('bench553 manager : Express/Standard/Approfondi frais + montée en profondeur + Approfondi→Express→Approfondi', async ({ page }) => {
  test.setTimeout(600000);
  page.on('pageerror', e => console.log('BENCH553 pageerror', e.message.slice(0, 120)));
  const net = { n: 0 };
  await page.route('**://generativelanguage.googleapis.com/**', r => { net.n++; r.abort(); });
  const browser = page.context().browser();
  const out = { perspective: 'manager', simule: true, frais: [], montee: [], descente: [] };
  // 3 modes frais, contexte neuf par mode
  for (const mode of ['express', 'standard', 'approfondi']) {
    const p = await freshPage553(browser, net);
    await p.locator('#persp-manager550').click(); // avant import : pas de modale
    await p.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 60000 });
    await import10Pdf553(p, 'mgr-frais-' + mode);
    await stubBench553(p, 40);
    const r = await runBench553(p, mode, false, net);
    out.frais.push(r);
    console.log('BENCH553 frais manager ' + mode + ' = ' + JSON.stringify(r));
    await p.context().close();
  }
  // montée en profondeur sur un 4e contexte
  {
    const p = await freshPage553(browser, net);
    await p.locator('#persp-manager550').click();
    await p.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 60000 });
    await import10Pdf553(p, 'mgr-montee');
    await stubBench553(p, 40);
    out.montee = [
      await runBench553(p, 'express', true, net),
      await runBench553(p, 'standard', true, net),
      await runBench553(p, 'approfondi', true, net)
    ];
    // descente : Approfondi -> Express -> Approfondi (lot neuf d'abord pour la mesure, puis reprise)
    await p.evaluate(() => { if (window.wipeBatch551) window.wipeBatch551(); });
    const d1 = await runBench553(p, 'approfondi', false, net);
    const d2 = await runBench553(p, 'express', true, net);
    const d3 = await runBench553(p, 'approfondi', true, net);
    const c3 = await p.evaluate(() => ({ completed: getBatch().completed.length }));
    out.descente = [d1, d2, d3];
    out.descenteDeltas = { chapEx: d2.chapitres, chapAp: d3.chapitres, ficheEx: d2.fiche, completed: c3.completed };
    console.log('BENCH553 descente manager deltas=', JSON.stringify(out.descenteDeltas));
    await p.context().close();
  }
  console.log('BENCH553 ' + JSON.stringify(out));
  expect(out.frais[0].nbChapitres).toBe(3); // Express manager [0,4,7]
  expect(out.frais[1].nbChapitres).toBe(6);
  expect(out.frais[2].nbChapitres).toBe(7);
  expect(out.montee[0].nbChapitres).toBe(3);
  expect(out.montee[1].chapitres).toBe(3); // +[1,2,3]
  expect(out.montee[2].chapitres).toBe(1); // +[5]
  expect(out.descenteDeltas.chapEx).toBe(0); // 0 régénération Approfondi→Express
  expect(out.descenteDeltas.chapAp).toBe(0); // 0 régénération retour Approfondi
  expect(out.descenteDeltas.ficheEx).toBe(0);
  expect(out.descenteDeltas.completed).toBe(7);
  expect(out.frais.every(r => r.simule)).toBe(true);
  expect(net.n).toBe(0); // aucune vraie requête réseau IA (API simulée en CI)
});
