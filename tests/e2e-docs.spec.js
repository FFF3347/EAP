const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appSrc = fs.readFileSync(path.join(root, appFile), 'utf8');
const appVer = (appSrc.match(/APP_VERSION='([\d.]+)'/) || [])[1];

// ---------- Documentation & flyer : qualité, accessibilité de base, cohérence de version ----------
test('docs — index.html : landing accessible (lang=fr, meta description), CTA vers le fichier app courant, plus de redirection auto', () => {
  const s = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  expect(s).toContain('<html lang="fr">');
  expect(s).toContain('name="description"');
  expect(s).toContain(`href="${appFile}"`);            // CTA pointe vers le fichier app courant
  expect(s).not.toContain('http-equiv="refresh"');     // plus de redirection auto
  expect(s).not.toContain('noindex');                   // page publique indexable
  expect(s).toContain('Assist’RH');
  expect(s).toMatch(/PRIVACY\.md/);
  expect(s).toMatch(/SECURITY\.md/);
  expect(s).toMatch(/flyer-a4-recto-verso\.pdf/);
});

test('docs — flyer A4 : 2 pages A4, autonome, version à jour, QR, accessibilité', () => {
  const s = fs.readFileSync(path.join(root, 'docs/flyer-a4-recto-verso.html'), 'utf8');
  expect(s).toContain('<html lang="fr">');
  expect(s).toContain('@page { size: A4;');
  expect((s.match(/class="page"/g) || []).length).toBe(2); // recto + verso
  expect(s).toContain('v'+appVer);
  expect(s).not.toContain('v4.3.31');                    // plus de version périmée
  expect(s).toContain('<svg');                           // QR code embarqué
  expect(s).toContain('FFF3347.github.io/EAP');
  expect(s).toMatch(/print-color-adjust:\s*exact/);      // couleurs imprimées
  expect(s).toMatch(/WCAG AA/);                          // bloc accessibilité
  expect(s).toMatch(/100 % local|hors ligne strict/);      // mode local + hors ligne strict
  expect(s).toMatch(/Express/);                         // les 3 modes
  // aucune ressource externe (font, script, img src http)
  expect(s).not.toMatch(/(src|href)\s*=\s*"https?:/);
});

test('docs — flyer PDF régénéré : 2 pages A4, non vide', () => {
  const buf = fs.readFileSync(path.join(root, 'docs/flyer-a4-recto-verso.pdf'));
  expect(buf.slice(0, 5).toString()).toBe('%PDF-');
  expect(buf.length).toBeGreaterThan(50000);
  const pages = (buf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  expect(pages).toBe(2);
});

test('docs — README : démarrage rapide, fonctionnalités, feuille de route, liens flyer/privacy, changelog intact', () => {
  const s = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  expect(s).toMatch(/Démarrage rapide/);
  expect(s).toMatch(/Fonctionnalités/);
  expect(s).toMatch(/Feuille de route/);
  expect(s).toContain('docs/flyer-a4-recto-verso.pdf');
  expect(s).toContain('PRIVACY.md');
  expect(s).toContain(appFile);                          // quick start pointe vers le fichier courant
  expect(s).toMatch(/## Versions/);                     // changelog conservé
  expect(s).toContain('v'+appVer);
  expect(s).toMatch(/page d'accueil/);                   // index.html = landing (plus de redirection)
});

test('docs — les 2 pages du flyer tiennent dans une A4 (pas de troncature à l’impression)', async ({ page }) => {
  await page.goto('file://' + path.join(root, 'docs/flyer-a4-recto-verso.html'));
  await page.setViewportSize({ width: 794, height: 1123 }); // A4 à 96 dpi
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('.page').forEach((p, i) => {
      const inner = document.createElement('div');
      inner.style.cssText = 'position:absolute;visibility:hidden;width:186mm;padding:0;';
      inner.innerHTML = p.innerHTML;
      document.body.appendChild(inner);
      const contentH = inner.scrollHeight;
      inner.remove();
      const padTop = 8 * 96 / 25.4, padBot = 6 * 96 / 25.4; // .page { padding: 8mm 12mm 6mm 12mm }
      out.push({ page: i + 1, contentH, availH: p.clientHeight - padTop - padBot, pageH: p.clientHeight, fits: contentH <= p.clientHeight - padTop - padBot + 1 }); // border-box : la hauteur de page inclut déjà le padding
    });
    return out;
  });
  console.log('DOCS flyer fit =', JSON.stringify(r));
  expect(r.length).toBe(2);
  expect(r[0].fits).toBe(true);
  expect(r[1].fits).toBe(true);
});
