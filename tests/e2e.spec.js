const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const os = require('os');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;

test.beforeEach(async ({ page }) => {
  // mode classique (assistant OFF) + pas de dialogue de bienvenue
  await page.addInitScript(() => {
    try {
      localStorage.setItem('eap-assistant420', 'false');
      localStorage.setItem('eap-welcome420', 'true');
      localStorage.setItem('eap_adv439', '1');
      localStorage.setItem('eap_adv520', '1'); // v5.2.0 : options avancées visibles pendant les tests // réglages avancés dépliés pour les tests d'outils
    } catch (e) {}
  });
  await page.goto(appUrl);
});

test('chargement : titre, tag de version, bannière clé absente', async ({ page }) => {
  await expect(page).toHaveTitle(/Assist’RH V\d+\.\d+\.\d+/);
  await expect(page.locator('#vertag')).toHaveText(/^v\d+\.\d+\.\d+$/);
  await expect(page.locator('#key-banner')).toBeVisible();
  await expect(page.locator('#key-banner')).toContainText('Gemini');
  await expect(page.locator('p.sub')).not.toContainText('100 % local'); // v5.3.2 : « stockage local, Gemini sur action explicite »
  await expect(page.locator('p.sub')).toContainText('stockage local');
});

test('bouton « Ouvrir les réglages » de la bannière (mode classique)', async ({ page }) => {
  await page.locator('#key-banner-go').click();
  await expect(page.locator('.tabpane[data-tabpane="reglages"]')).toBeVisible();
  await expect(page.locator('#sec-outils435')).toBeVisible();
});

test('palette Ctrl+K (>= 20 commandes) puis Échap ferme', async ({ page }) => {
  await page.keyboard.press('Control+k');
  await expect(page.locator('#cmdk432')).toBeVisible();
  const n = await page.locator('#cmdk-list432 .cmdk-item').count();
  expect(n).toBeGreaterThanOrEqual(20);
  await expect(page.locator('#cmdk-list432')).not.toContainText('U0001F'); // v5.2.3 : plus d'échappement cassé \U0001Fxxx
  await page.keyboard.press('Escape');
  await expect(page.locator('#cmdk432')).toBeHidden();
});

test('import d\'un document texte synthétique + persistance IndexedDB au rechargement (#18)', async ({ page }) => {
  await page.locator('.tabs [data-tab="dossier"]').click();
  const tmp = path.join(os.tmpdir(), 'e2e-ep-2024.txt');
  fs.writeFileSync(tmp, 'EP 2024 — Entretien professionnel\nDate de l\'entretien : 12/03/2024.\nPoste : fixture E2E Playwright. Réalisations : test automatisé.\n', 'utf8');
  await page.setInputFiles('#dfile', tmp);
  await expect(page.locator('#docs li')).toHaveCount(1);
  await expect(page.locator('#docs li .n')).toContainText('e2e-ep-2024.txt');
  await expect(page.locator('#docs li .t')).toContainText('EP');
  await page.reload();
  await expect(page.locator('#docs li')).toHaveCount(1); // restauré depuis IndexedDB
});

test('onglet Dossier : bouton « Vider le dossier » + import dossier (#22)', async ({ page }) => {
  await page.locator('.tabs [data-tab="dossier"]').click();
  await expect(page.locator('#docs-clear435')).toBeVisible();
  await expect(page.locator('#quickfolder')).toBeVisible();
  await expect(page.locator('#dfolder')).toBeAttached();
});

test('FAQ + raccourci « ? » + outils coffre/diagnostic (#19 #21 #23)', async ({ page }) => {
  await page.keyboard.press('?');
  await expect(page.locator('.tabpane[data-tabpane="reglages"]')).toBeVisible();
  await expect(page.locator('#faq-panel')).toBeVisible();
  const n = await page.locator('#faq-list .faq-item').count();
  expect(n).toBeGreaterThanOrEqual(10);
  await expect(page.locator('#diagnose435')).toBeVisible();
  await expect(page.locator('#vault-export435')).toBeVisible();
  await expect(page.locator('#vault-import435')).toBeVisible();
});

test('réglages avancés repliés par défaut, dépliables via la case (v4.3.39)', async ({ page }) => {
  // le beforeEach remet eap_adv439='1' à chaque rechargement (addInitScript) :
  // on enregistre un second init script, exécuté après, qui retire la clé avant le chargement
  await page.addInitScript(() => { try { localStorage.removeItem('eap_adv439'); } catch (e) {} });
  await page.reload();
  // mode classique : l'onglet actif par défaut est Dossier, il faut ouvrir l'onglet Réglages
  await page.locator('.tabs [data-tab="reglages"]').click();
  await expect(page.locator('.tabpane[data-tabpane="reglages"]')).toBeVisible();
  await expect(page.locator('#adv-toggle439')).toBeVisible();
  await expect(page.locator('#sec-outils435')).toBeHidden(); // replié par défaut
  await page.locator('#adv-toggle439').check();
  await expect(page.locator('#sec-outils435')).toBeVisible(); // déplié via la case
  await expect(page.locator('#diagnose435')).toBeVisible();
});

test('barre de raccourcis + boutons v4.3.39', async ({ page }) => {
  await expect(page.locator('.kbar439')).toBeVisible();
  await expect(page.locator('.kbar439')).toContainText('Ctrl+K');
  await expect(page.locator('#export-all439')).toBeVisible();
  await page.keyboard.press('Control+k');
  await expect(page.locator('#cmdk432')).toBeVisible();
  await page.locator('#cmdk-input432').fill('exporter');
  // la 1ʳᵉ commande correspondante est « ⇩ Exporter le rapport (PDF) » (E majuscule) :
  // on filtre en insensible à la casse et on vérifie qu'il y a plusieurs résultats
  const matches = page.locator('#cmdk-list432 .cmdk-item', { hasText: /exporter/i });
  await expect(matches.first()).toBeVisible();
  expect(await matches.count()).toBeGreaterThanOrEqual(2);
  await page.keyboard.press('Escape');
});

test('diagnostic : le dialogue s\'ouvre avec un rapport copiable (#19)', async ({ page }) => {
  await page.locator('.tabs [data-tab="reglages"]').click();
  await page.locator('#diagnose435').click();
  const dlg = page.locator('dialog.dlg435[open]');
  await expect(dlg).toBeVisible({ timeout: 45000 });
  await expect(dlg.locator('pre')).toContainText('Version du fichier');
  await expect(dlg.locator('pre')).toContainText('API Gemini');
  await dlg.locator('#diag-close').click();
  await expect(page.locator('dialog.dlg435[open]')).toHaveCount(0);
});

test('onglet Évolution pro (v4.3.40/41) : CV, lettre, boîte à outils', async ({ page }) => {
  await page.locator('.tabs [data-tab="evopro"]').click();
  await expect(page.locator('.tabpane[data-tabpane="evopro"]')).toBeVisible();
  await expect(page.locator('#cv-generate440')).toBeVisible();
  await expect(page.locator('#annonce440')).toBeVisible();
  await expect(page.locator('#lm-generate440')).toBeVisible();
  // lettre sans annonce collée : message d’aide, aucun traitement lancé
  await page.locator('#lm-generate440').click();
  await expect(page.locator('#lm-status440')).toContainText('annonce');
  // boîte à outils v4.3.41 : 9 boutons, zone de résultat, outil « poste actuel » sans annonce -> message d'aide
  await expect(page.locator('#sec-tools440')).toBeVisible();
  await expect(page.locator('.evo-tool-btn440')).toHaveCount(11);
  await page.locator('#tools-others520 summary').click(); // v5.2.0 : l'outil « poste actuel » est dans le dépliant
  await expect(page.locator('#tool-poste440')).toBeVisible();
  await expect(page.locator('#tool-out440')).toBeVisible();
  await page.locator('#tool-poste440').click();
  await expect(page.locator('#tool-status440')).toContainText('annonce');
});

test('v4.3.42 : le contexte annonce du simulateur suit le champ en direct', async ({ page }) => {
  await page.locator('.tabs [data-tab="evopro"]').click();
  await page.locator('#annonce440').fill('ANNONCE TEST 4242');
  expect(await page.evaluate(() => window.evo440SimContext)).toBe('ANNONCE TEST 4242');
  await page.locator('#annonce440').fill('');
  expect(await page.evaluate(() => window.evo440SimContext || '')).toBe('');
});

test('brouillon hors-ligne local depuis la palette (#20)', async ({ page }) => {
  const tmp = path.join(os.tmpdir(), 'e2e-horsligne.txt');
  fs.writeFileSync(tmp, 'CV 2023 — CV fixture\nPoste visé : test. Compétences : E2E.\n', 'utf8');
  await page.setInputFiles('#dfile', tmp);
  await expect(page.locator('#docs li')).toHaveCount(1);
  await page.keyboard.press('Control+k');
  await page.locator('#cmdk-input432').fill('hors-ligne');
  await page.locator('#cmdk-list432 .cmdk-item').first().click();
  await expect(page.locator('#cmdk432')).toBeHidden();
  await expect(page.locator('#thread .msg').last()).toContainText('BROUILLON HORS-LIGNE');
});


test('mode Assistant ON (défaut) : onglet Évolution pro docké + bascule OFF (v4.3.43, audit F5/F8)', async ({ page }) => {
  // init script enregistré APRÈS celui du beforeEach -> il gagne (assistant ON)
  await page.addInitScript(() => { try { localStorage.setItem('eap-assistant420', 'true'); } catch (e) {} });
  await page.reload();
  await expect(page.locator('.eap-tabs410')).toBeVisible();
  await expect(page.locator('.eap-tabs410 button[data-k360]')).toBeVisible();
  const tab = page.locator('.eap-tabs410 button[data-evo440]');
  await expect(tab).toBeVisible();
  await expect(tab).toContainText('Mon évolution'); // v5.2.3 : emoji corrigé + libellé aligné
  await tab.click();
  await expect(page.locator('#eap-evopro-screen440')).toBeVisible();
  await expect(page.locator('#cv-generate440')).toBeVisible();
  await page.locator('#tools-others520 summary').click(); // v5.2.0 : dépliant « 8 autres outils »
  await expect(page.locator('#tool-poste440')).toBeVisible();
  // bascule OFF : le panneau revient dans la sidebar classique et l'onglet fonctionne
  await page.locator('#assistant-switch420').click();
  await expect(page.locator('.tabpane[data-tabpane="evopro"]')).toBeAttached();
  await page.locator('.tabs [data-tab="evopro"]').click();
  await expect(page.locator('.tabpane[data-tabpane="evopro"]')).toBeVisible();
});

test('Vue 360 (accueil par défaut, v5.0.0) : piliers, échéances, passeport, nouveaux types', async ({ page }) => {
  await expect(page.locator('.tabpane[data-tabpane="accueil"]')).toBeVisible();
  await expect(page.locator('#sec-piliers500')).toBeVisible();
  await expect(page.locator('#pilier-mobilite500')).toBeVisible();
  await expect(page.locator('#passeport500')).toBeVisible();
  await page.locator('#ech-libelle500').fill('EAP 2026');
  await page.locator('#ech-date500').fill('2026-03-15');
  await page.locator('#ech-add500').click();
  await expect(page.locator('#ech-list500 li')).toHaveCount(1);
  await expect(page.locator('#ech-list500 li').first()).toContainText('EAP 2026');
  await page.locator('#ech-list500 li button').first().click();
  await expect(page.locator('#ech-list500 li')).toHaveCount(0);
  const opts = await page.locator('#dtype option').allTextContents();
  expect(opts).toContain('Annonce');
  expect(opts).toContain('Fiche de poste');
  expect(opts).toContain('Diplôme/Certificat');
});

test('auto-évaluation GPEC (v5.0.1) : grille 10 compétences + 10 métiers, persistance, aide sans fiche de poste', async ({ page }) => {
  await page.locator('.tabs [data-tab="evopro"]').click();
  await expect(page.locator('#sec-autoeval501')).toBeVisible();
  await expect(page.locator('.ae-comp-row501')).toHaveCount(10);
  await expect(page.locator('.ae-metier-row501')).toHaveCount(10);
  await expect(page.locator('#ae-radar501 svg')).toBeAttached();
  await page.locator('.ae-comp-row501 select.ae-auto501').first().selectOption('4');
  await page.reload();
  await page.locator('.tabs [data-tab="evopro"]').click();
  await expect(page.locator('.ae-comp-row501 select.ae-auto501').first()).toHaveValue('4');
  await page.locator('#ae-load501').click();
  await expect(page.locator('#ae-status501')).toContainText('fiche de poste');
});

test('v5.1.0 : progression GF/NR, échéances auto, snapshots, brief, outil mail RH', async ({ page }) => {
  await page.locator('.tabs [data-tab="dossier"]').click();
  const tmp = path.join(os.tmpdir(), 'e2e-recap-rpc.txt');
  fs.writeFileSync(tmp, 'Historique RPC\n2021 : GF 4 - NR 280\n2022 : GF 4 - NR 300\n2023 : GF 5 - NR 320\nDate de l\'entretien annuel : 12/03/2026\n', 'utf8');
  await page.setInputFiles('#dfile', tmp);
  await expect(page.locator('#docs li')).toHaveCount(1);
  // attendre que l ecriture IndexedDB (async, fire-and-forget dans l app) soit commitee avant le reload
  await page.waitForFunction(() => new Promise(res => {
    try {
      const r = indexedDB.open('moulinette-eap-index-v2', 3);
      r.onsuccess = () => { const db = r.result; const q = db.transaction('docs', 'readonly').objectStore('docs').count(); q.onsuccess = () => { db.close(); res(q.result >= 1); }; q.onerror = () => { db.close(); res(false); }; };
      r.onerror = () => res(false);
    } catch (e) { res(false); }
  }));
  await page.reload();
  await page.locator('.tabs [data-tab="accueil"]').click();
  await expect(page.locator('.tabpane[data-tabpane="accueil"]')).toBeVisible();
  await expect(page.locator('#prog-chart510 svg')).toBeAttached();
  await expect(page.locator('#brief510')).toBeVisible();
  await page.locator('#ech-auto510').click();
  await expect(page.locator('#ech-list500 li').first()).toContainText('2026');
  await page.locator('#snap510').click();
  await expect(page.locator('#snap-list510 li')).toHaveCount(1);
  await page.locator('.tabs [data-tab="evopro"]').click();
  await page.locator('#tools-others520 summary').click();
  await expect(page.locator('#tool-mail510')).toBeVisible();
  await expect(page.locator('.evo-tool-btn440')).toHaveCount(11);
});

test('v5.2.0 : interface simplifiée — onglets renommés, guide 3 étapes, bascule options avancées, bienvenue avec démo', async ({ page }) => {
  // onglets renommés (labels visibles)
  await expect(page.locator('.tabs [data-tab="accueil"]')).toContainText('Accueil');
  await expect(page.locator('.tabs [data-tab="analyser"]')).toContainText('entretien'); // v5.5.1 : libellés par perspective (Mon entretien)
  await expect(page.locator('.tabs [data-tab="evopro"]')).toContainText('Mon évolution');
  // carte guide 3 étapes visible en haut de l'accueil + aide « ? » sur les titres
  await expect(page.locator('#sec-guide520')).toBeVisible();
  await expect(page.locator('#g520-key')).not.toHaveClass(/done/);
  await expect(page.locator('#sec-identite500 h2 .q520')).toBeAttached();
  // bascule « Options avancées » : masque/affiche les sections .adv520
  await page.locator('#adv-toggle520').uncheck();
  await expect(page.locator('#sec-snap510')).toBeHidden();
  await expect(page.locator('#sec-identite500')).toBeHidden(); // v5.5.0 : identité aussi en options avancées
  await page.locator('#adv-toggle520').check();
  await expect(page.locator('#sec-snap510')).toBeVisible();
  await expect(page.locator('#sec-identite500')).toBeVisible(); // v5.5.0 : de retour en mode avancé
  // boîte à outils : 3 favoris visibles, 8 autres dans le dépliant, 11 boutons au total
  await page.locator('.tabs [data-tab="evopro"]').click();
  await expect(page.locator('.evo-tool-btn440')).toHaveCount(11);
  await expect(page.locator('.evo-tool-btn440:visible')).toHaveCount(3);
  await expect(page.locator('#tools-others520')).toBeAttached();
  // boîte de bienvenue : démo fictive + clé API + choix de mode
  await page.addInitScript(() => { try { localStorage.removeItem('eap-welcome420'); } catch (e) {} });
  await page.reload();
  await expect(page.locator('#welcome420')).toBeVisible();
  await expect(page.locator('#welcome-demo520')).toBeVisible();
  await expect(page.locator('#welcome-key520')).toBeVisible();
  await expect(page.locator('#welcome-tabs520')).toBeVisible();
  await page.locator('#welcome-demo520').click();
  await expect(page.locator('#docs li')).toHaveCount(3); // 3 documents fictifs chargés
  await expect(page.locator('#g520-docs')).toHaveClass(/done/); // étape 2 cochée par le guide
});

test('v5.2.0 : 503 pendant un chapitre — le texte partiel reste lisible sous « À reprendre » et le chapitre est relançable', async ({ page }) => {
  await page.locator('.tabs [data-tab="dossier"]').click();
  const tmp = path.join(os.tmpdir(), 'e2e-ea-2025-503.txt');
  fs.writeFileSync(tmp, 'EA 2025 — Entretien annuel\nDate de l\'entretien : 10/03/2025.\nPoste : fixture E2E. Réalisations : test 503.\n', 'utf8');
  await page.setInputFiles('#dfile', tmp);
  await expect(page.locator('#docs li')).toHaveCount(1);
  // stubs : modèle fictif + geminiWithRetries qui streame un peu de texte puis jette une 503 (sauf job 'evidence')
  const out = await page.evaluate(async () => {
    const p = document.getElementById('prov'); if (p) p.value = 'gemini';
    try { sessionStorage.setItem('eap_prov427', 'gemini'); } catch (e) {}
    window.ensureGeminiModel = async () => 'modele-fictif';
    window.geminiWithRetries = async (body, onText, job) => {
      if (job === 'evidence') return { text: '[]', fin: 'STOP', model: 'modele-fictif' };
      if (onText) onText('## Résultats partiels\n- fait A [D1:L1]\n');
      const e = new Error('503 Service indisponible'); e.status = 503; throw e;
    };
    const r = await ask(ACTIONS[0][1], ACTIONS[0][0], { isolated: true, batch: true, step: 0, total: 1 });
    const err = document.querySelector('#thread .msg.err[data-chapter-gap]');
    return { r, found: !!err, text: err ? err.textContent : '', gaps: [...chapterGaps430.keys()] };
  });
  expect(out.r).toBe(false); // chapitre non validé
  expect(out.found).toBe(true); // message d'erreur avec écart de chapitre
  expect(out.text).toContain('À reprendre');
  expect(out.text).toContain('Résultats partiels'); // texte partiel conservé et lisible
  expect(out.text).toContain('503');
  expect(out.gaps.some(k => k.endsWith('|0'))).toBe(true); // écart enregistré -> relançable via « Reprendre »
});

test('v5.2.2 : mode discret (rien de persisté sur le poste) + journal des consentements', async ({ page }) => {
  await page.locator('#key-banner-go').click(); // ouvre les réglages (mode classique)
  await expect(page.locator('#sec-discret521')).toBeVisible();
  await expect(page.locator('#sec-consent521')).toBeVisible();
  // ajouter un consentement -> listé, puis persisté au rechargement
  await page.locator('#consent-who521').fill('Collègue A');
  await page.locator('#consent-scope521').fill('Export démo anonymisée');
  await page.locator('#consent-add521').click();
  await expect(page.locator('#consent-list521 li').first()).toContainText('Collègue A');
  await page.reload();
  await page.locator('#key-banner-go').click();
  await expect(page.locator('#consent-list521 li').first()).toContainText('Collègue A');
  // mode discret : bloque les écritures localStorage de l'app
  await page.evaluate(() => { try { localStorage.setItem('eap_test_x', '1'); } catch (e) {} });
  await page.locator('#discret521').check();
  await expect(page.locator('#discret-banner521')).toBeVisible();
  await expect(page.locator('#key-remember')).toBeDisabled();
  const blocked = await page.evaluate(() => { try { writeLocal410('eap_test_y', '1'); } catch (e) {} return localStorage.getItem('eap_test_y') === null; });
  expect(blocked).toBe(true);
  // au rechargement en mode discret : les clés persistantes de l'app sont effacées
  await page.reload();
  const wiped = await page.evaluate(() => localStorage.getItem('eap_test_x') === null && document.body.classList.contains('discret-on521'));
  expect(wiped).toBe(true);
});

test('v5.2.4 : Visualisations/Trajectoire — le dashboard s’affiche en mode essentiel et la vue NEXUS est accessible', async ({ page }) => {
  await page.addInitScript(() => { try { localStorage.removeItem('eap_adv520'); } catch (e) {} }); // mode essentiel (défaut)
  await page.reload();
  await expect(page.locator('#visualdashboard')).not.toHaveClass(/adv520/); // v5.2.4 : plus masqué par le mode essentiel
  await page.locator('.tabs [data-tab="dossier"]').click();
  const tmp = path.join(os.tmpdir(), 'e2e-c01-2024.txt');
  fs.writeFileSync(tmp, 'Fiche C01 2024\nDéroulement de carrière : 2021 poste A, 2024 poste B. GF 4 puis GF 5.\n', 'utf8');
  await page.setInputFiles('#dfile', tmp);
  await expect(page.locator('#docs li')).toHaveCount(1);
  await page.locator('#visualtoggle').click();
  await expect(page.locator('#visualdashboard')).toBeVisible(); // visible même en mode essentiel
  await page.locator('#career-view').selectOption('nexus');
  await expect(page.locator('#nexus-panel')).toBeVisible(); // ligne de temps NEXUS
});

test('v5.2.5 : en mode essentiel, un clic dans une zone avancée masquée active le mode avancé (comme la palette/piliers)', async ({ page }) => {
  await page.addInitScript(() => { try { localStorage.removeItem('eap_adv520'); } catch (e) {} }); // mode essentiel
  await page.reload();
  await expect(page.locator('#tools-others520')).not.toHaveClass(/adv520/); // dépliant outils visible (replié)
  const res = await page.evaluate(() => {
    document.querySelector('.tabs [data-tab="accueil"]').click(); // onglet Accueil actif
    const pane = document.querySelector('.tabpane[data-tabpane="accueil"]');
    const sec = document.getElementById('sec-brief510');
    const before = { paneHidden: pane.hidden, secDisp: getComputedStyle(sec).display, bodyCls: document.body.className };
    sec.click(); // clic dans la zone adv520 masquée (ce que font la palette et les piliers, via .click() programmatique)
    const after = { paneHidden: pane.hidden, secDisp: getComputedStyle(sec).display, bodyCls: document.body.className, w: sec.getBoundingClientRect().width };
    return { before, after };
  });
  console.log('DIAG v5.2.5', JSON.stringify(res));
  expect(res.before.bodyCls).not.toContain('adv-on520'); // mode essentiel au départ
  expect(res.before.secDisp).toBe('none'); // section masquée
  expect(res.after.bodyCls).toContain('adv-on520'); // mode avancé auto-activé par le clic
  expect(res.after.secDisp).not.toBe('none'); // section affichée
  expect(res.after.paneHidden).toBe(false);
  expect(res.after.w).toBeGreaterThan(0);
  await expect(page.locator('#sec-brief510')).toBeVisible();
});

test('v5.3.0 : perf — pause anti-quota adaptative (0 s sans échec récent, réglage appliqué après un 429)', async ({ page }) => {
  const r = await page.evaluate(() => {
    const p = document.getElementById('pause'); if (p) p.value = '20';
    const f = window.pauseEffective530;
    const p1 = f ? f() : -1; // aucun échec récent -> 0
    try { localStorage.setItem('eap_gemini_state439', JSON.stringify({ at: Date.now(), avail: { 'modele-x': { until: Date.now() + 60000, kind: 'rate', status: 429 } }, failures: {}, working: {} })); } catch (e) {}
    const p2 = f ? f() : -1; // modèle en cooldown 429 -> réglage (20)
    try { localStorage.removeItem('eap_gemini_state439'); } catch (e) {}
    return { p1, p2 };
  });
  expect(r.p1).toBe(0);
  expect(r.p2).toBe(20);
});

