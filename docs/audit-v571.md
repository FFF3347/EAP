# Audit v5.7.1 — mode local, hors ligne et confidentialité (méthode : lecture du code, pas des docs)

Date : 2026-12-13 · Périmètre : `AssistRH-v5_7_0.html` (v5.7.0) → `AssistRH-v5_7_1.html`. Aucun document RH réel utilisé (tests sur documents fictifs uniquement).

## 1. Bilan des anomalies trouvées en v5.7.0 et corrigées en v5.7.1

| # | Anomalie (constatée dans le code v5.7.0) | Correction v5.7.1 |
|---|---|---|
| A1 | **Sélecteur de fournisseur IA caché et forcé** : `$("prov").value="gemini"`, sélecteur `display:none`, `#loc` masqué, au démarrage → le mode WebLLM existait en code mais était **inaccessible depuis l'UI** | Sélecteur visible + persistant (`eap_prov571`) ; `#loc`/`#gem` basculés par `setProv()` |
| A2 | **Masquage forcé à OFF** (`$("anon").checked=false`) alors que la FAQ disait « activée par défaut » | `anon` cochée par défaut + persistée (`eap_anon571`) ; `anonIndex` ne masque plus qu'en mode Gemini (cohérent avec `anon()` et le libellé) |
| A3 | **Appel réseau au démarrage vers Gemini** (`loadModels()` si une clé est mémorisée → `GET generativelanguage.googleapis.com/v1beta/models`) même si l'utilisateur veut le mode local | Appel sauté si mode local ; en mode strict, `loadModels` ne fait aucun appel (cache local seul, message explicite) |
| A4 | **Appel réseau au démarrage** : police **Google Fonts** chargée inconditionnellement (`<link fonts.googleapis.com>`) | Police distante supprimée (pile système) — zéro appel externe au démarrage |
| A5 | **Vérification de version auto** (`checkVersion428(false)` au démarrage) vers `api.github.com` si un PAT est enregistré | Désactivée en mode strict (message explicite) |
| A6 | **Indexation = Gemini obligatoire en mode local** : `buildIndex` exigeait une clé (`anyKeyConfigured427()`), bouton désactivé sans clé, et `indexNote` passait **toujours** par `routeGemini` → **appel cloud silencieux alors que le mode local était sélectionné** | En mode local : indexation via le moteur local (`engine.chat.completions`), aucun appel cloud ; sans modèle chargé → erreur explicite ; bouton « Indexer » activé en mode local |
| A7 | **Pas de mode « hors ligne strict »** : aucun mécanisme ne garantissait l'absence de communication externe | Garde réseau dès le 1ᵉʳ bloc (`fetch`/XHR/`sendBeacon` bloqués et comptés hors localhost/same-origin) + gardes sur `routeGemini`, `loadModels`, `checkVersion428`, lecture C01, repli CDN web-llm/OCR/libs ; case « hors ligne strict » persistée ; **aucun basculement automatique vers le cloud** |
| A8 | **OCR 100 % dépendant du CDN** : `tesseract.min.js` + worker + cœurs wasm + `fra.traineddata.gz` chargés depuis jsdelivr à la demande | `tools/fetch-libs.sh` vendange `lib/ocr/` (tesseract.js 5.1.1, worker, 4 cœurs wasm, `fra` 4.0.0_best_int + 4.0.0) ; `ocrPdf` utilise les chemins locaux (`workerPath`/`corePath`/`langPath`) si `__EAP_LIB_OCR` et servi en http ; en strict sans lib/ → erreur explicite |
| A9 | **Envoi de PDF intégraux / images de pages à Gemini sans avertissement préalable** (C01, périmètre « PDF intégral » par défaut) : seule une note statique dans la boîte de dialogue | Bandeau d'avertissement + **case de confirmation obligatoire** (`ack-c01`) avant tout envoi ; bouton Envoyer désactivé tant que la case n'est pas cochée ; en mode local/strict : fonction désactivée avec message explicatif |
| A10 | **Textes de confidentialité trop forts/ambigus** : « 100 % local », « aucune donnée ne quitte ton appareil », « anonymisation activée par défaut » (faux, cf. A2), palier gratuit « relus par des humains » sans distinguer EEE/hors-EEE | Textes corrigés partout (app, README, `index.html`, `PRIVACY.md`, flyer HTML+PDF, FAQ) : stockage local **vs** transmissions Gemini du contenu documentaire (textes + PDF/images C01 non masqués), clé API (session par défaut, « Mémoriser » opt-in localStorage, jamais exportée), masquage ≠ anonymisation complète, conditions officielles [ai.google.dev/gemini-api/terms](https://ai.google.dev/gemini-api/terms) (vérifiées le 2026-12-13, en vigueur 23/03/2026) : **France/EEE = même le palier gratuit hors entraînement/relecture du contenu ; hors EEE = palier gratuit utilisable + relecture humaine ; payant = DPA**. Aucune conformité RGPD revendiquée ; politique SI/RSSI/DPO employeur rappelée |
| A11 | **Aucun diagnostic de capacité hors ligne** (le panneau « Diagnostiquer » sondait le réseau mais ne concluait pas) | Bloc « État hors ligne » (`offlineDiag571`/`offlineVerdict571`) : WebGPU+adaptateur, `lib/` (pdf/web-llm/OCR), modèle en cache IndexedDB, protocole, compteur de requêtes bloquées ; **« HORS LIGNE OPÉRATIONNEL » uniquement si tous les prérequis sont réunis**, sinon liste des prérequis manquants |
| A12 | `file://` non documenté comme mode dégradé | FAQ + README + flyer + `index.html` : deux méthodes de démarrage documentées (double-clic `file://` avec limites ; recommandé : `python -m http.server 8000 --bind 127.0.0.1` → `http://localhost:8000/`) |

## 2. Matrice des fonctionnalités par mode d'exécution (constat code v5.7.1)

| Fonctionnalité | `file://` sans `lib/` | `http://localhost` sans `lib/` | `http://localhost` + `lib/` (préparé) | + mode **hors ligne strict** (préparé) |
|---|---|---|---|---|
| Stockage documents/résultats/historique (IndexedDB/localStorage) | ✅ local | ✅ local | ✅ local | ✅ local |
| Import PDF/DOCX/XLSX/TXT (texte natif) | ✅ (CDN pdf.js/xlsx/jszip si `lib/` absent) | ✅ | ✅ 100 % local | ✅ local |
| OCR PDF scanné | ⚠️ CDN (tesseract + wasm + fra) | ⚠️ CDN | ✅ `lib/ocr/` | ✅ `lib/ocr/` requis sinon erreur explicite |
| Analyses / indexation **Gemini** | ✅ (clé requise) | ✅ | ✅ | ❌ bloquées (garde réseau + `routeGemini`) |
| Liste des modèles Gemini (`GET /models`) | ⚠️ au démarrage si clé mémorisée | idem | idem | ❌ jamais (cache local seul) |
| Vérification de version (api.github.com, si PAT) | ⚠️ auto si PAT | idem | idem | ❌ désactivée |
| **IA locale WebLLM/WebGPU** | ⚠️ bundle depuis CDN (ESM local bloqué en `file://`) | ⚠️ CDN si `lib/` absent | ✅ `lib/web-llm-0.2.79.mjs` | ✅ local uniquement ; sinon erreur explicite, **0 tentative externe** |
| Poids du modèle (1ʳᵉ chargement) | ⚠️ huggingface.co (ou miroir interne) | idem | idem (miroir possible) | ❌ doit être **déjà en cache** IndexedDB (préparation faite avant) |
| Analyses/indexation **100 % locales** | ⚠️ (WebGPU + CDN) | ⚠️ | ✅ | ✅ (0 appel externe) |
| Lecture C01 (PDF intégral / images → Gemini) | ⚠️ avertissement + confirmation | idem | idem | ❌ désactivée (message explicite) |
| Exports PDF/Word/HTML, historique, visualisations, TTS, thèmes | ✅ 100 % local | ✅ | ✅ | ✅ |
| « Diagnostiquer » / « État hors ligne » | ✅ | ✅ | ✅ | ✅ (verdict réaliste) |

Légende : ✅ fonctionne · ⚠️ fonctionne mais avec appel(s) réseau externe · ❌ intentionnellement indisponible (message explicite).

## 3. Appels réseau identifiés en v5.7.0 (audit code)

- Démarrage : `fonts.googleapis.com` (police — **supprimé en v5.7.1**), repli CDN cdnjs si `lib/` absent, sonde HEAD `lib/web-llm-*.mjs` (locale), `GET generativelanguage…/models` si clé mémorisée (sauté en mode local / strict en v5.7.1), `api.github.com` si PAT (désactivé en strict).
- À la demande : Gemini `generateContent`/`streamGenerateContent`/`models` (clé `x-goog-api-key`) ; jsdelivr (tesseract.js, web-llm si pas de `lib/`, cœur wasm + traineddata OCR) ; cdnjs (pdf/xlsx/jszip/worker) ; huggingface.co ou **miroir interne** (poids web-llm) ; aistudio.google.com (lien manuel).

## 4. Données transmises à Gemini (constat code)

Textes extraits des documents (passages, fiches d'index, relevés), noms de fichiers dans les prompts d'indexation, **PDF intégraux** (`inlineData application/pdf`) et **images PNG de pages** pour la lecture C01 (périmètre par défaut « PDF intégral »), images importées. Le masquage (`anon()`/`anonIndex()`) ne remplace que e-mails / téléphones / « NNI, matricule, n° agent » dans les **textes** — jamais les noms propres, jamais les PDF/images. Avertissement + confirmation obligatoires avant envoi C01 (v5.7.1).

## 5. Tests et résultats réels

- `node tests/check-html.js` : **ALL CHECKS PASSED** (syntaxe de chaque bloc inline, ids, harnais logique du routeur).
- Suite E2E locale complète (Playwright, Chromium headless, API Gemini simulée/interceptée, documents fictifs) : voir résultat de la run CI/PR — à la rédaction : **voir commit/PR** (suite `tests/e2e.spec.js`, `-560`, `-561`, `-570`, `-docs`, bench) + nouvelle `tests/e2e-571.spec.js` (n°75–81 : boot `file://`, boot localhost, strict bloque Gemini (0 appel même avec clé), pas de repli cloud en mode local (indexation locale, 0 appel), avertissement C01 obligatoire, verdict hors ligne (jamais « opérationnel » sans prérequis), OCR local vs CDN, garde réseau `fetch`).
- **Tests simulés vs réels** : les tests E2E simulent l'API (interception réseau) et stubent le moteur local ; aucun test ne télécharge de vrais poids WebLLM (trop lourd pour la CI). Un test avec **véritable modèle WebGPU** reste un test manuel (poste avec GPU, Chrome/Edge) — non couvert en CI headless (pas d'adaptateur GPU).

## 6. Limitations résiduelles (documentées, pas de promesse non démontrée)

1. **file://** : modules ESM locaux (web-llm), worker OCR local et sondes `fetch` bloqués par le navigateur → mode local/hors ligne nécessite un serveur local (`python -m http.server 8000 --bind 127.0.0.1`).
2. **Premier chargement du modèle local** (~1–2 Go) nécessite le réseau (Hugging Face ou miroir interne) **avant** le mode strict ; ensuite seulement, hors ligne.
3. **Sans `lib/`** (non exécuté `tools/fetch-libs.sh`), les replis CDN restent actifs hors mode strict.
4. **Modèles locaux** : qualité < cloud, vitesse selon GPU/VRAM, contexte court (tronquage des documents longs), pas de vision (lecture C01 = Gemini uniquement).
5. **Garde réseau** : couvre `fetch`/XHR/`sendBeacon` ; les chargements de ressources `<script src>`/`<link>`/`<img src>` externes sont gérés au niveau des sites de chargement connus (replis CDN gardés) — en mode strict ils sont bloqués via ces mêmes sites ; un navigateur pourrait théoriquement charger une ressource externe via un vecteur non intercepté (hors périmètre réaliste de l'app, qui ne crée aucune URL externe dynamique hors CDN connus).
6. **Vérification de version GitHub** et **sonde réseau du diagnostic** restent des appels externes **hors mode strict** (jamais de contenu documentaire).
7. Cache du modèle web-llm détecté par la présence d'une base IndexedDB « webllm » (heuristique) — le verdict hors ligne peut donc être conservateur.
8. Tests E2E : API simulée + moteur local stubbé ; la **vraie inférence WebGPU** n'est pas testée en CI (pas de GPU headless) — test manuel recommandé.
