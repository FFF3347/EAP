const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const root = path.join(__dirname, '..');
const dmDir = path.join(root, 'docs', 'data-map');
const appUrl = '/docs/data-map/index.html';
const jsonPath = path.join(dmDir, 'data-map.json');
const DM = JSON.parse(fs.readFileSync(jsonPath, 'utf8')); // attentes dynamiques depuis la source de vérité
const DM_VER = 'v' + DM.meta.version;
const DM_COMMIT7 = (DM.meta.commit || '').slice(0, 7);
const DM_ITEMS = DM.items.length;
const DM_STRAT = DM.items.filter(i => i.strategic).length;
const DM_FAMS = DM.families.length;
const DM_MISSING = DM.items.filter(i => i.exploitation === 'missing').length;
test.use({ acceptDownloads: true }); // export SVG/PNG déclenche un téléchargement

// ---------- statique (sans navigateur) ----------
test('data-map — app.js syntaxiquement valide (node --check)', () => {
  execSync(`node --check ${path.join(dmDir, 'app.js')}`, { stdio: 'pipe' });
});

test('data-map — data-map.json valide : schéma, relations, familles, méta, aucun pattern de clé API', () => {
  const d = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  expect(d.meta.version).toMatch(/^\d+\.\d+\.\d+$/);
  expect(d.meta.commit).toMatch(/^[0-9a-f]{40}$/);
  expect(d.meta.analyzedAt).toBeTruthy();
  expect(d.meta.countingRules).toContain('items[]');
  const ids = new Set(d.items.map(i => i.id));
  expect(ids.size).toBe(d.items.length);
  const famIds = new Set(d.families.map(f => f.id));
  expect(d.families.length).toBe(DM_FAMS);
  expect(d.items.length).toBeGreaterThanOrEqual(60);
  for (const it of d.items) {
    expect(famIds.has(it.family)).toBe(true);
    expect(Object.keys(d.meta.exploitationLevels)).toContain(it.exploitation);
    expect(Object.keys(d.meta.sources)).toContain(it.source);
    expect(Object.keys(d.meta.sensitivities)).toContain(it.sensitivity);
    for (const r of it.relations || []) expect(ids.has(r)).toBe(true);
    for (const k of ['label', 'tech', 'desc', 'location', 'type', 'format', 'quality']) expect(it[k]).toBeTruthy();
  }
  const raw = fs.readFileSync(jsonPath, 'utf8');
  expect(raw).not.toMatch(/AIza[0-9A-Za-z_\-]{20,}/); // aucun secret
  expect(raw).not.toMatch(/\b\d{3}[-. ]?\d{3}[-. ]?\d{3}[-. ]?\d{4}\b/); // aucun téléphone
  expect(d.meta.auto.localStorageKeys.length).toBeGreaterThan(15);
  expect(d.meta.auto.idbDatabases).toContain('moulinette-eap-index-v2');
});

test('data-map — inventory-data.py --check passe (pas de dérive scan/JSON)', () => {
  const out = execSync('python3 tools/inventory-data.py --check', { cwd: root, encoding: 'utf8' });
  expect(out).toContain('--check OK');
});