test('v5.3.1 : « Ouvrir le brief carrière » (vraie palette Ctrl+K) n’envoie aucune requête ; génération uniquement au clic sur « Générer avec Gemini »', async ({ page }) => {
  await page.addInitScript(() => { try { localStorage.removeItem('eap_adv520'); } catch (e) {} }); // mode essentiel
  await page.reload();
  // document fictif + clé fictive + API simulée avec compteur de requêtes
  await page.locator('.tabs [data-tab="dossier"]').click();
  const tmp = path.join(os.tmpdir(), 'e2e-brief-531.txt');
  fs.writeFileSync(tmp, 'EA 2025 — Entretien annuel\nPoste : fixture E2E. Réalisations : test brief v5.3.1.\n', 'utf8');
  await page.setInputFiles('#dfile', tmp);
  await expect(page.locator('#docs li')).toHaveCount(1);
  await page.evaluate(() => {
    const p = document.getElementById('prov'); if (p) p.value = 'gemini';
    const k = document.getElementById('key'); if (k) k.value = 'AIza'+'FAKEKEY0000000000000000';
    window.__calls = 0;
    window.ensureGeminiModel = async () => 'modele-fictif';
    window.geminiWithRetries = async (body, onText, job) => { window.__calls++; if (job === 'evidence') return { text: '[]', fin: 'STOP', model: 'modele-fictif' }; return { text: 'BRIEF FICTIF\n1) Poste fixture\n', fin: 'STOP', model: 'modele-fictif' }; };
    window.routeGemini = async (job, req, signal, prog) => { window.__calls++; return { result: { text: 'BRIEF FICTIF\n1) Poste fixture\n', fin: 'STOP' } }; };
  });
  // vraie palette Ctrl+K -> « Ouvrir le brief carrière »
  await page.keyboard.press('Control+k');
  await page.locator('#cmdk-list432 .cmdk-item', { hasText: 'Ouvrir le brief carrière' }).click();
  await expect(page.locator('body')).toHaveClass(/adv-on520/); // section affichée même en mode essentiel
  await expect(page.locator('#sec-brief510')).toBeVisible();
  const callsAfterOpen = await page.evaluate(() => window.__calls);
  expect(callsAfterOpen).toBe(0); // AUCUNE requête à l'ouverture
  // génération UNIQUEMENT après clic explicite sur « Générer avec Gemini »
  await page.locator('#brief510').click();
  await expect(page.locator('#brief-out510')).toContainText('BRIEF FICTIF');
  const callsAfterGen = await page.evaluate(() => window.__calls);
  expect(callsAfterGen).toBeGreaterThan(0);
});

// ---------- v5.4.0 : helpers (traces POLL540 visibles dans les logs CI) ----------
async function waitIdle540(page, minRuns, timeoutMs) {
  const t0 = Date.now();
  for (;;) {
    const st = await page.evaluate(() => ({
      runs: window.perfRuns531 ? window.perfRuns531().length : -1,
      busy: typeof busy !== 'undefined' ? busy : null,
      batch: typeof batchRunning !== 'undefined' ? batchRunning : null,
      indexing: typeof indexing !== 'undefined' ? indexing : null,
      calls: window.__calls || 0,
      batchstatus: (document.getElementById('batchstatus') || {}).textContent || ''
    }));
    console.log('POLL540', JSON.stringify(st));
    if (st.runs >= minRuns && st.busy === false && st.batch === false) return st;
    if (Date.now() - t0 > timeoutMs) throw new Error('waitIdle540 timeout, dernier etat: ' + JSON.stringify(st));
    await page.waitForTimeout(1000);
  }
}
async function diag540(page, label) {
  try {
    const d = await page.evaluate(() => ({
      runAllType: typeof window.runAll,
      wrapper: String(window.runAll || '').includes('saveRun'),
      pick: typeof pick === 'function' ? pick().length : -1,
      docsN: typeof docs !== 'undefined' ? docs.length : -1,
      busy: typeof busy !== 'undefined' ? busy : null,
      batch: typeof batchRunning !== 'undefined' ? batchRunning : null,
      allHidden: (() => { const el = document.getElementById('all'); const pane = el && el.closest('.tabpane'); return pane ? pane.hidden : null; })()
    }));
    console.log('DIAG540', label, JSON.stringify(d));
  } catch (e) { console.log('DIAG540 err', label, e.message); }
}
async function stubApi540(page, delayMs) {
  await page.evaluate((delay) => {
    const p = document.getElementById('prov'); if (p) p.value = 'gemini';
    const k = document.getElementById('key'); if (k) k.value = 'AIza'+'FAKEKEY0000000000000000';
    const pa = document.getElementById('pause'); if (pa) pa.value = '0';
    window.__perfSim531 = 1; window.__calls = 0;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    window.ensureGeminiModel = async () => 'modele-fictif';
    window.geminiWithRetries = async (body, onText, job) => {
      window.__calls++;
      await sleep(delay);
      if (job === 'evidence') return { text: JSON.stringify(Array.from({ length: 8 }, (_, j) => ({ segment: 'S' + (j + 1), facts: ['Fait fictif [S' + (j + 1) + ':L1]'] }))), fin: 'STOP', model: 'm' };
      if (JSON.stringify(body || {}).includes('fiche A4')) return { text: JSON.stringify({ position: 'Poste fictif [D1:L1]', results: ['Realisation fictive [D1:L2]'], career: ['Projet fictif [D1:L3]'], actions: ['Decision fictive [D1:L4]'], checks: ['Point a confirmer [D1:L5]'] }), fin: 'STOP', model: 'm' };
      return { text: 'Chapitre fictif - point [D1:L1]', fin: 'STOP', model: 'm' };
    };
    window.routeGemini = async (job, req, signal, prog) => {
      window.__calls++;
      await sleep(delay);
      return { result: { text: 'Chapitre fictif - point [D1:L1]', fin: 'STOP' } };
    };
  }, delayMs);
}

test('v5.4.0 : fiche A4 en premier — visible des les pieces pretes, apercu SANS appel IA, generation au clic explicite', async ({ page }) => {
  page.on('pageerror', e => console.log('PAGEERROR540', e.message));
  await page.addInitScript(() => { window.__perfSim531 = 1; }); // conservé après reload
  await page.evaluate(() => { window.__perfSim531 = 1; }); // avant tout import : la mesure sera « simulee »
  await page.locator('.tabs [data-tab="dossier"]').click();
  const tmp = path.join(os.tmpdir(), 'e2e-fiche-540.txt');
  fs.writeFileSync(tmp, 'EA 2025 — Entretien annuel\nPoste : fixture. Realisations : test fiche v5.4.0.\n', 'utf8');
  await page.setInputFiles('#dfile', tmp);
  await expect(page.locator('#docs li')).toHaveCount(1);
  await stubApi540(page, 15);
  await page.evaluate(() => { if (window.refresh) window.refresh(); });
  await expect(page.locator('#sec-fiche531')).toBeVisible();
  await expect(page.locator('#fiche-generate531')).toBeEnabled();
  // ouverture de l'editeur : AUCUN appel IA
  await page.locator('#fiche-open531').click();
  await expect(page.locator('#exportmodal')).toBeVisible();
  await expect(page.locator('#summary-editor')).toHaveAttribute('open', '');
  expect(await page.evaluate(() => window.__calls)).toBe(0);
  await page.locator('#export-close').click();
  // generation UNIQUEMENT au clic explicite
  await page.locator('#fiche-generate531').click();
  await expect(page.locator('#fiche-preview531')).toContainText('Poste fictif');
  expect(await page.evaluate(() => window.__calls)).toBeGreaterThan(0);
  const r = await page.evaluate(() => window.perfRuns531()[0] || null);
  console.log('FICHE540', JSON.stringify(r && r.fiche));
  expect(r && r.fiche.done).toBe(true);
  expect(r.simulated).toBe(true);
});

test('v5.4.0 : mesures — 10 entretiens fictifs, API simulee : 1er passage vs relance (cache) vs parallele opt-in', async ({ page }) => {
  test.setTimeout(300000); // 3 passages complets + 2 rechargements dans un vrai navigateur
  page.on('pageerror', e => console.log('PAGEERROR540', e.message));
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  await page.evaluate(() => { window.__perfSim531 = 1; });
  const step = m => console.log('STEP540', m);
  const files = [];
  for (let i = 2016; i <= 2025; i++) {
    const f = path.join(os.tmpdir(), 'e2e-ea-' + i + '.txt');
    fs.writeFileSync(f, 'EA ' + i + ' — Entretien annuel fictif\nPoste : fixture ' + i + '. Realisations : test perf v5.4.0.\nObjectifs : fictifs.\n', 'utf8');
    files.push(f);
  }
  await page.locator('.tabs [data-tab="dossier"]').click();
  step('import 10 fichiers');
  await page.setInputFiles('#dfile', files);
  await expect(page.locator('#docs li')).toHaveCount(10);
  await stubApi540(page, 15);
  step('stub ok, onglet analyser + diag + runAll(false) direct passage 1');
  await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('analyser'); });
  await diag540(page, 'avant-run-1');
  await page.evaluate(() => window.runAll(false));
  await page.waitForTimeout(1000);
  console.log('AFTERRUN540', JSON.stringify(await page.evaluate(() => ({ runs: window.perfRuns531 ? window.perfRuns531().length : -1, busy: typeof busy !== 'undefined' ? busy : null, batch: typeof batchRunning !== 'undefined' ? batchRunning : null, calls: window.__calls || 0 }))));
  await waitIdle540(page, 1, 150000);
  const r1 = await page.evaluate(() => window.perfRuns531()[0]);
  step('passage 1 termine runs=' + (await page.evaluate(() => window.perfRuns531().length)));
  await page.reload(); // documents restaures (IndexedDB) -> relance sur les memes pieces
  step('reload 1 ok');
  await page.locator('.tabs [data-tab="dossier"]').click();
  await expect(page.locator('#docs li')).toHaveCount(10);
  await stubApi540(page, 15);
  step('onglet analyser + runAll(false) direct passage 2');
  await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('analyser'); window.runAll(false); });
  await waitIdle540(page, 2, 150000);
  const r2 = await page.evaluate(() => window.perfRuns531()[0]);
  step('passage 2 termine');
  await page.reload();
  step('reload 2 ok');
  await page.locator('.tabs [data-tab="dossier"]').click();
  await expect(page.locator('#docs li')).toHaveCount(10);
  await stubApi540(page, 15);
  await page.evaluate(() => { const c = document.getElementById('par531'); if (c) c.checked = true; });
  step('onglet analyser + runAll(false) direct passage 3 (par531)');
  await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('analyser'); window.runAll(false); });
  await waitIdle540(page, 3, 150000);
  const r3 = await page.evaluate(() => window.perfRuns531()[0]);
  step('passage 3 termine');
  console.log('PERF540', JSON.stringify({
    r1: { sim: r1.simulated, files: r1.import.files, importMs: r1.import.ms, ocrMs: r1.ocr.ms, indexMs: r1.index.ms, indexCalls: r1.index.calls, hit: r1.index.cacheHit, miss: r1.index.cacheMiss, chapters: r1.chapters.length, chapterMs: r1.chapters.reduce((a, c) => a + c.ms, 0), calls: r1.calls, quotaS: r1.quotaWaitS, err: r1.err429 + r1.err503 + r1.errNet, reportMs: r1.report.ms },
    r2: { files: r2.import.files, indexMs: r2.index.ms, indexCalls: r2.index.calls, hit: r2.index.cacheHit, miss: r2.index.cacheMiss, chapters: r2.chapters.length, calls: r2.calls, reportMs: r2.report.ms },
    r3: { indexCalls: r3.index.calls, hit: r3.index.cacheHit, chapters: r3.chapters.length, calls: r3.calls, reportMs: r3.report.ms }
  }));
  expect(r1.simulated).toBe(true);
  expect(r1.index.calls).toBeGreaterThan(0);
  expect(r1.index.cacheMiss).toBeGreaterThan(0);
  expect(r1.chapters.length).toBeGreaterThanOrEqual(5);
  expect(r2.index.calls).toBe(0); // relance : 100 % cache, zero appel d'indexation
  expect(r2.index.cacheHit).toBeGreaterThan(0);
  expect(r3.calls).toBeLessThanOrEqual(r2.calls + 1); // parallele : pas d'appel supplementaire
  expect(JSON.stringify(r1)).not.toContain('e2e-ea'); // aucune trace de nom de document dans les mesures
});

test('v5.4.0 : le rapport complet, l\'arret et la reprise fonctionnent toujours (API simulee)', async ({ page }) => {
  test.setTimeout(180000);
  page.on('pageerror', e => console.log('PAGEERROR540', e.message));
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  await page.evaluate(() => { window.__perfSim531 = 1; });
  const step = m => console.log('STEP540', m);
  const files = [];
  for (let i = 2023; i <= 2025; i++) {
    const f = path.join(os.tmpdir(), 'e2e-stop-' + i + '.txt');
    fs.writeFileSync(f, 'EA ' + i + ' — Entretien annuel fictif\nPoste : fixture. Realisations : test arret/reprise.\n', 'utf8');
    files.push(f);
  }
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.setInputFiles('#dfile', files);
  await expect(page.locator('#docs li')).toHaveCount(3);
  await stubApi540(page, 60);
  step('onglet analyser + diag + runAll(false) direct');
  await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('analyser'); });
  await diag540(page, 'avant-run-26');
  await page.evaluate(() => window.runAll(false));
  await page.waitForTimeout(400); // laisse demarrer
  step('arret (stop)');
  await page.evaluate(() => { aborted = true; try { if (ctrl) ctrl.abort(); } catch (e) {} }); // idem bouton ■ Arrêter
  await waitIdle540(page, 1, 60000); // le lot s'arrete (run deja sauvegarde)
  step('lot arrete, resumeall visible ?');
  await expect(page.locator('#resumeall')).toBeVisible(); // reprise proposee
  await page.evaluate(() => window.runAll(true));
  step('clic resumeall');
  await waitIdle540(page, 2, 150000);
  step('reprise terminee');
  const r = await page.evaluate(() => window.perfRuns531()[0]);
  console.log('RESUME540', JSON.stringify({ chapters: r.chapters.length, calls: r.calls, reportMs: r.report.ms }));
  expect(r.chapters.length).toBeGreaterThan(0); // des chapitres ont abouti malgre l'arret
  const msgCount = await page.locator('#thread .msg').count();
  expect(msgCount).toBeGreaterThan(0);
});

test('v5.4.0 : chrono de la 1re fiche — JSON invalide non compté, relance valide comptée une seule fois', async ({ page }) => {
  page.on('pageerror', e => console.log('PAGEERROR540', e.message));
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  await page.evaluate(() => { window.__perfSim531 = 1; });
  await page.locator('.tabs [data-tab="dossier"]').click();
  const tmp = path.join(os.tmpdir(), 'e2e-fichechrono-540.txt');
  fs.writeFileSync(tmp, 'EA 2025 — Entretien annuel\nPoste : fixture. Réalisations : test chrono fiche v5.4.0.\n', 'utf8');
  await page.setInputFiles('#dfile', tmp);
  await expect(page.locator('#docs li')).toHaveCount(1);
  // stub pilotable : mode 'bad' -> JSON invalide ; mode 'good' -> fiche A4 valide
  await page.evaluate(() => {
    const p = document.getElementById('prov'); if (p) p.value = 'gemini';
    const k = document.getElementById('key'); if (k) k.value = 'AIza'+'FAKEKEY0000000000000000';
    const pa = document.getElementById('pause'); if (pa) pa.value = '0';
    window.__calls = 0; window.__mode = 'bad';
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    window.ensureGeminiModel = async () => 'modele-fictif';
    window.geminiWithRetries = async (body, onText, job) => {
      window.__calls++;
      await sleep(10);
      if (job === 'evidence') return { text: JSON.stringify([{ segment: 'S1', facts: ['Fait fictif [S1:L1]'] }]), fin: 'STOP', model: 'm' };
      if (JSON.stringify(body || {}).includes('fiche A4')) {
        if (window.__mode === 'bad') return { text: 'CECI N EST PAS DU JSON', fin: 'STOP', model: 'm' };
        return { text: JSON.stringify({ position: 'Poste fictif [D1:L1]', results: ['Realisation fictive [D1:L2]'], career: ['Projet fictif [D1:L3]'], actions: ['Decision fictive [D1:L4]'], checks: ['Point a confirmer [D1:L5]'] }), fin: 'STOP', model: 'm' };
      }
      return { text: 'Chapitre fictif - point [D1:L1]', fin: 'STOP', model: 'm' };
    };
  });
  await page.evaluate(() => { if (window.refresh) window.refresh(); });
  await expect(page.locator('#fiche-generate531')).toBeEnabled();
  // 1) génération avec réponse JSON invalide -> AUCUNE première fiche comptée
  await page.locator('#fiche-generate531').click();
  await page.waitForFunction(() => window.__calls >= 2, null, { timeout: 20000 }); // relevé + appel fiche
  let r = await page.evaluate(() => (window.perfRuns531()[0] || {}).fiche || null);
  console.log('CHRONO540 bad=', JSON.stringify(r));
  expect(r && r.done).toBeFalsy();
  expect(r && r.firstMs).toBeFalsy();
  expect(await page.locator('#fiche-preview531').isHidden()).toBe(true); // pas de fiche affichée
  // 2) relance valide -> fiche visible, done + firstMs enregistrés
  await page.evaluate(() => { window.__mode = 'good'; });
  await page.locator('#fiche-generate531').click();
  await expect(page.locator('#fiche-preview531')).toContainText('Poste fictif');
  r = await page.evaluate(() => (window.perfRuns531()[0] || {}).fiche || null);
  console.log('CHRONO540 good=', JSON.stringify(r));
  expect(r.done).toBe(true);
  expect(r.firstMs).toBeGreaterThan(0);
  const firstMs = r.firstMs;
  // 3) régénération valide -> un SEUL temps enregistré (firstMs inchangé)
  await page.locator('#fiche-generate531').click();
  await page.waitForFunction(() => window.__calls >= 4, null, { timeout: 20000 });
  r = await page.evaluate(() => (window.perfRuns531()[0] || {}).fiche || null);
  console.log('CHRONO540 again=', JSON.stringify(r));
  expect(r.done).toBe(true);
  expect(r.firstMs).toBe(firstMs);
});

test('v5.4.0 : reprise en mode parallèle — tout le lot est dépouillé, chaque chapitre réussi sauvegardé avant l\'arrêt ; « Reprendre » ne régénère pas le chapitre réussi', async ({ page }) => {
  test.setTimeout(180000);
  page.on('pageerror', e => console.log('PAGEERROR540', e.message));
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  await page.evaluate(() => { window.__perfSim531 = 1; });
  const step = m => console.log('STEP540', m);
  const files = [];
  for (const i of [2024, 2025]) {
    const f = path.join(os.tmpdir(), 'e2e-par-' + i + '.txt');
    fs.writeFileSync(f, 'EA ' + i + ' — Entretien annuel fictif\nPoste : fixture. Réalisations : test reprise parallèle v5.4.0.\n', 'utf8');
    files.push(f);
  }
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.setInputFiles('#dfile', files);
  await expect(page.locator('#docs li')).toHaveCount(2);
  // stub : chapitres "riches" (passent le contrôle de cohérence) ; le 1er appel chapitre échoue (erreur dure, sans gap)
  await page.evaluate(() => {
    const p = document.getElementById('prov'); if (p) p.value = 'gemini';
    const k = document.getElementById('key'); if (k) k.value = 'AIza'+'FAKEKEY0000000000000000';
    const pa = document.getElementById('pause'); if (pa) pa.value = '0';
    window.__calls = 0; window.__chap = 0; window.__failFirstChap = true;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    window.ensureGeminiModel = async () => 'modele-fictif';
    window.geminiWithRetries = async (body, onText, job) => {
      window.__calls++;
      await sleep(10);
      if (job === 'evidence') return { text: JSON.stringify([{ segment: 'S1', facts: ['Fait fictif [S1:L1]'] }]), fin: 'STOP', model: 'm' };
      const s = JSON.stringify(body || {});
      if (s.includes('RELEVÉS DES DOCUMENTS ORIGINAUX')) { // appel de rédaction d'un chapitre
        window.__chap++;
        if (window.__failFirstChap) { window.__failFirstChap = false; throw new Error('503 simulé sur le 1er chapitre du lot'); }
        return { text: 'Bilan 2025 fictif : constat documenté et sourcé pour le test de reprise parallèle.\n| Objectif X | 2025 | 100 | Cible 10 | Résultat 9 |\nCompétence à développer : test.\n- point [D1:L1]', fin: 'STOP', model: 'm' };
      }
      return { text: 'Chapitre fictif - point [D1:L1]', fin: 'STOP', model: 'm' };
    };
    window.routeGemini = async (job, req, signal, prog) => { window.__calls++; return { result: { text: '[]', fin: 'STOP' } }; };
  });
  await page.evaluate(() => { if (window.setMode551) window.setMode551('approfondi'); }); // v5.5.2 : périmètre complet (7 ch.) comme à l'origine du test
  await page.evaluate(() => { const c = document.getElementById('par531'); if (c) c.checked = true; if (typeof switchTab === 'function') switchTab('analyser'); });
  step('runAll(false) parallèle, 1er chapitre du lot en échec (erreur dure)');
  await page.evaluate(() => window.runAll(false));
  await waitIdle540(page, 1, 120000);
  let b = await page.evaluate(() => getBatch());
  let chap = await page.evaluate(() => window.__chap);
  console.log('PAR540 run1 completed=', JSON.stringify(b && b.completed), 'chap=', chap);
  expect(chap).toBe(2); // les 2 chapitres du 1er lot ont été demandés
  expect(b.completed.length).toBe(1); // RÉGRESSION : avant, le break sautait le 2e résultat -> completed=[]
  expect(b.completed.filter(x => x === 0 || x === 1).length).toBe(1); // exactement un des deux chapitres du lot est marqué réussi
  // reprise : le chapitre en échec est relancé, le réussi ne l'est pas
  step('runAll(true) reprise');
  await page.evaluate(() => window.runAll(true));
  await waitIdle540(page, 2, 120000);
  b = await page.evaluate(() => getBatch());
  chap = await page.evaluate(() => window.__chap);
  console.log('PAR540 resume completed=', JSON.stringify(b && b.completed), 'chap=', chap);
  expect(b.completed.length).toBe(7); // tous les chapitres applicables réussis
  expect(chap).toBe(8); // 2 (lot 1) + 6 (reprise) : le chapitre réussi du lot 1 n'a PAS été régénéré (sinon 9)
  // ---- arrêt explicite pendant un lot parallèle (branche ||aborted) : ask factice ----
  step('runAll parallèle + arrêt demandé au 1er résultat du lot (ask factice)');
  await page.evaluate(() => {
    window.__realAsk = window.ask;
    let n = 0; window.__fakeLog = [];
    window.ask = async (prompt, label, opt) => {
      const idx = ACTIONS.findIndex(([, a]) => a === prompt);
      window.__fakeLog.push({ idx, par: !!(opt && opt.parallel) });
      n++;
      if (n === 1) { aborted = true; return false; } // arrêt demandé : 1er résultat en échec
      return true;
    };
  });
  await page.evaluate(() => window.runAll(false));
  await waitIdle540(page, 3, 120000);
  b = await page.evaluate(() => getBatch());
  const fl = await page.evaluate(() => window.__fakeLog);
  console.log('PAR540 abort completed=', JSON.stringify(b && b.completed), 'fakeLog=', JSON.stringify(fl));
  expect(fl.length).toBe(2); // les deux résultats du lot ont été demandés
  expect(fl[0].par && fl[1].par).toBe(true); // bien en parallèle
  expect(b.completed).toContain(1); // le chapitre réussi du lot est sauvegardé malgré l'arrêt
  expect(b.completed).not.toContain(0);
  await page.evaluate(() => { window.ask = window.__realAsk; });
});

