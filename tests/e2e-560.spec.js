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

// API simulée + compteurs : __pdfParses (parse PDF réel), __idx (appels index), __ev, __chap, __fiche, __nexus, __ask, __calls
async function stub560(page, delayMs) {
  await page.evaluate((delay) => {
    const p = document.getElementById('prov'); if (p) p.value = 'gemini';
    const k = document.getElementById('key'); if (k) k.value = 'AIza'+'FAKEKEY0000000000000000';
    const pa = document.getElementById('pause'); if (pa) pa.value = '0';
    window.__perfSim531 = 1;
    window.__calls = 0; window.__model = 0; window.__idx = 0; window.__ev = 0; window.__chap = 0; window.__fiche = 0; window.__nexus = 0; window.__ask = 0; window.__pdfParses = 0;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const NL = String.fromCharCode(10);
    const oReadPdf = window.readPdf;
    window.readPdf = function (...a) { window.__pdfParses++; return oReadPdf.apply(this, a); }; // compte chaque lecture PDF (parse + OCR)
    let curLib = window.pdfjsLib;
    const wrapLib = (lib) => { if (lib && !lib.__w560) { try { const o = lib.getDocument.bind(lib); lib.getDocument = (...a) => o(...a); lib.__w560 = 1; } catch (e) {} } };
    wrapLib(curLib);
    try { Object.defineProperty(window, 'pdfjsLib', { configurable: true, get: () => curLib, set: (v) => { curLib = v; wrapLib(v); } }); } catch (e) {}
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
      return { text: ['Bilan fictif : constat documenté et sourcé pour le test 560.', 'Analyse détaillée de la période avec citations [D1:L1].', '| Objectif X | 2025 | 100 | Cible 10 | Résultat 9 |', 'Compétence observée : communication, étayée par [D1:L2].', '- point retenu [D1:L1]', '- second point [D1:L3]', 'Conclusion provisoire avec éléments à vérifier [D1:L4].'].join(NL), fin: 'STOP', model: 'm' };
    };
    window.routeGemini = async (job) => { window.__calls++; if (job === 'index') window.__idx++; await sleep(delay); return { result: { text: '[]', fin: 'STOP' } }; };
    try { if (window.refresh) refresh(); } catch (e) {} // réactive les boutons dépendant de la clé (ex. #buildindex après rechargement)
  }, delayMs || 10);
}

// 10 PDF fictifs 2016-2025 (même dossier que les benchmarks précédents), contenu paramétrable (marqueur collaborateur)
async function import10Pdf560(page, tag, marker) {
  await page.locator('.tabs [data-tab="dossier"]').click();
  const files = [];
  for (let y = 2016; y <= 2025; y++) {
    const f = path.join(os.tmpdir(), 'eap560-' + tag + '-EA-' + y + '.pdf');
    fs.writeFileSync(f, makePdf([
      'EA ' + y + ' - Entretien annuel fictif ' + (marker || ''),
      'Date de l entretien : 12/03/' + y,
      'Poste : fixture 560. Realisations : projet ' + y + ' documente.',
      y === 2016 ? 'Fait ancien 2016 : incident documente et resolu, a conserver dans la synthese.' : 'Objectifs ' + y + ' : cible 10, resultat 9 mesure.',
      y === 2020 ? 'Contradiction : prime 2020 declaree dans le bilan mais absente du releve de paie (A VERIFIER).' : 'Formation ' + y + ' : atelier suivi.'
    ]));
    files.push(f);
  }
  await page.setInputFiles('#dfile', files);
  await expect(page.locator('#docs li')).toHaveCount(10);
}

async function index560(page, expectDocs) {
  await page.evaluate(() => { window.__idx = 0; });
  await page.waitForFunction(() => { const b = document.getElementById('buildindex'); return b && !b.disabled; }, null, { timeout: 30000 });
  await page.evaluate(() => document.getElementById('buildindex').click());
  await page.waitForFunction((n) => {
    const t = document.getElementById('indexstat').textContent;
    return !indexing && t.indexOf(n + '/' + n) >= 0;
  }, expectDocs, { timeout: 120000 });
  return page.evaluate(() => ({ idx: window.__idx, stat: document.getElementById('indexstat').textContent }));
}

async function delDoc560(page, namePart) {
  await page.evaluate((np) => {
    const li = [...document.querySelectorAll('#docs li')].find(x => x.textContent.indexOf(np) >= 0);
    if (!li) throw new Error('doc introuvable: ' + np);
    const btns = li.querySelectorAll('button'); btns[btns.length - 1].click();
  }, namePart);
}


async function switchRole560(page, role) {
  await page.evaluate((r) => { document.getElementById(r === 'manager' ? 'role-manager' : 'role-employee').click(); }, role);
  await page.waitForTimeout(400);
  await page.evaluate(() => { const d = document.getElementById('eap-role420'); if (d && d.open) { const b = d.querySelector('button'); if (b) b.click(); } }); // « Non » : conserve les résultats, change quand même de vue
  await page.waitForTimeout(400);
  await page.waitForFunction((r) => currentRole === r, role, { timeout: 15000 });
}

async function waitRunDone560(page, timeoutMs) {
  const t0 = Date.now();
  for (;;) {
    const st = await page.evaluate(() => ({ busy: typeof busy !== 'undefined' ? busy : null, batch: typeof batchRunning !== 'undefined' ? batchRunning : null }));
    if (st.busy === false && st.batch === false) return;
    if (Date.now() - t0 > (timeoutMs || 180000)) throw new Error('waitRunDone560 timeout');
    await page.waitForTimeout(150);
  }
}

function pdfFile560(tag, year, extra) {
  const f = path.join(os.tmpdir(), 'eap560-' + tag + '-EA-' + year + '.pdf');
  fs.writeFileSync(f, makePdf([
    'EA ' + year + ' - Entretien annuel fictif (modifie)',
    'Date de l entretien : 12/03/' + year,
    'Poste : fixture 560. Realisations : projet ' + year + ' MODIFIE.' + (extra || ''),
    'Objectifs ' + year + ' : cible 20, resultat 18 mesure.'
  ]));
  return f;
}