test('data-map — les livrables documentaires existent et référencent la version', () => {
  for (const f of ['README.md', 'data-dictionary.md', 'data-dictionary.csv', 'data-flows.md', 'data-audit.md', 'data-roadmap.md', 'index.html', 'styles.css', 'app.js']) {
    expect(fs.existsSync(path.join(dmDir, f))).toBe(true);
  }
  const dict = fs.readFileSync(path.join(dmDir, 'data-dictionary.md'), 'utf8');
  expect(dict).toContain(DM_VER);
  expect(dict).toContain(DM_COMMIT7);
  const csv = fs.readFileSync(path.join(dmDir, 'data-dictionary.csv'), 'utf8');
  expect(csv.split('\n').length).toBeGreaterThanOrEqual(DM_ITEMS + 1); // items + en-tête
  const flows = fs.readFileSync(path.join(dmDir, 'data-flows.md'), 'utf8');
  expect(flows).toContain('```mermaid');
  const idx = fs.readFileSync(path.join(dmDir, 'index.html'), 'utf8');
  expect(idx).toContain('<html lang="fr">');
  expect(idx).not.toMatch(/(src|href)\s*=\s*"https?:/); // aucune ressource externe
});

// ---------- navigateur ----------
test.beforeEach(async ({ page }) => {
  await page.goto(appUrl);
  await page.waitForFunction(() => window.__DM && window.__DM.state.data, null, { timeout: 15000 });
});

test('data-map n°1 — la carte se rend : racine + familles + items, métadonnées en en-tête', async ({ page }) => {
  const r = await page.evaluate(() => ({
    root: !!document.querySelector('#nodes .node.root'),
    fams: document.querySelectorAll('#nodes .node.family').length,
    items: document.querySelectorAll('#nodes .node.item').length,
    edges: document.querySelectorAll('#edges .edge').length,
    relEdges: document.querySelectorAll('#edges .edge.rel').length,
    meta: document.getElementById('metaline').textContent,
    ver: document.getElementById('verline').textContent,
  }));
  console.log('DMAP', JSON.stringify(r));
  expect(r.root).toBe(true);
  expect(r.fams).toBe(DM_FAMS);
  expect(r.items).toBe(DM_ITEMS);
  expect(r.edges).toBeGreaterThan(60);
  expect(r.relEdges).toBeGreaterThan(10);
  expect(r.ver).toContain(DM_VER);
  expect(r.meta).toContain(DM_COMMIT7);
});

test('data-map n°2 — recherche : surlignage + Entrée centre sur le 1er résultat', async ({ page }) => {
  await page.fill('#q', 'ocr');
  const hits = await page.evaluate(() => document.querySelectorAll('#nodes .node.item.hit').length);
  expect(hits).toBeGreaterThanOrEqual(2); // D03, D14, D22…
  await page.press('#q', 'Enter');
  await page.waitForTimeout(200);
  const sel = await page.evaluate(() => window.__DM.state.sel);
  expect(sel).toMatch(/^D\d+$/);
  expect(await page.locator('#detail.open').count()).toBe(1);
  expect(await page.locator('#detail').textContent()).toContain(sel);
});

test('data-map n°3 — filtres : exploitation=manquante n\'affiche que les 🟣 ; stratégique seulement réduit le compte', async ({ page }) => {
  await page.selectOption('#f-exp', 'missing');
  await page.waitForTimeout(150);
  let n = await page.evaluate(() => document.querySelectorAll('#nodes .node.item').length);
  expect(n).toBe(DM_MISSING);
  await page.selectOption('#f-exp', 'all');
  await page.check('#f-strat');
  await page.waitForTimeout(150);
  n = await page.evaluate(() => document.querySelectorAll('#nodes .node.item').length);
  expect(n).toBe(DM_STRAT);
});

test('data-map n°4 — clic famille = replier/déplier ; isolement de famille via le sélecteur', async ({ page }) => {
  const fam = await page.evaluate(() => {
    const d = window.__DM.state.data;
    const f = d.families[0].id;
    return { fam: f, total: d.items.length, famN: d.items.filter(i => i.family === f).length };
  });
  await page.locator(`#nodes .node.family[data-id="${fam.fam}"]`).click();
  await page.waitForTimeout(150);
  let n = await page.evaluate(() => document.querySelectorAll('#nodes .node.item').length);
  expect(n).toBe(fam.total - fam.famN);
  await page.locator(`#nodes .node.family[data-id="${fam.fam}"]`).click(); // déplier
  await page.waitForTimeout(150);
  n = await page.evaluate(() => document.querySelectorAll('#nodes .node.item').length);
  expect(n).toBe(fam.total);
  await page.selectOption('#f-fam', fam.fam);
  await page.waitForTimeout(150);
  n = await page.evaluate(() => document.querySelectorAll('#nodes .node.item').length);
  const fams = await page.evaluate(() => document.querySelectorAll('#nodes .node.family').length);
  expect(n).toBe(fam.famN);
  expect(fams).toBe(1);
});

test('data-map n°5 — panneau détail complet + relations cliquables + isolement depuis le détail', async ({ page }) => {
  await page.evaluate(() => window.__DM.select('D35'));
  const txt = await page.locator('#detail').textContent();
  expect(txt).toContain('D35');
  expect(txt).toContain('CERNE');
  expect(txt).toContain('stratégique');
  expect(await page.locator('#detail a[href*="github.com/FFF3347/EAP"]').count()).toBeGreaterThan(0);
  const relBtns = await page.locator('#detail .relbtn').count();
  expect(relBtns).toBeGreaterThan(0);
  await page.locator('#detail .relbtn').first().click();
  await page.waitForTimeout(150);
  const sel = await page.evaluate(() => window.__DM.state.sel);
  expect(sel).not.toBe('D35');
  // isolement de la famille depuis le détail
  await page.evaluate(() => window.__DM.select('D35'));
  await page.locator('#diso').click();
  await page.waitForTimeout(150);
  const fams = await page.evaluate(() => document.querySelectorAll('#nodes .node.family').length);
  expect(fams).toBe(1);
});

test('data-map n°6 — export SVG produit un SVG sérialisé valide ; zoom/pan modifient la vue', async ({ page }) => {
  const svg = await page.evaluate(() => window.__DM.exportSVG());
  expect(svg.startsWith('<svg')).toBe(true);
  expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
  expect(svg).toContain('class="node');
  await page.evaluate(() => { window.__DM.state.view.k = 2; window.__DM.state.view.x = 100; });
  await page.locator('#zin').click();
  const k = await page.evaluate(() => window.__DM.state.view.k);
  expect(k).toBeGreaterThan(2);
  await page.locator('#zreset').click();
  const v = await page.evaluate(() => window.__DM.state.view);
  expect(v.k).toBe(1);
});

test('data-map n°7 — tableau de bord : indicateurs calculés depuis le JSON avec règles affichées', async ({ page }) => {
  await page.locator('#btn-dash').click();
  await page.waitForTimeout(200);
  const r = await page.evaluate(() => {
    const s = window.__DM.stats();
    return {
      total: s.total, strategic: s.strategic, taux: s.taux,
      dash: document.getElementById('dash').textContent,
      cards: document.querySelectorAll('#dash .card .n').length,
      bars: document.querySelectorAll('#dash .bars .bar').length,
    };
  });
  console.log('DASH', JSON.stringify({ total: r.total, strategic: r.strategic, taux: r.taux, cards: r.cards, bars: r.bars }));
  const exp = await page.evaluate(() => {
    const d = window.__DM.state.data;
    const n = d.items.length, m = d.items.filter(i => i.exploitation === 'missing').length;
    const e = d.items.filter(i => i.exploitation === 'exploited').length, u = d.items.filter(i => i.exploitation === 'underexploited').length;
    return { total: n, strat: d.items.filter(i => i.strategic).length, taux: (e + 0.5 * u) / (n - m), tauxTxt: (Math.round(((e + 0.5 * u) / (n - m)) * 1000) / 10) + ' %' };
  });
  expect(r.total).toBe(exp.total);
  expect(r.strategic).toBe(exp.strat);
  expect(Math.abs(r.taux - exp.taux)).toBeLessThan(1e-9);
  expect(r.cards).toBe(8); // 8 cartes KPI du tableau de bord (fixes, indépendantes du nb de familles)
  expect(r.bars).toBeGreaterThanOrEqual(13); // 5 niveaux + top sources
  expect(r.dash).toContain(exp.tauxTxt);
  expect(r.dash).toContain('Règles de calcul');
  await page.locator('#dash-close').click();
  expect(await page.locator('#dash.open').count()).toBe(0);
});

test('data-map n°8 — aucune requête réseau externe au chargement de la page (hors data-map.json/styles.css/app.js relatifs)', async ({ page }) => {
  const external = [];
  page.on('request', req => { const u = req.url(); if (!u.startsWith('http://127.0.0.1:8123') && !u.startsWith('data:') && !u.startsWith('blob:')) external.push(u); });
  await page.reload();
  await page.waitForFunction(() => window.__DM && window.__DM.state.data, null, { timeout: 15000 });
  await page.waitForTimeout(800);
  expect(external).toEqual([]);
});