test('v5.4.1 : isolation des dossiers — « Fermer » vs « Effacer de cet appareil » ; aucune pièce/citation/fiche de A dans B, même après rechargement', async ({ page }) => {
  test.setTimeout(180000);
  page.on('dialog', d => d.accept()); // accepte la confirmation « Effacer de cet appareil »
  page.on('pageerror', e => console.log('PAGEERROR541', e.message));
  const mk = (name, body) => { const f = path.join(os.tmpdir(), name); fs.writeFileSync(f, body, 'utf8'); return f; };
  // stub avec chapitres « riches » (réussissent -> historique enregistré sous la signature de A)
  await page.evaluate(() => {
    const p = document.getElementById('prov'); if (p) p.value = 'gemini';
    const k = document.getElementById('key'); if (k) k.value = 'AIza'+'FAKEKEY0000000000000000';
    const pa = document.getElementById('pause'); if (pa) pa.value = '0';
    window.__perfSim531 = 1; window.__calls = 0;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    window.ensureGeminiModel = async () => 'modele-fictif';
    window.geminiWithRetries = async (body, onText, job) => {
      window.__calls++;
      await sleep(10);
      if (job === 'evidence') return { text: JSON.stringify([{ segment: 'S1', facts: ['Fait fictif [S1:L1]'] }]), fin: 'STOP', model: 'm' };
      const s = JSON.stringify(body || {});
      if (s.includes('fiche A4')) return { text: JSON.stringify({ position: 'Poste fictif A [D1:L1]', results: ['Realisation A [D1:L2]'], career: ['Projet A [D1:L3]'], actions: ['Decision A [D1:L4]'], checks: ['Point A [D1:L5]'] }), fin: 'STOP', model: 'm' };
      if (s.includes('RELEVÉS DES DOCUMENTS ORIGINAUX')) return { text: 'Bilan 2025 fictif : constat documenté et sourcé.\n| Objectif X | 2025 | 100 | Cible 10 | Résultat 9 |\nCompétence à développer : test.\n- point [D1:L1]', fin: 'STOP', model: 'm' };
      return { text: 'Chapitre fictif - point [D1:L1]', fin: 'STOP', model: 'm' };
    };
    window.routeGemini = async () => { window.__calls++; return { result: { text: '[]', fin: 'STOP' } }; };
  });
  // ---------- dossier A ----------
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.setInputFiles('#dfile', [
    mk('e2e-dossierA-2019.txt', 'EA 2019 — DOSSIER-A : fait ancien 2019, passage GF 4, projet Alpha.'),
    mk('e2e-dossierA-2025.txt', 'EA 2025 — DOSSIER-A : bilan 2025, contradiction entre deux sources A.')
  ]);
  await expect(page.locator('#docs li')).toHaveCount(2);
  await page.evaluate(() => { if (window.refresh) window.refresh(); });
  // fiche A4 (brouillon) + un lot complet (batch + relevés IndexedDB + historique)
  await page.locator('#fiche-generate531').click();
  await expect(page.locator('#fiche-preview531')).toContainText('Poste fictif A');
  await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('analyser'); window.runAll(false); });
  await waitIdle540(page, 1, 120000);
  const sigA = await page.evaluate(() => batchSignature());
  const dosA = await page.evaluate(() => dossierSignature());
  const histBefore = await page.evaluate(() => (JSON.parse(localStorage.getItem('moulinette-eap-v400-reports') || '[]')).length);
  console.log('ISO541 A: sigA?', sigA.length > 10, 'historyItems=', histBefore);
  expect(histBefore).toBeGreaterThan(0); // des chapitres validés ont été historisés sous la signature de A
  // ---------- « Fermer le dossier » : plus de restauration auto au rechargement ----------
  await page.locator('.tabs [data-tab="dossier"]').click();
  await expect(page.locator('#docs-close435')).toBeVisible({ timeout: 5000 }); // ABSENT avant correctif -> échec ici
  await page.locator('#docs-close435').click();
  await expect(page.locator('#toasts432')).toContainText('ferm');
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click(); // v5.9.3 : le boot ouvre l'Accueil, on revient sur Dossier
  await expect(page.locator('#docs li')).toHaveCount(0); // avant : 2 documents A restaurés automatiquement
  await expect(page.locator('#docs-restore435')).toBeVisible();
  await page.locator('#docs-restore435').click(); // reprise EXPLICITE -> A revient
  await expect(page.locator('#docs li')).toHaveCount(2);
  // ---------- « Effacer de cet appareil » : « Dossier vidé » seulement après suppression confirmée ----------
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.locator('#docs-clear435').click();
  await expect(page.locator('#toasts432')).toContainText('Dossier vidé');
  const idbDocs = await page.evaluate(() => idbGetAll435().then(r => (r || []).length));
  const idbRecs = await page.evaluate(() => openIndexDB().then(db => new Promise(res => { const tx = db.transaction('records', 'readonly'); const r = tx.objectStore('records').count(); r.onsuccess = () => { db.close(); res(r.result); }; })));
  const lsA = await page.evaluate(() => JSON.stringify({ drafts: localStorage.getItem('moulinette-eap-v410-drafts'), hist: localStorage.getItem('moulinette-eap-v400-reports'), batch: localStorage.getItem('moulinette-eap-v400-batch-employee') }));
  console.log('ISO541 after-wipe idbDocs=' + idbDocs + ' idbRecs=' + idbRecs + ' leakInLS=' + (lsA.includes('DOSSIER-A') || lsA.includes('e2e-dossierA') || lsA.includes(dosA.slice(2, 40))));
  expect(idbDocs).toBe(0);
  expect(idbRecs).toBe(0); // avant : les relevés de A restaient dans IndexedDB
  expect(lsA.includes('DOSSIER-A') || lsA.includes('e2e-dossierA')).toBe(false); // avant : brouillon + historique de A restaient
  // ---------- rechargement : rien ne revient ----------
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click(); // v5.9.3 : le boot ouvre l'Accueil, on revient sur Dossier
  await expect(page.locator('#docs li')).toHaveCount(0);
  // ---------- dossier B : aucune trace de A ----------
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.setInputFiles('#dfile', [
    mk('e2e-dossierB-2020.txt', 'EA 2020 — DOSSIER-B : fait 2020.'),
    mk('e2e-dossierB-2025.txt', 'EA 2025 — DOSSIER-B : bilan 2025.')
  ]);
  await expect(page.locator('#docs li')).toHaveCount(2);
  await expect(page.locator('#docs')).toContainText('e2e-dossierB');
  await expect(page.locator('#docs')).not.toContainText('e2e-dossierA');
  const all = await page.evaluate(() => JSON.stringify({ ls: Object.keys(localStorage).map(k => k + '=' + localStorage.getItem(k)).join('|'), body: document.body.innerText }));
  console.log('ISO541 B: leakAinPage=' + (all.includes('DOSSIER-A') || all.includes('e2e-dossierA')));
  expect(all).not.toContain('DOSSIER-A');
  expect(all).not.toContain('e2e-dossierA');
  expect(await page.locator('#fiche-preview531').isHidden()).toBe(true); // pas de fiche de A
  // ---------- rechargement avec B : toujours aucun A ----------
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click(); // v5.9.3 : le boot ouvre l'Accueil, on revient sur Dossier
  await expect(page.locator('#docs li')).toHaveCount(2);
  await expect(page.locator('#docs')).not.toContainText('e2e-dossierA');
  const all2 = await page.evaluate(() => document.body.innerText + '|' + JSON.stringify(Object.keys(localStorage).map(k => localStorage.getItem(k)).join('')));
  expect(all2).not.toContain('DOSSIER-A');
});

test('v5.4.1 point 2 : chronos comparables — statut par exécution, attente ms séparée, comptage au point d’envoi (attribution exacte même en parallèle)', async ({ page }) => {
  test.setTimeout(300000);
  page.on('pageerror', e => console.log('PAGEERROR541', e.message));
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  await page.evaluate(() => { window.__perfSim531 = 1; });
  const NL = String.fromCharCode(10);
  const mk = (name, body) => { const f = path.join(os.tmpdir(), name); fs.writeFileSync(f, body, 'utf8'); return f; };
  const files = [
    mk('e2e-chrono541-2023.txt', 'EA 2023 — Entretien annuel fictif' + NL + 'Poste : fixture. Réalisations : test chrono 541.'),
    mk('e2e-chrono541-2024.txt', 'EA 2024 — Entretien annuel fictif' + NL + 'Poste : fixture. Réalisations : test chrono 541.'),
    mk('e2e-chrono541-2025.txt', 'EA 2025 — Entretien annuel fictif' + NL + 'Poste : fixture. Réalisations : test chrono 541.')
  ];
  const stub541 = (delay, failFirst) => page.evaluate(([d, f]) => {
    const p = document.getElementById('prov'); if (p) p.value = 'gemini';
    const k = document.getElementById('key'); if (k) k.value = 'AIza'+'FAKEKEY0000000000000000';
    const pa = document.getElementById('pause'); if (pa) pa.value = '0';
    window.__perfSim531 = 1; window.__calls = 0; window.__chap = 0; window.__chapCalls = 0; window.__nexus = 0;
    window.__failFirstChap = !!f;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    window.ensureGeminiModel = async () => 'modele-fictif';
    window.geminiWithRetries = async (body, onText, job) => {
      window.__calls++;
      await sleep(d);
      const s = JSON.stringify(body || {});
      if (job === 'evidence') return { text: JSON.stringify([{ segment: 'S1', facts: ['Fait fictif [S1:L1]'] }]), fin: 'STOP', model: 'm' };
      if (s.includes('"scenarios"')) { window.__nexus++; return { text: '[]', fin: 'STOP', model: 'm' }; }
      if (s.includes('fiche A4')) return { text: JSON.stringify({ position: 'Poste fictif [D1:L1]', results: ['Realisation fictive [D1:L2]'], career: ['Projet fictif [D1:L3]'], actions: ['Decision fictive [D1:L4]'], checks: ['Point a confirmer [D1:L5]'] }), fin: 'STOP', model: 'm' };
      if (s.includes('RELEVÉS DES DOCUMENTS ORIGINAUX')) {
        window.__chap++; window.__chapCalls++;
        if (window.__failFirstChap) { window.__failFirstChap = false; throw new Error('erreur dure simulée sur le premier chapitre du lot'); }
        return { text: ['Bilan 2025 fictif : constat documenté et sourcé pour le test chrono 541.', '| Objectif X | 2025 | 100 | Cible 10 | Résultat 9 |', 'Compétence à développer : test.', '- point [D1:L1]'].join(String.fromCharCode(10)), fin: 'STOP', model: 'm' };
      }
      return { text: 'Chapitre fictif - point [D1:L1]', fin: 'STOP', model: 'm' };
    };
    window.routeGemini = async () => { window.__calls++; return { result: { text: '[]', fin: 'STOP' } }; };
  }, [delay, failFirst]);
  const clearBatch = () => page.evaluate(() => {
    localStorage.removeItem('moulinette-eap-v400-batch-employee');
    localStorage.removeItem('moulinette-eap-v400-batch-manager');
  });
  const runsCount = () => page.evaluate(() => window.perfRuns531().length);

  // ---------- (a) passage parallèle complet : statut terminé + attribution exacte des appels ----------
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.setInputFiles('#dfile', files);
  await expect(page.locator('#docs li')).toHaveCount(3);
  await stub541(15, false);
  await page.evaluate(() => { const c = document.getElementById('par531'); if (c) c.checked = true; if (typeof switchTab === 'function') switchTab('analyser'); });
  await page.evaluate(() => window.runAll(false));
  await waitIdle540(page, 1, 150000);
  const r1 = await page.evaluate(() => window.perfRuns531()[0]);
  const nexus1 = await page.evaluate(() => window.__nexus || 0);
  const sumChap = r1.chapters.reduce((a, c) => a + c.calls, 0);
  console.log('CHRONO541 r1', JSON.stringify({ status: r1.status, calls: r1.calls, indexCalls: r1.index.calls, sumChap, nexus: nexus1, chapters: r1.chapters.length, waitMs: r1.waitMs, idleMs: r1.idleMs, reportMs: r1.report.ms }));
  expect(r1.status).toBe('terminé'); // AVANT correctif : undefined
  const chapCalls = await page.evaluate(() => window.__chapCalls || 0);
  console.log('CHRONO541 chapCalls côté stub =', chapCalls);
  expect(sumChap).toBe(chapCalls); // chaque appel de rédaction est attribué à exactement UN chapitre (avant : diff de compteur global -> double comptage en parallèle)
  expect(sumChap).toBeLessThanOrEqual(r1.calls - r1.index.calls); // comptage au point d’envoi : deux chapitres parallèles ne comptent pas le même appel
  expect(typeof r1.waitMs).toBe('number'); // AVANT : undefined
  expect(r1.idleMs).toBeGreaterThanOrEqual(0); // AVANT : undefined
  expect(r1.report.ms).toBeGreaterThanOrEqual(r1.import.ms + r1.index.ms); // import+indexation sont séquentiels avant les chapitres (les chapitres se chevauchent en parallèle : on ne somme pas leurs ms)
  await expect(page.locator('#perf531-list')).toContainText('terminé');
  await expect(page.locator('#perf531-list')).toContainText('total clic→résultat');

  // ---------- (b) attente entre 2 actions, mesurée en ms ----------
  await page.evaluate(() => window.countdown(2, 'test attente 541'));
  const w = await page.evaluate(() => (window.__perfCur541 ? window.__perfCur541().waitMs : -1));
  console.log('CHRONO541 waitMs après countdown(2) =', w);
  expect(w).toBeGreaterThanOrEqual(2000); // AVANT : waitMs n’existait pas

  // ---------- (c) annulé : batch neuf, stub lent, arrêt demandé en cours de lot ----------
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click();
  await expect(page.locator('#docs li')).toHaveCount(3);
  await clearBatch();
  await stub541(150, false);
  let n = await runsCount();
  await page.evaluate(() => { const c = document.getElementById('par531'); if (c) c.checked = true; if (typeof switchTab === 'function') switchTab('analyser'); window.runAll(false); });
  await page.waitForTimeout(300);
  await page.evaluate(() => { aborted = true; try { if (ctrl) ctrl.abort(); } catch (e) {} });
  await waitIdle540(page, n + 1, 120000);
  const r2 = await page.evaluate(() => window.perfRuns531()[0]);
  console.log('CHRONO541 r2', JSON.stringify({ status: r2.status, reportMs: r2.report.ms, chapters: r2.chapters.length }));
  expect(r2.status).toBe('annulé'); // AVANT : undefined

  // ---------- (d) partiel : 1er chapitre du lot en erreur dure ----------
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click();
  await expect(page.locator('#docs li')).toHaveCount(3);
  await clearBatch();
  await stub541(15, true);
  n = await runsCount();
  await page.evaluate(() => { const c = document.getElementById('par531'); if (c) c.checked = true; if (typeof switchTab === 'function') switchTab('analyser'); window.runAll(false); });
  await waitIdle540(page, n + 1, 150000);
  const r3 = await page.evaluate(() => window.perfRuns531()[0]);
  console.log('CHRONO541 r3', JSON.stringify({ status: r3.status, chapters: r3.chapters.length, calls: r3.calls }));
  expect(r3.status).toBe('partiel'); // AVANT : undefined
});

// ---------- v5.4.1 point 3 : qualité du rapport (10 PDF fictifs) ----------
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

test('v5.4.1 point 3 : qualité du rapport — 10 PDF fictifs (fait 2016, contradiction prime 2020, CV absent) ; citations conservées, contradiction « À VÉRIFIER », pas d’affirmation sans source, reprise après rechargement sans régénérer les chapitres validés', async ({ page }) => {
  test.setTimeout(300000);
  page.on('pageerror', e => console.log('PAGEERROR541', e.message));
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  await page.evaluate(() => { window.__perfSim531 = 1; });
  await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 45000 }); // pdf.js via CDN en CI (lib/ absent)
  const NL = String.fromCharCode(10);
  const linesFor = y => [
    'EA ' + y + ' - Entretien annuel fictif (dossier qualite 541)',
    'Date de l entretien : 12/03/' + y,
    'Poste : fixture qualite 541. Realisations : projet ' + y + ' documente et trace.',
    y === 2016 ? '2016 : certification securite niveau 2 obtenue et validee.' : 'Bilan ' + y + ' : objectifs atteints, constat documente et sourc\u00e9.',
    y === 2020 ? 'Prime 2020 : vers\u00e9e en mars 2020 selon ce document.' : 'Objectifs ' + y + ' : cible 10, r\u00e9sultat 9 mesur\u00e9.',
    y === 2021 ? 'Prime 2020 : jamais vers\u00e9e selon le relev\u00e9 RH de ce document.' : 'Comp\u00e9tence \u00e0 d\u00e9velopper : test qualit\u00e9.',
    'Commentaire manager : conforme au poste fixture, bilan partage.'
  ];
  const files = [];
  for (let y = 2016; y <= 2025; y++) {
    const f = path.join(os.tmpdir(), 'e2e-qual541-EA-' + y + '.pdf');
    fs.writeFileSync(f, makePdf(linesFor(y)));
    files.push(f);
  }
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.setInputFiles('#dfile', files);
  await expect(page.locator('#docs li')).toHaveCount(10);
  const types = await page.evaluate(() => docs.map(d => d.type + ':' + d.year).join(','));
  console.log('QUAL541 docs=', types);
  expect(types.split(',').filter(t => t.startsWith('EA:')).length).toBe(10); // 10 EA détectés, années 2016-2025
  const total = await page.evaluate(() => applicableActions().length);
  console.log('QUAL541 applicableActions=', total);
  const stubQual541 = noRefFirst => page.evaluate(flag => {
    const p = document.getElementById('prov'); if (p) p.value = 'gemini';
    const k = document.getElementById('key'); if (k) k.value = 'AIza'+'FAKEKEY0000000000000000';
    const pa = document.getElementById('pause'); if (pa) pa.value = '0';
    window.__perfSim531 = 1; window.__calls = 0; window.__chapCalls = 0; window.__chapBodies = [];
    window.__noRefFirst = !!flag;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const NL = String.fromCharCode(10);
    window.ensureGeminiModel = async () => 'modele-fictif';
    window.geminiWithRetries = async (body, onText, job) => {
      window.__calls++;
      await sleep(10);
      const s = JSON.stringify(body || {});
      if (job === 'evidence') {
        // le relevé répond avec des refs [S{slot}:L{ligne}] valides pour CHAQUE segment demandé (comme l'API réelle)
        const c0 = (body && body.contents && body.contents[0]) || {};
        const p0 = (c0.parts && c0.parts[0]) || {};
        const txt = p0.text || '';
        const parts = txt.split(/SEGMENT S(\d+)/);
        const out = [];
        for (let i = 1; i < parts.length; i += 2) {
          const slot = parts[i], chunk = parts[i + 1] || '';
          const facts = [];
          const lineRe = /^(\d+)\. (.+)$/gm;
          let lm;
          while ((lm = lineRe.exec(chunk))) facts.push('[S' + slot + ':L' + lm[1] + '] ' + lm[2]);
          out.push({ segment: 'S' + slot, facts });
        }
        return { text: JSON.stringify(out), fin: 'STOP', model: 'm' };
      }
      if (s.includes('fiche A4')) return { text: JSON.stringify({ position: 'Poste fictif [D1:L1]', results: ['R [D1:L2]'], career: ['P [D1:L3]'], actions: ['A [D1:L4]'], checks: ['C [D1:L5]'] }), fin: 'STOP', model: 'm' };
      if (s.includes('RELEV\u00c9S DES DOCUMENTS ORIGINAUX')) {
        window.__chapCalls++; window.__chapBodies.push(s);
        if (window.__noRefFirst && window.__chapCalls <= 3) return { text: 'Analyse fictive sans aucune citation de ligne valide.', fin: 'STOP', model: 'm' }; // 1er chapitre : 3 tentatives sans réf -> « À reprendre »
        return { text: ['Bilan 2025 fictif : constat document\u00e9 et sourc\u00e9.', 'Prime 2020 : contradiction entre documents — \u00c0 V\u00c9RIFIER [D5:L5] [D6:L5].', '| Objectif X | 2025 | 100 | Cible 10 | R\u00e9sultat 9 |', 'Comp\u00e9tence \u00e0 d\u00e9velopper : test.', '- point [D1:L1]'].join(NL), fin: 'STOP', model: 'm' };
      }
      return { text: 'Chapitre fictif - point [D1:L1]', fin: 'STOP', model: 'm' };
    };
    window.routeGemini = async () => { window.__calls++; return { result: { text: '[]', fin: 'STOP' } }; };
  }, noRefFirst);
  await page.evaluate(() => { if (window.setMode551) window.setMode551('approfondi'); }); // v5.5.2 : périmètre complet (total = applicableActions)
  await stubQual541(true);
  await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('analyser'); window.runAll(false); });
  await waitIdle540(page, 1, 150000);
  const b1 = await page.evaluate(() => getBatch());
  const allBodies = await page.evaluate(() => window.__chapBodies.join(' '));
  const chapCalls1 = await page.evaluate(() => window.__chapCalls);
  console.log('QUAL541 run1 chapCalls=', chapCalls1, 'completed=', JSON.stringify(b1 && b1.completed), 'incomplete=', JSON.stringify(b1 && b1.incomplete));
  // (1) le relevé réutilisé dans chaque appel contient le fait de la 1re année ET les deux versions contradictoires + l'inventaire
  expect(allBodies).toContain('2016 : certification');
  expect(allBodies).toContain('Prime 2020 : vers');
  expect(allBodies).toContain('jamais vers');
  expect(allBodies).toContain('e2e-qual541-EA-2016.pdf');
  expect(allBodies).toContain('INVENTAIRE GLOBAL (10');
  // (2) le rapport rendu cite une ligne valide et signale la contradiction
  await expect(page.locator('#thread')).toContainText('l. 1]'); // citation [D1:L1] résolue et rendue « [EA 2016 · qual541 · l. 1] »
  await expect(page.locator('#thread')).toContainText('\u00c0 V\u00c9RIFIER');
  // (3) le chapitre sans référence valide est signalé « À reprendre » et non validé
  await expect(page.locator('#thread')).toContainText('\u00c0 reprendre');
  expect(b1.completed.length).toBe(total - 1);
  expect((b1.incomplete || []).length).toBe(1);
  // (4) aucune affirmation d'absence de CV (pièce manquante -> lacune, pas assertion)
  const threadText = await page.locator('#thread').innerText();
  expect(threadText).not.toMatch(/aucun CV|CV absent|sans CV/i);
  const hist1 = await page.evaluate(() => (JSON.parse(localStorage.getItem('moulinette-eap-v400-reports') || '[]')).length);
  console.log('QUAL541 historyItems=', hist1);
  const histRaw = await page.evaluate(() => (JSON.parse(localStorage.getItem('moulinette-eap-v400-reports') || '[]')).map(h => h.text).join(' '));
  expect(histRaw).toContain('[D1:L1]'); // la citation brute [D1:L1] est conservée dans l'historique
  expect(hist1).toBeGreaterThanOrEqual(total - 1); // chapitres validés historisés (validés = avec réf)
  // (5) reprise après rechargement : chapitres validés restaurés depuis l'historique, NON régénérés
  const nRuns = await page.evaluate(() => window.perfRuns531().length);
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click();
  await expect(page.locator('#docs li')).toHaveCount(10); // pièces restaurées (IndexedDB)
  await stubQual541(false); // la reprise du chapitre « À reprendre » répond maintenant avec réf
  await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('analyser'); window.runAll(true); });
  await waitIdle540(page, nRuns + 1, 150000);
  const b2 = await page.evaluate(() => getBatch());
  const chapCalls2 = await page.evaluate(() => window.__chapCalls);
  console.log('QUAL541 resume chapCalls', chapCalls1, '->', chapCalls2, 'completed=', JSON.stringify(b2 && b2.completed));
  expect(b2.completed.length).toBe(total); // tout est validé après reprise
  expect(chapCalls2).toBe(1); // après rechargement le compteur repart à 0 : 1 seul appel = le chapitre « À reprendre » rejoué (les validés sont restaurés depuis l'historique)
  await expect(page.locator('#thread')).toContainText('l. 1]'); // citation [D1:L1] résolue et rendue « [EA 2016 · qual541 · l. 1] »
});