// ---------- A/B/D/E/F/G/H : indexation incrémentale par empreinte de contenu ----------
test('v5.6.0 scénarios A,B,D,E,F,G,H — premier import, relance, ajout, modification, suppression, renommage, doublon (0 réindexation inutile)', async ({ page }) => {
  test.setTimeout(600000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message.slice(0, 160)));
  let net = 0;
  await page.route('**://generativelanguage.googleapis.com/**', r => { net++; r.abort(); });
  await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 60000 });
  await stub560(page, 5);

  // A : premier import de 10 PDF sans cache
  await import10Pdf560(page, 'A', 'collab-A');
  const a = await index560(page, 10);
  console.log('BENCH560 A premier-import = ' + JSON.stringify({ pdfParses: await page.evaluate(() => window.__pdfParses), idx: a.idx }));
  expect(a.idx).toBe(10); // 1 extrait par PDF (contenu < 6500 car.)
  expect(await page.evaluate(() => window.__pdfParses)).toBe(10);

  // B : relance du dossier inchangé après rechargement -> 0 appel d'indexation (cache persistant v2)
  await page.reload();
  await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 60000 });
  await page.waitForFunction(() => document.querySelectorAll('#docs li').length === 10, null, { timeout: 30000 });
  await stub560(page, 5);
  const b = await index560(page, 10);
  const msgB = await page.evaluate(() => [...document.querySelectorAll('#thread .msg')].map(m => m.textContent).join(' '));
  console.log('BENCH560 B relance-inchangee = ' + JSON.stringify({ idx: b.idx, msg: msgB.slice(-120) }));
  expect(b.idx).toBe(0);
  expect(msgB).toContain('10 réutilisé(s) depuis le cache');
  expect(await page.evaluate(() => window.__pdfParses)).toBe(0); // aucun re-parse PDF après rechargement (texte déjà persisté)

  // D : ajout d'un 11e PDF -> seul le nouveau est indexé
  const f11 = path.join(os.tmpdir(), 'eap560-D-EA-2026.pdf');
  fs.writeFileSync(f11, makePdf(['EA 2026 - Entretien annuel fictif (ajout)', 'Date de l entretien : 05/03/2026', 'Poste : fixture 560.', 'Objectifs 2026 : cible 30, resultat 29.']));
  await page.setInputFiles('#dfile', [f11]);
  await expect(page.locator('#docs li')).toHaveCount(11);
  const d = await index560(page, 11);
  console.log('BENCH560 D ajout-11e = ' + JSON.stringify({ idx: d.idx, pdfParses: await page.evaluate(() => window.__pdfParses) }));
  expect(d.idx).toBe(1);

  // E : modification d'un seul PDF (suppression + réimport même nom, contenu modifié) -> 1 seul réindexé
  await delDoc560(page, 'EA-2020');
  await expect(page.locator('#docs li')).toHaveCount(10);
  await page.setInputFiles('#dfile', [pdfFile560('E', 2020, ' prime 2020 contestée.')]);
  await expect(page.locator('#docs li')).toHaveCount(11);
  const e = await index560(page, 11);
  console.log('BENCH560 E modif-1-pdf = ' + JSON.stringify({ idx: e.idx }));
  expect(e.idx).toBe(1); // les 10 autres viennent du cache (empreinte inchangée)

  // F : suppression d'un PDF -> aucune réindexation
  await delDoc560(page, 'EA-2019');
  await expect(page.locator('#docs li')).toHaveCount(10);
  const f = await index560(page, 10);
  console.log('BENCH560 F suppression = ' + JSON.stringify({ idx: f.idx }));
  expect(f.idx).toBe(0);

  // G : renommage d'un PDF inchangé -> aucune réindexation (clé = contenu, pas le nom)
  await delDoc560(page, 'EA-2018');
  await expect(page.locator('#docs li')).toHaveCount(9);
  const fRen = path.join(os.tmpdir(), 'eap560-G-EA-2018-RENOMME.pdf');
  // même contenu que le EA-2018 original (collab-A)
  fs.writeFileSync(fRen, makePdf([
    'EA 2018 - Entretien annuel fictif collab-A',
    'Date de l entretien : 12/03/2018',
    'Poste : fixture 560. Realisations : projet 2018 documente.',
    'Objectifs 2018 : cible 10, resultat 9 mesure.',
    'Formation 2018 : atelier suivi.'
  ]));
  await page.setInputFiles('#dfile', [fRen]);
  await expect(page.locator('#docs li')).toHaveCount(10);
  const g = await index560(page, 10);
  console.log('BENCH560 G renommage = ' + JSON.stringify({ idx: g.idx, pdfParses: await page.evaluate(() => window.__pdfParses) }));
  expect(g.idx).toBe(0); // contenu identique -> empreinte identique -> cache L2 réutilisé
  expect(await page.evaluate(() => window.__pdfParses)).toBeGreaterThanOrEqual(1); // le fichier est relu (nouveau File), mais PAS réindexé

  // H : import d'un doublon (contenu déjà présent, autre nom) -> ignoré, 0 indexation
  const fDup = path.join(os.tmpdir(), 'eap560-H-doublon.pdf');
  fs.writeFileSync(fDup, makePdf([
    'EA 2018 - Entretien annuel fictif collab-A',
    'Date de l entretien : 12/03/2018',
    'Poste : fixture 560. Realisations : projet 2018 documente.',
    'Objectifs 2018 : cible 10, resultat 9 mesure.',
    'Formation 2018 : atelier suivi.'
  ]));
  await page.setInputFiles('#dfile', [fDup]);
  await page.waitForTimeout(1200);
  const dstat = await page.evaluate(() => document.getElementById('dstat').textContent);
  await expect(page.locator('#docs li')).toHaveCount(10); // pas de 11e document
  const h = await index560(page, 10);
  console.log('BENCH560 H doublon = ' + JSON.stringify({ idx: h.idx, dstat }));
  expect(dstat).toContain('doublon(s) ignoré(s)');
  expect(h.idx).toBe(0);

  expect(net).toBe(0); // aucune vraie requête réseau IA
  expect(errors).toEqual([]);
});

