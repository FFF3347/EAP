# Contribuer à Assist’RH

## Règles absolues (confidentialité)

- **Jamais de vraies données RH** dans le dépôt, les tests, les captures ou les tickets — documents **fictifs uniquement**.
- **Aucune clé API** ne doit apparaître en clair (les tests utilisent des clés factices construites par concaténation, ex. `'AIza'+'FAKEKEY…'`, pour ne pas ressembler au vrai format et déclencher le secret-scanning) ni être exportée (le coffre chiffré ne les contient jamais).
- Toute la doc et l’UI sont en **français**.
- Aucune télémétrie, aucun appel réseau implicite, aucune nouvelle dépendance runtime non justifiée ; l’app reste un **mono-fichier HTML autonome**.

## Pattern de livraison (branche → PR brouillon → CI → merge)

1. Partir de `main` à jour : `git fetch origin && git checkout main && git reset --hard origin/main`.
2. Branche dédiée : `git checkout -b vibe/<slug>-04aa88`.
3. Coder, puis vérifier localement : `node tests/check-html.js` (obligatoire, « ALL CHECKS PASSED ») et `npx playwright test` (CI sur `127.0.0.1:8123` via `playwright.config.js`). Tests E2E dans `tests/e2e-<ver>.spec.js`, numérotés à la suite.
4. Bump de version si l’app change : `git mv` du fichier, `APP_VERSION='X.Y.Z'`, `index.html`, `README.md` (feuille de route + changelog), `docs/flyer-a4-recto-verso.html` + PDF régénéré (2 pages A4, test de fit dans `e2e-docs.spec.js`).
5. Commit + push + **PR en brouillon** (`--draft`), jamais de merge automatique : attendre la revue (« GO PROD »).
6. **GO PROD** = merge squash de la PR dans `main` via l’API GraphQL (`markPullRequestReadyForReview` puis `mergePullRequest{mergeMethod:SQUASH}` — le token App bloque les mutations REST), puis `deleteRef` de la branche (avec son `refId`), **après** le merge (supprimer la branche avant auto-ferme la PR). Ne jamais toucher au contenu de la PR #33.
7. Après merge : `git fetch --prune`, reset local sur `origin/main`, supprimer les branches locales, `git gc`, vérifier que GitHub Pages sert la nouvelle version, et déposer les livrables dans `/mnt/vibefs/uploads/<id-message>/`.

## Tests

- `tests/check-html.js` : syntaxe JS de chaque bloc inline, ids, régression du routeur Gemini (harnais).
- Playwright (`tests/e2e*.spec.js`) : chargement, import, persistance IndexedDB, palette, FAQ, diagnostics, brouillons hors ligne, non-régression. Gemini **simulé** en CI (les durées ne sont pas représentatives de la production).
- Captures : `tests/e2e-shots.spec.js` → `shots/` (artefact CI, non commité).
- Captures **commitées** dans `docs/captures-v*/` : toujours les **compresser avant commit** (Pillow : `img.convert("RGB").quantize(colors=256, method=Image.MEDIANCUT, dither=Image.Dither.NONE)` puis `save(optimize=True, compress_level=9)`, réécrire uniquement si plus petit ; alpha conservé si utilisé). Chemins stables (référencés par les rapports) : compresser en place, ne jamais renommer. Le 2026-12-20 : 67 PNG 9,2 Mo → 3,6 Mo (−61 %) sans perte visible (diff moyenne < 0,01).
- Maintenance du dépôt (nettoyage/compression) : `git gc --aggressive --prune=now` après les commits de masse ; `shots/`, `test-results/`, `playwright-report/`, `node_modules/`, `*.log`, `lib/*.min.js|web-llm-*.mjs|ocr/` restent **ignorés** (jamais commités).

## CI

- `.github/workflows/ci.yml` (check-html) et `.github/workflows/e2e.yml` (playwright + artefact captures), déclenchés sur PR/push vers `main`. Les actions sont **épinglées par SHA** (résoudre via `gh api repos/actions/<action>/git/ref/tags/v4`).

## Bonnes pratiques de patch sur le fichier HTML

- Écrire atomiquement (`fichier.tmp` + `os.replace`), vérifier `check-html.js` après chaque lot de modifications.
- Ne jamais mettre de commentaire `//` **en milieu de ligne** devant du code (il avale la suite de la ligne — bug classique).
- Préférer l’édition par index de ligne quand les ancres contiennent des accents (l’encodage du fichier est mixte UTF-8 réel / séquences `\uXXXX`).
- Nouveaux ids référencés via `$('id')` : déclarer l’id dans le HTML ou dans la whitelist `dynamic` de `check-html.js`.