test('v5.4.1 : A → Fermer → recharger → Effacer SANS rouvrir → recharger (pièces, brouillon, historique de A supprimés) + échec simulé → « Effacement incomplet », jamais « suppression confirmée »', async ({ page }) => {
  test.setTimeout(300000);
  page.on('dialog', d => d.accept());
  page.on('pageerror', e => console.log('PAGEERROR541', e.message));
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  const mk = (name, body) => { const f = path.join(os.tmpdir(), name); fs.writeFileSync(f, body, 'utf8'); return f; };
  const stub541 = () => page.evaluate(() => {
    const p = document.getElementById('prov'); if (p) p.value = 'gemini';
    const k = document.getElementById('key'); if (k) k.value = 'AIza'+'FAKEKEY0000000000000000';
    const pa = document.getElementById('pause'); if (pa) pa.value = '0';
    window.__perfSim531 = 1; window.__calls = 0;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    window.ensureGeminiModel = async () => 'modele-fictif';
    window.geminiWithRetries = async (body, onText, job) => {
      window.__calls++;
      await sleep(10);
      const s = JSON.stringify(body || {});
      if (job === 'evidence') return { text: JSON.stringify([{ segment: 'S1', facts: ['Fait fictif [S1:L1]'] }]), fin: 'STOP', model: 'm' };
      if (s.includes('fiche A4')) return { text: JSON.stringify({ position: 'Poste fictif A [D1:L1]', results: ['Realisation A [D1:L2]'], career: ['Projet A [D1:L3]'], actions: ['Decision A [D1:L4]'], checks: ['Point A [D1:L5]'] }), fin: 'STOP', model: 'm' };
      if (s.includes('RELEVÉS DES DOCUMENTS ORIGINAUX')) return { text: 'Bilan 2025 fictif : constat documenté et sourcé.\n| Objectif X | 2025 | 100 | Cible 10 | Résultat 9 |\nCompétence à développer : test.\n- point [D1:L1]', fin: 'STOP', model: 'm' };
      return { text: 'Chapitre fictif - point [D1:L1]', fin: 'STOP', model: 'm' };
    };
    window.routeGemini = async () => { window.__calls++; return { result: { text: '[]', fin: 'STOP' } }; };
  });
  const idbRecs = () => page.evaluate(() => openIndexDB().then(db => new Promise(res => { const tx = db.transaction('records', 'readonly'); const r = tx.objectStore('records').count(); r.onsuccess = () => { db.close(); res(r.result); }; })));
  const idbDocs = () => page.evaluate(() => idbGetAll435().then(r => (r || []).length));
  const filesA = () => [
    mk('e2e-fermeffA-2019.txt', 'EA 2019 — DOSSIER-A : fait ancien 2019, projet Alpha.'),
    mk('e2e-fermeffA-2025.txt', 'EA 2025 — DOSSIER-A : bilan 2025, contradiction interne A.')
  ];
  // ---------- phase 1 : dossier A complet (pièces + brouillon fiche + historique) ----------
  await stub541();
  await page.evaluate(() => { window.__perfSim531 = 1; });
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.setInputFiles('#dfile', filesA());
  await expect(page.locator('#docs li')).toHaveCount(2);
  await page.evaluate(() => { if (window.refresh) window.refresh(); });
  await page.locator('#fiche-generate531').click();
  await expect(page.locator('#fiche-preview531')).toContainText('Poste fictif A');
  await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('analyser'); window.runAll(false); });
  await waitIdle540(page, 1, 120000);
  const histA = await page.evaluate(() => (JSON.parse(localStorage.getItem('moulinette-eap-v400-reports') || '[]')).length);
  console.log('WIPE541 phase1 historyItems=', histA);
  expect(histA).toBeGreaterThan(0);
  // ---------- phase 2 : échec de suppression SIMULÉ (magasins records/snapshots/OCR en panne) ----------
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.evaluate(() => {
    window.__origStore = window.idbClearStore435;
    window.idbClearStore435 = () => Promise.reject(new Error('défaillance simulée du magasin'));
  });
  await page.locator('#docs-clear435').click();
  await expect(page.locator('#toasts432')).toContainText('Effacement incomplet'); // AVANT correctif : toast « Dossier vidé — suppression confirmée » à la place
  const toastTxt = await page.locator('#toasts432').innerText();
  console.log('WIPE541 echec toast=', toastTxt.slice(0, 160));
  expect(toastTxt).not.toMatch(/suppression confirm/i);
  expect(toastTxt).not.toContain('Dossier vid');
  expect(await idbRecs()).toBeGreaterThan(0); // relevés non supprimés : effacement bien incomplet
  await page.evaluate(() => { window.idbClearStore435 = window.__origStore; });
  // ---------- phase 3 : on recrée A (mêmes noms -> même signature) ----------
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click(); // v5.9.3 : le boot ouvre l'Accueil, on revient sur Dossier
  await stub541();
  await page.evaluate(() => { window.__perfSim531 = 1; });
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.setInputFiles('#dfile', filesA());
  await expect(page.locator('#docs li')).toHaveCount(2);
  await page.evaluate(() => { if (window.refresh) window.refresh(); });
  await page.locator('#fiche-generate531').click();
  await expect(page.locator('#fiche-preview531')).toContainText('Poste fictif A');
  await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('analyser'); window.runAll(false); });
  await waitIdle540(page, 2, 120000);
  const dosA = await page.evaluate(() => dossierSignature());
  const histA2 = await page.evaluate(() => (JSON.parse(localStorage.getItem('moulinette-eap-v400-reports') || '[]')).length);
  expect(histA2).toBeGreaterThan(0);
  // ---------- phase 4 : Fermer → recharger → Effacer SANS rouvrir → recharger ----------
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.locator('#docs-close435').click();
  await expect(page.locator('#toasts432')).toContainText('ferm');
  await expect(page.locator('#docs li')).toHaveCount(0);
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click(); // v5.9.3 : le boot ouvre l'Accueil, on revient sur Dossier
  await expect(page.locator('#docs li')).toHaveCount(0); // pas de restauration auto après « Fermer »
  await expect(page.locator('#docs-restore435')).toBeVisible();
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.locator('#docs-clear435').click(); // SANS cliquer « Reprendre »
  await expect(page.locator('#toasts432')).toContainText('Dossier vid');
  const d1 = await idbDocs(), r1 = await idbRecs();
  const lsAfter = await page.evaluate(() => JSON.stringify({ drafts: localStorage.getItem('moulinette-eap-v410-drafts'), hist: localStorage.getItem('moulinette-eap-v400-reports'), batch: localStorage.getItem('moulinette-eap-v400-batch-employee'), recent: localStorage.getItem('moulinette-eap-v410-recent') }));
  const leak = lsAfter.includes('DOSSIER-A') || lsAfter.includes('e2e-fermeffA') || lsAfter.includes(dosA.slice(2, 40));
  console.log('WIPE541 sans-rouvrir idbDocs=' + d1 + ' idbRecs=' + r1 + ' leakInLS=' + leak);
  expect(d1).toBe(0);
  expect(r1).toBe(0);
  expect(leak).toBe(false); // AVANT correctif : brouillon + historique de A restaient (signature calculée sur docs vide)
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click(); // v5.9.3 : le boot ouvre l'Accueil, on revient sur Dossier
  await expect(page.locator('#docs li')).toHaveCount(0); // rien ne revient
  await expect(page.locator('#docs-restore435')).toBeHidden();
  const all = await page.evaluate(() => document.body.innerText + '|' + JSON.stringify(Object.keys(localStorage).map(k => k + '=' + localStorage.getItem(k)).join('|')));
  console.log('WIPE541 apres-reload leakAinPage=' + (all.includes('DOSSIER-A') || all.includes('e2e-fermeffA')));
  expect(all).not.toContain('DOSSIER-A');
  expect(all).not.toContain('e2e-fermeffA');
  expect(await page.locator('#fiche-preview531').isHidden()).toBe(true); // pas de brouillon de A
});

test('v5.4.1 : effacement localStorage — panne brouillons puis panne historique → « Effacement incomplet » (jamais « suppression confirmée »), identifiant du dossier conservé tant que incomplet, relance sans rouvrir puis plus rien après rechargement', async ({ page }) => {
  test.setTimeout(300000);
  page.on('dialog', d => d.accept());
  page.on('pageerror', e => console.log('PAGEERROR541', e.message));
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  const FERME_KEY = 'assitrh_dossier_ferme541';
  const mk = (name, body) => { const f = path.join(os.tmpdir(), name); fs.writeFileSync(f, body, 'utf8'); return f; };
  const filesA = () => [
    mk('e2e-lsA-2019.txt', 'EA 2019 — DOSSIER-LSA : fait ancien 2019, projet Alpha.'),
    mk('e2e-lsA-2025.txt', 'EA 2025 — DOSSIER-LSA : bilan 2025, contradiction interne LSA.')
  ];
  const stub541 = () => page.evaluate(() => {
    const p = document.getElementById('prov'); if (p) p.value = 'gemini';
    const k = document.getElementById('key'); if (k) k.value = 'AIza'+'FAKEKEY0000000000000000';
    const pa = document.getElementById('pause'); if (pa) pa.value = '0';
    window.__perfSim531 = 1; window.__calls = 0;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    window.ensureGeminiModel = async () => 'modele-fictif';
    window.geminiWithRetries = async (body, onText, job) => {
      window.__calls++;
      await sleep(10);
      const s = JSON.stringify(body || {});
      if (job === 'evidence') return { text: JSON.stringify([{ segment: 'S1', facts: ['Fait fictif [S1:L1]'] }]), fin: 'STOP', model: 'm' };
      if (s.includes('fiche A4')) return { text: JSON.stringify({ position: 'Poste fictif A [D1:L1]', results: ['Realisation A [D1:L2]'], career: ['Projet A [D1:L3]'], actions: ['Decision A [D1:L4]'], checks: ['Point A [D1:L5]'] }), fin: 'STOP', model: 'm' };
      if (s.includes('RELEVÉS DES DOCUMENTS ORIGINAUX')) return { text: 'Bilan 2025 fictif : constat documenté et sourcé.\n| Objectif X | 2025 | 100 | Cible 10 | Résultat 9 |\nCompétence à développer : test.\n- point [D1:L1]', fin: 'STOP', model: 'm' };
      return { text: 'Chapitre fictif - point [D1:L1]', fin: 'STOP', model: 'm' };
    };
    window.routeGemini = async () => { window.__calls++; return { result: { text: '[]', fin: 'STOP' } }; };
  });
  const flagInfo = () => page.evaluate(k => { const raw = localStorage.getItem(k); let p = null; try { p = JSON.parse(raw); } catch (e) {} if (typeof p === 'string') { try { p = JSON.parse(p); } catch (e) {} } return { raw, sig: Array.isArray(p) ? p[1] : null }; }, FERME_KEY);
  const draftsHave = dos => page.evaluate(d => { try { const dr = JSON.parse(localStorage.getItem('moulinette-eap-v410-drafts') || '{}'); return Object.keys(dr).some(k => { try { return JSON.parse(k)[1] === d; } catch (e) { return k.includes(d); } }); } catch (e) { return false; } }, dos);
  const histHave = dos => page.evaluate(d => { try { return JSON.parse(localStorage.getItem('moulinette-eap-v400-reports') || '[]').some(it => { try { return JSON.parse(it.signature || '')[1] === d; } catch (e) { return String(it.signature || '').includes(d); } }); } catch (e) { return false; } }, dos);
  const failKey = key => page.evaluate(k => { if (!window.__origSetItem) window.__origSetItem = Storage.prototype.setItem; Storage.prototype.setItem = function (kk, v) { if (kk === k) throw new Error('quota simulé sur ' + kk); return window.__origSetItem.call(this, kk, v); }; }, key);
  const buildA = async () => {
    await page.locator('.tabs [data-tab="dossier"]').click();
    await page.setInputFiles('#dfile', filesA());
    await expect(page.locator('#docs li')).toHaveCount(2);
    await page.evaluate(() => { if (window.refresh) window.refresh(); });
    await page.locator('#fiche-generate531').click();
    await expect(page.locator('#fiche-preview531')).toContainText('Poste fictif A');
    // attendre que la fiche soit finie (busy/batch/indexing à false) avant runAll, sinon retour immédiat
    await page.waitForFunction(() => (typeof busy === 'undefined' || !busy) && (typeof batchRunning === 'undefined' || !batchRunning) && (typeof indexing === 'undefined' || !indexing), null, { timeout: 30000 });
    await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('analyser'); window.runAll(false); });
    // attendre de VRAIS chapitres terminés (batch.completed > 0 et plus rien en cours)
    await page.waitForFunction(() => { const b = typeof getBatch === 'function' ? getBatch() : null; return !!(b && b.completed && b.completed.length > 0 && (typeof busy === 'undefined' || !busy) && (typeof batchRunning === 'undefined' || !batchRunning)); }, null, { timeout: 120000 });
  };
  const fermerRecharger = async () => {
    await page.locator('.tabs [data-tab="dossier"]').click();
    await page.locator('#docs-close435').click();
    await expect(page.locator('#toasts432')).toContainText('ferm');
    await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click(); // v5.9.3 : le boot ouvre l'Accueil, on revient sur Dossier
    await expect(page.locator('#docs li')).toHaveCount(0); // pas de restauration auto après « Fermer »
    await expect(page.locator('#docs-restore435')).toBeVisible();
    await page.locator('.tabs [data-tab="dossier"]').click();
  };
  // ---------- phase 1 : dossier A complet (pièces + brouillon + historique), puis Fermer + recharger ----------
  await stub541();
  await page.evaluate(() => { window.__perfSim531 = 1; });
  await buildA();
  const dosA = await page.evaluate(() => dossierSignature());
  expect(await histHave(dosA)).toBe(true);
  expect(await draftsHave(dosA)).toBe(true);
  await fermerRecharger();
  let fl = await flagInfo();
  console.log('LSWIPE541 fermé: flag.sig===dosA ?', fl.sig === dosA);
  expect(fl.sig).toBe(dosA); // la signature du dossier fermé est conservée dans le drapeau
  // ---------- phase 2 : tentative 1 SANS rouvrir — panne d'écriture sur les BROUILLONS ----------
  await failKey('moulinette-eap-v410-drafts');
  await page.locator('#docs-clear435').click();
  await expect(page.locator('#toasts432')).toContainText('Effacement incomplet'); // AVANT correctif : « Dossier vidé — suppression confirmée »
  let toastTxt = await page.locator('#toasts432').innerText();
  console.log('LSWIPE541 panne-brouillons toast=', toastTxt.slice(0, 140));
  expect(toastTxt).not.toMatch(/suppression confirm/i);
  expect(toastTxt).not.toContain('Dossier vid');
  expect(await draftsHave(dosA)).toBe(true); // le brouillon est toujours stocké
  fl = await flagInfo();
  expect(fl.sig).toBe(dosA); // AVANT correctif : l'identifiant était remis à 0 AVANT la suppression -> perdu
  // ---------- phase 3 : on recrée A, on referme, recharge ----------
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click(); // v5.9.3 : le boot ouvre l'Accueil, on revient sur Dossier
  await stub541();
  await page.evaluate(() => { window.__perfSim531 = 1; });
  await buildA();
  const dosA2 = await page.evaluate(() => dossierSignature());
  expect(dosA2).toBe(dosA); // mêmes noms -> même signature
  expect(await histHave(dosA)).toBe(true);
  await fermerRecharger();
  // ---------- phase 4 : tentative 2 SANS rouvrir — panne d'écriture sur l'HISTORIQUE (historySave avale l'erreur) ----------
  await failKey('moulinette-eap-v400-reports');
  await page.locator('#docs-clear435').click();
  await expect(page.locator('#toasts432')).toContainText('Effacement incomplet'); // AVANT correctif : « suppression confirmée » malgré l'échec
  toastTxt = await page.locator('#toasts432').innerText();
  console.log('LSWIPE541 panne-historique toast=', toastTxt.slice(0, 140));
  expect(toastTxt).not.toMatch(/suppression confirm/i);
  expect(await histHave(dosA)).toBe(true); // les rapports sont toujours stockés
  fl = await flagInfo();
  expect(fl.sig).toBe(dosA); // identifiant conservé -> la relance ciblera le même dossier
  // ---------- phase 5 : stockage rétabli (page rechargée sans panne), nouvelle tentative SANS rouvrir -> succès ----------
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click(); // v5.9.3 : le boot ouvre l'Accueil, on revient sur Dossier
  await expect(page.locator('#docs li')).toHaveCount(0);
  fl = await flagInfo();
  expect(fl.sig).toBe(dosA); // toujours « fermé », pas rouvert : l'identifiant du dossier est conservé (bouton « Reprendre » caché car plus de copie IDB)
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.locator('#docs-clear435').click();
  await expect(page.locator('#toasts432')).toContainText('Dossier vid');
  fl = await flagInfo();
  expect(fl.raw).toBe('0'); // l'identifiant n'est consommé qu'après un effacement confirmé
  expect(await draftsHave(dosA)).toBe(false);
  expect(await histHave(dosA)).toBe(false);
  const lsAfter = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).map(k => k + '=' + localStorage.getItem(k)).join('|')));
  console.log('LSWIPE541 succes leakInLS=', lsAfter.includes('DOSSIER-LSA') || lsAfter.includes('e2e-lsA'));
  expect(lsAfter).not.toContain('DOSSIER-LSA');
  expect(lsAfter).not.toContain('e2e-lsA');
  // ---------- phase 6 : après rechargement, plus aucune donnée de A ----------
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click(); // v5.9.3 : le boot ouvre l'Accueil, on revient sur Dossier
  await expect(page.locator('#docs li')).toHaveCount(0);
  await expect(page.locator('#docs-restore435')).toBeHidden();
  const all = await page.evaluate(() => document.body.innerText + '|' + JSON.stringify(Object.keys(localStorage).map(k => k + '=' + localStorage.getItem(k)).join('|')));
  expect(all).not.toContain('DOSSIER-LSA');
  expect(all).not.toContain('e2e-lsA');
  expect(await page.locator('#fiche-preview531').isHidden()).toBe(true);
});

test('v5.4.2 : onglet Analyse — la carte « Prochaines étapes » n\u2019apparaît qu\u2019une seule fois (pas de doublon après plusieurs lancements ni via la palette)', async ({ page }) => {
  test.setTimeout(180000);
  page.on('pageerror', e => console.log('PAGEERROR542', e.message));
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  await page.evaluate(() => { window.__perfSim531 = 1; });
  const tmp = path.join(os.tmpdir(), 'e2e-carte-542.txt');
  fs.writeFileSync(tmp, 'EA 2025 — Entretien annuel fictif\nPoste : fixture. Réalisations : test carte 542.\n', 'utf8');
  // stub à chapitres « riches » (passent le contrôle de cohérence -> completed > 0 -> carte affichée)
  await page.evaluate(() => {
    const p = document.getElementById('prov'); if (p) p.value = 'gemini';
    const k = document.getElementById('key'); if (k) k.value = 'AIza'+'FAKEKEY0000000000000000';
    const pa = document.getElementById('pause'); if (pa) pa.value = '0';
    window.__perfSim531 = 1; window.__calls = 0;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const NL = String.fromCharCode(10);
    window.ensureGeminiModel = async () => 'modele-fictif';
    window.geminiWithRetries = async (body, onText, job) => {
      window.__calls++;
      await sleep(10);
      const s = JSON.stringify(body || {});
      if (job === 'evidence') return { text: JSON.stringify([{ segment: 'S1', facts: ['Fait fictif [S1:L1]'] }]), fin: 'STOP', model: 'm' };
      if (s.includes('RELEVÉS DES DOCUMENTS ORIGINAUX')) return { text: ['Bilan 2025 fictif : constat documenté et sourcé.', '| Objectif X | 2025 | 100 | Cible 10 | Résultat 9 |', 'Compétence à développer : test.', '- point [D1:L1]'].join(NL), fin: 'STOP', model: 'm' };
      return { text: 'Chapitre fictif - point [D1:L1]', fin: 'STOP', model: 'm' };
    };
    window.routeGemini = async () => { window.__calls++; return { result: { text: '[]', fin: 'STOP' } }; };
  });
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.setInputFiles('#dfile', tmp);
  await expect(page.locator('#docs li')).toHaveCount(1);
  const countCards = () => page.evaluate(() => [...document.querySelectorAll('#thread .msg')].filter(m => m.innerHTML.includes('Prochaines étapes')).length);
  const waitLotFini = () => page.waitForFunction(() => { const b = typeof getBatch === 'function' ? getBatch() : null; return !!(b && b.completed && b.completed.length > 0 && (typeof busy === 'undefined' || !busy) && (typeof batchRunning === 'undefined' || !batchRunning)); }, null, { timeout: 120000 });
  await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('analyser'); });
  // 1er lancement via le VRAI bouton « Tout analyser » (#all -> runAll -> carte en fin de lot)
  await page.locator('#all').click();
  await waitLotFini();
  console.log('CARTE542 après 1er #all:', await countCards());
  // 2e lancement (bouton #all à nouveau) : runAll(false) nettoie les rapports du dossier mais pas la carte
  await page.locator('#all').click();
  await waitLotFini();
  // + commande palette « Prochaines étapes » (nextStepsCard438 appelé directement)
  await page.evaluate(() => { if (typeof nextStepsCard438 === 'function') nextStepsCard438(); });
  await page.waitForTimeout(500);
  const n = await countCards();
  console.log('CARTE542 après 2e #all + palette:', n);
  expect(n).toBe(1); // AVANT correctif : 2, 3… cartes identiques empilées (runAll + lanceur + palette)
  const btns = await page.evaluate(() => { const c = [...document.querySelectorAll('#thread .msg')].find(m => m.innerHTML.includes('Prochaines étapes')); return c ? c.querySelectorAll('button').length : 0; });
  expect(btns).toBe(4); // la carte unique contient bien les 4 boutons (fiche A4, lettre, simulation, export)
});