// ---------- C : fermeture/réouverture réelle du navigateur (profil persistant) ----------
test('v5.6.0 scénario C — fermeture + réouverture du navigateur (profil persistant) : 0 réindexation, 0 re-parse', async ({ browser }) => {
  test.setTimeout(600000);
  const { chromium } = require('@playwright/test');
  const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'eap560-prof-'));
  const run = async (first) => {
    const ctx = await chromium.launchPersistentContext(userDir, { headless: true, timeout: 90000 });
    await ctx.addInitScript(INIT);
    const page = await ctx.newPage();
    let net = 0;
    await page.route('**://generativelanguage.googleapis.com/**', r => { net++; r.abort(); });
    page.on('dialog', d => d.accept());
    await page.goto('http://127.0.0.1:8123' + appUrl);
    await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 60000 });
    await stub560(page, 5);
    if (first) {
      await page.locator('.tabs [data-tab="dossier"]').click();
      const files = [];
      for (let y = 2023; y <= 2025; y++) {
        const f = path.join(os.tmpdir(), 'eap560-C-EA-' + y + '.pdf');
        fs.writeFileSync(f, makePdf(['EA ' + y + ' fictif collab-C', 'Date de l entretien : 12/03/' + y, 'Poste : fixture 560.', 'Objectifs ' + y + ' : 10/9.']));
        files.push(f);
      }
      await page.setInputFiles('#dfile', files);
      await page.waitForFunction(() => document.querySelectorAll('#docs li').length === 3, null, { timeout: 30000 });
      const a = await index560(page, 3);
      console.log('BENCH560 C avant-fermeture = ' + JSON.stringify({ idx: a.idx, pdfParses: await page.evaluate(() => window.__pdfParses) }));
      expect(a.idx).toBe(3);
    } else {
      console.log('BENCH560 C reouverture...');
      await page.waitForFunction(() => document.querySelectorAll('#docs li').length === 3, null, { timeout: 30000 });
      const b = await index560(page, 3);
      const pp = await page.evaluate(() => window.__pdfParses);
      console.log('BENCH560 C apres-reouverture = ' + JSON.stringify({ idx: b.idx, pdfParses: pp }));
      expect(b.idx).toBe(0);   // cache L2 persistant : aucune réindexation
      expect(pp).toBe(0);       // L1 : aucun re-parse PDF (texte persisté)
      expect(net).toBe(0);
    }
    await ctx.close(); // fermeture réelle du navigateur
    for (const f of ['SingletonLock', 'SingletonSocket', 'SingletonCookie']) { try { fs.rmSync(path.join(userDir, f), { force: true }); } catch (e) {} }
  };
  await run(true);
  await run(false); // réouverture avec le même profil
  fs.rmSync(userDir, { recursive: true, force: true });
});

// ---------- I/J/K : perspective, mode, deux collaborateurs (mêmes noms de fichiers) ----------
test('v5.6.0 scénarios I,J,K — changement de perspective (0 réindexation, relevés communs réutilisés), changement de mode (delta seulement), 2 collaborateurs mêmes noms = clés différentes', async ({ page }) => {
  test.setTimeout(600000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message.slice(0, 160)));
  let net = 0;
  await page.route('**://generativelanguage.googleapis.com/**', r => { net++; r.abort(); });
  await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 60000 });
  await stub560(page, 5);
  await import10Pdf560(page, 'IJK', 'collab-A');
  await index560(page, 10);

  // run salarié Express (2 chapitres)
  await page.evaluate(() => { window.setMode551('express'); });
  await page.evaluate(() => window.runAll(false));
  await waitRunDone560(page);
  const r1 = await page.evaluate(() => ({ chap: window.__chap, fiche: window.__fiche, ev: window.__ev, completed: getBatch().completed.slice() }));
  console.log('BENCH560 I base express salarie = ' + JSON.stringify(r1));
  expect(r1.chap).toBe(2);

  // I : changement de perspective -> aucune réindexation, relevés (evidence) réutilisés (neutres, empreinte de contenu)
  await page.evaluate(() => { window.__idx = 0; window.__ev = 0; window.__chap = 0; });
  await switchRole560(page, 'manager');
  const i1 = await index560(page, 10);
  await page.evaluate(() => window.runAll(false)); // manager express = 3 chapitres
  await waitRunDone560(page);
  const rI = await page.evaluate(() => ({ idx: window.__idx, ev: window.__ev, chap: window.__chap, role: currentRole }));
  console.log('BENCH560 I perspective-manager = ' + JSON.stringify(rI));
  expect(rI.idx).toBe(0);  // aucun PDF ré-extrait ni réindexé
  expect(rI.ev).toBe(0);   // relevés factuels communs réutilisés (clé contenu, indépendante du nom et de la perspective)
  expect(rI.chap).toBe(3); // L3 séparée : 3 chapitres manager générés
  expect(rI.role).toBe('manager');

  // retour salarié + J : passage Express -> Standard en reprise : seuls les chapitres manquants sont produits
  await switchRole560(page, 'employee');
  await page.evaluate(() => { window.__idx = 0; window.__chap = 0; window.setMode551('standard'); });
  await page.evaluate(() => window.runAll(true));
  await waitRunDone560(page);
  const rJ = await page.evaluate(() => ({ idx: window.__idx, chap: window.__chap, completed: getBatch().completed.length }));
  console.log('BENCH560 J express->standard = ' + JSON.stringify(rJ));
  expect(rJ.idx).toBe(0);
  expect(rJ.chap).toBe(3); // Standard salarié = 5 chapitres, 2 déjà faits en Express -> +3 seulement
  expect(rJ.completed).toBe(5);

  // K : deux collaborateurs, mêmes noms de fichiers, contenus différents -> empreintes et signatures différentes
  const keys = await page.evaluate(async () => {
    const mk = (txt) => ({ id: 'x' + txt.length + Math.random(), type: 'EA', year: '2024', name: 'EA-2024.pdf', text: txt });
    const a = mk('contenu collaborateur A');
    const b = mk('contenu collaborateur B');
    return { ka: await docKey(a), kb: await docKey(b), fa: documentFingerprint(a), fb: documentFingerprint(b), same: (await docKey(a)) === (await docKey(b)) };
  });
  console.log('BENCH560 K cles-collaborateurs = ' + JSON.stringify(keys));
  expect(keys.same).toBe(false);
  expect(keys.fa).not.toBe(keys.fb);
  // dossier B (mêmes noms, contenu B) : on vide le dossier courant puis on réimporte les mêmes noms avec contenu B
  await page.evaluate(() => { for (const d of [...docs]) { /* suppression unitaire via l'UI pour garder la cohérence */ } });
  for (let i = 0; i < 10; i++) { await page.evaluate(() => { const li = document.querySelector('#docs li'); if (li) { const b = li.querySelectorAll('button'); b[b.length - 1].click(); } }); }
  await expect(page.locator('#docs li')).toHaveCount(0);
  await import10Pdf560(page, 'K', 'collab-B'); // mêmes noms EA-2016..2025.pdf, contenu B
  const sigB = await page.evaluate(() => dossierSignature());
  const k2 = await index560(page, 10);
  console.log('BENCH560 K dossier-B = ' + JSON.stringify({ idx: k2.idx, sigB: sigB.slice(0, 12) }));
  expect(k2.idx).toBe(10); // contenu différent -> nouvelles empreintes -> PAS de réutilisation du cache de A
  // aucune contamination : aucun rapport de A ne doit être présenté pour B
  const entries = await page.evaluate(() => reportEntries(currentRole).length);
  expect(entries).toBe(0);
  expect(net).toBe(0);
  expect(errors).toEqual([]);
});

