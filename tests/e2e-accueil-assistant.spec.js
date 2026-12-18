const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;

// INIT avec mode Assistant actif (comportement par defaut d'un nouvel utilisateur)
const INIT_ASSIST = () => {
  try {
    localStorage.setItem('eap-assistant420', 'true');
    localStorage.setItem('eap-welcome420', 'true');
    localStorage.setItem('eap_adv439', '1');
    localStorage.setItem('eap_adv520', '1');
  } catch (e) {}
};
const INIT_CLASSIC = () => {
  try {
    localStorage.setItem('eap-assistant420', 'false');
    localStorage.setItem('eap-welcome420', 'true');
    localStorage.setItem('eap_adv439', '1');
    localStorage.setItem('eap_adv520', '1');
  } catch (e) {}
};

async function visiblePaneState(page) {
  return page.evaluate(() => {
    const pane = [...document.querySelectorAll('.tabpane')].find(p => !p.hidden);
    const r = pane ? pane.getBoundingClientRect() : null;
    const mid = document.elementFromPoint(Math.round(innerWidth / 2), Math.round(innerHeight * 0.55));
    const midTxt = mid ? (mid.innerText || mid.textContent || '').trim() : '';
    return {
      asst: document.body.classList.contains('eap410'),
      tab: pane ? pane.getAttribute('data-tabpane') : null,
      h: r ? Math.round(r.height) : 0,
      midTxt: midTxt.slice(0, 80),
    };
  });
}

async function openDockAccueil(page) {
  await page.evaluate(() => {
    const t = document.querySelector('.eap-tabs410 button[data-k360]');
    if (t) t.click();
  });
  await page.waitForTimeout(300);
}

async function clickHeroCard(page, label) {
  await page.evaluate((lab) => {
    const els = [...document.querySelectorAll('.hero-cards550 button')].filter(c => c.textContent.includes(lab));
    if (els.length) els[els.length - 1].click();
  }, label);
  await page.waitForTimeout(500);
}

// ---------- n°1 : en mode Assistant, les 3 cartes de l'accueil ne mènent plus à une page blanche ----------
test('n°1 cartes accueil en mode Assistant : bascule en mode onglets + panneau visible', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message)));
  page.on('dialog', d => d.accept());
  await page.addInitScript(INIT_ASSIST);
  await page.goto(appUrl);
  await page.waitForTimeout(1200);
  expect(await page.evaluate(() => document.body.classList.contains('eap410'))).toBe(true);
  await openDockAccueil(page);
  // les 3 cartes sont bien présentes dans l'accueil docké
  const nbCards = await page.evaluate(() => document.querySelectorAll('.hero-cards550 button').length);
  expect(nbCards).toBeGreaterThanOrEqual(3);

  const cas = [
    ['Mon dossier professionnel', 'dossier'],
    ['Mon bilan', 'analyser'],
    ['Ma fiche A4', 'dossier'],
  ];
  for (const [label, tab] of cas) {
    await clickHeroCard(page, label);
    const st = await visiblePaneState(page);
    expect(st.asst, label + ' : mode Assistant quitte').toBe(false);
    expect(st.tab, label + ' : onglet actif').toBe(tab);
    expect(st.h, label + ' : panneau rendu (hauteur > 100)').toBeGreaterThan(100);
    expect(st.midTxt.length, label + ' : contenu texte visible au centre de l\'écran').toBeGreaterThan(10);
    // on revient sur l'accueil docké pour le clic suivant
    await page.evaluate(() => { const b = document.querySelector('.tabs [data-tab="accueil"]'); if (b) b.click(); window.scrollTo(0, 0); });
    await page.waitForTimeout(300);
    // en mode classique, on rebascule en Assistant pour tester la carte suivante
    await page.evaluate(() => { const sw = document.getElementById('assistant-switch420'); if (sw) sw.click(); });
    await page.waitForTimeout(400);
    await openDockAccueil(page);
  }
  expect(errors).toEqual([]);
});