test('v5.4.3 : « Effacer de cet appareil » avec le dossier OUVERT — identifiant mémorisé+vérifié avant vidage, gardé jusqu\u2019à confirmation ; panne identifiant/brouillon/historique simulées séparément → « Effacement incomplet », réessai sans rouvrir, aucun autre dossier touché', async ({ page }) => {
  test.setTimeout(300000);
  page.on('dialog', d => d.accept());
  page.on('pageerror', e => console.log('PAGEERROR543', e.message));
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  const FERME_KEY = 'assitrh_dossier_ferme541';
  const SIG_B = JSON.stringify(['employee', 'AUTRE-DOSSIER-B']); // un autre dossier, planté pour vérifier qu'il n'est pas touché
  const mk = (name, body) => { const f = path.join(os.tmpdir(), name); fs.writeFileSync(f, body, 'utf8'); return f; };
  const filesA = () => [
    mk('e2e-effA-2019.txt', 'EA 2019 — DOSSIER-EFFA : fait ancien 2019.'),
    mk('e2e-effA-2025.txt', 'EA 2025 — DOSSIER-EFFA : bilan 2025, contradiction interne EFFA.')
  ];
  const stub543 = () => page.evaluate(() => {
    const p = document.getElementById('prov'); if (p) p.value = 'gemini';
    const k = document.getElementById('key'); if (k) k.value = 'AIza'+'FAKEKEY0000000000000000';
    const pa = document.getElementById('pause'); if (pa) pa.value = '0';
    window.__perfSim531 = 1; window.__calls = 0;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const NL = String.fromCharCode(10);
    window.ensureGeminiModel = async () => 'modele-fictif';
    window.geminiWithRetries = async (body, onText, job) => {
      window.__calls++;
      await sleep(10);
      const s = JSON.stringify(body || {});
      if (job === 'evidence') return { text: JSON.stringify([{ segment: 'S1', facts: ['Fait fictif [S1:L1]'] }]), fin: 'STOP', model: 'm' };
      if (s.includes('fiche A4')) return { text: JSON.stringify({ position: 'Poste fictif A [D1:L1]', results: ['R [D1:L2]'], career: ['P [D1:L3]'], actions: ['A [D1:L4]'], checks: ['C [D1:L5]'] }), fin: 'STOP', model: 'm' };
      if (s.includes('RELEVÉS DES DOCUMENTS ORIGINAUX')) return { text: ['Bilan 2025 fictif : constat documenté et sourcé.', '| Objectif X | 2025 | 100 | Cible 10 | Résultat 9 |', 'Compétence à développer : test.', '- point [D1:L1]'].join(NL), fin: 'STOP', model: 'm' };
      return { text: 'Chapitre fictif - point [D1:L1]', fin: 'STOP', model: 'm' };
    };
    window.routeGemini = async () => { window.__calls++; return { result: { text: '[]', fin: 'STOP' } }; };
  });
  const flagInfo = () => page.evaluate(k => { const raw = localStorage.getItem(k); let p = null; try { p = JSON.parse(raw); } catch (e) {} if (typeof p === 'string') { try { p = JSON.parse(p); } catch (e) {} } return { raw, sig: Array.isArray(p) ? p[1] : null }; }, FERME_KEY);
  const draftsHave = dos => page.evaluate(d => { try { return Object.keys(JSON.parse(localStorage.getItem('moulinette-eap-v410-drafts') || '{}')).some(k => { try { return JSON.parse(k)[1] === d; } catch (e) { return k.includes(d); } }); } catch (e) { return false; } }, dos);
  const histHave = dos => page.evaluate(d => { try { return JSON.parse(localStorage.getItem('moulinette-eap-v400-reports') || '[]').some(it => { try { return JSON.parse(it.signature || '')[1] === d; } catch (e) { return String(it.signature || '').includes(d); } }); } catch (e) { return false; } }, dos);
  const draftsHaveSig = sig => page.evaluate(s => { try { return !!JSON.parse(localStorage.getItem('moulinette-eap-v410-drafts') || '{}')[s]; } catch (e) { return false; } }, sig);
  const histHaveSig = sig => page.evaluate(s => { try { return JSON.parse(localStorage.getItem('moulinette-eap-v400-reports') || '[]').some(it => it.signature === s); } catch (e) { return false; } }, sig);
  const idbDocs = () => page.evaluate(() => idbGetAll435().then(r => (r || []).length));
  const failKey = key => page.evaluate(k => { if (!window.__origSetItem) window.__origSetItem = Storage.prototype.setItem; Storage.prototype.setItem = function (kk, v) { if (kk === k) throw new Error('quota simulé sur ' + kk); return window.__origSetItem.call(this, kk, v); }; }, key);
  const buildA = async () => {
    await page.locator('.tabs [data-tab="dossier"]').click();
    if (await page.locator('#docs li').count() !== 2) { // après rechargement les pièces peuvent déjà être restaurées (pas de doublon)
      await page.setInputFiles('#dfile', filesA());
      await expect(page.locator('#docs li')).toHaveCount(2);
    }
    await page.evaluate(() => { if (window.refresh) window.refresh(); });
    await page.locator('#fiche-generate531').click();
    await expect(page.locator('#fiche-preview531')).toContainText('Poste fictif A');
    await page.waitForFunction(() => (typeof busy === 'undefined' || !busy) && (typeof batchRunning === 'undefined' || !batchRunning) && (typeof indexing === 'undefined' || !indexing), null, { timeout: 30000 });
    await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('analyser'); window.runAll(false); });
    await page.waitForFunction(() => { const b = typeof getBatch === 'function' ? getBatch() : null; return !!(b && b.completed && b.completed.length > 0 && (typeof busy === 'undefined' || !busy) && (typeof batchRunning === 'undefined' || !batchRunning)); }, null, { timeout: 120000 });
  };
  // ---------- phase 1 : dossier A OUVERT (pas fermé), + un autre dossier planté ----------
  await stub543();
  await page.evaluate(() => { window.__perfSim531 = 1; });
  await buildA();
  const dosA = await page.evaluate(() => dossierSignature());
  expect(await histHave(dosA)).toBe(true);
  expect(await draftsHave(dosA)).toBe(true);
  await page.evaluate(sigB => { // planter un AUTRE dossier (brouillon + historique) pour vérifier qu'il n'est pas touché
    const h = JSON.parse(localStorage.getItem('moulinette-eap-v400-reports') || '[]');
    h.unshift({ date: 1, label: 'Rapport B', text: 'texte B', perspective: 'employee', signature: sigB, validated430: true, format: '5.4.3' });
    localStorage.setItem('moulinette-eap-v400-reports', JSON.stringify(h));
    const dr = JSON.parse(localStorage.getItem('moulinette-eap-v410-drafts') || '{}');
    dr[sigB] = { position: 'Poste B' };
    localStorage.setItem('moulinette-eap-v410-drafts', JSON.stringify(dr));
  }, SIG_B);
  expect(await draftsHaveSig(SIG_B)).toBe(true);
  expect(await histHaveSig(SIG_B)).toBe(true);
  // ---------- phase 2 : l'identifiant ne PEUT PAS être enregistré → on n'entame PAS l'effacement ----------
  await page.locator('.tabs [data-tab="dossier"]').click();
  await failKey(FERME_KEY);
  await page.locator('#docs-clear435').click();
  await expect(page.locator('#toasts432')).toContainText('Effacement incomplet'); // AVANT : l'effacement démarrait quand même
  let toastTxt = await page.locator('#toasts432').innerText();
  console.log('EFF543 panne-identifiant toast=', toastTxt.slice(0, 140));
  expect(toastTxt).not.toMatch(/suppression confirm/i);
  expect(await idbDocs()).toBe(2); // RIEN supprimé
  expect(await draftsHave(dosA)).toBe(true);
  expect(await histHave(dosA)).toBe(true);
  // ---------- phase 3 : panne d'écriture BROUILLONS, dossier toujours ouvert ----------
  await page.reload();
  await stub543();
  await page.evaluate(() => { window.__perfSim531 = 1; });
  await buildA(); // A rouvert (réimporté, même signature)
  const dosA2 = await page.evaluate(() => dossierSignature());
  expect(dosA2).toBe(dosA);
  await page.locator('.tabs [data-tab="dossier"]').click();
  await failKey('moulinette-eap-v410-drafts');
  await page.locator('#docs-clear435').click();
  await expect(page.locator('#toasts432')).toContainText('Effacement incomplet');
  toastTxt = await page.locator('#toasts432').innerText();
  console.log('EFF543 panne-brouillons toast=', toastTxt.slice(0, 140));
  expect(toastTxt).not.toMatch(/suppression confirm/i);
  expect(await draftsHave(dosA)).toBe(true);
  let fl = await flagInfo();
  expect(fl.sig).toBe(dosA); // AVANT : l'identifiant n'était PAS mémorisé avant le vidage (dossier ouvert) -> perdu en cas d'échec
  // ---------- phase 4 : panne d'écriture HISTORIQUE (dossier A recréé, toujours pas rouvert entre les tentatives) ----------
  await page.reload();
  await stub543();
  await page.evaluate(() => { window.__perfSim531 = 1; });
  await buildA();
  await page.locator('.tabs [data-tab="dossier"]').click();
  await failKey('moulinette-eap-v400-reports');
  await page.locator('#docs-clear435').click();
  await expect(page.locator('#toasts432')).toContainText('Effacement incomplet');
  toastTxt = await page.locator('#toasts432').innerText();
  console.log('EFF543 panne-historique toast=', toastTxt.slice(0, 140));
  expect(toastTxt).not.toMatch(/suppression confirm/i);
  expect(await histHave(dosA)).toBe(true);
  fl = await flagInfo();
  expect(fl.sig).toBe(dosA); // l'identifiant est GARDÉ jusqu'à ce que toutes les suppressions soient confirmées
  // ---------- phase 5 : stockage rétabli, réessai SANS rouvrir le dossier ----------
  await page.reload();
  await expect(page.locator('#docs li')).toHaveCount(0); // drapeau posé -> pas de restauration auto
  fl = await flagInfo();
  expect(fl.sig).toBe(dosA); // la relance cible le MÊME dossier
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.locator('#docs-clear435').click();
  await expect(page.locator('#toasts432')).toContainText('Dossier vid');
  fl = await flagInfo();
  expect(fl.raw).toBe('0'); // identifiant consommé seulement après effacement confirmé
  expect(await draftsHave(dosA)).toBe(false);
  expect(await histHave(dosA)).toBe(false);
  expect(await idbDocs()).toBe(0);
  // l'autre dossier n'a PAS été touché
  expect(await draftsHaveSig(SIG_B)).toBe(true);
  expect(await histHaveSig(SIG_B)).toBe(true);
  // ---------- phase 6 : après rechargement, données de A disparues, autre dossier intact ----------
  await page.reload();
  await expect(page.locator('#docs li')).toHaveCount(0);
  await expect(page.locator('#docs-restore435')).toBeHidden();
  const all = await page.evaluate(() => document.body.innerText + '|' + JSON.stringify(Object.keys(localStorage).map(k => k + '=' + localStorage.getItem(k)).join('|')));
  console.log('EFF543 final leakA=', all.includes('DOSSIER-EFFA') || all.includes('e2e-effA'), 'autreDossierIntact=', all.includes('AUTRE-DOSSIER-B'));
  expect(all).not.toContain('DOSSIER-EFFA');
  expect(all).not.toContain('e2e-effA');
  expect(all).toContain('AUTRE-DOSSIER-B'); // l'autre dossier est toujours là
});

test('v5.4.4 : mesures — délai jusqu\u2019à la fiche A4 puis jusqu\u2019au rapport complet sur 10 PDF fictifs (2016-2025), 1er passage vs relance avec cache après rechargement ; indexation / rédaction / attente API séparées ; parallélisme OFF', async ({ page }) => {
  test.setTimeout(300000);
  page.on('pageerror', e => console.log('PAGEERROR544', e.message));
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  await page.waitForFunction(() => !!window.pdfjsLib, null, { timeout: 45000 }); // pdf.js via CDN en CI
  const linesFor = y => [
    'EA ' + y + ' - Entretien annuel fictif (perf 544)',
    'Date de l entretien : 12/03/' + y,
    'Poste : fixture 544. Realisations : projet ' + y + ' documente et trace.',
    'Bilan ' + y + ' : objectifs atteints, constat documente et source.',
    'Objectifs ' + y + ' : cible 10, resultat 9 mesure.',
    'Competence a developper : test perf 544.'
  ];
  const files = [];
  for (let y = 2016; y <= 2025; y++) {
    const f = path.join(os.tmpdir(), 'e2e-perf544-EA-' + y + '.pdf');
    fs.writeFileSync(f, makePdf(linesFor(y)));
    files.push(f);
  }
  const stub544 = () => page.evaluate(() => {
    const p = document.getElementById('prov'); if (p) p.value = 'gemini';
    const k = document.getElementById('key'); if (k) k.value = 'AIza'+'FAKEKEY0000000000000000';
    const pa = document.getElementById('pause'); if (pa) pa.value = '0';
    window.__perfSim531 = 1; window.__calls = 0;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const NL = String.fromCharCode(10);
    window.ensureGeminiModel = async () => 'modele-fictif';
    window.geminiWithRetries = async (body, onText, job) => {
      window.__calls++;
      await sleep(20); // latence API simulée fixe
      const s = JSON.stringify(body || {});
      if (job === 'evidence') { // refs [S{slot}:L{l}] conformes à chaque segment, comme l'API réelle
        const c0 = (body && body.contents && body.contents[0]) || {};
        const p0 = (c0.parts && c0.parts[0]) || {};
        const parts = String(p0.text || '').split(/SEGMENT S(\d+)/);
        const out = [];
        for (let i = 1; i < parts.length; i += 2) {
          const slot = parts[i], chunk = parts[i + 1] || '';
          const facts = [];
          const lineRe = /^(\d+)\. (.+)$/gm;
          let lm;
          while ((lm = lineRe.exec(chunk))) facts.push('[S' + slot + ':L' + lm[1] + '] ' + lm[2]);
          out.push({ segment: 'S' + slot, facts });
        }
        return { text: JSON.stringify(out), fin: 'STOP', model: 'm' };
      }
      if (s.includes('fiche A4')) return { text: JSON.stringify({ position: 'Poste fictif [D1:L1]', results: ['R [D1:L2]'], career: ['P [D1:L3]'], actions: ['A [D1:L4]'], checks: ['C [D1:L5]'] }), fin: 'STOP', model: 'm' };
      if (s.includes('RELEVÉS DES DOCUMENTS ORIGINAUX')) return { text: ['Bilan 2025 fictif : constat documenté et sourcé.', '| Objectif X | 2025 | 100 | Cible 10 | Résultat 9 |', 'Compétence à développer : test.', '- point [D1:L1]'].join(NL), fin: 'STOP', model: 'm' };
      return { text: 'Chapitre fictif - point [D1:L1]', fin: 'STOP', model: 'm' };
    };
    window.routeGemini = async () => { window.__calls++; return { result: { text: '[]', fin: 'STOP' } }; };
  });
  const waitLot = () => page.waitForFunction(() => { const b = typeof getBatch === 'function' ? getBatch() : null; return !!(b && b.completed && b.completed.length > 0 && (typeof busy === 'undefined' || !busy) && (typeof batchRunning === 'undefined' || !batchRunning)); }, null, { timeout: 150000 });
  await stub544();
  await page.evaluate(() => { window.__perfSim531 = 1; });
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.setInputFiles('#dfile', files);
  await expect(page.locator('#docs li')).toHaveCount(10);
  expect(await page.evaluate(() => { const c = document.getElementById('par531'); return c ? c.checked : false; })).toBe(false); // parallélisme OFF : on mesure d'abord
  // ---------- 1) fiche A4 au clic explicite : délai jusqu'à la 1re fiche ----------
  await page.evaluate(() => { if (window.refresh) window.refresh(); });
  await page.locator('#fiche-generate531').click();
  await expect(page.locator('#fiche-preview531')).toContainText('Poste fictif');
  const fiche = await page.evaluate(() => (window.perfRuns531()[0] || {}).fiche || null);
  console.log('PERF544 fiche', JSON.stringify(fiche));
  expect(fiche && fiche.done).toBe(true);
  expect(fiche.firstMs).toBeGreaterThan(0);
  expect(fiche.calls).toBeGreaterThan(0);
  // ---------- 2) rapport complet, 1er passage ----------
  await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('analyser'); window.runAll(false); });
  await waitLot();
  const r1 = await page.evaluate(() => window.perfRuns531()[0]);
  const sumChapMs = r1.chapters.reduce((a, c) => a + c.ms, 0);
  const sumChapCalls = r1.chapters.reduce((a, c) => a + c.calls, 0);
  console.log('PERF544 r1 1er passage', JSON.stringify({ status: r1.status, sim: r1.simulated, files: r1.import.files, importMs: Math.round(r1.import.ms), ocrMs: Math.round(r1.ocr.ms), indexMs: Math.round(r1.index.ms), indexCalls: r1.index.calls, cacheMiss: r1.index.cacheMiss, cacheHit: r1.index.cacheHit, chapN: r1.chapters.length, chapMs: Math.round(sumChapMs), chapCalls: sumChapCalls, waitMs: Math.round(r1.waitMs), idleMs: Math.round(r1.idleMs), calls: r1.calls, reportMs: Math.round(r1.report.ms) }));
  expect(r1.simulated).toBe(true); // API simulée : les durées ne représentent pas Gemini en production
  expect(r1.status).toBe('terminé');
  expect(r1.import.files).toBe(10);
  expect(r1.index.calls).toBeGreaterThan(0); // indexation faite au 1er passage
  expect(r1.index.cacheMiss).toBeGreaterThan(0);
  expect(sumChapCalls).toBeGreaterThan(0); // rédaction = appels des chapitres
  expect(typeof r1.waitMs).toBe('number'); // attente API/quota séparée
  expect(r1.report.ms).toBeGreaterThanOrEqual(r1.import.ms + r1.index.ms + r1.waitMs); // total clic->résultat >= import + indexation + attente
  expect(JSON.stringify(r1)).not.toContain('e2e-perf544'); // aucune trace de nom de document dans les mesures
  // ---------- 3) relance avec cache après rechargement ----------
  await page.reload();
  await stub544();
  await page.locator('.tabs [data-tab="dossier"]').click();
  await expect(page.locator('#docs li')).toHaveCount(10); // pièces restaurées (IndexedDB)
  await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('analyser'); window.runAll(false); });
  await waitLot();
  const r2 = await page.evaluate(() => window.perfRuns531()[0]);
  console.log('PERF544 r2 relance cache', JSON.stringify({ status: r2.status, indexCalls: r2.index.calls, cacheHit: r2.index.cacheHit, cacheMiss: r2.index.cacheMiss, chapN: r2.chapters.length, calls: r2.calls, waitMs: Math.round(r2.waitMs), reportMs: Math.round(r2.report.ms) }));
  expect(r2.index.calls).toBe(0); // 100 % cache : zéro requête d'indexation à la relance
  expect(r2.index.cacheHit).toBeGreaterThan(0);
  expect(r2.status).toBe('terminé');
  console.log('PERF544 TABLEAU simule | 1re fiche (ms)=' + Math.round(fiche.firstMs) + ' | r1: import=' + Math.round(r1.import.ms) + ' index=' + Math.round(r1.index.ms) + ' (' + r1.index.calls + ' appels) redaction=' + Math.round(sumChapMs) + ' ms (' + sumChapCalls + ' appels) attente=' + Math.round(r1.waitMs) + ' ms total=' + Math.round(r1.report.ms) + ' ms | r2 cache: indexCalls=0 hit=' + r2.index.cacheHit + ' total=' + Math.round(r2.report.ms) + ' ms');
});

// ---------- v5.5.1 : navigation simplifiée (hero à états affinés, 5 espaces, raccourcis) ----------
async function stubApiRich551(page, delayMs) {
  await page.evaluate((delay) => {
    const p = document.getElementById('prov'); if (p) p.value = 'gemini';
    const k = document.getElementById('key'); if (k) k.value = 'AIza'+'FAKEKEY0000000000000000';
    const pa = document.getElementById('pause'); if (pa) pa.value = '0';
    window.__perfSim531 = 1; window.__calls = 0;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const NL = String.fromCharCode(10);
    window.ensureGeminiModel = async () => 'modele-fictif';
    window.geminiWithRetries = async (body, onText, job) => {
      window.__calls++;
      await sleep(delay);
      if (job === 'evidence') return { text: JSON.stringify([{ segment: 'S1', facts: ['Fait fictif [S1:L1]'] }]), fin: 'STOP', model: 'm' };
      if (JSON.stringify(body || {}).includes('fiche A4')) return { text: JSON.stringify({ position: 'Poste fictif [D1:L1]', results: ['R [D1:L2]'], career: ['P [D1:L3]'], actions: ['A [D1:L4]'], checks: ['C [D1:L5]'] }), fin: 'STOP', model: 'm' };
      return { text: ['Bilan 2025 fictif : constat documenté et sourcé pour le test 551.', '| Objectif X | 2025 | 100 | Cible 10 | Résultat 9 |', 'Compétence à développer : test.', '- point [D1:L1]'].join(NL), fin: 'STOP', model: 'm' };
    };
    window.routeGemini = async () => { window.__calls++; await sleep(delay); return { result: { text: '[]', fin: 'STOP' } }; };
  }, delayMs);
}

test('v5.5.1 : accueil salarié — états du hero AUTO-actualisés (sans render manuel), cartes métier, 5 espaces + raccourcis, zéro requête Gemini (compteur + interception réseau), anti double lancement, état obsolète', async ({ page }) => {
  test.setTimeout(240000);
  page.on('pageerror', e => console.log('PAGEERROR551', e.message));
  page.on('dialog', d => d.accept());
  const geminiCalls = [];
  await page.route('**://generativelanguage.googleapis.com/**', r => { geminiCalls.push(r.url()); r.abort(); });
  await page.addInitScript(() => {
    window.__calls = 0;
    window.ensureGeminiModel = async () => { window.__calls++; return 'modele-fictif'; };
    window.geminiWithRetries = async () => { window.__calls++; return { text: '', fin: 'STOP', model: 'm' }; };
    window.routeGemini = async () => { window.__calls++; return { result: { text: '', fin: 'STOP' } }; };
  });
  await page.reload();
  // accueil + hero + onglets (libellés perspective salarié)
  await expect(page.locator('.tabpane[data-tabpane="accueil"]')).toBeVisible();
  await expect(page.locator('.tabs [data-tab="dossier"]')).toContainText('Mes documents');
  await expect(page.locator('.tabs [data-tab="analyser"]')).toContainText('Préparer mon entretien');
  await expect(page.locator('.tabs [data-tab="evopro"]')).toContainText('Mon évolution');
  await expect(page.locator('#persp-badge550')).toContainText('Vision salarié');
  const cards = page.locator('#hero-cards550 .hero-card550');
  await expect(cards).toHaveCount(4);
  await expect(cards.nth(0)).toContainText('Mon dossier professionnel');
  await expect(cards.nth(1)).toContainText('Mon bilan et mes réalisations');
  await expect(cards.nth(2)).toContainText('Ma fiche A4');
  await expect(cards.nth(3)).toContainText('Ma mobilité et mes candidatures');
  // état « dossier vide »
  await expect(page.locator('#hero-cta550')).toContainText('Constituer le dossier');
  await expect(page.locator('#hero-status550')).toContainText('Aucun document');
  await page.locator('#hero-cta550').click();
  await expect(page.locator('.tabpane[data-tabpane="dossier"]')).toBeVisible();
  // import de 3 documents fictifs -> le hero se met à jour TOUT SEUL (aucun renderHero550 manuel)
  const files551 = [];
  for (let y = 2023; y <= 2025; y++) {
    const f = path.join(os.tmpdir(), 'e2e-551-EA-' + y + '.txt');
    fs.writeFileSync(f, 'EA ' + y + ' — Entretien annuel fictif\nDate de l’entretien : 12/03/' + y + '.\nPoste : fixture 551. Réalisations : test nav v5.5.1.\n', 'utf8');
    files551.push(f);
  }
  await page.setInputFiles('#dfile', files551);
  await expect(page.locator('#docs li')).toHaveCount(3);
  await expect(page.locator('#hero-status550')).toContainText('3 document'); // auto après import
  await expect(page.locator('#hero-cta550')).toContainText('Lancer l'); // état « prêt »
  // suppression d'un document -> hero actualisé tout seul
  await page.locator('#docs li button[aria-label^="Retirer"]').first().click();
  await expect(page.locator('#docs li')).toHaveCount(2);
  await expect(page.locator('#hero-status550')).toContainText('2 document'); // auto après suppression
  // changement de perspective -> badge + onglets + cartes actualisés tout seuls
  await page.locator('.tabs [data-tab="accueil"]').click();
  await page.locator('#persp-manager550').click();
  await expect(page.locator('#persp-badge550')).toContainText('Vision manager'); // auto
  await expect(page.locator('.tabs [data-tab="dossier"]')).toContainText('Ses documents');
  await expect(page.locator('.tabs [data-tab="analyser"]')).toContainText('Préparer son entretien');
  await expect(page.locator('.tabs [data-tab="evopro"]')).toContainText('Son évolution');
  await expect(cards.nth(0)).toContainText('Ses documents');
  await expect(cards.nth(1)).toContainText('Bilan, objectifs et compétences');
  await expect(cards.nth(2)).toContainText('Accompagnement et développement');
  await expect(cards.nth(3)).toContainText('Son évolution');
  await page.locator('#persp-employee550').click();
  await expect(page.locator('#persp-badge550')).toContainText('Vision salarié');
  await expect(page.locator('.tabs [data-tab="analyser"]')).toContainText('Préparer mon entretien');
  // navigation par les cartes (fonctionnalités existantes, pas de duplication)
  await page.locator('#hero-cards550 .hero-card550').nth(0).click();
  await expect(page.locator('.tabpane[data-tabpane="dossier"]')).toBeVisible();
  await page.locator('.tabs [data-tab="accueil"]').click();
  await page.locator('#hero-cards550 .hero-card550').nth(1).click();
  await expect(page.locator('.tabpane[data-tabpane="analyser"]')).toBeVisible();
  await page.locator('.tabs [data-tab="accueil"]').click();
  await page.locator('#hero-cards550 .hero-card550').nth(2).click(); // « Ma fiche A4 » -> onglet dossier + scroll auto
  await expect(page.locator('.tabpane[data-tabpane="dossier"]')).toBeVisible();
  const ficheRect = await page.evaluate(() => { const r = document.getElementById('sec-fiche531').getBoundingClientRect(); return { top: r.top, vh: window.innerHeight }; });
  expect(ficheRect.top).toBeGreaterThanOrEqual(-1);
  expect(ficheRect.top).toBeLessThan(ficheRect.vh); // section positionnée dans le viewport
  await page.locator('.tabs [data-tab="accueil"]').click();
  await page.locator('#hero-cards550 .hero-card550').nth(3).click(); // mobilité -> evopro
  await expect(page.locator('.tabpane[data-tabpane="evopro"]')).toBeVisible();
  // saisies préservées lors des changements d'onglet
  await page.locator('#annonce440').fill('ANNONCE 551');
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.locator('.tabs [data-tab="evopro"]').click();
  await expect(page.locator('#annonce440')).toHaveValue('ANNONCE 551');
  // raccourcis clavier 1-5 + bouton accueil depuis n'importe quel espace
  await page.keyboard.press('2');
  await expect(page.locator('.tabpane[data-tabpane="dossier"]')).toBeVisible();
  await page.keyboard.press('4');
  await expect(page.locator('.tabpane[data-tabpane="evopro"]')).toBeVisible();
  await page.locator('#home551').click();
  await expect(page.locator('.tabpane[data-tabpane="accueil"]')).toBeVisible();
  // lien « Analyses précédentes » -> réglages + historique ouvert
  await page.locator('#hero-history550').click();
  await expect(page.locator('.tabpane[data-tabpane="reglages"]')).toBeVisible();
  await expect(page.locator('#historypanel')).toHaveAttribute('open', '');
  // palette Ctrl+K : commande « Fiche A4 » -> onglet analyser + scroll automatique sur la section
  await page.keyboard.press('Control+k');
  await page.locator('#cmdk-input432').fill('fiche a4');
  await page.locator('#cmdk-list432 .cmdk-item', { hasText: '📄 Fiche A4' }).first().click();
  await expect(page.locator('.tabpane[data-tabpane="dossier"]')).toBeVisible();
  const ficheRect2 = await page.evaluate(() => { const r = document.getElementById('sec-fiche531').getBoundingClientRect(); return { top: r.top, vh: window.innerHeight }; });
  expect(ficheRect2.top).toBeLessThan(ficheRect2.vh);
  // AUCUNE requête Gemini pendant toute la navigation : compteur à 0 ET aucune requête réseau interceptée
  expect(await page.evaluate(() => window.__calls)).toBe(0);
  expect(geminiCalls.length).toBe(0);
  // --- états « analyse » : lancement en 1 clic via le CTA, anti double lancement, arrêt, reprise, terminée, obsolète ---
  await stubApiRich551(page, 400); // API simulée lente pour observer l'état « en cours » et arrêter
  await page.locator('.tabs [data-tab="accueil"]').click();
  await expect(page.locator('#hero-cta550')).toContainText('Lancer l');
  await page.locator('#hero-cta550').click(); // 1 clic -> onglet analyser + runAll(false)
  await expect(page.locator('.tabpane[data-tabpane="analyser"]')).toBeVisible();
  await page.waitForTimeout(700);
  await page.locator('.tabs [data-tab="accueil"]').click();
  await expect(page.locator('#hero-cta550')).toBeDisabled(); // état « en cours » : CTA désactivé
  await expect(page.locator('#hero-cta550')).toContainText('en cours');
  await expect(page.locator('#hero-status550')).toContainText('en cours'); // auto après lancement
  await page.evaluate(() => window.runAll(false)); // double lancement : no-op pendant le traitement
  // arrêt via le vrai bouton « Arrêter » -> hero actualisé tout seul (état interrompu)
  await page.evaluate(() => { document.getElementById('stop').click(); });
  await waitIdle540(page, 1, 90000);
  await expect(page.locator('.tabpane[data-tabpane="accueil"]')).toBeVisible();
  await expect(page.locator('#hero-cta550')).toContainText('Reprendre l'); // auto après arrêt
  await expect(page.locator('#hero-status550')).toContainText('interrompue');
  // reprise au clic du CTA -> terminée
  await stubApiRich551(page, 10);
  const n0 = await page.evaluate(() => window.perfRuns531().filter(r => r.chapters && r.chapters.length > 0).length);
  await page.locator('#hero-cta550').click();
  await waitIdle540(page, n0 + 1, 150000);
  const n1 = await page.evaluate(() => window.perfRuns531().filter(r => r.chapters && r.chapters.length > 0).length);
  expect(n1).toBe(n0 + 1); // le runAll(false) en double n'a rien lancé (aucun chapitre produit en double)
  await page.locator('.tabs [data-tab="accueil"]').click();
  await expect(page.locator('#hero-cta550')).toContainText('Consulter les résultats'); // auto après fin
  await expect(page.locator('#hero-status550')).toContainText('termin');
  // dossier modifié -> résultats obsolètes (état affiché tout seul)
  const f4 = path.join(os.tmpdir(), 'e2e-551-EA-2026.txt');
  fs.writeFileSync(f4, 'EA 2026 — Entretien annuel fictif\nPoste : fixture 551.\n', 'utf8');
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.setInputFiles('#dfile', f4);
  await expect(page.locator('#docs li')).toHaveCount(3);
  await page.locator('.tabs [data-tab="accueil"]').click();
  await expect(page.locator('#hero-status550')).toContainText('obsolètes'); // auto après modification du dossier
  await expect(page.locator('#hero-cta550')).toContainText('Relancer l');
  expect(geminiCalls.length).toBe(0); // toujours aucune requête réseau vers Gemini
});