// ---------- robustesse du cache : corrompu, migration v1, écriture refusée, interruption+reprise ----------
test('v5.6.0 robustesse — cache corrompu réindexé sans casse, migration v1 non destructive, dbPut en échec toléré, interruption+reprise après rechargement', async ({ page }) => {
  test.setTimeout(600000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message.slice(0, 160)));
  await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 60000 });
  await stub560(page, 5);
  const mk = (name, txt) => { const f = path.join(os.tmpdir(), name); fs.writeFileSync(f, txt); return f; };
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.setInputFiles('#dfile', [
    mk('r-A.txt', 'Doc A fictif.\nPoste : testeur. Annee 2024.\nObjectif X : 9/10.\n'),
    mk('r-B.txt', 'Doc B fictif.\nPoste : testeur. Annee 2025.\nRealisation Y documentee.\n'),
    mk('r-C.txt', 'Doc C fictif.\nFormation 2025.\nGF 5 - NR 320.\n')
  ]);
  await expect(page.locator('#docs li')).toHaveCount(3);
  const i0 = await index560(page, 3);
  expect(i0.idx).toBe(3);

  // cache corrompu sur un doc -> réindexé sans erreur, record réparé
  await page.evaluate(async () => { const d = docs[0]; docIndex.delete(d.id); await dbPut(await docKey(d), { notes: 'CORRUPT', blob: 12 }); }); // entrée mémoire vidée aussi, sinon le skip mémoire masque la corruption
  const i1 = await index560(page, 3);
  const repaired = await page.evaluate(async () => { const rec = await dbGet(await docKey(docs[0])); return !!(rec && Array.isArray(rec.notes)); });
  console.log('BENCH560 cache-corrompu = ' + JSON.stringify({ idx: i1.idx, repaired }));
  expect(i1.idx).toBe(1); // seul le doc corrompu est retraité
  expect(repaired).toBe(true);

  // migration v1 : écrire les records sous les ANCIENNES clés (nom inclus), supprimer les v2 -> 0 appel, réécriture v2
  await page.evaluate(async () => {
    docIndex.clear(); docKeyMemo560.clear(); // sinon le skip mémoire masque les clés persistantes
    for (const d of docs) {
      const k1 = await docKeyV1(d);
      const chunks = splitChunks(d.text);
      await dbPut(k1, { model: 'm', provider: 'gemini', name: d.name, type: d.type, year: d.year, notes: chunks.map(() => 'note v1'), chunkCount: chunks.length, created: Date.now() });
      const k2 = await docKey(d);
      const db = await idbConn();
      await new Promise((res, rej) => { const tx = db.transaction('records', 'readwrite'); tx.objectStore('records').delete(k2); tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
    }
  });
  const i2 = await index560(page, 3);
  const migrated = await page.evaluate(async () => { const rec = await dbGet(await docKey(docs[0])); return !!(rec && Array.isArray(rec.notes) && rec.notes[0] === 'note v1'); });
  console.log('BENCH560 migration-v1 = ' + JSON.stringify({ idx: i2.idx, migrated }));
  expect(i2.idx).toBe(0);     // aucun appel IA : le cache v1 est réutilisé
  expect(migrated).toBe(true); // et réécrit en v2 (migration non destructive)

  // dbPut en échec (quota) -> l'indexation continue, compteur d'échecs affiché, docs indexés en mémoire
  await page.evaluate(async () => {
    // on invalide d'abord les entrées v1 ET v2 pour forcer un retraitement complet
    docIndex.clear(); docKeyMemo560.clear();
    for (const d of docs) {
      const db = await idbConn();
      for (const k of [await docKey(d), await docKeyV1(d)]) {
        await new Promise((res) => { const tx = db.transaction('records', 'readwrite'); tx.objectStore('records').delete(k); tx.oncomplete = res; });
      }
    }
    window.__origDbPut560 = dbPut;
    window.dbPut = async () => { throw new Error('QuotaExceededError simulée'); };
  });
  const i3 = await index560(page, 3);
  const msg3 = await page.evaluate(() => [...document.querySelectorAll('#thread .msg')].map(m => m.textContent).join(' '));
  await page.evaluate(() => { window.dbPut = window.__origDbPut560; docIndex.clear(); docKeyMemo560.clear(); }); // on vide aussi la mémoire pour forcer le re-lookup persistant
  console.log('BENCH560 dbput-echec = ' + JSON.stringify({ idx: i3.idx, msg: msg3.slice(-140) }));
  expect(i3.idx).toBe(3); // tout est retraité (rien n'a pu être persisté)...
  expect(msg3).toContain('écriture(s) cache refusée(s)'); // ...mais signalé, sans interrompre l'indexation
  expect(await page.evaluate(() => document.getElementById('indexstat').textContent)).toContain('3/3');
  expect(errors).toEqual([]);
  // on repeuple proprement le cache des 3 petits docs (perdu à cause de l'échec simulé) avant le scénario d'interruption
  const iRe = await index560(page, 3);
  expect(iRe.idx).toBe(3);

  // interruption pendant l'indexation + rechargement + reprise : seuls les extraits manquants sont produits
  let bigTxt = 'Doc volumineux fictif.\n';
  for (let i = 0; i < 3000; i++) bigTxt += 'Ligne ' + i + ' de remplissage fictive numero un, deux, trois.\n'; // lignes uniques (clean() dédoublonne) -> ~160 000 car. -> ~27 extraits
  const big = mk('r-BIG.txt', bigTxt);
  await page.setInputFiles('#dfile', [big]);
  await expect(page.locator('#docs li')).toHaveCount(4);
  await page.evaluate((delay) => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    window.routeGemini = async (job) => { window.__calls = (window.__calls || 0) + 1; if (job === 'index') { window.__idx = (window.__idx || 0) + 1; await sleep(delay); } return { result: { text: '[]', fin: 'STOP' } }; };
  }, 250);
  await page.evaluate(() => { window.__idx = 0; });
  await page.locator('#buildindex').click();
  await page.waitForTimeout(700); // laisser ~2 extraits se terminer et se persister
  await page.evaluate(() => { indexAbort = true; });
  await page.waitForFunction(() => !indexing, null, { timeout: 60000 });
  const savedNotes = await page.evaluate(async () => { const d = docs.find(x => x.name === 'r-BIG.txt'); const rec = await dbGet(await docKey(d)); const chunks = splitChunks(d.text); return { saved: rec && Array.isArray(rec.notes) ? rec.notes.length : 0, total: chunks.length }; });
  console.log('BENCH560 interruption = ' + JSON.stringify(savedNotes));
  expect(savedNotes.saved).toBeGreaterThanOrEqual(1);
  expect(savedNotes.saved).toBeLessThan(savedNotes.total); // indexation bien interrompue au milieu
  await page.reload();
  await page.waitForTimeout(1500);
  await page.waitForFunction(() => document.querySelectorAll('#docs li').length === 4, null, { timeout: 30000 });
  await stub560(page, 5);
  const resumed = await index560(page, 4);
  console.log('BENCH560 reprise-apres-reload = ' + JSON.stringify({ idx: resumed.idx, attendu: savedNotes.total - savedNotes.saved }));
  expect(resumed.idx).toBe(savedNotes.total - savedNotes.saved); // reprise incrémentale : UNIQUEMENT les extraits manquants du gros doc (les 3 petits sont de nouveau en cache)
  expect(errors).toEqual([]);
});

