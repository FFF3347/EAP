# Architecture d’Assist’RH

## Principe

**Un seul fichier HTML autonome** (`AssistRH-v<version>.html`, ~1,0 Mo en v7.1.1) : HTML + CSS + ~29 blocs `<script>` inline + JS pur. Aucune dépendance serveur, aucun build. Le fichier est servi tel quel (GitHub Pages, `file://`, ou `python -m http.server`).

## Organisation du fichier

- Bloc 1–2 (tête) : garde réseau du mode « hors ligne strict » (`window.__EAP_NET571`), sondes `lib/`.
- Bloc 3 et suivants : état global (`docs`, `docIndex`, `busy`/`batchRunning`/`indexing`, `ctrl`/`aborted`), IndexedDB (`openIndexDB`/`dbGet`/`dbPut`, connexions mémoïsées `idbConn`), empreintes de contenu (`documentFingerprint`/`fpText560`, `docKey` v2), indexation incrémentale (`buildIndex`, `docRecordLookup560`), relevé commun (`readEvidence430` → lots de segments → `extract`), routage Gemini (`routeGemini`, `geminiStream`, quotas 429/503, cache liste de modèles), IA locale WebLLM (`importWebLLM570`, `webgpuPreflight590`, miroir de poids, cache IndexedDB), OCR (tesseract vendangé `lib/ocr/`), analyses par chapitre (`runAll`/`ask`, lots, reprise), fiche A4 (`generateSummary`, cache L3), exports (PDF/Word/HTML, rapport partiel), visualisations carrière, historique local, coffre chiffré (AES-GCM, **jamais de clés API**), modes de lancement v5.8.0 (`eap_launch_mode580`).
- Les blocs sont des scripts classiques exécutés dans l’ordre : les `function` top-level sont globales ; les `const`/`let` top-level vivent dans l’environnement lexical global (visibles des blocs suivants, **pas avant** — pas de TDZ croisé).
- Encodage mixte historique : certaines régions contiennent des séquences littérales `\uXXXX` (échappées), d’autres de l’UTF-8 réel. Les deux coexistent sans problème ; **ne jamais poser un commentaire `//` en milieu de ligne devant du code** (il avale la suite de la ligne).

## Points d’attention connus

- `tests/check-html.js` : trouve le fichier app par `APP_VERSION`, vérifie `node --check` sur chaque bloc inline, la cohérence des ids (`$('id')` → id présent ou whitelist `dynamic`), et un harnais de routage (les nouveaux globaux doivent être testés avec `typeof fn==='function'`).
- Renommage de version : `git mv AssistRH-vX.html AssistRH-vY.html` + `APP_VERSION` + `index.html` (lien relatif obligatoire, testé) + `README.md` + `docs/flyer-a4-recto-verso.html` (+ PDF régénéré) + entrées feuille de route/changelog.
- Playwright : `playwright.config.js` sert le dépôt sur `127.0.0.1:8123` et trouve le fichier app par regex `/^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/`. Les stubs doivent être posés par `page.evaluate` **après** `page.goto` (les déclarations top-level écrasent les `addInitScript`). Interception réseau : `page.route('**://generativelanguage.googleapis.com/**', …)`.
- Le dépôt est **public** : ne jamais y mettre de vraies données RH ; tests uniquement sur documents fictifs ; clés API jamais exportées (le coffre ne les contient pas).

## Maintenance du dépôt (taille)

- L’app mono-fichier (~1,0 Mo) et le flyer PDF (~0,5 Mo) sont servis tels quels : **jamais minifiés** (source relu/maintenu à la main).
- Les 67 captures PNG de `docs/captures-v*/` et `docs/objectifs-smart/captures/` sont compressées en **palette 256 couleurs** (Pillow, `quantize` + `optimize`, compress_level 9) : 9,2 Mo → 3,6 Mo le 2026-12-20 (msg e0c2a001), chemins inchangés (référencés par les rapports), perte visuellement nulle (diff moyenne < 0,01, < 0,01 % de pixels avec écart > 16). Toute nouvelle capture commitée doit suivre la même procédure (voir `CONTRIBUTING.md`).
- `shots/`, `test-results/`, `playwright-report/`, `node_modules/`, `*.log` et les libs téléchargées (`lib/*.min.js`, `lib/web-llm-*.mjs`, `lib/ocr/`) sont **ignorés** (.gitignore) : jamais de binaires de test ou de libs dans l’historique. Après un gros commit : `git gc --aggressive --prune=now`.
- Dépôt suivi au 2026-12-20 : ~216 fichiers, ~7,7 Mo (dont app ~1,0 Mo, flyer PDF ~0,5 Mo, captures ~3,6 Mo, data-map ~0,6 Mo, tests ~1 Mo).

Voir aussi `CONTRIBUTING.md` pour le pattern de livraison, et `docs/audit-v571.md` pour l’audit confidentialité/mode hors ligne.