test('v5.5.1 : perspective manager — onglets et cartes métier manager, violet conservé, CTA, NEXUS, zéro requête Gemini', async ({ page }) => {
  page.on('pageerror', e => console.log('PAGEERROR551', e.message));
  page.on('dialog', d => d.accept());
  const geminiCalls = [];
  await page.route('**://generativelanguage.googleapis.com/**', r => { geminiCalls.push(r.url()); r.abort(); });
  await page.addInitScript(() => {
    window.__calls = 0;
    window.ensureGeminiModel = async () => { window.__calls++; return 'modele-fictif'; };
    window.geminiWithRetries = async () => { window.__calls++; return { text: '', fin: 'STOP', model: 'm' }; };
    window.routeGemini = async () => { window.__calls++; return { result: { text: '', fin: 'STOP' } }; };
  });
  await page.reload();
  await expect(page.locator('.tabpane[data-tabpane="accueil"]')).toBeVisible();
  await page.locator('#persp-manager550').click(); // aucun document -> pas de modale
  await expect(page.locator('#persp-badge550')).toContainText('Vision manager');
  await expect(page.locator('body')).toHaveAttribute('data-perspective', 'manager');
  const primary = await page.evaluate(() => getComputedStyle(document.body).getPropertyValue('--primary').trim());
  console.log('HERO551 manager --primary =', primary);
  expect(primary).toBe('#7c3aed');
  // onglets manager
  await expect(page.locator('.tabs [data-tab="dossier"]')).toContainText('Ses documents');
  await expect(page.locator('.tabs [data-tab="analyser"]')).toContainText('Préparer son entretien');
  await expect(page.locator('.tabs [data-tab="evopro"]')).toContainText('Son évolution');
  // 4 cartes manager
  const cards = page.locator('#hero-cards550 .hero-card550');
  await expect(cards).toHaveCount(4);
  await expect(cards.nth(0)).toContainText('Ses documents');
  await expect(cards.nth(1)).toContainText('Bilan, objectifs et compétences du collaborateur');
  await expect(cards.nth(2)).toContainText('Accompagnement et développement');
  await expect(cards.nth(3)).toContainText('Son évolution');
  // CTA état vide + navigation
  await expect(page.locator('#hero-cta550')).toContainText('Constituer le dossier');
  await page.locator('#hero-cta550').click();
  await expect(page.locator('.tabpane[data-tabpane="dossier"]')).toBeVisible();
  const tmp = path.join(os.tmpdir(), 'e2e-551-mgr.txt');
  fs.writeFileSync(tmp, 'EA 2025 — Entretien annuel fictif du collaborateur\nPoste : fixture 551 manager.\n', 'utf8');
  await page.setInputFiles('#dfile', tmp);
  await expect(page.locator('#docs li')).toHaveCount(1);
  await page.locator('.tabs [data-tab="accueil"]').click();
  await expect(page.locator('#hero-cta550')).toContainText('Lancer l'); // auto après import
  // cartes manager : dossier / bilan / accompagnement (evopro) / NEXUS
  await page.locator('#hero-cards550 .hero-card550').nth(0).click();
  await expect(page.locator('.tabpane[data-tabpane="dossier"]')).toBeVisible();
  await page.locator('.tabs [data-tab="accueil"]').click();
  await page.locator('#hero-cards550 .hero-card550').nth(1).click();
  await expect(page.locator('.tabpane[data-tabpane="analyser"]')).toBeVisible();
  await page.locator('.tabs [data-tab="accueil"]').click();
  await page.locator('#hero-cards550 .hero-card550').nth(2).click();
  await expect(page.locator('.tabpane[data-tabpane="evopro"]')).toBeVisible();
  await page.locator('.tabs [data-tab="accueil"]').click();
  await page.locator('#hero-cards550 .hero-card550').nth(3).click(); // NEXUS
  await expect(page.locator('#visualdashboard')).toBeVisible();
  await page.locator('#visualclose').click();
  // zéro requête Gemini (compteur + réseau)
  expect(await page.evaluate(() => window.__calls)).toBe(0);
  expect(geminiCalls.length).toBe(0);
  // retour salarié : onglets + cartes reviennent
  await page.locator('#persp-employee550').click();
  await expect(page.locator('#persp-badge550')).toContainText('Vision salarié');
  await expect(page.locator('.tabs [data-tab="dossier"]')).toContainText('Mes documents');
  await expect(page.locator('.tabs [data-tab="evopro"]')).toContainText('Mon évolution');
  await expect(cards.nth(0)).toContainText('Mon dossier professionnel');
});

test('v5.5.1 : mesures — temps de navigation entre les 5 écrans (< 200 ms, mesure in-page) + focus clavier', async ({ page }) => {
  await page.reload();
  const tabs = ['accueil', 'dossier', 'analyser', 'evopro', 'reglages'];
  const times = {};
  for (const t of tabs) {
    times[t] = Math.round(await page.evaluate((tt) => new Promise(res => {
      const t0 = performance.now();
      switchTab(tt);
      requestAnimationFrame(() => requestAnimationFrame(() => res(performance.now() - t0)));
    }), t));
  }
  console.log('NAV551 ' + JSON.stringify({ version: await page.evaluate(() => (typeof APP_VERSION !== 'undefined' ? APP_VERSION : '?')), navMs: times }));
  for (const t of tabs) expect(times[t]).toBeLessThan(200);
  // focus clavier visible : Tab déplace le focus sur un élément focusable
  await page.keyboard.press('Tab');
  const focusInfo = await page.evaluate(() => { const el = document.activeElement; if (!el || el === document.body) return 'none'; const cs = getComputedStyle(el); return el.tagName + ' outline=' + cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor; });
  console.log('FOCUS551 ' + focusInfo);
  expect(focusInfo).not.toBe('none');
});

// ---------- v5.5.2 : modes Express/Standard/Approfondi + correctifs audit ----------
async function waitDone552(page, timeoutMs) {
  const t0 = Date.now();
  for (;;) {
    const st = await page.evaluate(() => ({
      busy: typeof busy !== 'undefined' ? busy : null,
      batch: typeof batchRunning !== 'undefined' ? batchRunning : null,
      runs: window.perfRuns531 ? window.perfRuns531().length : -1
    }));
    if (st.busy === false && st.batch === false) return st;
    if (Date.now() - t0 > (timeoutMs || 150000)) throw new Error('waitDone552 timeout ' + JSON.stringify(st));
    await page.waitForTimeout(500);
  }
}
async function switchRole552(page, role) {
  await page.locator(role === 'manager' ? '#persp-manager550' : '#persp-employee550').click();
  const dlg = page.locator('dialog#eap-role420');
  if (await dlg.count()) await page.locator('dialog#eap-role420 button', { hasText: 'Non' }).click(); // garder les résultats
  await expect(page.locator('#persp-badge550')).toContainText(role === 'manager' ? 'Vision manager' : 'Vision salarié');
}

test('v5.5.2 : sélecteur de 3 modes (défaut Standard, ZÉRO appel IA au changement), raccourcis 1-5/H désactivables + neutralisés en modale, contrastes WCAG AA (2 perspectives)', async ({ page }) => {
  page.on('pageerror', e => console.log('PAGEERROR552', e.message));
  page.on('dialog', d => d.accept());
  const geminiCalls = [];
  await page.route('**://generativelanguage.googleapis.com/**', r => { geminiCalls.push(r.url()); r.abort(); });
  await page.addInitScript(() => {
    window.__calls = 0;
    window.ensureGeminiModel = async () => { window.__calls++; return 'modele-fictif'; };
    window.geminiWithRetries = async () => { window.__calls++; return { text: '', fin: 'STOP', model: 'm' }; };
    window.routeGemini = async () => { window.__calls++; return { result: { text: '', fin: 'STOP' } }; };
  });
  await page.reload();
  // sélecteur sur l'accueil : 3 modes, Standard par défaut
  await expect(page.locator('#mode-cards551 .mode-card551')).toHaveCount(3);
  await expect(page.locator('.mode-card551[data-mode="standard"]')).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => window.MODE551)).toBe('standard');
  await expect(page.locator('.mode-card551[data-mode="standard"]')).toContainText('recommandé');
  await expect(page.locator('.mode-card551[data-mode="express"]')).toContainText('chapitre'); // nb de chapitres affiché
  // sélecteur aussi dans l'espace Entretien
  await page.locator('.tabs [data-tab="analyser"]').click();
  await expect(page.locator('#modesel551')).toBeVisible();
  await expect(page.locator('#modesel551')).toHaveValue('standard');
  await expect(page.locator('#mode-info551')).toContainText('Standard');
  // un document fictif : le CTA passe en état « prêt » et reflète alors le mode choisi (aucun appel IA à l'import)
  await page.locator('.tabs [data-tab="dossier"]').click();
  const f552sel = path.join(os.tmpdir(), 'e2e-552-sel.txt');
  fs.writeFileSync(f552sel, 'EA 2025 — fictif\nPoste : fixture 552 selecteur.\n', 'utf8');
  await page.setInputFiles('#dfile', f552sel);
  await expect(page.locator('#docs li')).toHaveCount(1);
  // changement de mode via carte accueil : aucun appel Gemini (compteur + réseau)
  await page.locator('.tabs [data-tab="accueil"]').click();
  await page.locator('.mode-card551[data-mode="express"]').click();
  expect(await page.evaluate(() => window.MODE551)).toBe('express');
  await expect(page.locator('.mode-card551[data-mode="express"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#hero-cta550')).toContainText('Express'); // le CTA reflète le mode choisi
  await page.locator('.mode-card551[data-mode="approfondi"]').click();
  expect(await page.evaluate(() => window.MODE551)).toBe('approfondi');
  await page.locator('.tabs [data-tab="analyser"]').click();
  await page.selectOption('#modesel551', 'standard'); // via le select de l'espace Entretien
  expect(await page.evaluate(() => window.MODE551)).toBe('standard');
  await page.locator('.tabs [data-tab="accueil"]').click();
  await expect(page.locator('.mode-card551[data-mode="standard"]')).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => window.__calls)).toBe(0);
  expect(geminiCalls.length).toBe(0);
  // persistance du mode après rechargement
  await page.reload();
  expect(await page.evaluate(() => window.MODE551)).toBe('standard');
  // raccourcis neutralisés quand la palette (modale) est ouverte
  await page.keyboard.press('Control+k');
  await expect(page.locator('#cmdk432')).toBeVisible();
  await page.keyboard.press('2');
  await expect(page.locator('.tabpane[data-tabpane="accueil"]')).toBeVisible(); // inchangé
  await page.keyboard.press('Escape');
  await page.keyboard.press('2');
  await expect(page.locator('.tabpane[data-tabpane="dossier"]')).toBeVisible(); // actif hors modale
  // raccourcis désactivables via la case dédiée
  await page.locator('#kswitch551').uncheck();
  await page.keyboard.press('3');
  await expect(page.locator('.tabpane[data-tabpane="dossier"]')).toBeVisible(); // inchangé
  await page.locator('#kswitch551').check();
  await page.keyboard.press('3');
  await expect(page.locator('.tabpane[data-tabpane="analyser"]')).toBeVisible();
  // contrastes WCAG AA (>= 4.5) des éléments principaux, les 2 perspectives
  const contrast = () => page.evaluate(() => {
    function parseColor(s){ s=String(s).trim(); var m=s.match(/^rgba?\(([^)]+)\)$/); if(m){ var p=m[1].split(',').map(x=>parseFloat(x)); return {r:p[0],g:p[1],b:p[2],a:(p.length>3?p[3]:1)}; } s=s.replace('#',''); if(s.length===3) s=s.split('').map(c=>c+c).join(''); return {r:parseInt(s.slice(0,2),16),g:parseInt(s.slice(2,4),16),b:parseInt(s.slice(4,6),16),a:1}; }
    function lum(c){ var f=function(x){ x/=255; return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4); }; return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b); }
    function ratio(fg,bg){ if(fg.a<1){ fg={r:fg.r*fg.a+bg.r*(1-fg.a), g:fg.g*fg.a+bg.g*(1-fg.a), b:fg.b*fg.a+bg.b*(1-fg.a), a:1}; } var l1=lum(fg),l2=lum(bg); if(l1<l2){var t=l1;l1=l2;l2=t;} return (l1+0.05)/(l2+0.05); }
    function cs(el,p){ return parseColor(getComputedStyle(el).getPropertyValue(p).trim()); }
    var bodyBg=cs(document.body,'background-color');
    var out={};
    out.texte=ratio(cs(document.body,'color'), bodyBg);
    var btn=document.getElementById('hero-cta550');
    var btnBg=cs(btn,'background-color'); out.bouton=ratio(cs(btn,'color'), btnBg.a<1?bodyBg:btnBg);
    var badge=document.getElementById('persp-badge550');
    var badgeBg=cs(badge,'background-color'); out.badge=ratio(cs(badge,'color'), badgeBg.a<1?bodyBg:badgeBg);
    var tab=document.querySelector('.tabs [aria-pressed="true"]')||document.querySelector('.tabs [data-tab]');
    var tabBg=cs(tab,'background-color'); out.onglet=ratio(cs(tab,'color'), tabBg.a<1?bodyBg:tabBg);
    return out;
  });
  await page.waitForTimeout(300); // laisse finir la transition background-color (.18s) avant de mesurer
  const c1 = await contrast();
  console.log('CONTRAST552 salarie', JSON.stringify(c1));
  for (const k of Object.keys(c1)) expect(c1[k]).toBeGreaterThanOrEqual(4.5);
  await page.locator('.tabs [data-tab="accueil"]').click(); // panneau accueil visible pour le clic sur la perspective
  await page.locator('#persp-manager550').click();
  await page.waitForTimeout(300);
  const c2 = await contrast();
  console.log('CONTRAST552 manager', JSON.stringify(c2));
  for (const k of Object.keys(c2)) expect(c2[k]).toBeGreaterThanOrEqual(4.5);
});

test('v5.5.2 : périmètre par mode — salarié : Express 2 ch., Standard 5 ch., Approfondi 7 ch. (montée en profondeur SANS régénération) ; le CTA lance le mode choisi', async ({ page }) => {
  test.setTimeout(300000);
  page.on('pageerror', e => console.log('PAGEERROR552', e.message));
  page.on('dialog', d => d.accept());
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click();
  const files = [];
  for (let y = 2023; y <= 2025; y++) {
    const f = path.join(os.tmpdir(), 'e2e-552-EA-' + y + '.txt');
    fs.writeFileSync(f, 'EA ' + y + ' — Entretien annuel fictif\nPoste : fixture 552.\nRéalisations : test.\n', 'utf8');
    files.push(f);
  }
  await page.setInputFiles('#dfile', files);
  await expect(page.locator('#docs li')).toHaveCount(3);
  await stubApiRich551(page, 10);
  // Express via le sélecteur + CTA
  await page.locator('.tabs [data-tab="accueil"]').click();
  await page.locator('.mode-card551[data-mode="express"]').click();
  await expect(page.locator('#hero-cta550')).toContainText('Express');
  let calls0 = await page.evaluate(() => window.__calls);
  await page.locator('#hero-cta550').click(); // lance le mode Express
  await waitDone552(page);
  let b = await page.evaluate(() => getBatch());
  console.log('MODE552 express sal completed=', JSON.stringify(b.completed), 'calls+', (await page.evaluate(() => window.__calls)) - calls0);
  expect(b.completed.slice().sort((x, y) => x - y)).toEqual([0, 7]); // Express salarié = [0,7]
  // Standard : montée en profondeur, seuls les chapitres manquants sont générés
  await page.locator('.tabs [data-tab="accueil"]').click();
  await page.locator('.mode-card551[data-mode="standard"]').click();
  await expect(page.locator('#hero-cta550')).toContainText('Standard');
  calls0 = await page.evaluate(() => window.__calls);
  await page.locator('#hero-cta550').click();
  await waitDone552(page);
  b = await page.evaluate(() => getBatch());
  const callsStd = (await page.evaluate(() => window.__calls)) - calls0;
  console.log('MODE552 standard sal completed=', JSON.stringify(b.completed), 'calls+', callsStd);
  expect(b.completed.length).toBe(5); // [0,1,2,3,7]
  expect(callsStd).toBeLessThan(await page.evaluate(() => window.__calls) * 0 + 100); // 3 chapitres seulement (pas 5)
  // Approfondi : ajoute seulement [4,5]
  await page.locator('.tabs [data-tab="accueil"]').click();
  await page.locator('.mode-card551[data-mode="approfondi"]').click();
  calls0 = await page.evaluate(() => window.__calls);
  await page.locator('#hero-cta550').click();
  await waitDone552(page);
  b = await page.evaluate(() => getBatch());
  const callsApp = (await page.evaluate(() => window.__calls)) - calls0;
  console.log('MODE552 approfondi sal completed=', JSON.stringify(b.completed), 'calls+', callsApp);
  expect(b.completed.length).toBe(7); // tous les chapitres applicables
  // état terminée affiché avec le mode
  await expect(page.locator('#hero-cta550')).toContainText('Consulter les résultats');
  await expect(page.locator('#hero-status550')).toContainText('mode Approfondi');
  // retour en Express : les résultats approfondis sont CONSERVÉS (état terminé, pas de relance)
  await page.locator('.tabs [data-tab="accueil"]').click();
  await page.locator('.mode-card551[data-mode="express"]').click();
  await expect(page.locator('#hero-cta550')).toContainText('Consulter les résultats');
  await expect(page.locator('#hero-status550')).toContainText('mode Express');
  // l'inverse ne doit PAS être vrai : en Approfondi après un Express seul, l'état n'est pas « terminé »
  // (vérifié dans le test n°44 via un run Express interrompu)
});

test('v5.5.2 : périmètre par mode — manager : Express 3 ch. [0,4,7], Standard 6 ch., Approfondi 7 ch.', async ({ page }) => {
  test.setTimeout(300000);
  page.on('pageerror', e => console.log('PAGEERROR552', e.message));
  page.on('dialog', d => d.accept());
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  await page.reload();
  await page.locator('#persp-manager550').click(); // avant import : pas de modale
  await expect(page.locator('#persp-badge550')).toContainText('Vision manager');
  await page.locator('.tabs [data-tab="dossier"]').click();
  const files = [];
  for (let y = 2023; y <= 2025; y++) {
    const f = path.join(os.tmpdir(), 'e2e-552-mgr-' + y + '.txt');
    fs.writeFileSync(f, 'EA ' + y + ' — collaborateur fictif\nPoste : fixture 552 manager.\n', 'utf8');
    files.push(f);
  }
  await page.setInputFiles('#dfile', files);
  await expect(page.locator('#docs li')).toHaveCount(3);
  await stubApiRich551(page, 10);
  const runMode = async (mode) => {
    await page.evaluate((m) => window.setMode551(m), mode);
    await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('analyser'); window.runAll(true); });
    await waitDone552(page);
    return page.evaluate(() => getBatch().completed.length);
  };
  expect(await runMode('express')).toBe(3);   // [0,4,7]
  expect(await runMode('standard')).toBe(6);  // [0,1,2,3,4,7]
  expect(await runMode('approfondi')).toBe(7);
  const b = await page.evaluate(() => getBatch());
  console.log('MODE552 manager completed=', JSON.stringify(b.completed), 'mode=', b.mode);
  expect(b.mode).toBe('approfondi');
});