// ---------- audit v5.5.3 : anti double lancement (fiche comprise) + mode affiché figé pendant l'analyse ----------
test('v5.6.0 audit — double lancement impossible (y compris pendant la fiche A4) + sélecteur de mode verrouillé/figé pendant l’analyse', async ({ page }) => {
  test.setTimeout(300000);
  await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 60000 });
  await stub560(page, 5);
  // stub fiche lent pour attraper la fenêtre pendant la génération
  await page.evaluate(() => {
    const o = window.geminiWithRetries;
    window.geminiWithRetries = async (body, onText, job) => {
      const s = JSON.stringify(body || {});
      if (s.indexOf('fiche A4') >= 0) { await new Promise(r => setTimeout(r, 2500)); }
      return o(body, onText, job);
    };
  });
  const mk = (name, txt) => { const f = path.join(os.tmpdir(), name); fs.writeFileSync(f, txt); return f; };
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.setInputFiles('#dfile', [
    mk('dl-A.txt', 'Doc A fictif.\nPoste : testeur. Annee 2024.\nObjectif X : 9/10.\n'),
    mk('dl-B.txt', 'Doc B fictif.\nPoste : testeur. Annee 2025.\nRealisation Y.\n'),
    mk('dl-C.txt', 'Doc C fictif.\nFormation 2025.\nGF 5 - NR 320.\n')
  ]);
  await expect(page.locator('#docs li')).toHaveCount(3);
  await page.evaluate(() => window.setMode551('standard'));
  // triple lancement synchrone : un seul doit partir
  await page.evaluate(() => { window.runAll(true); window.runAll(true); window.runAll(false); });
  // pendant la fiche A4 (2,5 s) : le verrou est déjà posé (runStarting560) et le sélecteur de mode est figé/verrouillé
  await page.waitForFunction(() => (typeof runStarting560 !== 'undefined' && runStarting560 === true) || (typeof batchRunning !== 'undefined' && batchRunning === true), null, { timeout: 15000 });
  await page.waitForTimeout(400); // on est dans la fenêtre de la fiche A4
  const frozen = await page.evaluate(() => {
    const sel = document.getElementById('modesel551');
    window.setMode551('express'); // tentative externe pendant l'analyse
    if (window.renderProgress553) window.renderProgress553();
    return { runStarting: runStarting560, disabled: sel.disabled, value: sel.value, mode551: window.MODE551, progHead: (document.getElementById('prog553-head') || {}).textContent || '' };
  });
  console.log('BENCH560 fige-pendant-run = ' + JSON.stringify(frozen));
  expect(frozen.runStarting).toBe(true);       // verrou posé dès le début, y compris pendant la fiche
  expect(frozen.disabled).toBe(true);          // sélecteur verrouillé pendant l'analyse
  expect(frozen.value).toBe('standard');       // mode affiché = contexte figé du lot (pas 'express')
  expect(frozen.progHead).toContain('Standard'); // la zone de progression affiche aussi le mode figé
  await waitRunDone560(page, 240000);
  const res = await page.evaluate(() => ({ fiche: window.__fiche, chap: window.__chap, completed: getBatch() ? getBatch().completed.length : 0, sel: document.getElementById('modesel551').disabled, runStarting: runStarting560 }));
  console.log('BENCH560 anti-double-lancement = ' + JSON.stringify(res));
  expect(res.fiche).toBe(1);  // une seule génération de fiche malgré 3 lancements
  expect(res.chap).toBe(5);   // un seul lot de 5 chapitres Standard
  expect(res.completed).toBe(5);
  expect(res.sel).toBe(false); // sélecteur déverrouillé après la fin
  expect(res.runStarting).toBe(false); // flag déverrouillé après la fin
});