// ---------- n°2 : raccourci clavier 2 (dossier) en mode Assistant ----------
test('n°2 raccourci clavier en mode Assistant : dossier visible, pas de page blanche', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message)));
  page.on('dialog', d => d.accept());
  await page.addInitScript(INIT_ASSIST);
  await page.goto(appUrl);
  await page.waitForTimeout(1200);
  await openDockAccueil(page);
  await page.keyboard.press('2');
  await page.waitForTimeout(500);
  const st = await visiblePaneState(page);
  expect(st.asst).toBe(false);
  expect(st.tab).toBe('dossier');
  expect(st.h).toBeGreaterThan(100);
  expect(st.midTxt.length).toBeGreaterThan(10);
  expect(errors).toEqual([]);
});

// ---------- n°3 : l'accueil docké reste utilisable en mode Assistant (non-régression) ----------
test('n°3 accueil docké en mode Assistant : cartes visibles, Assistant reste actif', async ({ page }) => {
  page.on('dialog', d => d.accept());
  await page.addInitScript(INIT_ASSIST);
  await page.goto(appUrl);
  await page.waitForTimeout(1200);
  await openDockAccueil(page);
  const st = await page.evaluate(() => {
    const cards = document.querySelectorAll('.hero-cards550 button');
    const pane = document.querySelector('.tabpane[data-tabpane="accueil"]');
    return {
      asst: document.body.classList.contains('eap410'),
      nb: cards.length,
      paneVisible: pane && !pane.hidden && pane.getBoundingClientRect().height > 100,
    };
  });
  expect(st.asst).toBe(true);
  expect(st.nb).toBeGreaterThanOrEqual(3);
  expect(st.paneVisible).toBe(true);
});

// ---------- n°4 : en mode Assistant, « Ouvrir les réglages » ouvre toujours la boîte de dialogue (pas de bascule forcée) ----------
test('n°4 réglages en mode Assistant : modale ouverte, mode Assistant conservé', async ({ page }) => {
  page.on('dialog', d => d.accept());
  await page.addInitScript(INIT_ASSIST);
  await page.goto(appUrl);
  await page.waitForTimeout(1200);
  await page.evaluate(() => { if (typeof gotoReglages433 === 'function') gotoReglages433(); });
  await page.waitForTimeout(400);
  const st = await page.evaluate(() => ({
    asst: document.body.classList.contains('eap410'),
    modalOpen: !!(document.getElementById('eap-settings410') && document.getElementById('eap-settings410').open),
  }));
  expect(st.asst).toBe(true);
  expect(st.modalOpen).toBe(true);
});

// ---------- n°5 : mode classique inchangé (régression) + mobile 390 px en mode Assistant ----------
test('n°5 carte accueil en mode classique + mobile 390px en mode Assistant', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message)));
  page.on('dialog', d => d.accept());
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(INIT_CLASSIC);
  await page.goto(appUrl);
  await page.waitForTimeout(1200);
  await clickHeroCard(page, 'Mon dossier professionnel');
  let st = await visiblePaneState(page);
  expect(st.asst).toBe(false);
  expect(st.tab).toBe('dossier');
  expect(st.h).toBeGreaterThan(100);

  // puis en mode Assistant sur mobile
  await page.evaluate(() => { const sw = document.getElementById('assistant-switch420'); if (sw) sw.click(); });
  await page.waitForTimeout(400);
  await openDockAccueil(page);
  await clickHeroCard(page, 'Mon bilan');
  st = await visiblePaneState(page);
  expect(st.asst).toBe(false);
  expect(st.tab).toBe('analyser');
  expect(st.h).toBeGreaterThan(100);
  expect(st.midTxt.length).toBeGreaterThan(10);
  // aucun débordement horizontal à 390 px
  const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollW).toBeLessThanOrEqual(391);
  expect(errors).toEqual([]);
});