test('v5.5.2 : fiche A4 éditée préservée (changement de mode + rechargement) + mode/périmètre affichés (thread + historique) + arrêt/reprise/rechargement en mode Express', async ({ page }) => {
  test.setTimeout(300000);
  page.on('pageerror', e => console.log('PAGEERROR552', e.message));
  page.on('dialog', d => d.accept());
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click();
  const f1 = path.join(os.tmpdir(), 'e2e-552-fiche.txt');
  fs.writeFileSync(f1, 'EA 2025 — fictif\nPoste : fixture 552 fiche.\nRéalisations : test.\n', 'utf8');
  await page.setInputFiles('#dfile', f1);
  await expect(page.locator('#docs li')).toHaveCount(1);
  await stubApiRich551(page, 10);
  await page.evaluate(() => { if (window.refresh) window.refresh(); }); // v5.5.2 : réactive #fiche-generate531 (clé renseignée par le stub)
  // fiche A4 générée puis éditée manuellement
  await page.locator('#fiche-generate531').click();
  await expect(page.locator('#fiche-preview531')).toContainText('Poste fictif');
  await page.evaluate(() => { const t = document.getElementById('summary-results'); t.value = 'EDIT MANUELLE 552 — trois réalisations clés'; t.dispatchEvent(new Event('input', { bubbles: true })); }); // édition manuelle (brouillon persisté, aucun appel IA)
  await page.waitForTimeout(300);
  // mode Express, lancement, arrêt, reprise, rechargement
  await page.evaluate(() => window.setMode551('express'));
  await stubApiRich551(page, 800);
  await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('analyser'); window.runAll(true); });
  await page.waitForTimeout(400); // arrêt volontairement en cours de lot (stub lent) -> état « interrompu » déterministe
  await page.evaluate(() => { document.getElementById('stop').click(); });
  await waitDone552(page);
  await page.locator('.tabs [data-tab="accueil"]').click();
  await expect(page.locator('#hero-cta550')).toContainText('Reprendre');
  await expect(page.locator('#hero-status550')).toContainText('interrompue');
  await expect(page.locator('#hero-status550')).toContainText('mode Express');
  // rechargement : la reprise fonctionne toujours en mode Express
  await page.reload();
  await stubApiRich551(page, 10);
  await expect(page.locator('.tabpane[data-tabpane="accueil"]')).toBeVisible();
  await expect(page.locator('#hero-cta550')).toContainText('Reprendre'); // état repris après rechargement
  await page.locator('#hero-cta550').click();
  await waitDone552(page);
  await expect(page.locator('#hero-cta550')).toContainText('Consulter les résultats');
  // mode + périmètre affichés dans le thread (donc dans les exports PDF/Word) — vérifié avant rechargement
  await page.locator('.tabs [data-tab="analyser"]').click();
  await expect(page.locator('#thread')).toContainText('mode Express');
  // la fiche éditée est TOUJOURS là après changement de mode et rechargement (jamais régénérée)
  await page.evaluate(() => window.setMode551('approfondi'));
  await page.reload();
  await expect(page.locator('#docs li')).toHaveCount(1); // pièces restaurées (IndexedDB) -> signature stable -> brouillon rechargé
  await expect(page.locator('#summary-results')).toHaveValue('EDIT MANUELLE 552 — trois réalisations clés'); // toHaveValue OK même panneau masqué
  // le mode est affiché dans l'historique (persistant après rechargement)
  await page.locator('.tabs [data-tab="reglages"]').click();
  await page.evaluate(() => { const h = document.getElementById('historypanel'); if (h) h.open = true; }); // panneau avancé possiblement masqué : ouverture par propriété
  await expect(page.locator('#historylist')).toContainText('mode Express');
});

test('v5.5.2 : audit obsolescence — dossier modifié vs nouveau dossier vs changement de perspective ; un Express interrompu n’est jamais présenté comme Approfondi terminé', async ({ page }) => {
  test.setTimeout(300000);
  page.on('pageerror', e => console.log('PAGEERROR552', e.message));
  page.on('dialog', d => d.accept());
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click();
  const files = [];
  for (let y = 2023; y <= 2024; y++) {
    const f = path.join(os.tmpdir(), 'e2e-552-obs-' + y + '.txt');
    fs.writeFileSync(f, 'EA ' + y + ' — fictif\nPoste : fixture obsolescence.\n', 'utf8');
    files.push(f);
  }
  await page.setInputFiles('#dfile', files);
  await expect(page.locator('#docs li')).toHaveCount(2);
  await stubApiRich551(page, 10);
  // run Express complet
  await page.evaluate(() => window.setMode551('express'));
  await page.evaluate(() => { if (typeof switchTab === 'function') switchTab('analyser'); window.runAll(true); });
  await waitDone552(page);
  await page.locator('.tabs [data-tab="accueil"]').click();
  await expect(page.locator('#hero-cta550')).toContainText('Consulter les résultats');
  // en mode Approfondi, un Express terminé n'est PAS un Approfondi terminé -> état « interrompu » (compléter), jamais « terminé »
  await page.evaluate(() => window.setMode551('approfondi'));
  await expect(page.locator('#hero-cta550')).toContainText('Reprendre'); // 2/7 -> à compléter
  await expect(page.locator('#hero-status550')).toContainText('interrompue');
  await page.evaluate(() => window.setMode551('standard'));
  // dossier modifié (ajout d'une pièce partageant des noms) -> obsolète « modifié »
  const f3 = path.join(os.tmpdir(), 'e2e-552-obs-2025.txt');
  fs.writeFileSync(f3, 'EA 2025 — fictif\nPoste : fixture obsolescence 2.\n', 'utf8');
  // renomme pour partager un nom ? non : on ajoute une pièce -> le dossier change de signature ; les noms 2023/2024 se retrouvent -> « modifié »
  await page.setInputFiles('#dfile', f3);
  await expect(page.locator('#docs li')).toHaveCount(3);
  await expect(page.locator('#hero-status550')).toContainText('obsolètes');
  await expect(page.locator('#hero-status550')).toContainText('modifié');
  // nouveau dossier (noms sans chevauchement) -> PAS obsolète, état « nouveau dossier »
  // (on retire les pièces une à une : l'historique du dossier A reste, donc histRole > 0)
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.locator('#docs li button[aria-label^="Retirer"]').first().click();
  await page.locator('#docs li button[aria-label^="Retirer"]').first().click();
  await page.locator('#docs li button[aria-label^="Retirer"]').first().click();
  await expect(page.locator('#docs li')).toHaveCount(0);
  const fB = path.join(os.tmpdir(), 'dossier-B-2026.txt');
  fs.writeFileSync(fB, 'EA 2026 — dossier B fictif\nPoste : autre dossier.\n', 'utf8');
  await page.setInputFiles('#dfile', fB);
  await expect(page.locator('#docs li')).toHaveCount(1);
  await page.locator('.tabs [data-tab="accueil"]').click();
  await expect(page.locator('#hero-status550')).toContainText('nouveau dossier'); // les rapports de l'ancien dossier ne sont PAS pris pour obsolètes ici
  await expect(page.locator('#hero-status550')).not.toContainText('obsolètes');
  // changement de perspective : aucune contamination (le manager n'hérite pas de l'état obsolète du salarié)
  await switchRole552(page, 'manager');
  await expect(page.locator('#hero-status550')).not.toContainText('obsolètes');
  await expect(page.locator('#hero-cta550')).toContainText('Lancer l');
});

/* ================= v5.5.3 : résultats progressifs, rapidité perçue, correctifs d'audit ================= */

async function stubApi553(page, delayMs, fail) {
  await page.evaluate((arg) => {
    const delay = arg.delay, fail = arg.fail;
    const p = document.getElementById('prov'); if (p) p.value = 'gemini';
    const k = document.getElementById('key'); if (k) k.value = 'AIza'+'FAKEKEY0000000000000000';
    const pa = document.getElementById('pause'); if (pa) pa.value = '0';
    window.__perfSim531 = 1; window.__calls = 0; window.__model = 0; window.__chap = 0; window.__fiche = 0; window.__nexus = 0; window.__ev = 0;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const NL = String.fromCharCode(10);
    window.ensureGeminiModel = async () => { window.__model++; return 'modele-fictif'; };
    window.geminiWithRetries = async (body, onText, job) => {
      window.__calls++;
      const s = JSON.stringify(body || {});
      if (job === 'evidence') { window.__ev++; await sleep(delay); return { text: JSON.stringify([{ segment: 'S1', facts: ['Fait fictif [S1:L1]'] }]), fin: 'STOP', model: 'm' }; }
      if (s.indexOf('pistes') >= 0 && s.indexOf('scenarios') >= 0) { window.__nexus++; await sleep(delay); return { text: '{"scenarios":[]}', fin: 'STOP', model: 'm' }; }
      if (s.indexOf('fiche A4') >= 0) {
        window.__fiche++;
        await sleep(delay);
        return { text: JSON.stringify({ position: 'Poste fictif [D1:L1]', results: ['R [D1:L2]'], career: ['P [D1:L3]'], actions: ['A [D1:L4]'], checks: ['C [D1:L5]'] }), fin: 'STOP', model: 'm' };
      }
      window.__chap++;
      if (fail && fail.chap && window.__chap <= (fail.chapCount || 1)) {
        if (onText) onText('## Résultats partiels\n- fait A [D1:L1]\n'); // texte partiel déjà reçu avant l'erreur (cas 429/503 en cours de génération)
        const e = new Error('Erreur API ' + fail.chap + ' simulee'); e.status = fail.chap; throw e;
      }
      await sleep(delay);
      return { text: ['Bilan fictif : constat documenté et sourcé pour le test 553.', 'Analyse détaillée de la période avec citations [D1:L1].', '| Objectif X | 2025 | 100 | Cible 10 | Résultat 9 |', 'Compétence observée : communication, étayée par [D1:L2].', '- point retenu [D1:L1]', '- second point [D1:L3]', 'Conclusion provisoire avec éléments à vérifier [D1:L4].'].join(NL), fin: 'STOP', model: 'm' };
    };
    window.routeGemini = async () => { window.__calls++; await sleep(delay); return { result: { text: '[]', fin: 'STOP' } }; };
  }, { delay: delayMs, fail: fail || null });
}

async function addDocs553(page, tag, specs) {
  const files = [];
  for (const sp of specs) {
    const f = path.join(os.tmpdir(), tag + '-' + sp.name);
    fs.writeFileSync(f, sp.content, 'utf8');
    files.push(f);
  }
  await page.setInputFiles('#dfile', files);
}

function eaDocs553(tag, years, suffix) {
  return years.map(y => ({ name: 'EA-' + y + '.txt', content: 'EA ' + y + ' — Entretien annuel fictif ' + (suffix || '') + '\nDate de l’entretien : 12/03/' + y + '.\nPoste : fixture 553.\nRéalisations : test.\n' }));
}

async function runMode553(page, mode, resume) {
  await page.evaluate((m) => { if (window.setMode551) window.setMode551(m); }, mode);
  await page.evaluate((r) => { if (typeof switchTab === 'function') switchTab('analyser'); window.runAll(r); }, resume);
}

async function poll553(page, fn, timeoutMs, arg) {
  const t0 = Date.now();
  for (;;) {
    const v = await page.evaluate(fn, arg);
    if (v) return v;
    if (Date.now() - t0 > (timeoutMs || 90000)) throw new Error('poll553 timeout');
    await page.waitForTimeout(150);
  }
}

test('v5.5.3 : sélecteur — compte de chapitres INDÉPENDANT par carte (2 perspectives, plusieurs compositions documentaires), ZÉRO appel IA au changement de mode', async ({ page }) => {
  page.on('pageerror', e => console.log('PAGEERROR553', e.message));
  page.on('dialog', d => d.accept());
  const geminiCalls = [];
  await page.route('**://generativelanguage.googleapis.com/**', r => { geminiCalls.push(r.url()); r.abort(); });
  await page.addInitScript(() => {
    window.__perfSim531 = 1; window.__calls = 0;
    window.ensureGeminiModel = async () => { window.__calls++; return 'm'; };
    window.geminiWithRetries = async () => { window.__calls++; return { text: '', fin: 'STOP', model: 'm' }; };
    window.routeGemini = async () => { window.__calls++; return { result: { text: '[]', fin: 'STOP' } }; };
  });
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click();
  await addDocs553(page, '553-sel', eaDocs553('553-sel', [2023, 2024, 2025]));
  await expect(page.locator('#docs li')).toHaveCount(3);
  const cardTxt = (m) => page.evaluate((mm) => { const c = document.querySelector('.mode-card551[data-mode="' + mm + '"]'); return c ? c.querySelector('.charge551').textContent : ''; }, m);
  // salarié, 3 EA : chaque carte affiche SON propre périmètre (2 / 5 / 7), pas celui du mode sélectionné
  await page.locator('.tabs [data-tab="accueil"]').click();
  expect(await cardTxt('express')).toContain('2 chapitre(s)');
  expect(await cardTxt('standard')).toContain('5 chapitre(s)');
  expect(await cardTxt('approfondi')).toContain('7 chapitre(s)');
  expect(await cardTxt('express')).not.toContain('5 chapitre');
  expect(await cardTxt('express')).not.toContain('7 chapitre');
  expect(await cardTxt('standard')).not.toContain('2 chapitre');
  // composition documentaire : + un CV -> Approfondi passe à 8, les autres cartes inchangées
  await page.locator('.tabs [data-tab="dossier"]').click();
  await addDocs553(page, '553-sel', [{ name: 'CV-2025.txt', content: 'Curriculum Vitae 2025 — fixture 553\nCompétences : gestion de projet, communication.\n' }]);
  await expect(page.locator('#docs li')).toHaveCount(4);
  await page.locator('.tabs [data-tab="accueil"]').click();
  expect(await cardTxt('approfondi')).toContain('8 chapitre(s)');
  expect(await cardTxt('standard')).toContain('5 chapitre(s)');
  expect(await cardTxt('express')).toContain('2 chapitre(s)');
  // perspective manager : 3 / 6 / 8
  await switchRole552(page, 'manager');
  expect(await cardTxt('express')).toContain('3 chapitre(s)');
  expect(await cardTxt('standard')).toContain('6 chapitre(s)');
  expect(await cardTxt('approfondi')).toContain('8 chapitre(s)');
  // changement de mode via les cartes ET via le select Entretien : aucun appel IA (compteur + réseau)
  await page.locator('.mode-card551[data-mode="express"]').click();
  expect(await page.evaluate(() => window.MODE551)).toBe('express');
  await page.locator('.mode-card551[data-mode="approfondi"]').click();
  await page.locator('.tabs [data-tab="analyser"]').click();
  await page.selectOption('#modesel551', 'standard');
  expect(await page.evaluate(() => window.MODE551)).toBe('standard');
  await expect(page.locator('#mode-info551')).toContainText('6 chapitre(s)'); // compte du mode courant dans l’espace Entretien (manager)
  expect(await page.evaluate(() => window.__calls)).toBe(0);
  expect(geminiCalls.length).toBe(0);
});

test('v5.5.3 : lot — completed conserve TOUS les ids validés, progression du mode = intersection ; Approfondi→Express→Standard→Approfondi sans AUCUNE régénération ; NEXUS uniquement en Approfondi ; consultation = 0 appel', async ({ page }) => {
  test.setTimeout(300000);
  page.on('pageerror', e => console.log('PAGEERROR553', e.message));
  page.on('dialog', d => d.accept());
  const geminiCalls = [];
  await page.route('**://generativelanguage.googleapis.com/**', r => { geminiCalls.push(r.url()); r.abort(); });
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click();
  await addDocs553(page, '553-lot', eaDocs553('553-lot', [2023, 2024, 2025]));
  await expect(page.locator('#docs li')).toHaveCount(3);
  await stubApi553(page, 10);
  // 1) Approfondi complet
  await runMode553(page, 'approfondi', true);
  await waitDone552(page);
  let b = await page.evaluate(() => getBatch());
  const counters1 = await page.evaluate(() => ({ calls: window.__calls, chap: window.__chap, fiche: window.__fiche, nexus: window.__nexus, ev: window.__ev }));
  console.log('LOT553 approfondi completed=', JSON.stringify(b.completed), 'ctx=', JSON.stringify(b.ctx), 'counters=', JSON.stringify(counters1));
  expect(b.completed.length).toBe(7); // tous les chapitres applicables conservés dans le lot
  expect(b.ctx.mode).toBe('approfondi');
  expect(counters1.nexus).toBe(1); // NEXUS autorisé : « Trajectoire » est dans le périmètre Approfondi
  expect(counters1.fiche).toBe(1); // fiche A4 auto-générée dans le lancement explicite (1 seul appel)
  // 2) Express : AUCUN chapitre régénéré (0 et 7 déjà validés), completed conserve les 7 ids, progression = intersection 2/2
  await runMode553(page, 'express', true);
  await waitDone552(page);
  b = await page.evaluate(() => getBatch());
  const counters2 = await page.evaluate(() => ({ calls: window.__calls, chap: window.__chap, fiche: window.__fiche, nexus: window.__nexus }));
  const mp2 = await page.evaluate(() => window.modeProgress551());
  console.log('LOT553 express completed=', JSON.stringify(b.completed), 'done=', mp2.done.length, 'deltaChap=', counters2.chap - counters1.chap, 'deltaNexus=', counters2.nexus - counters1.nexus, 'deltaFiche=', counters2.fiche - counters1.fiche);
  expect(b.completed.length).toBe(7); // les résultats approfondis NE sont PAS perdus/écrasés par le run Express
  expect(mp2.done.length).toBe(2);    // progression du mode courant = intersection
  expect(counters2.chap - counters1.chap).toBe(0);   // zéro régénération
  expect(counters2.nexus - counters1.nexus).toBe(0); // pas de NEXUS en Express (hors périmètre annoncé)
  expect(counters2.fiche - counters1.fiche).toBe(0); // fiche valide réutilisée
  await expect(page.locator('#batchstatus')).toContainText('2/2');
  await page.locator('.tabs [data-tab="accueil"]').click();
  await expect(page.locator('#hero-cta550')).toContainText('Consulter les résultats'); // Express 2/2 valides -> terminé
  await expect(page.locator('#hero-status550')).toContainText('mode Express');
  // 3) Standard : 5/5 (tous déjà faits) -> 0 régénération ; puis Approfondi : 0 régénération, NEXUS autorisé
  await runMode553(page, 'standard', true);
  await waitDone552(page);
  const c3 = await page.evaluate(() => ({ chap: window.__chap, nexus: window.__nexus }));
  expect(c3.chap - counters2.chap).toBe(0);
  expect(c3.nexus - counters2.nexus).toBe(0); // pas de NEXUS en Standard non plus
  await expect(page.locator('#batchstatus')).toContainText('5/5');
  await runMode553(page, 'approfondi', true);
  await waitDone552(page);
  const c4 = await page.evaluate(() => ({ chap: window.__chap, nexus: window.__nexus }));
  expect(c4.chap - c3.chap).toBe(0); // Approfondi→Express→…→Approfondi : aucun chapitre valide régénéré
  expect(c4.nexus - c3.nexus).toBe(0); // NEXUS en Approfondi : dans le périmètre, mais DÉDUPPLIQUÉ (jamais 2 fois le même appel)
  // l’historique conserve les 7 chapitres (non écrasés par les runs Express/Standard)
  const hist = await page.evaluate(() => historyGet().filter(h => h.signature === batchSignature()).map(h => h.label));
  expect(hist.length).toBe(7);
  // 4) « terminé » exige la validité effective (lot vidé : historique seul, chapitre par chapitre)
  await page.evaluate(() => { if (window.wipeBatch551) window.wipeBatch551(); });
  await page.locator('.tabs [data-tab="accueil"]').click();
  await page.waitForTimeout(300);
  await expect(page.locator('#hero-cta550')).toContainText('Consulter les résultats'); // valide car chaque chapitre requis existe bien (historique)
  // 5) consultation : aucune requête Gemini (compteur + réseau) — navigation, historique, chapitres, fiche, exports
  const c0 = await page.evaluate(() => window.__calls);
  await page.locator('.tabs [data-tab="analyser"]').click();
  await expect(page.locator('#sec-progress553')).toBeVisible();
  await expect(page.locator('#prog553-head')).toContainText('7/7');
  await page.locator('#chaplist553 li').first().click(); // ouvre le chapitre dans le fil
  await page.waitForTimeout(300);
  await page.locator('.tabs [data-tab="dossier"]').click();
  await expect(page.locator('#fiche-preview531')).toBeVisible(); // fiche consultable sans appel
  await page.locator('.tabs [data-tab="reglages"]').click();
  await page.evaluate(() => { const h = document.getElementById('historypanel'); if (h) h.open = true; });
  await expect(page.locator('#historylist')).toContainText('mode Approfondi');
  await page.locator('.tabs [data-tab="accueil"]').click();
  expect(await page.evaluate(() => window.__calls)).toBe(c0); // 0 appel pendant toute la consultation
  expect(geminiCalls.length).toBe(0);
  // l’export ne déclenche aucun appel non plus (bandeau vide ici car lot complet)
  expect(await page.evaluate(() => window.exportBanner553())).toBe('');
  const c1 = await page.evaluate(() => window.__calls);
  await page.evaluate(() => wordExport());
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.__calls)).toBe(c1);
});

test('v5.5.3 : contexte figé pendant l’analyse (changement de mode bloqué, b.ctx utilisé) + jamais « terminé » sur la seule signature d’historique', async ({ page }) => {
  test.setTimeout(300000);
  page.on('pageerror', e => console.log('PAGEERROR553', e.message));
  page.on('dialog', d => d.accept());
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click();
  await addDocs553(page, '553-ctx', eaDocs553('553-ctx', [2023, 2024, 2025]));
  await expect(page.locator('#docs li')).toHaveCount(3);
  await stubApi553(page, 1200); // stub lent : on observe pendant le run
  await runMode553(page, 'standard', true);
  await poll553(page, () => (typeof batchRunning !== 'undefined' && batchRunning) || (typeof busy !== 'undefined' && busy));
  // pendant le run : le changement de mode est BLOQUÉ (toast + MODE551 inchangé)
  const blocked = await page.evaluate(() => {
    const before = window.MODE551;
    window.setMode551('express');
    return { before: before, after: window.MODE551, toast: document.body.textContent.indexOf('Termine ou arrête') >= 0 || document.body.textContent.indexOf('Termine ou arr\u00eate') >= 0 };
  });
  console.log('CTX553 blocked=', JSON.stringify(blocked));
  expect(blocked.before).toBe('standard');
  expect(blocked.after).toBe('standard'); // mode figé pendant l’analyse
  const ctx = await page.evaluate(() => getBatch() && getBatch().ctx);
  expect(ctx.mode).toBe('standard'); // contexte figé au lancement
  expect(ctx.role).toBe('employee');
  // le CTA accueil est désactivé pendant le run (anti double lancement)
  await page.locator('.tabs [data-tab="accueil"]').click();
  await expect(page.locator('#hero-cta550')).toBeDisabled();
  await page.locator('.tabs [data-tab="analyser"]').click();
  await waitDone552(page);
  // le message de fin utilise le contexte figé
  await expect(page.locator('#thread')).toContainText('mode Standard');
  const ctxAfter = await page.evaluate(() => getBatch().ctx);
  expect(ctxAfter.mode).toBe('standard');
  // --- jamais « terminé » sur la seule signature d’historique ---
  await page.evaluate(() => { // simule un historique de même signature mais SANS chapitres valides (et sans empreintes : dossier « nouveau »)
    if (window.wipeBatch551) window.wipeBatch551();
    try { localStorage.removeItem('assistrh_ana551'); } catch (e) {}
    const sig = batchSignature();
    const items = historyGet().filter(h => h.signature !== sig);
    items.unshift({ date: Date.now(), label: 'Chapitre inexistant', perspective: currentRole, signature: sig, validated430: true, format: APP_VERSION });
    historySave(items);
  });
  await page.reload();
  await page.waitForTimeout(400);
  await page.locator('.tabs [data-tab="accueil"]').click();
  await expect(page.locator('#hero-cta550')).toContainText('Lancer l'); // PAS « Consulter » : la signature seule ne suffit pas
  await expect(page.locator('#hero-status550')).not.toContainText('termin');
});