// ---------- audit v5.5.3 : validation unifiée des chapitres (jamais le seul id de batch.completed) ----------
test('v5.6.0 audit — un id dans batch.completed ne suffit pas : chapterValidCore551 exige un résultat effectif ; la reprise ne régénère que le chapitre réellement invalide', async ({ page }) => {
  test.setTimeout(300000);
  await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 60000 });
  await stub560(page, 5);
  const mk = (name, txt) => { const f = path.join(os.tmpdir(), name); fs.writeFileSync(f, txt); return f; };
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.setInputFiles('#dfile', [
    mk('uv-A.txt', 'Doc A fictif.\nPoste : testeur. Annee 2024.\nObjectif X : 9/10.\n'),
    mk('uv-B.txt', 'Doc B fictif.\nPoste : testeur. Annee 2025.\nRealisation Y.\n'),
    mk('uv-C.txt', 'Doc C fictif.\nFormation 2025.\nGF 5 - NR 320.\n')
  ]);
  await expect(page.locator('#docs li')).toHaveCount(3);
  await page.evaluate(() => { window.setMode551('standard'); window.runAll(false); });
  await waitRunDone560(page);
  expect(await page.evaluate(() => getBatch().completed.length)).toBe(5);
  // simuler un lot "menteur" : id présent dans completed mais AUCUN résultat effectif (DOM + historique supprimés)
  const victim = await page.evaluate(() => {
    const b = getBatch(); const s = b.completed[0]; const label = ACTIONS[s][0];
    document.querySelectorAll('.msg[data-report-title]').forEach(n => { if (n.dataset.reportTitle === label) n.remove(); });
    historySave(historyGet().filter(h => !(h.label === label && h.signature === b.signature)));
    return { s, label, valid: chapterValidCore551(getBatch(), s) };
  });
  console.log('BENCH560 validation-unifiee = ' + JSON.stringify(victim));
  expect(victim.valid).toBe(false); // l'id seul ne valide PAS le chapitre
  // la reprise doit régénérer exactement ce chapitre (et pas les 4 autres)
  await page.evaluate(() => { window.__chap = 0; window.runAll(true); });
  await waitRunDone560(page);
  const after = await page.evaluate(() => ({ chap: window.__chap, completed: getBatch().completed.length, valid: chapterValidCore551(getBatch(), getBatch().completed[0]) }));
  console.log('BENCH560 reprise-ciblee = ' + JSON.stringify(after));
  expect(after.chap).toBe(1);
  expect(after.completed).toBe(5);
  expect(after.valid).toBe(true);
});

// ---------- audit v5.5.3 : fiche A4 — validité effective (>= 3 champs) + brouillon édité manuellement préservé ----------
test('v5.6.0 audit — fiche A4 : brouillon à < 3 champs = invalide (régénéré), brouillon à >= 3 champs édité manuellement = conservé tel quel', async ({ page }) => {
  test.setTimeout(300000);
  await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 60000 });
  await stub560(page, 5);
  const mk = (name, txt) => { const f = path.join(os.tmpdir(), name); fs.writeFileSync(f, txt); return f; };
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.setInputFiles('#dfile', [
    mk('fa-A.txt', 'Doc A fictif.\nPoste : testeur. Annee 2024.\nObjectif X : 9/10.\n'),
    mk('fa-B.txt', 'Doc B fictif.\nPoste : testeur. Annee 2025.\nRealisation Y.\n')
  ]);
  await expect(page.locator('#docs li')).toHaveCount(2);
  await page.evaluate(() => window.setMode551('express'));
  // brouillon "invalide" : seulement 2 champs renseignés
  await page.evaluate(() => {
    const all = JSON.parse(localStorage.getItem('moulinette-eap-v410-drafts') || '{}');
    all[summaryKey()] = { poste: 'Poste fictif', bilan: 'Bilan fictif' }; // 2 champs seulement
    localStorage.setItem('moulinette-eap-v410-drafts', JSON.stringify(all));
  });
  await page.evaluate(() => { window.__fiche = 0; window.runAll(true); });
  await waitRunDone560(page);
  const f1 = await page.evaluate(() => window.__fiche);
  console.log('BENCH560 fiche-2champs = ' + JSON.stringify({ fiche: f1 }));
  expect(f1).toBe(1); // < 3 champs -> fiche regénérée (invalide)
  // maintenant on édite manuellement le brouillon (5 champs, valeur marquée)
  await page.evaluate(() => {
    const all = JSON.parse(localStorage.getItem('moulinette-eap-v410-drafts') || '{}');
    const d = all[summaryKey()] || {};
    d.poste = 'EDIT MANUELLE 560';
    d.bilan = 'Bilan édité'; d.objectifs = 'Obj'; d.actions = 'Act'; d.verif = 'Verif';
    all[summaryKey()] = d;
    localStorage.setItem('moulinette-eap-v410-drafts', JSON.stringify(all));
  });
  await page.reload();
  await page.waitForTimeout(1200);
  await page.waitForFunction(() => document.querySelectorAll('#docs li').length === 2, null, { timeout: 30000 });
  await stub560(page, 5);
  await page.evaluate(() => { window.setMode551('express'); window.__fiche = 0; window.runAll(true); });
  await waitRunDone560(page);
  const f2 = await page.evaluate(() => ({ fiche: window.__fiche, poste: (JSON.parse(localStorage.getItem('moulinette-eap-v410-drafts') || '{}')[summaryKey()] || {}).poste }));
  console.log('BENCH560 fiche-editee = ' + JSON.stringify(f2));
  expect(f2.fiche).toBe(0);            // >= 3 champs -> brouillon valide réutilisé, 0 appel IA
  expect(f2.poste).toBe('EDIT MANUELLE 560'); // l'édition manuelle n'a pas été écrasée
});

// ---------- audit v5.5.3 : exports scopés (dossier+perspective) + VRAI export PDF partiel via fenêtre simulée ----------
test('v5.6.0 audit — export PDF partiel RÉEL (fenêtre.open simulée capturant document.write) : bandeau RAPPORT PARTIEL + chapitres inclus ; export Word scopé dossier+perspective ; 0 appel IA pendant les exports', async ({ page }) => {
  test.setTimeout(300000);
  let net = 0;
  await page.route('**://generativelanguage.googleapis.com/**', r => { net++; r.abort(); });
  await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 60000 });
  await stub560(page, 700);
  const mk = (name, txt) => { const f = path.join(os.tmpdir(), name); fs.writeFileSync(f, txt); return f; };
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.setInputFiles('#dfile', [
    mk('ex-A.txt', 'Doc A fictif.\nPoste : testeur. Annee 2024.\nObjectif X : 9/10.\n'),
    mk('ex-B.txt', 'Doc B fictif.\nPoste : testeur. Annee 2025.\nRealisation Y.\n'),
    mk('ex-C.txt', 'Doc C fictif.\nFormation 2025.\nGF 5 - NR 320.\n')
  ]);
  await expect(page.locator('#docs li')).toHaveCount(3);
  await page.evaluate(() => { window.setMode551('standard'); window.runAll(false); });
  // attendre 1 chapitre validé, lot encore en cours
  await page.waitForFunction(() => { const b = getBatch(); return b && b.completed.length >= 1 && b.completed.length < 5 && (busy || batchRunning); }, null, { timeout: 120000 });
  const doneMid = await page.evaluate(() => getBatch().completed.length);
  const labelDone = await page.evaluate(() => ACTIONS[getBatch().completed[0]][0]);
  // VRAI chemin d'export PDF : #exp -> modale -> #export-confirm, avec window.open simulée
  const c0 = await page.evaluate(() => window.__calls);
  await page.evaluate(() => {
    window.__pdfHtml = null;
    window.open = () => ({
      document: { open() {}, write(h) { window.__pdfHtml = h; }, close() {}, createElement: () => ({ className: '', textContent: '', onclick: null, append() {} }), body: { prepend() {} } },
      close() {}, closed: false, focus() {}, print() {}
    });
  });
  await page.evaluate(() => { document.getElementById('exp').click(); }); // menu -> Exporter en PDF
  await expect(page.locator('#exportmodal')).toBeVisible();
  await page.locator('#export-confirm').click();
  await page.waitForFunction(() => !!window.__pdfHtml, null, { timeout: 30000 });
  const pdf = await page.evaluate(() => window.__pdfHtml);
  const callsAfterPdf = await page.evaluate(() => window.__calls);
  console.log('BENCH560 export-pdf-partiel = ' + JSON.stringify({ len: pdf.length, doneMid, labelDone, callsDelta: callsAfterPdf - c0, partiel: pdf.indexOf('RAPPORT PARTIEL') >= 0, hasLabel: pdf.indexOf(labelDone) >= 0 }));
  expect(pdf).toContain('RAPPORT PARTIEL');           // jamais présenté comme final
  expect(pdf).toContain('chapitres inclus (' + doneMid + '/5)');
  expect(pdf).toContain(labelDone);                  // le chapitre validé est bien dans le PDF
  expect(callsAfterPdf).toBe(c0);                    // export = 0 appel IA
  // arrêt volontaire, puis export Word scopé
  await page.evaluate(() => { document.getElementById('stop').click(); });
  await waitRunDone560(page);
  const wordEmp = await page.evaluate(async () => {
    let captured = null;
    const orig = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (blob) => { captured = blob; return orig(blob); };
    try { wordExport(); } finally { URL.createObjectURL = orig; }
    return captured ? await captured.text() : '';
  });
  const scopedCount = await page.evaluate(() => threadMsgsScoped560().length);
  const totalMsgs = await page.evaluate(() => document.querySelectorAll('#thread .msg').length);
  console.log('BENCH560 export-word-scope = ' + JSON.stringify({ scopedCount, totalMsgs, hasLabel: wordEmp.indexOf(labelDone) >= 0 }));
  expect(scopedCount).toBeGreaterThan(0);
  expect(scopedCount).toBeLessThanOrEqual(totalMsgs);
  expect(wordEmp).toContain(labelDone);
  // changement de perspective -> l'export Word ne doit plus contenir les chapitres salarié
  await switchRole560(page, 'manager');
  const wordMgr = await page.evaluate(async () => {
    let captured = null;
    const orig = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (blob) => { captured = blob; return orig(blob); };
    try { wordExport(); } finally { URL.createObjectURL = orig; }
    return captured ? await captured.text() : '';
  });
  const mgrScoped = await page.evaluate(() => threadMsgsScoped560().length);
  console.log('BENCH560 export-word-manager = ' + JSON.stringify({ mgrScoped, leak: wordMgr.indexOf('Bilan fictif') >= 0, bannerLabelsOk: wordMgr.indexOf(labelDone) >= 0 }));
  expect(mgrScoped).toBe(0);                        // aucun message du dossier courant côté manager
  expect(wordMgr).not.toContain('Bilan fictif');    // aucune fuite de CONTENU de la perspective salarié (le bandeau liste seulement les libellés des chapitres manquants)
  expect(wordEmp).toContain('Bilan fictif');         // le contenu salarié est bien présent côté salarié
  expect(net).toBe(0);
});