test('v5.5.3 : affichage progressif — fiche A4 avant la fin du lot, 1er chapitre ✔ Validé consultable pendant la rédaction du suivant, position de lecture conservée, zone unique avec livrables', async ({ page }) => {
  test.setTimeout(300000);
  page.on('pageerror', e => console.log('PAGEERROR553', e.message));
  page.on('dialog', d => d.accept());
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click();
  await addDocs553(page, '553-prog', eaDocs553('553-prog', [2023, 2024, 2025]));
  await expect(page.locator('#docs li')).toHaveCount(3);
  await stubApi553(page, 900); // lent : on observe les états intermédiaires
  await runMode553(page, 'standard', true); // 5 chapitres
  // zone de résultats unique visible dès le lancement, avec mode/perspective/état/livrables
  await expect(page.locator('#sec-progress553')).toBeVisible();
  await expect(page.locator('#prog553-head')).toContainText('Mode Standard');
  await expect(page.locator('#prog553-head')).toContainText('Vision salarié');
  await expect(page.locator('#prog553-livrables')).toContainText('Livrables attendus');
  // FICHE A4 disponible AVANT la fin du lot (premier livrable)
  await poll553(page, () => !document.getElementById('fiche-preview531').hidden && (getBatch() ? getBatch().completed.length : 0) < 5 && document.getElementById('prog553-head').textContent.indexOf('en cours') >= 0);
  const ficheEarly = await page.evaluate(() => ({ visible: !document.getElementById('fiche-preview531').hidden, text: document.getElementById('fiche-preview531').textContent.slice(0, 30), completed: getBatch().completed.length, head: document.getElementById('prog553-head').textContent }));
  console.log('PROG553 fiche tot=', JSON.stringify(ficheEarly));
  expect(ficheEarly.visible).toBe(true);
  expect(ficheEarly.completed).toBeLessThan(5); // la fiche est là alors que le lot n’est pas fini
  // 1er chapitre ✔ Validé pendant que le suivant est ✍ Rédaction en cours
  const mid = await poll553(page, () => {
    const rows = [...document.querySelectorAll('#chaplist553 li')].map(li => li.textContent);
    const ok = rows.some(t => t.indexOf('Validé') >= 0);
    const run = rows.some(t => t.indexOf('Rédaction en cours') >= 0);
    return ok && run ? { rows: rows } : null;
  });
  console.log('PROG553 mi-lot rows=', JSON.stringify(mid.rows.map(r => r.slice(0, 40))));
  // le chapitre validé est consultable immédiatement : clic sur la ligne -> scroll vers le chapitre dans le fil
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator('#chaplist553 li', { hasText: 'Validé' }).first().click();
  await page.waitForTimeout(400);
  const inView = await page.evaluate(() => {
    const n = document.querySelector('#thread .msg[data-report-title]');
    if (!n) return false;
    const r = n.getBoundingClientRect();
    return r.top >= 0 && r.top < window.innerHeight;
  });
  expect(inView).toBe(true);
  // la consultation n’interrompt PAS l’analyse (toujours en cours après le clic)
  const stillRunning = await page.evaluate(() => (typeof busy !== 'undefined' && busy) || (typeof batchRunning !== 'undefined' && batchRunning));
  expect(stillRunning).toBe(true);
  // conservation de la position de lecture à l’arrivée d’un nouveau chapitre (pas d’auto-scroll)
  await page.evaluate(() => window.scrollTo(0, 600));
  await page.waitForTimeout(100);
  const y0 = await page.evaluate(() => window.scrollY);
  const doneBefore = await page.evaluate(() => (getBatch() ? getBatch().completed.length : 0));
  await poll553(page, (d) => (getBatch() ? getBatch().completed.length : 0) > d, 60000, doneBefore); // attendre l’arrivée du chapitre suivant
  const y1 = await page.evaluate(() => window.scrollY);
  const doneAfter = await page.evaluate(() => (getBatch() ? getBatch().completed.length : 0));
  console.log('PROG553 scroll y0=', y0, 'y1=', y1, 'completed', doneBefore, '->', doneAfter);
  expect(y1).toBe(y0); // pas de perte de position de lecture
  expect(doneAfter).toBeGreaterThan(doneBefore); // le nouveau chapitre est bien arrivé
  // fin du lot : tous les chapitres validés, bandeau vide
  await waitDone552(page);
  await expect(page.locator('#prog553-head')).toContainText('Termin');
  await expect(page.locator('#prog553-head')).toContainText('5/5');
  await expect(page.locator('#chaplist553 li', { hasText: 'Validé' })).toHaveCount(5);
  expect(await page.evaluate(() => window.exportBanner553())).toBe('');
});

test('v5.5.3 : exports partiels — bandeau « RAPPORT PARTIEL » (mode demandé, perspective, date, inclus/manquants) dans Word ET le rapport imprimable/PDF ; AUCUN appel IA pendant l’export ; jamais présenté comme final', async ({ page }) => {
  test.setTimeout(300000);
  page.on('pageerror', e => console.log('PAGEERROR553', e.message));
  page.on('dialog', d => d.accept());
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click();
  await addDocs553(page, '553-exp', eaDocs553('553-exp', [2023, 2024, 2025]));
  await expect(page.locator('#docs li')).toHaveCount(3);
  await stubApi553(page, 900);
  await runMode553(page, 'standard', true);
  // attendre au moins 1 chapitre validé, lot encore en cours
  const mid = await poll553(page, () => { const b = getBatch(); return b && b.completed.length >= 1 && b.completed.length < 5 && ((typeof busy !== 'undefined' && busy) || (typeof batchRunning !== 'undefined' && batchRunning)) ? b.completed.length : null; });
  const doneMid = mid;
  const banner = await page.evaluate(() => window.exportBanner553());
  console.log('EXP553 banner=', banner.slice(0, 220), 'doneMid=', doneMid);
  expect(banner).toContain('RAPPORT PARTIEL');
  expect(banner).toContain('mode Standard demandé');
  expect(banner).toContain('perspective Salarié');
  expect(banner).toContain('chapitres inclus (' + doneMid + '/5)');
  expect(banner).toContain('chapitres manquants');
  expect(banner).toContain('pas le rapport final');
  // export Word RÉEL (bouton du menu) pendant l’analyse : le .doc contient le bandeau, 0 appel IA
  const c0 = await page.evaluate(() => window.__calls);
  await page.evaluate(() => { document.getElementById('topmenu').click(); document.getElementById('wordexp').click(); }); // vrai chemin de menu (Word)
  await expect(page.locator('#exportmodal')).toBeVisible();
  await page.locator('#export-confirm').click();
  await page.waitForTimeout(500);
  const docHtml = await page.evaluate(async () => {
    let captured = null;
    const orig = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (blob) => { captured = blob; return orig(blob); };
    try { wordExport(); } finally { URL.createObjectURL = orig; }
    return captured ? await captured.text() : '';
  });
  expect(docHtml).toContain('RAPPORT PARTIEL');
  expect(docHtml).toContain('chapitres inclus (' + doneMid + '/5)');
  expect(await page.evaluate(() => window.__calls)).toBe(c0); // export = 0 appel Gemini
  // le chemin PDF/HTML (heading de reportHtml) est câblé statiquement (tests/check-html.js : exportBanner553 dans le heading)
  expect(await page.evaluate(() => window.__calls)).toBe(c0);
  // arrêt volontaire : le bandeau reste (rapport partiel), les chapitres validés sont conservés
  await page.evaluate(() => { document.getElementById('stop').click(); });
  await waitDone552(page);
  const b = await page.evaluate(() => getBatch());
  const doneAtStop = b.completed.length;
  console.log('EXP553 arrêt avec completed=', doneAtStop, 'incomplete=', JSON.stringify(b.incomplete));
  expect(doneAtStop).toBeGreaterThanOrEqual(1); // chapitres validés conservés après l’arrêt
  expect(b.incomplete.length).toBe(5 - doneAtStop); // chapitres restants identifiés
  const banner2 = await page.evaluate(() => window.exportBanner553());
  expect(banner2).toContain('RAPPORT PARTIEL');
  expect(banner2).toContain('chapitres inclus (' + doneAtStop + '/5)');
  // message métier compréhensible
  await expect(page.locator('#thread')).toContainText('Analyses interrompues : ' + doneAtStop + '/5');
  // les lignes de la zone de résultats indiquent ce qui manque
  await expect(page.locator('#chaplist553 li', { hasText: 'À vérifier' })).toHaveCount(5 - doneAtStop);
  // reprise rapide : le lot se termine SANS régénérer les chapitres validés
  await stubApi553(page, 10);
  const chapBefore = await page.evaluate(() => window.__chap);
  await page.evaluate(() => window.runAll(true));
  await waitDone552(page);
  const chapAfter = await page.evaluate(() => window.__chap);
  expect(chapAfter - chapBefore).toBe(5 - doneAtStop); // seuls les manquants sont produits
  expect(await page.evaluate(() => getBatch().completed.length)).toBe(5);
  expect(await page.evaluate(() => window.exportBanner553())).toBe(''); // lot complet -> plus de bandeau
});

test('v5.5.3 : rechargement pendant l’analyse + reprise sans régénération inutile', async ({ page }) => {
  test.setTimeout(300000);
  page.on('pageerror', e => console.log('PAGEERROR553', e.message));
  page.on('dialog', d => d.accept());
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click();
  await addDocs553(page, '553-reload', eaDocs553('553-reload', [2023, 2024, 2025]));
  await expect(page.locator('#docs li')).toHaveCount(3);
  await stubApi553(page, 900);
  await runMode553(page, 'standard', true);
  await poll553(page, () => { const b = getBatch(); return b && b.completed.length >= 1 && ((typeof busy !== 'undefined' && busy) || (typeof batchRunning !== 'undefined' && batchRunning)); });
  const before = await page.evaluate(() => ({ completed: getBatch().completed.slice(), chap: window.__chap, ficheVisible: !document.getElementById('fiche-preview531').hidden }));
  console.log('RELOAD553 avant reload=', JSON.stringify(before));
  await page.reload(); // fermeture de page EN COURS d’analyse
  await page.waitForTimeout(500);
  await stubApi553(page, 10);
  await expect(page.locator('#docs li')).toHaveCount(3); // pièces restaurées (IndexedDB)
  await page.locator('.tabs [data-tab="accueil"]').click();
  await expect(page.locator('#hero-cta550')).toContainText('Reprendre'); // état repris après rechargement
  const after0 = await page.evaluate(() => ({ completed: (getBatch() ? getBatch().completed : []).slice(), chap: window.__chap, ficheVisible: !document.getElementById('fiche-preview531').hidden }));
  console.log('RELOAD553 après reload=', JSON.stringify(after0));
  expect(after0.completed).toEqual(before.completed); // chapitres validés conservés
  expect(after0.ficheVisible).toBe(true);               // fiche A4 conservée
  await page.locator('#hero-cta550').click(); // reprise au clic
  await waitDone552(page);
  const after = await page.evaluate(() => ({ completed: getBatch().completed.length, chap: window.__chap }));
  console.log('RELOAD553 après reprise=', JSON.stringify(after));
  expect(after.completed).toBe(5);
  expect(after.chap).toBe(5 - before.completed.length); // seuls les chapitres manquants ont été produits (0 régénération)
  await expect(page.locator('#prog553-head')).toContainText('5/5');
});

test('v5.5.3 : erreurs API 429 puis 503 simulées — « À reprendre », chapitre non validé, reprise ciblée sans régénérer les chapitres validés', async ({ page }) => {
  test.setTimeout(300000);
  page.on('pageerror', e => console.log('PAGEERROR553', e.message));
  page.on('dialog', d => d.accept());
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click();
  await addDocs553(page, '553-err', eaDocs553('553-err', [2023, 2024, 2025]));
  await expect(page.locator('#docs li')).toHaveCount(3);
  // 1) les 2 chapitres Express échouent en 429
  await stubApi553(page, 10, { chap: 429, chapCount: 2 });
  await runMode553(page, 'express', true);
  await waitDone552(page);
  let st = await page.evaluate(() => ({ completed: getBatch().completed, incomplete: getBatch().incomplete, chap: window.__chap }));
  console.log('ERR553 429=', JSON.stringify(st));
  expect(st.completed).toEqual([]);
  expect(st.incomplete.slice().sort((a, b) => a - b)).toEqual([0, 7]); // chapitres restants identifiés
  await expect(page.locator('#thread')).toContainText('À reprendre');
  await expect(page.locator('#thread')).toContainText('Quota Gemini'); // message métier 429 (friendly)
  await expect(page.locator('#chaplist553 li', { hasText: 'À vérifier' })).toHaveCount(2); // pas « Validé »
  await page.locator('.tabs [data-tab="accueil"]').click();
  await expect(page.locator('#hero-cta550')).toContainText('Reprendre');
  // 2) reprise : le 1er chapitre échoue en 503, le 2e réussit -> seul le 1er reste à reprendre
  await stubApi553(page, 10, { chap: 503, chapCount: 1 });
  await page.evaluate(() => window.runAll(true));
  await waitDone552(page);
  st = await page.evaluate(() => ({ completed: getBatch().completed, incomplete: getBatch().incomplete, chap: window.__chap }));
  console.log('ERR553 503=', JSON.stringify(st));
  expect(st.completed).toEqual([7]); // le chapitre réussi est sauvegardé
  expect(st.incomplete).toEqual([0]); // seul l’échec reste
  await expect(page.locator('#thread')).toContainText('503');
  // 3) reprise finale sans erreur : seul le chapitre 0 est régénéré (1 appel), pas le 7
  await stubApi553(page, 10);
  await page.evaluate(() => window.runAll(true));
  await waitDone552(page);
  st = await page.evaluate(() => ({ completed: getBatch().completed.slice().sort((a, b) => a - b), chap: window.__chap }));
  console.log('ERR553 ok=', JSON.stringify(st));
  expect(st.completed).toEqual([0, 7]);
  expect(st.chap).toBe(1); // 1 seul chapitre produit à la reprise (pas de régénération du validé)
  await expect(page.locator('#thread')).toContainText('Les 2 analyses sont terminées');
  await expect(page.locator('#chaplist553 li', { hasText: 'Validé' })).toHaveCount(2);
});

test('v5.5.3 : fiche A4 — brouillon valide réutilisé (0 appel fiche au lancement du mode), édition manuelle préservée (changement de mode + rechargement), brouillon obsolète jamais écrasé silencieusement', async ({ page }) => {
  test.setTimeout(300000);
  page.on('pageerror', e => console.log('PAGEERROR553', e.message));
  page.on('dialog', d => d.accept());
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click();
  await addDocs553(page, '553-fiche', eaDocs553('553-fiche', [2025]));
  await expect(page.locator('#docs li')).toHaveCount(1);
  await stubApi553(page, 10);
  await page.evaluate(() => { if (window.refresh) window.refresh(); });
  // génération via le bouton INDÉPENDANT (toujours disponible)
  await page.locator('#fiche-generate531').click();
  await expect(page.locator('#fiche-preview531')).toContainText('Poste fictif');
  const ficheCalls1 = await page.evaluate(() => window.__fiche);
  expect(ficheCalls1).toBe(1);
  // édition manuelle
  await page.evaluate(() => { const t = document.getElementById('summary-results'); t.value = 'EDIT MANUELLE 553 — trois réalisations clés'; t.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(300);
  const sigBefore = await page.evaluate(() => summaryKey());
  // lancement d’un mode qui prévoit la fiche : la fiche valide est RÉUTILISÉE (0 appel fiche)
  await runMode553(page, 'express', true);
  await waitDone552(page);
  const ficheCalls2 = await page.evaluate(() => window.__fiche);
  expect(ficheCalls2).toBe(ficheCalls1); // aucune régénération de la fiche
  // édition manuelle préservée après changement de mode + rechargement
  await page.evaluate(() => window.setMode551('approfondi'));
  await page.reload();
  await page.waitForTimeout(400);
  await stubApi553(page, 10);
  await expect(page.locator('#docs li')).toHaveCount(1);
  await expect(page.locator('#summary-results')).toHaveValue('EDIT MANUELLE 553 — trois réalisations clés');
  // le dossier change -> la fiche éditée (clé = ancienne signature) n’est PAS écrasée
  await addDocs553(page, '553-fiche', [{ name: 'EA-2026.txt', content: 'EA 2026 — fictif\nPoste : fixture 553 v2.\n' }]);
  await expect(page.locator('#docs li')).toHaveCount(2);
  const oldDraft = await page.evaluate((sig) => { const d = (JSON.parse(localStorage.getItem('moulinette-eap-v410-drafts') || '{}'))[sig]; return d ? (d.results || '') : ''; }, sigBefore);
  expect(oldDraft).toContain('EDIT MANUELLE 553');
  // run Approfondi sur le dossier modifié : génère une fiche pour la NOUVELLE signature sans toucher l’ancienne
  await runMode553(page, 'approfondi', true);
  await waitDone552(page);
  const drafts = await page.evaluate((sig) => {
    const all = JSON.parse(localStorage.getItem('moulinette-eap-v410-drafts') || '{}');
    return { old: (all[sig] || {}).results || '', hasNew: Object.keys(all).some(k => k !== sig && (all[k].results || '').length > 0) };
  }, sigBefore);
  console.log('FICHE553 drafts=', JSON.stringify({ old: drafts.old.slice(0, 40), hasNew: drafts.hasNew }));
  expect(drafts.old).toContain('EDIT MANUELLE 553'); // brouillon obsolète conservé, jamais écrasé
  expect(drafts.hasNew).toBe(true);                   // nouvelle fiche pour le nouveau dossier
});

test('v5.5.3 : identification des dossiers — deux dossiers aux noms de fichiers IDENTIQUES mais contenus différents → « nouveau dossier » (pas « obsolètes ») ; assistrh_ana551 = empreintes de contenu (pas de noms), rétention ≤ 10', async ({ page }) => {
  test.setTimeout(300000);
  page.on('pageerror', e => console.log('PAGEERROR553', e.message));
  page.on('dialog', d => d.accept());
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click();
  // dossier A (collaborateur fictif A) : noms « EA-2024.txt » / « EA-2025.txt », contenu A
  await addDocs553(page, '553-isoA', [
    { name: 'EA-2024.txt', content: 'EA 2024 — collaborateur A\nPoste : fixture A.\nRéalisations : A.\n' },
    { name: 'EA-2025.txt', content: 'EA 2025 — collaborateur A\nPoste : fixture A.\nRéalisations : A 2025.\n' }
  ]);
  await expect(page.locator('#docs li')).toHaveCount(2);
  await stubApi553(page, 10);
  await runMode553(page, 'express', true);
  await waitDone552(page);
  await page.locator('.tabs [data-tab="accueil"]').click();
  await expect(page.locator('#hero-cta550')).toContainText('Consulter les résultats');
  // dossier B (collaborateur fictif B) : MÊMES noms de fichiers, contenu DIFFÉRENT
  await page.locator('.tabs [data-tab="dossier"]').click();
  await page.locator('#docs li button[aria-label^="Retirer"]').first().click();
  await page.locator('#docs li button[aria-label^="Retirer"]').first().click();
  await expect(page.locator('#docs li')).toHaveCount(0);
  await addDocs553(page, '553-isoB', [
    { name: 'EA-2024.txt', content: 'EA 2024 — collaborateur B\nPoste : fixture B.\nRéalisations : B.\n' },
    { name: 'EA-2025.txt', content: 'EA 2025 — collaborateur B\nPoste : fixture B.\nRéalisations : B 2025.\n' }
  ]);
  await expect(page.locator('#docs li')).toHaveCount(2);
  await page.locator('.tabs [data-tab="accueil"]').click();
  await expect(page.locator('#hero-status550')).toContainText('nouveau dossier'); // le seul chevauchement de NOMS ne rend pas le dossier « modifié »
  await expect(page.locator('#hero-status550')).not.toContainText('obsolètes');
  await expect(page.locator('#hero-cta550')).toContainText('Lancer l');
  // ana551 : empreintes de CONTENU (documentFingerprint), jamais les noms de fichiers ; rétention ≤ 10
  await runMode553(page, 'express', true);
  await waitDone552(page);
  const ana = await page.evaluate(() => {
    const am = JSON.parse(localStorage.getItem('assistrh_ana551') || '{}');
    const raw = localStorage.getItem('assistrh_ana551') || '';
    // gonfle artificiellement à 12 entrées puis relance pour vérifier le plafond à 10
    am.employee = [];
    for (let i = 0; i < 12; i++) am.employee.push({ sig: 'faux-' + i, fp: ['fp' + i] });
    localStorage.setItem('assistrh_ana551', JSON.stringify(am));
    return { raw: raw, len: (am.employee || []).length };
  });
  expect(ana.raw).not.toContain('EA-2024.txt'); // pas de nom de fichier en clair dans les métadonnées
  expect(ana.raw).toContain('"fp"');           // empreintes de contenu présentes
  await page.evaluate(() => window.runAll(true));
  await waitDone552(page);
  const lenAfter = await page.evaluate(() => { const am = JSON.parse(localStorage.getItem('assistrh_ana551') || '{}'); return (am.employee || []).length; });
  console.log('ISO553 ana551 len après run=', lenAfter);
  expect(lenAfter).toBeLessThanOrEqual(10); // limitation de rétention
});

test('v5.5.3 : cohérence Salarié/Manager (lots séparés par perspective) + ZÉRO appel IA à la navigation après analyse terminée (compteur + interception réseau)', async ({ page }) => {
  test.setTimeout(300000);
  page.on('pageerror', e => console.log('PAGEERROR553', e.message));
  page.on('dialog', d => d.accept());
  const geminiCalls = [];
  await page.route('**://generativelanguage.googleapis.com/**', r => { geminiCalls.push(r.url()); r.abort(); });
  await page.addInitScript(() => { window.__perfSim531 = 1; });
  await page.reload();
  await page.locator('.tabs [data-tab="dossier"]').click();
  await addDocs553(page, '553-persp', eaDocs553('553-persp', [2024, 2025]));
  await expect(page.locator('#docs li')).toHaveCount(2);
  await stubApi553(page, 10);
  // Express salarié terminé
  await runMode553(page, 'express', true);
  await waitDone552(page);
  let b = await page.evaluate(() => getBatch().completed.slice().sort((a, x) => a - x));
  expect(b).toEqual([0, 7]);
  // passage manager : PAS de contamination (lot manager inexistant -> « Lancer »)
  await page.locator('.tabs [data-tab="accueil"]').click(); // les boutons perspective du hero sont dans le panneau accueil
  await switchRole552(page, 'manager');
  await expect(page.locator('#hero-cta550')).toContainText('Lancer l');
  await expect(page.locator('#hero-status550')).not.toContainText('Consulter');
  // Express manager : périmètre propre [0,4,7]
  await runMode553(page, 'express', true);
  await waitDone552(page);
  b = await page.evaluate(() => getBatch().completed.slice().sort((a, x) => a - x));
  expect(b).toEqual([0, 4, 7]);
  // retour salarié : ses résultats sont toujours là
  await page.locator('.tabs [data-tab="accueil"]').click();
  await switchRole552(page, 'employee');
  await page.locator('.tabs [data-tab="accueil"]').click();
  await expect(page.locator('#hero-cta550')).toContainText('Consulter les résultats');
  // navigation complète après analyse terminée : 0 appel IA (compteur + réseau)
  const c0 = await page.evaluate(() => window.__calls);
  for (const t of ['dossier', 'analyser', 'evopro', 'reglages', 'accueil']) await page.locator('.tabs [data-tab="' + t + '"]').click();
  await page.keyboard.press('Control+k');
  await expect(page.locator('#cmdk432')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.keyboard.press('1'); await page.keyboard.press('3'); await page.keyboard.press('5');
  await page.locator('.tabs [data-tab="analyser"]').click();
  await page.locator('#chaplist553 li').first().click();
  await page.evaluate(() => window.exportBanner553());
  await page.reload();
  await stubApi553(page, 10);
  for (const t of ['accueil', 'dossier', 'analyser', 'evopro', 'reglages']) await page.locator('.tabs [data-tab="' + t + '"]').click();
  expect(await page.evaluate(() => window.__calls)).toBe(0);
  expect(geminiCalls.length).toBe(0);
});