// ---------- confidentialité : l'effacement purge TOUS les caches (IDB + mémoire + localStorage) ----------
test('v5.6.0 confidentialité — « Effacer de cet appareil » purge records/docs/snapshots/OCR + caches mémoire (docKeyMemo, evidence, MD) + brouillons/historique/lots', async ({ page }) => {
  test.setTimeout(300000);
  await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 60000 });
  await stub560(page, 5);
  const mk = (name, txt) => { const f = path.join(os.tmpdir(), name); fs.writeFileSync(f, txt); return f; };
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.setInputFiles('#dfile', [
    mk('p-A.txt', 'Doc A fictif.\nPoste : testeur. Annee 2024.\nObjectif X : 9/10.\n'),
    mk('p-B.txt', 'Doc B fictif.\nPoste : testeur. Annee 2025.\nRealisation Y.\n')
  ]);
  await expect(page.locator('#docs li')).toHaveCount(2);
  await index560(page, 2);
  await page.evaluate(() => { window.setMode551('express'); window.runAll(false); });
  await waitRunDone560(page);
  const before = await page.evaluate(async () => {
    const count = (db, store) => idbConn(db).then(d => new Promise((res, rej) => { const tx = d.transaction(store, 'readonly'); const r = tx.objectStore(store).count(); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
    return {
      records: await count('moulinette-eap-index-v2', 'records'),
      docs: await count('moulinette-eap-index-v2', 'docs'),
      snaps: await count('moulinette-eap-index-v2', 'snapshots'),
      ocr: await count('moulinette-eap-ocr', 'records'),
      docIndex: docIndex.size, memo: docKeyMemo560.size, evMem: evidenceMemory430.size,
      batch: !!localStorage.getItem('eap_batch_v1-employee') || Object.keys(localStorage).some(k => k.indexOf('batch') >= 0),
      draft: !!(JSON.parse(localStorage.getItem('moulinette-eap-v410-drafts') || '{}')[summaryKey()]),
      hist: historyGet().length
    };
  });
  console.log('BENCH560 avant-effacement = ' + JSON.stringify(before));
  expect(before.records).toBeGreaterThan(0);
  expect(before.docIndex).toBe(2);
  // effacement via le vrai bouton (dialog auto-accept)
  await page.locator('#docs-clear435').click();
  await page.waitForFunction(() => docs.length === 0 && docIndex.size === 0, null, { timeout: 30000 });
  await page.waitForTimeout(800);
  const after = await page.evaluate(async () => {
    const count = (db, store) => idbConn(db).then(d => new Promise((res, rej) => { const tx = d.transaction(store, 'readonly'); const r = tx.objectStore(store).count(); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
    return {
      records: await count('moulinette-eap-index-v2', 'records'),
      docs: await count('moulinette-eap-index-v2', 'docs'),
      snaps: await count('moulinette-eap-index-v2', 'snapshots'),
      ocr: await count('moulinette-eap-ocr', 'records'),
      docIndex: docIndex.size, memo: docKeyMemo560.size, evMem: evidenceMemory430.size, mdCache: MD_CACHE530.size,
      draft: !!(JSON.parse(localStorage.getItem('moulinette-eap-v410-drafts') || '{}')[summaryKey()]),
      hist: historyGet().length,
      ana: JSON.stringify(readLocal410('assistrh_ana551', {}))
    };
  });
  console.log('BENCH560 apres-effacement = ' + JSON.stringify(after));
  expect(after.records).toBe(0);
  expect(after.docs).toBe(0);
  expect(after.snaps).toBe(0);
  expect(after.ocr).toBe(0);
  expect(after.docIndex).toBe(0);
  expect(after.memo).toBe(0);   // v5.6.0 : purge des empreintes mémoïsées
  expect(after.evMem).toBe(0);  // v5.6.0 : purge du cache de relevés en mémoire
  expect(after.mdCache).toBe(0); // v5.6.0 : purge du cache de rendu MD
  expect(after.draft).toBe(false);
  expect(after.hist).toBe(0);
});

// ---------- indicateurs de performance dans les options avancées ----------
test('v5.6.0 indicateurs — section #sec-cache560 dans les options avancées : docs sélectionnés/indexés/à indexer, taux de réutilisation, stockage navigateur', async ({ page }) => {
  test.setTimeout(300000);
  await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 60000 });
  await stub560(page, 5);
  const mk = (name, txt) => { const f = path.join(os.tmpdir(), name); fs.writeFileSync(f, txt); return f; };
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.setInputFiles('#dfile', [mk('ind-A.txt', 'Doc A fictif.\nPoste : testeur. Annee 2024.\n'), mk('ind-B.txt', 'Doc B fictif.\nAnnee 2025.\n')]);
  await expect(page.locator('#docs li')).toHaveCount(2);
  await index560(page, 2);
  // la section est dans les options avancées (adv520)
  await page.evaluate(() => { document.body.classList.add('adv-on520'); });
  await page.evaluate(() => { if (window.renderCacheStats560) window.renderCacheStats560(); });
  await page.waitForFunction(() => document.getElementById('cache-stats560').textContent.indexOf('Stockage navigateur') >= 0, null, { timeout: 15000 });
  const txt = await page.evaluate(() => document.getElementById('cache-stats560').textContent);
  console.log('BENCH560 indicateurs = ' + JSON.stringify(txt.slice(0, 220)));
  expect(txt).toContain('Documents sélectionnés : 2');
  expect(txt).toContain('déjà indexés : 2');
  expect(txt).toContain('à indexer : 0');
  expect(txt).toContain('Taux de réutilisation');
  expect(txt).toContain('100 %');
  expect(txt).toContain('Stockage navigateur');
  // aucune clé API dans les indicateurs ni dans les exports
  expect(txt).not.toContain('AIza'+'FAKEKEY');
  const wordHtml = await page.evaluate(async () => {
    let captured = null;
    const orig = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (blob) => { captured = blob; return orig(blob); };
    try { wordExport(); } finally { URL.createObjectURL = orig; }
    return captured ? await captured.text() : '';
  });
  expect(wordHtml).not.toContain('AIza'+'FAKEKEY');
});
