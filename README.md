# 🪄 Assist’RH (ex-« Moulinette EAP »)

**Prépare ton entretien annuel (EA / EP / EAP) et ta vision 360° de carrière dans un seul fichier HTML.**

> **Assist’RH — Stockage local · Sans compte · IA au choix**
> Gemini en ligne ou intelligence artificielle exécutée dans le navigateur.

`v6.1.2` · `mono-fichier HTML autonome` · `stockage local (IndexedDB/localStorage)` · `IA au choix : Gemini ou NVIDIA NIM (build.nvidia.com) en ligne sur action explicite OU IA locale navigateur (WebLLM/WebGPU) OU mode hors ligne strict` · `licence CC BY-NC-SA 4.0`

> **v5.0.0 — Assist’RH** : la vision 360° de ta carrière (EAP, poste actuel, mobilité, formation, vitrine pro), toujours en stockage local, sans compte — Gemini uniquement sur action explicite.

## 🚀 Démarrage rapide (2 minutes)

1. **Ouvre** `AssistRH-v6_1_2.html` — deux façons : **double-clic** (`file://`, Gemini en ligne OK, mode local/hors ligne limité) ou **recommandé** : depuis le dossier complet, `python -m http.server 8000 --bind 127.0.0.1` puis `http://localhost:8000/` (avec `tools/fetch-libs.sh` exécuté une fois : libs + OCR + web-llm 100 % locaux, puis hors ligne).
2. **Clé API** gratuite (`aistudio.google.com/apikey`) collée dans **Réglages** (elle reste sur cet appareil) — **ou** mode **« IA dans le navigateur »** (WebGPU) : zéro clé, zéro envoi vers le cloud.
3. **Dépose tes documents** d’un coup (`.pdf .docx .xlsx .txt…`, OCR auto sur les PDF scannés), vérifie `36/36 importé(s)`, puis **lance l’analyse**.

📄 [Flyer A4 recto-verso (PDF)](docs/flyer-a4-recto-verso.pdf) · 🌐 [Page publique](https://FFF3347.github.io/EAP/) · 🔒 [PRIVACY.md](PRIVACY.md) (RGPD) · 🛡 [SECURITY.md](SECURITY.md) · 🧪 CI verte sur chaque PR

## ✨ Fonctionnalités

- **Rapport structuré par chapitre**, chaque fait **cité et traçable** vers la pièce (`[type · l. n]`), avec relevés factuels communs mis en cache.
- **Fiche A4** générée puis éditable (jamais écrasée), **exports PDF / Word / HTML** complets ou partiels (bandeau « RAPPORT PARTIEL »).
- **3 modes d’analyse** — ⚡ Express / ⚖ Standard (défaut) / 🔬 Approfondi — avec reprise sans rien refaire et résultats progressifs (chaque chapitre validé lisible immédiatement).
- **Simulation d’entretien** (mode jury + grille), **vision 360° carrière** (trajectoire Nexus, passeport, mobilité, formation), **historique local**.
- **Cache incrémental par empreinte de contenu** (v5.6.x) : relancer, renommer, ajouter une pièce = 0 réindexation inutile ; appels Gemini économisés (liste des modèles en cache 1 h, fiche A4 en cache L3).
- **Trois modes de lancement** (v5.8.0) : à chaque ouverture, la page d'accueil propose **Normal / Assisté / Ultra simple** — en ultra simple, seuls 3 gros boutons (importer, analyser, voir mes rapports) + les fonctionnalités clefs.
- **Mode IA 100 % local WebLLM/WebGPU + « hors ligne strict »** (v5.7.0/v5.7.1) : le modèle tourne sur ton PC ; préparation distincte de l’utilisation (poids en cache = hors ligne ensuite, miroir de poids interne possible) ; en mode strict, **aucun appel externe** (Gemini, CDN, GitHub — même la liste des modèles) et diagnostic « État hors ligne » qui n’affiche « hors ligne opérationnel » que si tous les prérequis sont réunis.
- **Pensé pour tous** : contrastes WCAG AA vérifiés en E2E, raccourcis clavier (`Ctrl+K`, `1-5`, `h`), panneau « Diagnostiquer » en 1 clic.

## Lancer

Deux méthodes de démarrage :

1. **Ouverture directe** : double-clic sur `AssistRH-*.html` (`file://`) — aucune installation. Lecture PDF/DOCX/XLSX et Gemini (en ligne, avec ta clé) fonctionnent. Limites `file://` : les modules ESM locaux (web-llm), le worker OCR local et certaines sondes sont bloqués par le navigateur — le mode IA locale / hors ligne strict y nécessite alors le réseau (CDN).
2. **Exécution locale recommandée** (mode local et hors ligne complets) : depuis le **dossier complet** de l’application :

   ```bash
   python -m http.server 8000 --bind 127.0.0.1
   ```

   puis ouvre **http://localhost:8000/**. Avec `tools/fetch-libs.sh` exécuté une fois (une machine en ligne, ou un miroir interne), `lib/` contient pdf.js, xlsx, jszip, web-llm et les composants OCR (tesseract + wasm + fra) : plus aucun appel CDN au démarrage, et le mode « hors ligne strict » fonctionne intégralement hors ligne (poids du modèle en cache IndexedDB après le premier chargement).

## Confidentialité

- **Stockage local** : documents, résultats, caches, réglages, historique dans **ton navigateur uniquement** (IndexedDB/localStorage). La **clé API reste dans l’onglet** (session) sauf « Mémoriser » (opt-in, localStorage de l’appareil) — **jamais exportée** (le coffre chiffré exclut les clés).
- **Transmissions Gemini explicites** : quand tu lances une analyse/indexation/lecture C01 en mode Gemini, le **contenu documentaire est transmis à Google** (textes extraits et passages ; pour C01, le **PDF intégral ou les images des pages**, non masquées — avertissement + confirmation obligatoires avant envoi). Appels techniques (liste des modèles, vérification de version GitHub) distincts : aucun contenu documentaire.
- Le masquage e-mails/téléphones/matricules (coché par défaut, tout fournisseur en ligne) **n’est pas une anonymisation complète** : noms propres et texte libre restent visibles, et les PDF/images envoyés ne sont pas masqués.
- Conditions officielles Gemini API ([ai.google.dev/gemini-api/terms](https://ai.google.dev/gemini-api/terms), en vigueur 23/03/2026) : **en France/EEE**, même le palier gratuit ne sert pas à entraîner/améliorer les modèles Google (pas de relecture humaine du contenu) ; **hors EEE**, le palier gratuit peut utiliser les contenus envoyés et les faire relire par des humains ; palier payant = traitement sous DPA. **Aucune conformité RGPD automatique** : respecte la politique SI/RSSI/DPO de ton employeur.
- **Mode « hors ligne strict »** (Réglages, v5.7.1) : bloque toute requête externe — 0 appel Gemini/CDN/GitHub, aucun basculement automatique vers le cloud. Voir `docs/audit-v571.md` pour la matrice des fonctionnalités par mode d’exécution.

## 🌐 Site public (GitHub Pages) — ✅ actif

**État au 2026-12-14 (vérifié via l'API)** : dépôt **public** (`private: false`), GitHub Pages **activé et construit** (`status: built`, branche `main`, racine `/`, HTTPS imposé) :

- **Page d'accueil** : **https://FFF3347.github.io/EAP/** (`index.html`, CTA + lien direct vers l'outil)
- **Lien direct vers l'outil** : **https://FFF3347.github.io/EAP/AssistRH-v6_1_2.html** (le fichier s'ouvre dans le navigateur, aucune installation ; stockage local sur l'origine github.io)
- Téléchargement hors ligne : bouton « ⬇ Télécharger le fichier » de la page d'accueil, ou le fichier brut `raw.githubusercontent.com/FFF3347/EAP/main/AssistRH-v6_1_2.html`

Reste à faire manuellement (réservé à l'UI GitHub, hors portée du token d'App) :

1. **Settings → General** : description + homepage `https://FFF3347.github.io/EAP/` (encore vides à ce stade).
2. **Settings → Branches** : protéger `main` — merge via PR uniquement (issue #24, toujours ouverte).

Mise en place initiale (déjà effectuée) : visibilité passée en public et Pages activé sur `main` / racine, via l'UI GitHub (*Settings → General → Danger Zone → Change visibility → Public* ; *Settings → Pages → Deploy from a branch → `main` / `/ (root)`*) ou `gh api` avec un token personnel ayant les droits admin.

## 🔒 Confidentialité & RGPD (résumé)

Voir **[PRIVACY.md](PRIVACY.md)** pour le détail. L’app est mono-fichier et 100 % côté client : pas de compte,
pas de cookie, pas d’analytics, pas de serveur. Données uniquement dans ton navigateur (IndexedDB/localStorage).
Seul transfert de **contenu** sortant : vers l’API du fournisseur en ligne choisi — **Google Gemini** (`generativelanguage.googleapis.com`), **NVIDIA NIM** (`integrate.api.nvidia.com`, depuis v5.9.5 ; version d’essai journalisée → documents fictifs uniquement) ou **tout endpoint OpenAI-compatible personnalisé** (depuis v5.9.6 : Groq, OpenRouter, Cloudflare, OVHcloud, Scaleway… — confidentialité = celle du fournisseur choisi, avertissement dans l’app et PRIVACY.md §3) — avec **ta** clé, lors d’une analyse/indexation/C01 — le contenu documentaire est alors transmis à Google (voir `PRIVACY.md` §3 pour le détail, incl. PDF/images C01 et conditions EEE). Le coffre chiffré n’exporte jamais les clés. GitHub Pages journalise les accès serveur (IP) comme tout hébergeur statique (voir déclaration GitHub). **Ressources externes** (aucun contenu documentaire transmis, seule l’IP est visible du CDN) : si `lib/` est absent, repli CDN pour pdf.js/xlsx/jszip, `tesseract.js` (OCR) et `web-llm` ; depuis v5.7.1, `tools/fetch-libs.sh` vendange **aussi** l’OCR (`lib/ocr/`) et la **police distante est supprimée** (pile système) ; `lib/web-llm-0.2.79.mjs` est déjà local. En mode **hors ligne strict**, plus aucun de ces appels n’est tenté (garde réseau : Gemini, NVIDIA NIM, CDN, GitHub bloqués) — voir `PRIVACY.md` §4 et `docs/audit-v571.md`.

## 📜 Licence

**CC BY-NC-SA 4.0** (Creative Commons Attribution – NonCommercial – ShareAlike) — voir [LICENSE](LICENSE).
Partage/adaptation autorisés avec attribution, sans usage commercial, sous la même licence.

## 🏢 Utilisation avec son employeur

Avant d’analyser des données RH professionnelles avec une API externe (Gemini) : **vérifier la politique SI/RGPD
de l’employeur** (certains interdisent l’envoi de données RH à un service cloud). Garder l’anonymisation activée.
Voir aussi la FAQ intégrée de l’app (« Utilisation au travail / employeur & RGPD ») et `PRIVACY.md` §6.
Depuis la **v5.2.2**, l’app ajoute dans Réglages un **🕶 mode discret** (rien de persisté sur le poste : clés en session, aucune écriture localStorage/IndexedDB, effacement à la fermeture) et un **✅ panneau Consentements** (autorisation employeur RSSI/DPO + collègues sélectionnés, journal local).

> Note interne : à la mise en public (v5.2.1), le nom de l’employeur codé en dur dans l’app a été supprimé
> (détection de plage M3E désormais générique) ; l’historique git a été audité (aucun secret, aucun token).
> La PR #33 ouverte mentionne encore l’employeur dans son titre — à fermer avant/après la mise en public.

## Astuces quota (palier gratuit)

- Quotas **par minute et par modèle** (et par jour) : éviter les heures de pointe
  (constaté : 19h–20h souvent saturé côté Google, HTTP 503/408).
- Mode **Auto** (relais automatique entre modèles) recommandé ; les « flash-lite »
  sont privilégiés pour l'indexation.
- Filtrer les « Années à inclure », lancer **« Indexer »** une fois (cache réutilisé),
  garder une pause entre analyses (20–60 s), délai entre requêtes 5–15 s.
- En cas de pause globale : le message indique l'horaire de reprise ; utiliser
  **« Reprendre les analyses interrompues »** (les chapitres faits ne sont pas refaits).

## Dépôt

- `LH82SdlM-Moulinette_EAP_vX_Y_Z.html` : l'application (version dans `APP_VERSION`).
- `lib/` : librairies locales optionnelles (voir `lib/README.md`, remplir via `tools/fetch-libs.sh`) ; sinon secours automatique sur le CDN.
- `docs/flyer-a4-recto-verso.html` : flyer A4 recto-verso imprimable, 100 % autonome (aucune ressource externe,
  QR vers la page publique) : recto = démarrage en 3 étapes + 3 modes d'analyse + mode 100 % local + confidentialité ;
  verso = livrables, astuces & quotas, dépannage express, accessibilité. 2 pages A4 exactes, contrastes AA, tailles lisibles.
- `docs/flyer-a4-recto-verso.pdf` : le même flyer en PDF prêt à imprimer/partager
  (2 pages A4, polices standard, aucun contenu externe).
- `docs/creer-pat-github-models.md` : guide du token GitHub (PAT). Depuis le **30/07/2026**,
  GitHub Models (API d'inférence) est retiré : le PAT ne sert plus qu'à la **vérification
  de version en ligne** (bouton 🔍, API REST `api.github.com`, permission
  Contents → Read-only). Les analyses en ligne passent par **Gemini**, **NVIDIA NIM** ou un **endpoint OpenAI-compatible perso** (clé API du fournisseur ; v5.9.5/v5.9.6).
- `tests/check-html.js` : vérifie le HTML (syntaxe JS des blocs inline, ids, régression
  logique du routeur Gemini). Lancer `node tests/check-html.js` à la racine.
- `.github/workflows/ci.yml` : exécute ces vérifications sur chaque PR/push sur `main`.
- `docs/data-map/` : **cartographie interactive du patrimoine de données** (carte SVG zoomable avec recherche/filtres/détail, tableau de bord, dictionnaire md/csv, flux Mermaid, audit, roadmap) — 100 % local, 0 secret ; régération via `tools/inventory-data.py` (`--check` en CI proposé). Voir `docs/data-map/README.md`.


## Feuille de route

- **v6.1.0 — livrée** (PR #90, squash `cbfd010`) : **générateur intelligent d’objectifs & indicateurs SMART** — UI compacte dans l’espace Entretien (exercice cible auto, nb 3/5/7, 4 stratégies, ambition, contexte libre, persistés `eap_gen610`, 0 appel IA au changement de paramètre) ; **1 appel IA** (`propositions610`) pour toutes les propositions, réponse JSON validée localement, cache par `paramsHash` (dossier × perspective × RPC × params = 0 appel), cartes avec conserver/écarter (jamais d’écrasement), 4 stratégies + variantes d’ambition, libellés Salarié/Manager ; **40 correctifs d’audit v6.0.0** (`docs/objectifs-smart/corrections-audit-v610.md`) : plus de troncature silencieuse à 6000 car. (fenêtres mots-clés + fin de doc, non analysés signalés), vérification des sources (doc existant + extrait conforme), snapshot figé au lancement, fusion non destructive (contradictions conservées), hors ligne strict = local autorisé / cloud bloqué, SMART reformulé (T exige une échéance), effacements journalisés, schéma v1.1.0 + migration ; tests E2E `tests/e2e-610.spec.js` n°132–143 + captures 2 perspectives + benchmark.
- **v6.0.0 — livrée** (PR #89, squash `bd1c97c`) : **socle de données Objectifs & Indicateurs SMART** (couche données uniquement — générateur/atelier/tableau de bord en v6.x) — modèle versionné (schéma v1.0.0 : objectifs historiques, indicateurs 6 types × 5 sens, propositions futures distinctes `engagement=false` si origine IA) ; règles : aucune valeur inventée (`missing[]`), année d’entretien ≠ exercice évalué (règle RPC), absence de résultat ≠ échec ; extraction = 1 appel IA explicite depuis les documents déjà parsés, 0 appel à la navigation, tous fournisseurs + hors ligne strict ; stockage `eap_objectifs600` isolé dossier × perspective, purgé par « Tout effacer », jamais dans le coffre ; livrables `docs/objectifs-smart/` + famille F9 data-map (D59–D66) + tests E2E `tests/e2e-600.spec.js` n°123–131.
- **cadrage V6/V7 — livré** (PR #91, squash `d08061f`, branche documentaire `vibe/roadmap-v6v7-docs-04aa88`, **aucune fonctionnalité développée**) : audit des autres dépôts GitHub du propriétaire (CapsulesQFPourTous, MoulinetteRetraiteIEG, CartoBasOP publics ; APA_Cockpit, Temp-Perso, CartoBase privés = à valider) + 9 livrables dans `docs/strategic-v6v7/` (matrice de correspondance, carte d'interconnexions, feuille de route V6/V7 actualisée, évolutions de schéma v1.2+ non appliquées, matrice valeur/complexité/risque, quick wins, charge par version, prérequis/licences/validations) + famille **F10** ajoutée au data-map (D71–D82, opportunités futures non implémentées — 89 items, 10 familles, taux 85,6 %).
- **v6.1.2 — en cours** (branche `vibe/nvidia-relay-cors-612-04aa88`, PR dédiée en brouillon, partie de `main` @ `fca1b6c`) : **relais CORS local pour NVIDIA NIM** — `integrate.api.nvidia.com` n’envoie aucun en-tête CORS, donc aucun navigateur ne peut l’appeler directement : `tools/nvidia-relay.py` (écoute 127.0.0.1 uniquement, preflight OPTIONS géré, Authorization forwardé, **aucun contenu journalisé**) + utilisation via le fournisseur « endpoint perso » (`http://127.0.0.1:8787/v1`) ; **indice explicite dans le journal** sur erreur réseau quand NVIDIA est sélectionné ; **libellés UI dynamiques selon le fournisseur actif** (bannière clé, boutons, index, KPI, phases d’analyse, « Ce que Google voit » masqué hors mode Gemini, option « Auto » du sélecteur de mode) — plus de « Gemini » quand NVIDIA/endpoint perso/IA locale ; FAQ + avertissement NVIDIA mis à jour ; tests E2E `tests/e2e-612.spec.js` n°161–164 (relais testé de bout en bout avec amont simulé).
- **v6.1.1 — livrée** (PR #93, squash `fca1b6c`, branche `vibe/gpec-competences-611-04aa88`) : **GPEC & compétences** — enrichit la GPEC existante (D33, pas de second module) : référentiel interne éditable 10+10 (exemples fictifs, statut « interne — non officiel », ids stables, import/export JSON local, échelle 0–4 avec 0 = non renseigné), évaluations historisées par campagne isolées dossier × perspective, migration manuelle (jamais automatique) des anciennes données `assitrh_autoeval501`, radar enrichi (requis/auto/manager/cible, vues transverse/métier, non renseigné exclu des moyennes), **lien explicite avec le générateur SMART** (sélection par cases à cocher, 0 appel IA au changement ; l'IA n'attribue jamais de niveau de maîtrise ; compétence ≠ habilitation) ; schéma SMART **v1.2.0** (`competences[]` sur objectifs/propositions, migration non destructive) ; contre-audit Phase 1 intégré (minimisation IA, isolation, etc.) ; tests E2E n°144–160.
- **contre-audit v6.1.0 — livré** (PR #92, squash `11c29ff`, branche `vibe/contre-audit-611-04aa88`) : correctifs obligatoires identifiés par contre-audit indépendant de `2dc727c` — **minimisation avant toute transmission IA en ligne** (lignes sensibles médicales/handicap/familiales exclues structurellement, identifiants masqués même si « anon » décoché, prévisualisation des compteurs, filet de sécurité dans `geminiIndexOnce`/`nvidiaIndexOnce595`, aucun masquage en local) ; **isolation `eap_gen610` par dossier × perspective** (migration non destructive) et affichage jamais cross-partition pendant un appel ; **`objSave600`** vérifie le retour `false` sans exception de `writeLocal410` ; **purge effective** de `assitrh_autoeval501` (double orthographe `assitrh_`/`assistrh_` corrigée) ; **`validateProposition610` renforcé** (justification documentaire obligatoire avec extrait vérifiable, citation inexistante/inventée rejetée, exercice cible et nb respectés/tracés) ; **recalcul du diagnostic SMART** après échéance/jalons ; tests E2E n°144–151 + rapport `docs/objectifs-smart/contre-audit-v611.md` + `docs/ordre-integration-pr.md` (ordre d'intégration #89→#90→#91→#92→#93).
- **v5.9.6 — livrée** (PR #88, squash `0ec3f02`, branche `vibe/custom-endpoint-596-04aa88` stackée sur la PR #87) : **fournisseur « endpoint OpenAI-compatible perso »** — base URL + modèle + clé saisis (pré-réglages Groq, OpenRouter `:free`, Cloudflare Workers AI, OVHcloud AI Endpoints 🇫🇷, Scaleway 🇫🇷, Cerebras, NVIDIA) ; couvre d'un coup tous les fournisseurs OAI gratuits du tableau comparatif ; avertissement confidentialité par zone (US vs UE) ; hors ligne strict bloque tout ; masquage appliqué à tout fournisseur en ligne ; tests E2E `tests/e2e-596.spec.js` (endpoints simulés, 0 appel réel).
- **v5.9.5 — livrée** (PR #87, squash `e966ff3`, branche `vibe/nvidia-nim-595-04aa88`) : **2ᵉ fournisseur cloud « NVIDIA NIM » (build.nvidia.com)** — sélecteur de fournisseur + clé `nvapi-…`, endpoint OpenAI-compatible `https://integrate.api.nvidia.com/v1`, modèle par défaut `nvidia/nemotron-3.5-lightning-30b-a3b` ; **avertissement permanent** : version d’essai journalisée par NVIDIA (entrées + sorties, Trial Terms §3.3) → documents fictifs uniquement, jamais de données RH réelles ; masquage e-mails/tél./matricules désormais appliqué à **tout** fournisseur en ligne ; hors ligne strict bloque aussi NVIDIA ; tests E2E `tests/e2e-595.spec.js` (endpoint simulé, 0 appel réel en CI).
- **docs — livrée** (PR #85, squash `7feda88`) : **cartographie interactive du patrimoine de données** dans `docs/data-map/` (carte SVG zoomable : recherche, filtres, panneau de détail, export SVG/PNG, tableau de bord calculé depuis `data-map.json` ; dictionnaire md/csv ; flux Mermaid ; audit ; roadmap) + `tools/inventory-data.py` (`--scan/--update/--check/--docs`, annotations préservées) + 11 tests E2E ; 0 secret/PII ; servie sur [FFF3347.github.io/EAP/docs/data-map/](https://FFF3347.github.io/EAP/docs/data-map/).
- **v5.9.4 — livrée** (PR #83, squash `5404043`) : **Réglages : champ « Mot de passe des PDF protégés » supprimé** (aucun PDF protégé attendu ; seul le mot de passe vide est essayé, message explicite sinon) + **case « Pour ce dossier, l’entretien d’une année porte sur l’exercice précédent » cochée par défaut** (un décochage explicite reste persisté et respecté) ; tests E2E `tests/e2e-594.spec.js`.
- **v5.9.3 — livrée** (PR #82, squash `5284ee7`) : **à chaque lancement, on arrive sur l’Accueil** (l’onglet mémorisé n’est plus restauré au boot) + **bouton « 🗑 Tout effacer (cet appareil) » dans Réglages → Outils** (double confirmation, purge de tout le stockage local de l’app : documents, index, relevés, snapshots, cache OCR, brouillons dont la fiche A4, historique, réglages + IndexedDB de l’app, puis rechargement à zéro) ; tests E2E `tests/e2e-593.spec.js`.
- **v5.9.2 — livrée** (PR #81, squash `86e09a9`) : **mode Assistant : le menu d’onglets reste EN HAUT** de l’écran Accueil (l’écran docké est inséré après la barre de navigation, plus avant) ; test E2E `tests/e2e-592.spec.js`.
- **v5.9.1 — livrée** (PR #79, squash `3e3ed9c` le 2026-12-15) : **messages apaisés en mode IA locale** — lecture C01 du PDF complet non tentée en local (note calme « rien ne quitte le poste » au lieu d’une erreur rouge « Renseigne ta clé API Gemini… ») et bandeau « clé absente » masqué en mode local/hors ligne strict ; **plus aucune mention « Gemini » en mode local** : titre d’activité « L’IA locale (modèle) travaille sur tes documents », KPI fournisseur « IA locale (WebGPU) », indexation auto autorisée sans clé ; tests E2E `tests/e2e-591.spec.js`.
- **v5.9.0 — livrée** (PR #77, squash `d197c65` le 2026-12-15) : **robustesse du relevé commun** (lots 8→4 segments / 55 000→40 000 car., raison explicite « réponse tronquée (MAX_TOKENS) », scission récursive du lot en 2 si troncature) ; **pré-test WebGPU avant tout téléchargement de poids** (`webgpuPreflight590`, échoue en 2 s si le pilote rejette les shaders) ; **nettoyage** : boutons doublons `#quickanalyse`/`#quickstop` supprimés, clés factices des tests hors format détectable (30 remplacements) ; **doc** : `docs/architecture.md` + `CONTRIBUTING.md` ; **CI** : actions épinglées par SHA ; tests E2E `tests/e2e-590.spec.js`.

> Version en ligne : **v6.1.1** servie dans `main` (`AssistRH-v6_1_1.html`, squash `fca1b6c` — PR #89→#90→#91→#92→#93 mergées le 2026-12-17) sur [FFF3347.github.io/EAP](https://FFF3347.github.io/EAP/) ; **v6.1.2** en revue (PR dédiée, branche `vibe/nvidia-relay-cors-612-04aa88`, `AssistRH-v6_1_2.html`) sera servie dès son merge.

- **v5.6.0 — livrée** (PR #63) : cache et indexation incrémentale par empreinte de contenu (L1 extraction, L2 index/relevés, scénarios A–K).
- **v5.6.1 — livrée** (PR #64) : optimisation des requêtes Gemini — cache local de la liste des modèles (TTL 1 h) + cache L3 de la fiche A4 (0 appel en relance).
- **v5.7.0 — livrée** (PR #65) : mode IA 100 % local renforcé — web-llm vendangé dans `lib/` (`tools/fetch-libs.sh`), chargement `lib/` d'abord puis CDN, **miroir interne de poids**, poids en cache IndexedDB = **hors-ligne ensuite**.
- **v5.8.4 — livrée** (PR #75, squash `0a0a280` le 2026-12-14) : **plus de doublon « 👤 Salarié / 👥 Manager » sur l’écran Accueil du mode Assistant** (le sélecteur du hero est masqué en mode eap410 ; la perspective se règle dans l’en-tête) ; test n°91 rendu agnostique de la version ; tests E2E `tests/e2e-584.spec.js`.
- **v5.8.3 — livrée** (PR #74, squash `d52e885`) : **menu d’onglets toujours visible en haut de la barre latérale** (en-tête sticky : marque + onglets + options ; `switchTab` ne scrolle plus le panneau, ce qui masquait le menu sur l’accueil) ; tests E2E `tests/e2e-583.spec.js`.
- **v5.8.2 — livrée** (PR #73, squash `1b37905`) : **diagnostic IA locale (WebGPU)** — message d’échec ciblé quand le pilote rejette les shaders WebLLM (« Invalid ShaderModule », ex. AMD GCN4/Polaris : GPU trop ancien → message explicite « utilise Gemini en ligne »), avertissement préventif sur la ligne « Carte détectée », nouvelle entrée FAQ ; correctif cosmétique des libellés v5.8.1 ; tests E2E `tests/e2e-582.spec.js`.
- **v5.8.1 — livrée** (PR #72, squash `9667d0f`) : **bouton « ■ Arrêter » visible pendant toute l’analyse** (barre de progression affichée aussi pendant la fiche A4, le relevé commun et l’indexation — auparavant seulement pendant les chapitres) ; la barre affiche l’avancement du relevé (« n/36 segments validés · Lot x/y ») ; tests E2E `tests/e2e-581.spec.js`.
- **v5.8.0 — livrée** (PR #71) : **trois modes de lancement** proposés à chaque ouverture sur la page d'accueil (Normal / Assisté / Ultra simple) — en ultra simple, l'accueil ne montre que 3 gros boutons (importer / analyser / voir mes rapports) + le rappel des fonctionnalités clefs ; mode assisté = guide pas à pas + FAQ ouverts ; choix mémoïsé et changeable à tout moment ; tests E2E `tests/e2e-580.spec.js`.
- **v5.7.1 — livrée** (PR #68, squash-mergée `835132b` sur `main` le 2026-12-14) : fiabilisation du mode local et de la confidentialité — **mode « hors ligne strict »** (garde réseau : 0 appel externe, Gemini/CDN/GitHub bloqués, aucun basculement cloud), sélecteur IA local **visible et persistant** (v5.7.0 le masquait), indexation **100 % locale sans clé Gemini**, OCR 100 % local (`lib/ocr/`), **avertissement + confirmation avant tout envoi de PDF/images (C01)**, textes de confidentialité corrigés (transmissions Gemini, masquage ≠ anonymisation, conditions officielles EEE vs hors-EEE, clé API), diagnostic « État hors ligne » (jamais « hors ligne opérationnel » sans prérequis), police distante supprimée, bilan + matrice : `docs/audit-v571.md`, tests E2E `tests/e2e-571.spec.js`.
- **Docs — livrées** (PR #67) : page d'accueil `index.html` (landing accessible) et flyer A4 retravaillés — lisibilité, accessibilité WCAG, QR vers la page publique, version à jour.
- **À venir** : poursuivre la réduction du nombre d'appels Gemini (prompts et parallélisme inchangés), puis audit accessibilité / performance approfondi.
- **Contraintes permanentes** : mono-fichier HTML autonome, 100 % local (IndexedDB/localStorage), aucune clé API exportée, aucun appel IA sans action explicite, aucune nouvelle dépendance, tests uniquement sur documents fictifs.

## Versions

- v4.3.10 : fiabilité appels Gemini (réseau retenté, retry rapide, 2e passe bornée).
- v4.3.11 : relais immédiat sur 503 en mode Auto, état persistant (dernier modèle OK),
  3 passes/10 min, rythme adaptatif, lots plus gros, sélection de faits plus pertinente.
- v4.3.12 : pause globale pendant les surcharges (échec instantané des appels suivants).
- v4.3.13 : interface simplifiée — 3 onglets (Dossier / Analyser / Réglages), barre
  du haut réduite (menu ⋯), bloc « Avancé » replié, résumé des analyses + choix détaillé.
- v4.3.14 : suppression de tout le code Ollama (tests non concluants) — panneau, options,
  branche d'appel, messages et aides associés retirés.
- v4.3.15 : mode guidé 3 étapes, reprise automatique temporisée après pause Gemini,
  thème clair/sombre (menu ⋯), programmation du lot à heure fixe, comparaison (diff)
  de deux analyses de l'historique, dossiers nommés (localStorage), libs `lib/` locales
  avec secours CDN (`tools/fetch-libs.sh`).
- v4.3.16 : simulation d'entretien « mode jury » (5 questions Gemini, évaluation sur grille
  clarté/preuves/pertinence/honnêteté, progression persistée entre simulations) et lecture
  à voix haute 100 % locale (Web Speech API, aucune donnée envoyée).
- v4.3.17 : tableau de bord quota 100 % local (onglet Réglages) — appels du jour,
  req/min, tokens estimés entrée/sortie, répartition par modèle, historique 7 jours,
  alerte si rythme > 10 req/min, heure de réinit. du quota journalier.
- v4.3.18 : rotation multi-clés API (clé principale + clés supplémentaires, une par ligne,
  session uniquement) — round-robin par requête, blacklist 10 min des clés invalides
  (401/403), compteur « clés actives » dans le panneau quota.
- v4.3.19 : import de fichiers en file d'attente — un glisser-déposer pendant un import
  en cours (ex. OCR d’un PDF scanné) n’est plus ignoré mais mis en attente puis traité ;
  délai max de 180 s par fichier, statut explicite dans la zone de dépôt.
- v4.3.20 : saisie des clés API supplémentaires corrigée — la bannière « clé absente », les boutons
  d’analyse et la liste des modèles se mettent à jour dès la saisie (refresh + loadModels) ;
  ligne d’initialisation loadModels déplacée hors du bloc principal (ReferenceError au chargement
  qui rendait inopérants les boutons « Lancer tout » / « Stop ») ; import PDF : le délai de 180 s est
  réarmé à chaque progression OCR et annule réellement la lecture (AbortController), donc un PDF scanné
  lent n’est plus tu et ne bloque plus la file (plus de workers OCR fantômes).
- v4.3.21 : import diagnostiqué et élargi — message final « X/Y importé(s) dans ce lot — N au total »
  (Y = fichiers réellement reçus par l’app) ; lecture des .docx (JSZip, local `lib/` + secours CDN,
  .docx ajouté au sélecteur) au lieu du ZIP brut ; PDF protégés par mot de passe : essai du mot de
  passe vide automatique puis invite de saisie (pdf.js PasswordException).
- v4.3.22 : clé API mémorisable (case « Mémoriser » -> localStorage de l'appareil, opt-in ;
  session prioritaire sinon) ; champ « Mot de passe des PDF protégés » dans Réglages, essayé
  automatiquement (après le mot de passe vide) au lieu d'un prompt bloquant ; statut d'import
  final avec « ⚠ N fichier(s) non lu(s) » pour ne plus manquer les rejets.
- v4.3.23 : bannière « clé absente » corrigée (logique hidden inversée : elle apparaissait
  précisément quand une clé était renseignée) ; liste des fichiers non lus affichée en ligne
  sous la zone de dépôt (dépliable, avec la raison de chaque échec).
- v4.3.24 : worker pdf.js avec secours CDN — en file:// sans lib/, tous les PDF échouaient
  (« Setting up fake worker failed ») ; lib/ locale si présente, sinon worker CDN cdnjs.
- v4.3.25 : fiche A4 réparée (restoreReferenceText exposée via window — elle était privée dans une
  IIFE) ; pool de clés remonté dans le bloc principal (les blocs suivants plantaient au chargement).
- v4.3.26 : qualité des rapports — citations traçables (type + année + mot-clé du fichier, ex.
  « Document 2024 · CERNE », alias éditable en cliquant le nom du document) ; détection Contrat CERNE /
  Historique RPC ; registre strict par perspective (1re/3e personne) ; une seule section « Questions de
  clarification » par rapport ; « [Source à confirmer] » plus jamais dans les en-têtes de tableaux ;
  cellules « Non documenté » dédoublonnées en « — » ; synthèse exécutive en tête de rapport
  (GF/NR C01, années sans EA/EP, fiche A4 si générée).
- v4.3.27 : second fournisseur d'IA « GitHub Models » (PAT fine-grained GitHub, permission
  Models en lecture, endpoint `models.github.ai/inference` compatible OpenAI) — sélecteur de
  fournisseur (Gemini / GitHub Models / Auto avec relais croisé en cas de 503 ou quota),
  liste de modèles éditable (un par ligne), bouton « Tester le token » (lecture du catalogue,
  aucun document envoyé), aide pas-à-pas intégrée dans Réglages + guide
  `docs/creer-pat-github-models.md` ; PAT blacklisté 10 min en cas de 401/403 (comme les clés
  Gemini), persistance « Mémoriser » étendue au token, compteur d'identifiants actifs dans le
  tableau de bord quota, bannière « clé absente » et garde-fous adaptés au fournisseur choisi.
- v4.3.28 : autosave des saisies dans localStorage (précisions de l'agent, filtre d'années,
  alias de citation par nom de fichier — restaurés au chargement) ; bouton ✉️ « Lettre
  d'avancement + échéancier » (onglet Analyser) généré depuis les relevés + le dernier rapport,
  enregistré dans l'historique et inclus dans les exports Word/PDF ; FAQ « Aide & dépannage »
  intégrée et cherchable dans Réglages + infobulles ⓘ sur les options avancées ; tag de version
  cliquable (changelog) + bouton 🔄 de vérification de la dernière version du dépôt via le token
  GitHub (permission Contents → Read-only, résultat mis en cache 6 h).
- v4.3.29 : correction navigation « Ouvrir les réglages » (bannière clé absente + guide
  3 étapes) — le clic bascule bien l'onglet Réglages, mais dans la barre latérale, peu
  visible sur fenêtre étroite ; désormais : flash du panneau cible, retour en haut de
  page pour voir l'onglet actif, focus + scrollIntoView sur le champ clé/token, et
  try/catch avec repli direct sur les panneaux (le clic ne peut plus sembler « sans effet »).
- v4.3.30 : valeurs par défaut — fournisseur d'IA en **Auto** (bascule Gemini ↔ GitHub
  Models) ; fiches **C01 lues en intégralité** (PDF intégral) automatiquement dans
  « Tout analyser » (plus besoin du bouton « Analyser avec les C01 complètes »), et
  périmètre « PDF intégral » présélectionné dans la boîte « Vérifier la C01 ».
- v4.3.31 : audit de cohérence — titre de l'onglet navigateur dynamique (V+APP_VERSION,
  il affichait encore V4.3.26 en dur) ; la fonction `render` du panneau « Fiabilité »
  (bloc tardif) renommée `renderQuality435` (elle écrasait le `render` global des
  visualisations) ; id dupliqué `empty` injecté dans le fil renommé `empty-history` ;
  listener `input` redondant sur `gh-pat` supprimé (déjà couvert par le handler
  principal) ; flyer A4 (HTML + PDF) et exemple localhost du guide PAT remis à la
  version courante / nom générique. Vérification globale des liens : 20 URL distinctes,
  toutes résolues (endpoints avec auth ou dépôt privé OK côté propriétaire).
- v4.3.32 : pack design moderne — palette de commandes **Ctrl/Cmd+K** (16 actions :
  onglets, lancer/arrêter l'analyse, lettre d'avancement, import, exports PDF/Word/
  impression, thème, TTS, FAQ, version, effacer) et **Ctrl+Entrée** pour lancer
  « Tout analyser » ; **toasts** en remplacement de toutes les `alert()` bloquantes ;
  **hero KPI** dans le fil vide (docs, indexés, appels du jour + fournisseur actif,
  dernier rapport) avec raccourcis ; actions du haut rendues **visibles** dans la barre
  d'outils (import, exports, thème, TTS, effacer — le menu ⋯ est masqué) ; bouton
  **▶ Analyser** dans la barre de saisie (les anciens boutons rapides sont masqués) ;
  **chips** de type + pastille de statut (ambre = court, bleu = incertain) sur les
  cartes de documents ; **accent violet** en perspective Manager ; jetons de design
  (rayons, ombres) appliqués aux boutons.
- v4.3.33 : correctif « Ouvrir les réglages » à l'ouverture — cause racine : le **mode Assistant
  (`body.eap410`, activé par défaut et mémorisé) masque la barre latérale et la barre du haut en CSS**,
  donc `switchTab('reglages')` ne changeait que des panneaux invisibles (aucun effet visible, aucun
  focus possible sur un champ caché). Désormais `gotoReglages433()` ouvre aussi la boîte de dialogue
  **#eap-settings410** (où vivent les réglages en mode Assistant) et met le focus sur la clé/PAT ;
  appliqué au bouton de la bannière, au guide 3 étapes, à la palette Ctrl+K (« Aller à Réglages »,
  « Aide & dépannage ») et au raccourci FAQ du hero.
- v4.3.34 : **GitHub Models retiré par GitHub le 30/07/2026** (changelog GitHub 2026-07-01 puis
  2026-07-30 : playground, catalogue, API d'inférence `models.github.ai` et BYOK supprimés pour
  tous les clients). Conséquences dans l'app : option « GitHub Models » désactivée avec la mention
  de la date ; en Auto, plus aucun relais vers GitHub (`ghOk` figé à false, `modelProvider427` ne
  renvoie plus « github », garde-fou 410 dans `ghFetch427`) ; **PAT = vérification de version
  uniquement** (`anyKeyConfigured427` ne compte plus le PAT ; bouton « Tester le token » interroge
  désormais `api.github.com/user` ; réglage 'github' ancien ramené sur Auto avec toast) ;
  bannière, guide, FAQ et messages d'erreur réécrits « clé API Gemini » ; guide
  `docs/creer-pat-github-models.md` réécrit (PAT = bouton 🔍 uniquement, Contents → Read-only
  suffit, plus besoin de la permission Models). **Piste supprimée** : tout le code et l'UI du
  fournisseur GitHub Models IA sont retirés (le PAT ne reste que pour le bouton 🔍).
  Le flyer A4 ne mentionnait déjà que Gemini.
- v4.3.35 : backlog robustesse/UX (tickets #18–#23, #25 ; **anonymisation exclue**) :
  - **#18** persistance auto du dossier importé dans IndexedDB (store `docs`, v2) + restauration
    à l'ouverture (toast) + bouton « Vider le dossier » (mémoire + IDB) ;
  - **#19** bouton « Diagnostiquer » (Réglages + palette) : rapport copiable en 1 clic — version,
    réseau/CORS (Gemini, api.github.com, CDN), worker pdf.js, stockage (estimate/persisté), IndexedDB,
    WebCrypto, WebGPU, localStorage, fournisseur, documents ;
  - **#20** si le traitement échoue (quota/pause/indisponible), bouton « brouillon hors-ligne » dans
    le message d'erreur + commande palette : rapport 100 % local construit depuis les documents
    (extraits bruts + repères + précisions), clairement étiqueté ;
  - **#21** coffre chiffré WebCrypto AES-GCM 256 (PBKDF2 120 000 it.) : export/import JSON de
    documents + réglages + historique entre postes — **les clés API ne sont jamais exportées**
    (export démo anonymisé volontairement non fait) ;
  - **#22** raccourcis globaux documentés : Ctrl+I indexer, Ctrl+E exporter, ? = FAQ, Échap = arrêter
    (Ctrl+Entrée et Ctrl+K existaient déjà) + import de **dossier entier** (`webkitdirectory`) avec
    récap avant import (nb, taille, formats ignorés, avertissement gros lot) ;
  - **#23 (a11y seule)** : focus `:focus-visible` global, lien d'évitement « Aller au contenu »,
    dialogues natifs stylés, aria sur les nouveaux contrôles, 2 entrées FAQ (persistance, raccourcis) ;
  - **#25** tests **E2E Playwright en CI** (`.github/workflows/e2e.yml` + `tests/e2e.spec.js` :
    chargement, version, bannière, palette, import txt + persistance IDB au rechargement, FAQ,
    diagnostic, brouillon hors-ligne). L'éclatement src/ + build reste à plus long terme (ticket #25).
  - **#24** branche `main` protégée (PR requise, check `CI / check-html` obligatoire, force-push
    interdit) via règle de protection GitHub.
- v4.3.36 : petit nettoyage d'interface après le retrait de GitHub Models — le tableau de bord
  quota (Réglages) n'affiche plus le PAT comme un « identifiant actif » IA : il indique
  « Clés API actives : N Gemini · + 1 token GitHub (uniquement pour la 🔍 vérification de
  version — aucun appel IA) », et une ligne « test token 🔍 (version) » au lieu de « github-pat »
  dans « Par modèle ». Le bloc PAT des réglages reste volontairement (bouton 🔍 uniquement).
- v4.3.37 : **suppression du bloc PAT de l'interface** (retours utilisateur) — plus de champ
  « Token GitHub », de bouton « Tester le token » ni de panneau associé dans les réglages
  (classique et Assistant). Le bouton 🔄 de vérification de version continue de fonctionner
  **sans UI** s'il existe déjà un token enregistré localement (`eap_gh_pat`, lu directement,
  jamais réécrit) ; sinon il renvoie vers le changelog. Tableau de bord quota : « Clés API actives :
  N Gemini » uniquement. Aucun appel IA vers GitHub (retiré le 30/07/2026).
- v4.3.38 : simplification d'utilisation (choix utilisateur) :
  - **Bouton « ✨ Préparer mon entretien en 1 clic »** sur l'accueil : indexe si besoin, lance
    « Tout analyser », puis affiche la carte des prochaines étapes ; si aucun document ou aucune
    clé, guide directement vers l'import ou les réglages ;
  - **Carte « 🧭 Prochaines étapes »** affichée en fin de lot (fiche A4, lettre d'avancement,
    simulation d'entretien, export — boutons 1 clic) + commande palette ;
  - **Assistant d'import « 📋 Pièces attendues pour l'EAP »** (onglet Dossier) : les 8 types
    usuels, cochés auto quand un document du type est chargé (compteur X/8), cochables à la main
    pour le papier (persisté), manquants en couleur d'alerte + commande palette.
- v4.3.39 : le reste des simplifications d'utilisation :
  - **Réglages en 2 niveaux** : clé Gemini + FAQ visibles par défaut ; case « ⚙️ Afficher tous les
    réglages » (persistée) pour déplier modèles, quota, outils, historique ; les panneaux internes
    (options modèle, santé Gemini, quota) restent repliés par défaut ;
  - **📤 « Tout exporter » en 1 clic** (barre du haut + palette) : télécharge Word (.doc) + HTML
    dossier complet (rapport + fiche A4 + visualisations) ; le PDF reste via 📄 PDF ;
  - **Barre de raccourcis permanente** en pied de page (Ctrl+K, Ctrl+Entrée, Ctrl+I, Ctrl+E, ?, Échap),
    masquée en écran ≤ 820 px ;
  - **🎬 Démo en 1 clic** (accueil + palette) : 3 documents FICTIFS chargés localement (CV, EP 2024,
    C01 2024) pour essayer structure/visualisations sans toucher à ses vrais fichiers.
- v4.3.40 : nouvel onglet **🎯 Évolution pro** (aussi en mode Assistant, 4e étape) :
  - **📄 CV** : bouton « ✨ Générer mon CV depuis mon dossier » — relevés factuels du dossier
    (expériences, formations, compétences, langues…) puis rédaction par Gemini, **modifiable** avant
    copie / téléchargement (.txt), enregistré dans l’historique ;
  - **✉️ Lettre de motivation ciblée** : coller l’annonce, puis « ✨ Analyser l’annonce et rédiger la lettre » —
    analyse des exigences de l’offre (« couvert » / « écart » avec preuves du dossier + points à creuser)
    puis lettre personnalisée modifiable, copiable / téléchargeable, enregistrée dans l’historique ;
  - 3 nouvelles commandes palette (aller à l’onglet, générer le CV, lettre depuis une annonce) ; aucun fait
    inventé (« à compléter » quand une info manque), envoi uniquement à Gemini avec anonymisation si activée.
- v4.3.41 : **boîte à outils « évolution pro »** dans l'onglet 🎯 (9 outils, résultat modifiable + copier/.txt + historique) :
  - 🔎 analyse de l'annonce (couvert/écart), 🪞 **évaluation du poste actuel via son annonce** (même si déjà pris :
    chaque mission initiale → couvert / partiellement / non couvert, avec preuves, bilan chiffré et suggestions),
  - 🎯 fiche poste cible (écart actuel ↔ visé : missions, GF/NR, mobilité, rémunération), 📚 plan de formation 12–24 mois,
  - 💬 préparation d'entretien ciblé (questions probables + réponses suggérées ; l'annonce est aussi injectée dans la
    simulation interactive « 🎤 Simuler un entretien » via `window.evo440SimContext`),
  - 💰 négociation salariale (scénarios, objections anticipées), 📣 pitch 30 s + LinkedIn,
  - 🤝 demande de lettre de recommandation (2 variantes), 🎓 bilan de compétences / VAE (mapping référentiel + preuves) ;
  - champs optionnels : fourchette visée, destinataire de la reco, diplôme/référentiel visé ; 2 commandes palette de plus.
- v4.3.42 : **correctif** — l’annonce transmise au simulateur d’entretien (`window.evo440SimContext`) est désormais
  relue **en direct** dans le champ « annonce » de l’onglet Évolution pro à chaque question : champ vidé = aucune
  annonce envoyée à Gemini, et plus besoin de recharger la page après un changement de dossier ou de poste
  (l’ancienne annonce ne pouvait plus partir avec le nouveau dossier).
- v4.3.43 : **audit de fiabilité** (rapport : `AUDIT-fiabilite-v4_3_42.md`) — correctifs F1 à F8 :
  - **F1** : hash SHA-256 avec **fallback FNV local** (`sha256Hex`) quand `crypto.subtle` est indisponible
    (contexte non sécurisé `http://IP-LAN`) : indexation, relevés d'analyse, cache OCR continuent de fonctionner
    + nouvelle entrée FAQ (ouvrir en `http://localhost` plutôt que par l'IP) ;
  - **F2** : `sigTimeout443` / `sigAny443` — fallbacks compatibles vieux navigateurs pour `AbortSignal.timeout/any`
    (4 appels corrigés : Gemini, check version GitHub, diagnostic) ;
  - **F3** : plafond de 80 messages dans le fil (le DOM ne grossit plus indéfiniment) ;
  - **F4** : gestionnaires globaux `error` / `unhandledrejection` (console `[EAP]`) ;
  - **F5/F8** : nouveau test E2E **mode Assistant ON (défaut)** : 4e onglet « Évolution pro » docké, bascule ON/OFF ;
  - **F6/F7** : messages PDF/Word/Excel plus explicites quand une bibliothèque CDN est encore en chargement.
- v5.0.0 **Assist’RH** (rebrand + vision 360°, « tout d’un coup ») :
  - produit renommé **Assist’RH** (fichier `AssistRH-v5_0_0.html` — orthographe corrigée en v5.1.1, le S manquait) : titre, accueil, exports, coffre (rétrocompatible), flyer ;
  - nouvel onglet d’accueil **🏠 Vue 360** (par défaut, aussi docké en mode Assistant) : carte d’identité pro (poste,
    employeur, GF/NR, ancienneté, rémunération — locale), 5 piliers en raccourcis, **échéances** avec compte à rebours
    + rappels navigateur opt-in, **passeport carrière PDF** (impression locale : identité + documents + historique + CV/lettre + échéances) ;
  - nouveaux types de documents : **fiche de poste, annonce, diplôme/certificat, lettre, autre** (+ détection auto) ;
  - onglet « Évolution pro » renommé **🚀 Mobilité & vitrine** ; 10e outil **🆚 comparer plusieurs annonces** (séparées par `---`) ;
  - 3 commandes palette de plus (CMDS432 → 35) : Vue 360, passeport, comparatif.
- v5.0.1 : mode **📊 auto-évaluation inspiré GPEC** (onglet Mobilité & vitrine) : **10 métiers** (intérêt /5) +
  **10 compétences transverses extraites de la fiche de poste actuelle** (bouton d’extraction JSON, niveaux requis 1–4),
  auto-évaluation persistée (1–4), **radar requis vs auto-évalué**, et **bilan GPEC** (tableau des écarts,
  points forts, top 3 métiers recommandés, plan d’action 6–12 mois, alertes écart ≥ 2) + commande palette (CMDS432 → 36).
- v5.1.0 (suggestions retenues 2/3/4/5/7/8) :
  - **📈 courbe de progression GF/NR** dans la Vue 360, extraite localement de l’historique RPC / C01 / CERNE (SVG, aucune donnée envoyée) ;
  - **🔔 échéances auto-détectées** dans les documents chargés (regex local : entretiens, renouvellements, visites…) pré-remplies dans « Mes échéances » ;
  - **📬 11e outil « Répondre à un e-mail RH »** : coller le mail → brouillon de réponse (2 variantes, appuyé sur le dossier, alerte prudence données sensibles) ;
  - **⚖️ comparatif multi-annonces pondéré** : critères + poids éditables (`critère | poids %`), scores par critère, total /100, classement, recommandation ;
  - **📸 snapshots du dossier** (IndexedDB, store `snapshots` v3) : snapshot auto avant chaque « Tout analyser » + manuel, liste/restauration/suppression, 10 max ;
  - **📋 brief carrière 1 page** (Vue 360 + palette) : poste, progression, écarts GPEC, échéances, derniers rapports, 3 prochains pas — modifiable, exportable, repris dans le **passeport carrière** ;
  - palette → 38 commandes.
- v5.1.1 (correctif) : **les analyses par chapitre ne sont plus jetées quand la réponse atteint la limite de longueur** (avant : « À reprendre · … · La réponse a été interrompue avant la fin. » à la plupart des chapitres, le texte affiché disparaissait) ;
  - plafond de sortie relevé **8000 → 16000 tokens** par requête de chapitre ;
  - si la réponse est tronquée (`MAX_TOKENS`), elle est **automatiquement continuée** (jusqu’à 3 passes au total, la suite est demandée dans la conversation avec le texte partiel) au lieu de repartir à zéro ;
  - si le chapitre reste incomplet malgré tout, le **texte partiel est conservé** et affiché sous la note « À reprendre » (il n’est plus effacé) ;
  - FAQ mise à jour ( « Rapport partiel / analyse interrompue » ) ;
  - **nom de fichier corrigé : `AssistRH-*.html`** (le S manquait dans `AssitRH-*`) — les anciens noms restent reconnus par les tests (rétrocompatibilité).
- v5.2.0 **« interface simplifiée »** (toutes les pistes proposées) :
  - **carte « Par où commencer ? »** fixe en haut de l’accueil : 3 étapes cliquables (clé API / démo fictive → déposer les documents → « Tout analyser »), cochées au fur et à mesure, message « ✅ tout est prêt » en fin de parcours ;
  - **bascule « ⚙ Options avancées »** (sidebar, persistée `eap_adv520`) : par défaut, seules les sections essentielles sont visibles (identité, piliers, échéances, CV/lettre/boîte à outils, clé API + export) ; les sections secondaires (snapshots, brief, passeport, progression, FAQ, outils coffre/diagnostic, GPEC, dashboard, indexation avancée, programmation horaire…) sont masquées jusqu’à activation — le raccourci `?` et le bouton « Aide » activent automatiquement le mode avancé ;
  - **boîte à outils : 3 favoris visibles** (analyser l’annonce, préparer un entretien, fiche poste cible) + **8 autres outils dans un dépliant** ; champs optionnels (négociation, reco, VAE) et textareas annexes (multi-annonces, critères, e-mail RH) repliés dans des `<details>` ;
  - **onglets renommés** : « Vue 360 » → **Accueil**, « Analyses » → **Préparer mon entretien**, « Mobilité & vitrine » → **Ma carrière** (+ libellés palette/dock/passeport) ; captions ajoutées sous les titres de section ;
  - **boîte de bienvenue enrichie** : « 🎭 Essayer la démo (données fictives) », « 🗝 Renseigner ma clé API Gemini », « 🗂 Voir les onglets (mode classique) » vs « 🤖 Continuer en mode guidé (Assistant) » ;
  - **« ? » d’aide contextuel** sur chaque titre de section (infobulle au survol) ;
  - E2E : nouveau test v5.2.0 (17 tests au total) ;
  - **dernier cas avant merge** : si Gemini renvoie une erreur (ex. 503) pendant un chapitre ou sa reprise, le **texte partiel déjà affiché n’est plus effacé** — il reste lisible sous la note « À reprendre · … · Échec de l’appel : … » et le chapitre est enregistré dans les écarts, donc relançable via « ↻ Reprendre les analyses interrompues » (test E2E n°18 avec stub 503).
- v5.2.1 (préparation dépôt public) : licence **CC BY-NC-SA 4.0** ajoutée (`LICENSE`) ; **plus aucun nom d’employeur en dur dans le code** (plage M3E générique, plus de référence interne « Pers. 946 ») ; FAQ « dépôt privé » → « dépôt public » + nouvelle FAQ « Utilisation au travail / employeur & RGPD » ; ajout de `index.html` (redirection GitHub Pages), `PRIVACY.md` (RGPD), `SECURITY.md` ; README : sections Pages / RGPD / employeur ; audit historique git : aucun secret/token (31 commits scannés).
- v5.2.2 : **mode discret** (minimisation des données sur le poste : rien de persisté, effacé à la fermeture, « Mémoriser » désactivé) + **panneau Consentements** (autorisation employeur + consentements collègues, journal local, partage via export démo anonymisé) ; FAQ employeur mise à jour ; `PRIVACY.md` §8 ; test E2E n°19.
- v5.2.3 (correctif affichage) : 15 échappements cassés `\U0001Fxxx` (U majuscule, affiché « U0001F680 » au lieu de l’emoji) remplacés par les vrais emoji — palette Ctrl+K, onglets du dock Assistant, toasts, carte « prochaines étapes » ; libellé du dock Assistant aligné sur « 🚀 Ma carrière » ; assertion E2E anti-régression (aucun « U0001F » dans la palette).
- v5.2.4 (correctif) : le bouton **Trajectoire** (et « ◈ Visualisations ») avait aucun effet en mode essentiel — `#visualdashboard` avait hérité de la classe `adv520` en v5.2.0 et restait `display:none` ; classe retirée (le panneau est déjà `hidden` par défaut) et le bouton Trajectoire ouvre le dashboard **directement en vue « Temporal Nexus »** ; test E2E n°20.
- v5.2.5 (audit global) : **cohérence mode essentiel** — tout clic (palette, piliers, réglages) dans une zone avancée masquée active automatiquement le mode avancé, `gotoReglages433` aussi, et le dépliant « 8 autres outils » reste visible (déjà replié) ; libellés harmonisés (« 🚀 Aller à Ma carrière », hint « Accueil ») ; flyer corrigé (onglets actuels, Accueil par défaut) ; `PRIVACY.md` §4 documente aussi l’appel Google Fonts ; test E2E n°21 (palette « Brief carrière » en mode essentiel → section visible).
- v5.3.0 (performance) : **pause anti-quota adaptative** (0 s tant qu’aucun 429/503 récent, valeur du réglage sinon — exposée via `pauseEffective530()`) ; **indexation en 2 lots parallèles** ; **OCR parallèle** (pool de 2–3 workers Tesseract, ordre des pages conservé, cache OCR inchangé) ; **lecture PDF texte en lots de 4 pages** ; debounce des visualisations 150→400 ms ; **cache du rendu markdown** (cap 200) ; test E2E n°22 (pause adaptative).
- v5.3.1 (avant démo) : la commande Ctrl+K « Brief carrière » devient **« Ouvrir le brief carrière »** — ouvre la section même en mode essentiel **sans aucune requête** ; génération distincte via le bouton « ✨ Générer avec Gemini (1 page) » ; test E2E n°23 (vraie palette Ctrl+K, doc fictif, API simulée : 0 requête à l’ouverture, génération au clic) ; `PRIVACY.md` §4 réécrite : téléchargements de ressources (police, libs, tesseract, web-llm) vs envois de contenu (Gemini uniquement), promesse « 100 % sans CDN » conditionnée au test réseau bloqué.
- v5.5.0 (en cours) : **accueil simplifié** — 4 grandes entrées selon la perspective (Salarié : Mon dossier professionnel / Préparer mon entretien annuel / Ma carrière / Ma mobilité ; Manager : Dossier du collaborateur / Préparer son entretien annuel / Son parcours / Accompagnement et développement), badge de perspective avec bascule Salarié/Manager (couleurs conservées), **action principale contextuelle** (Constituer le dossier → Préparer l'entretien → Reprendre l'analyse → Consulter les résultats) + état du dossier (nb documents, chapitres prêts) + accès à l'historique ; texte d’intro + sections secondaires (guide, identité, piliers, échéances, snapshots, brief, progression, passeport) masquées derrière « Options avancées » (`adv520`) ; aucune requête Gemini à la navigation ; aucune fonctionnalité supprimée, moteur/prompts/cache inchangés ; tests E2E n°37 (perspective salarié) et n°38 (manager), captures avant/après. Empilée sur PR #55 (v5.4.4, qui embarque #54).
- v5.5.1 (en cours) : **navigation simplifiée et fluidité** — hero à 6 états explicites (dossier vide / prêt / analyse en cours / interrompue / terminée / **obsolète**) actualisé **automatiquement** après import, suppression, changement de perspective, lancement, arrêt, fin d'analyse et modification du dossier (vérifié en E2E sans appel manuel à renderHero550) ; CTA désactivé pendant une analyse (**anti double lancement**) ; CTA « Lancer l'analyse » en 1 clic depuis l'accueil ; **5 espaces** (Accueil, Dossier, Entretien, Carrière, Réglages) avec libellés adaptés à la perspective (Mon entretien / Son entretien, Ma carrière / Son parcours…) ; raccourcis clavier **1-5** + **h** + bouton 🏠 accueil depuis chaque espace ; cartes d'accueil métier par perspective (salarié : dossier, bilan & réalisations, fiche A4, mobilité & candidatures ; manager : dossier du collaborateur, bilan/objectifs/compétences, accompagnement & développement, parcours NEXUS) avec **scroll automatique** sur la section visée (cartes + palette Ctrl+K, ex. commande « Fiche A4 ») ; saisies préservées entre onglets ; hero non reconstruit si inchangé ; **zéro requête Gemini à la navigation vérifié par interception réseau** (en plus du compteur) ; mesures E2E des clics par parcours et du temps de navigation entre écrans (< 200 ms) ; captures 2 perspectives × 2 modes × 3 résolutions (1920×1080, 1366×768, 390×844). Aucune perte fonctionnelle, aucun changement des prompts/moteur/cache, aucune dépendance, aucun appel IA automatique. Tests E2E n°38 (salarié : états auto, anti-double-lancement, obsolète, raccourcis, interception réseau), n°39 (manager), n°40 (mesures de navigation), spec mesures (clics avant/après) ; branche depuis la PR #57 (v5.5.0).
- v5.5.2 (en cours) : **trois modes d'analyse** — Express / Standard (**défaut**) / Approfondi — sélecteur sur l'accueil (3 cartes : objectif, livrables, charge relative ●○○, nb chapitres applicables) et dans l'espace Entretien ; changement de mode **sans aucun appel Gemini** ; le CTA de l'accueil lance le mode choisi ; correspondance mode↔chapitres existants (salarié : Express [0,7], Standard [0,1,2,3,7], Approfondi = tous applicables ; manager : Express [0,4,7], Standard [0,1,2,3,4,7]) ; **réutilisation intelligente** : un lot de même signature est toujours repris — montée en profondeur Express→Standard→Approfondi sans régénération, fiche A4 jamais régénérée, modifications manuelles de la fiche préservées, résultats Approfondi conservés en revenant à Express, jamais d'Express présenté comme Approfondi terminé ; mode + périmètre affichés dans les résultats, l'historique et les exports PDF/Word ; **correctifs d'audit** : les rapports d'autres dossiers ne sont plus pris pour des résultats obsolètes du dossier courant (détection par chevauchement de noms via `assistrh_ana551`), validation du lot par **ids de chapitres complétés** (pas seulement le compte), distinction dossier modifié / nouveau dossier / changement de perspective, raccourcis 1-5/h **désactivables** (`#kswitch551`) et neutralisés quand une fenêtre modale est ouverte, contrastes **WCAG AA** vérifiés en E2E pour les 2 perspectives ; **benchmark** dédié sur le dossier 10 PDF fictifs (BENCH552 : appels indexation/rédaction/total, délai fiche A4 et résultat final, réutilisation du cache, montée en profondeur vs Approfondi direct — durées simulées en CI, non représentatives de Gemini) ; tests E2E n°41 (sélecteur, 0 appel au changement de mode, persistance, raccourcis, contrastes), n°42/42b (parcours complets 2 perspectives, périmètres, incrémentalité), n°43 (fiche éditée conservée, arrêt/reprise/rechargement par mode, mode dans le fil et l'historique), n°44 (audit : obsolète vs nouveau dossier vs perspective) + spec bench ; branche depuis la PR #59 (v5.5.1). **Moteur** : `runAll` prend ses étapes via `stepsForMode551()` et réutilise toujours le lot de même signature (signature inchangée `[rôle, signature dossier]` — le mode n'en fait pas partie, il est stocké dans le lot `batch.mode`) ; aucun changement de parallélisme, aucun appel IA automatique, aucune nouvelle dépendance.
- v5.5.3 (en cours) : **résultats progressifs et rapidité perçue** — zone de résultats unique dans l'onglet Entretien (`#sec-progress553`) affichée dès le lancement : mode, perspective, état, progression réelle (n/total validés) et livrables attendus ; par chapitre : ✔ Validé / ✍ Rédaction en cours / ⚠ À vérifier / à reprendre / … En attente (+ « hors périmètre » quand le lot contient plus que le mode) ; un chapitre validé est consultable immédiatement (clic sur la ligne → chapitre dans le fil), sans attendre la fin du lot, sans auto-scroll ni perte de position de lecture ; **fiche A4 = premier livrable** : générée automatiquement dans le lancement explicite du mode qui la prévoit (réutilisée si un brouillon valide existe — 0 appel, jamais régénérée, jamais écrasée silencieusement ; bouton « Générer la fiche A4 » indépendant conservé ; jamais déclenchée à la navigation) ; **exports partiels** PDF/Word des chapitres validés avec bandeau « RAPPORT PARTIEL » (mode demandé, perspective, date de génération, chapitres inclus/manquants, « ce document n'est pas le rapport final »), **0 appel IA** à l'export, bandeau absent quand le lot est complet ; **arrêt / reprise / rechargement / 429 / 503** : chapitres validés + fiche conservés, chapitres restants marqués « à reprendre » dans le lot (`batch.incomplete`), message métier « Analyses interrompues : x/y », reprise sans régénération (vérifié : Approfondi→Express→run→Approfondi = 0 chapitre régénéré, résultats approfondis jamais écrasés par un run Express) ; un arrêt demandé pendant la génération de la fiche est respecté. **Correctifs d'audit v5.5.2** : comptes de chapitres **indépendants par carte** de mode (2 perspectives × compositions documentaires, ex. +CV → Approfondi 8 chapitres ; le sélecteur se re-rend aussi au changement de perspective) ; `batch.completed` conserve **tous** les ids validés quel que soit le mode (progression du mode = intersection) ; « terminé » exige la **validité effective de chaque chapitre requis** (DOM ou historique label+signature), jamais la seule signature d'historique ; **contexte figé au lancement** (`batch.ctx` = mode/rôle/signature, utilisé dans le fil, la progression et les exports) et **changement de mode bloqué pendant une analyse** (toast explicite) ; `suggestNexus(true)` déclenché **uniquement si « Trajectoire » est dans le périmètre** du mode (Approfondi) et dédupliqué — 0 appel NEXUS en Express/Standard, 0 appel modèle/fiche/chapitre lors d'une simple consultation (vérifié compteur + interception réseau) ; identification des dossiers par **empreintes de contenu** (`assistrh_ana551` : `sig` = hash de la signature, `fp` = empreintes des documents, rétention ≤ 10 dossiers/rôle, purgé par « Effacer de cet appareil ») — deux dossiers aux **noms de fichiers identiques mais contenus différents** = « nouveau dossier », jamais « obsolètes » ; un chapitre en échec est toujours repassé dans `batch.incomplete` (« à reprendre »). **Benchmark complété** (BENCH553, même dossier de 10 PDF fictifs 2016–2025, 2 perspectives : Express/Standard/Approfondi lancés indépendamment sans cache, les 3 modes avec cache d'indexation, Express→Standard→Approfondi, Approfondi→Express→Approfondi ; **tous** les appels IA comptés (vérification modèle, index, évidence, fiche A4, rédaction, NEXUS, autres), coûts incrémentaux vs cumulés, clic→fiche / clic→1er chapitre validé / clic→rapport complet, attente quota, chapitres réutilisés, appels pendant une simple consultation = 0 ; **durées simulées en CI, non représentatives de Gemini en production**). Tests E2E n°45–54 (10 nouveaux) + spec `e2e-bench553` (5 scénarios × 2 perspectives) + captures progressives 2 perspectives (`e2e-shots`) ; branche depuis la PR #61 (v5.5.2). Contraintes respectées : aucune perte fonctionnelle, aucune dépendance, fichier HTML autonome, aucun appel IA sans action explicite, parallélisme inchangé, pas de refonte du cache/indexation (prévue v5.6.0), citations/confidentialité/isolation des dossiers préservées.
- v5.6.0 : **cache et indexation incrémentale** — cartographie des caches avant/après : `docs/cache-map-560.md`. **L1 extraction** : tout texte extrait de PDF (natif ou OCR) persisté par hash d'octets (avant : OCR seul) → réimport/rechargement sans re-parse. **L2 indexation** : clés v2 par **empreinte de contenu** (nom exclu) pour l'index documentaire (`docKey` v2 + repli lecture clé v1, migration non destructive, réécriture v2) et les relevés factuels (policy `eap-common-evidence-v2` + repli v1) ; signature dossier v2 en empreintes de contenu mémoïsée → renommage/ordre n'invalident plus les analyses. **Doublons** : un import dont l'empreinte de contenu est déjà présente est ignoré (compteur affiché). **Robustesse** : connexion IDB mémoïsée, skip mémoire d'abord, `dbPut` protégé par extrait (compteur « écritures cache refusées »), cache corrompu retraité sans casse, reprise après interruption/rechargement = seuls les extraits manquants (mesuré 26/26), **bug corrigé** : `indexNote` référençait une variable globale `signal` inexistante — le bouton « Indexer » échouait (ReferenceError) → `ctrl?.signal`. **Correctifs d'audit v5.5.3** : validation de chapitre **unifiée** (`chapterValidCore551` — jamais le seul id de `batch.completed` ; accueil/progression/reprise/exports), exports Word/HTML **scopés strictement dossier+perspective** (`threadMsgsScoped560`, test de fuite de contenu), mode affiché = **contexte figé** du lot pendant l'analyse + sélecteur `#modesel551` verrouillé, fiche A4 valide = **≥ 3 champs** non vides (brouillon édité jamais écrasé), **anti double lancement dès le début y compris pendant la fiche A4** (`runStarting560`, test : 3 lancements → 1 fiche + 1 lot), effacement = purge aussi des **caches mémoire** (docKeyMemo, evidenceMemory, MD_CACHE). **Indicateurs** (options avancées, `#sec-cache560`) : documents sélectionnés/indexés/à indexer, taux de réutilisation L2, dernière exécution (import/OCR/indexation/appels IA/réutilisations/rédaction/attente quota), stockage navigateur — 100 % local, aucune clé API. **Benchmark** (BENCH560, 10 PDF fictifs 2016–2025, API simulée, réseau IA bloqué et comptabilisé = 0 : A 10 parse/10 appels index ; B rechargement → **0 index** (10 réutilisés) ; C fermeture/réouverture navigateur (profil persistant) → **0 index, 0 parse** ; D ajout 11e PDF → **1** ; E modification 1 PDF → **1** ; F suppression → 0 ; G renommage inchangé → **0** ; H doublon → **ignoré** ; I changement de perspective → 0 index, relevés communs réutilisés (0 appel évidence), chapitres L3 séparés ; J changement de mode → 0 index, delta chapitres seulement (+3/5) ; K 2 collaborateurs, mêmes noms de fichiers → empreintes/clés différentes, dossier B réindexé (10), aucune contamination. Robustesse testée : cache corrompu (1 retraité, réparé), migration v1→v2 (0 appel), `dbPut` en échec (indexation continue + « 3 écriture(s) refusée(s) »), interruption mid-index + rechargement → reprise = 26 extraits manquants seulement. Aucune donnée RH réelle ; **durées simulées en CI, non représentatives de Gemini** (les nombres d'appels évités sont réels). Parallélisme inchangé, prompts inchangés, aucune dépendance, fichier HTML autonome, aucun appel IA sans action explicite, citations/confidentialité/isolation des dossiers préservées. Tests E2E n°55–64 (`tests/e2e-560.spec.js`, 10 tests : scénarios A–K, robustesse du cache, audits, export PDF partiel réel, effacement, indicateurs) ; branche depuis main v5.5.3 (#62).
- v5.6.1 : **optimisation des requêtes Gemini** (prompts et parallélisme inchangés) — **cache local de la liste des modèles** (`eap_models561`, TTL 1 h, empreinte des clés — jamais les clés en clair ; bouton ↻ et changement de clé = chargement en direct, purge au changement de clés) : **0 appel `GET /models`** au rechargement/réouverture dans l'heure ; **cache L3 de la fiche A4** (`eap-fiche-v1-<empreinte>`, IndexedDB, clé = perspective + empreinte de contenu du dossier) : relance sans brouillon = fiche restaurée avec **0 appel** (test : brouillon vidé → 0 appel, 5 champs restaurés), dossier modifié = 1 appel, bouton manuel « Proposer la fiche avec Gemini » toujours en direct, brouillon édité manuellement jamais écrasé, entrées purgées avec « Effacer de cet appareil » (test IDB) ; indicateurs v5.6.1 dans `#sec-cache560` (réutilisations cache modèles / restaurations fiche L3, 100 % local). Aucune dépendance, aucun appel IA automatique, fichier autonome. Tests E2E n°65–69 (`tests/e2e-561.spec.js`) + benchmark `tests/e2e-bench561.spec.js` (BENCH561 B/C : 0 index, 0 re-parse, 0 chapitre, 0 fiche, 1 seul chargement direct de la liste des modèles par profil).
- v5.7.0 : **mode IA 100 % local (WebLLM/WebGPU) renforcé — alternative à Gemini** pour la **résilience** (plus de dépendance réseau/quota Google une fois les poids en cache) et l'**usage interne** (IA cloud proscrite) — **WebLLM dans le navigateur, zéro installation, zéro serveur, aucune donnée ne quitte le poste** : bundle ESM vendangé `lib/web-llm-0.2.79.mjs` via `tools/fetch-libs.sh` (chargé **localement d'abord**, CDN jsdelivr sinon — sonde HEAD au démarrage) ; **miroir de poids interne** (champ « Miroir de poids », persisté localement, jamais de clé — remplace l'hôte `huggingface.co` dans le catalogue de modèles, pour un intranet sans Internet) ; poids mis en cache IndexedDB (`useIndexedDBCache`) → **fonctionne hors-ligne ensuite** ; message explicite si WebGPU absent (Chrome/Edge récents) ; note UI mise à jour. `file://` : les modules ESM locaux sont bloqués par CORS → servir via `python -m http.server` (documenté). Aucune donnée envoyée ailleurs qu'au modèle local ; Gemini reste le fournisseur par défaut en usage personnel. Tests E2E n°70–74 (`tests/e2e-570.spec.js` : UI, ordre lib/→CDN, mapping miroir pur + persistance, appConfig cache, docs).
- v5.7.1 : **fiabilisation du mode local et de la confidentialité** — mode « hors ligne strict » (garde réseau fetch/XHR/beacon : toute requête externe bloquée et comptée ; 0 appel Gemini même avec une clé mémorisée, même au catalogue des modèles ; aucun basculement automatique vers le cloud) ; sélecteur de fournisseur IA **visible et persistant** (v5.7.0 le forçait caché sur Gemini) ; masquage activé par défaut et persisté (cohérent avec la FAQ) ; **indexation 100 % locale en mode WebLLM sans clé Gemini** (avant : appel cloud silencieux) ; lecture C01 = Gemini uniquement, **avertissement rouge + case de confirmation obligatoire** avant envoi du PDF intégral/des images (non masqués) ; OCR 100 % local via `lib/ocr/` (tesseract.js + worker + cœurs wasm + fra, `tools/fetch-libs.sh`) ; **police Google Fonts supprimée** (plus d’appel externe au démarrage) ; pas de `loadModels` au démarrage en mode local ; diagnostic « État hors ligne » (`offlineDiag571`/`offlineVerdict571` : WebGPU, lib/, modèle en cache — « HORS LIGNE OPÉRATIONNEL » affiché uniquement si tous les prérequis sont réunis) ; textes corrigés (README, `index.html`, `PRIVACY.md`, flyer HTML+PDF, FAQ, bandeaux) : stockage local vs transmissions Gemini (contenu documentaire, PDF/images C01), clé API (session par défaut, « Mémoriser » opt-in localStorage, jamais exportée), masquage e-mails/téléphones/matricules ≠ anonymisation complète, conditions officielles [ai.google.dev/gemini-api/terms](https://ai.google.dev/gemini-api/terms) (France/EEE : même le palier gratuit hors entraînement/relecture du contenu ; hors EEE : palier gratuit = contenus utilisables + relecture humaine ; payant = DPA) — **aucune conformité RGPD revendiquée**, politique SI/RSSI/DPO employeur rappelée ; deux méthodes de démarrage documentées (double-clic `file://` avec limites, vs `python -m http.server 8000 --bind 127.0.0.1` → `http://localhost:8000/`) ; bilan des anomalies + matrice fonctionnalités/mode + limitations résiduelles : `docs/audit-v571.md` ; tests E2E `tests/e2e-571.spec.js` (file://, localhost, strict, C01, verdict hors ligne, indexation locale) — suite complète locale verte ; docs `tests/e2e-docs.spec.js` rendue indépendante de la version. Aucune donnée RH réelle, aucune nouvelle dépendance, licence inchangée.
- v6.1.2 : **NVIDIA NIM appelable depuis le navigateur via relais CORS local** `tools/nvidia-relay.py` (127.0.0.1 uniquement, preflight OPTIONS géré, Authorization forwardé, aucun contenu journalisé — testé E2E n°164 ; jamais de proxy CORS tiers) + **indice « nvidia-relay.py / 127.0.0.1:8787 » dans le journal sur erreur réseau en mode NVIDIA** (l’API NVIDIA ne renvoie pas d’en-têtes CORS : appel direct navigateur impossible) + **libellés UI 100 % dynamiques selon le fournisseur actif** (bannière, boutons, index, KPI, « Ce que Google voit » masqué hors Gemini, option Auto du sélecteur de mode) + FAQ/PRIVACY/flyer ; tests E2E n°161–164.
- v6.1.1 : **GPEC & compétences** — référentiel interne éditable 10+10 (fictif, non officiel, ids stables, JSON import/export), évaluations historisées par campagne (dossier × perspective), migration manuelle des données legacy, radar 4 séries + vues transverse/métier (0 = non renseigné exclu), lien SMART explicite (cases à cocher, 0 appel IA au changement, IA sans niveau de maîtrise), schéma v1.2.0 + migration non destructive, contre-audit Phase 1 (minimisation avant envoi IA : lignes sensibles exclues, identifiants masqués, prévisualisation ; `eap_gen610` isolé dossier × perspective ; `objSave600` robuste ; purge `assitrh_*` corrigée) ; data-map famille F11 (D83+) + tests E2E n°144–160.
- v6.1.0 : **générateur intelligent de propositions SMART** — 1 appel IA (`propositions610`) validé localement, 4 stratégies + variantes d’ambition, cache `paramsHash` (0 appel IA à la navigation), cartes conserver/écarter non destructives, paramètres persistés `eap_gen610`, libellés Salarié/Manager, schéma v1.1.0 + migration non destructive, 40 correctifs d’audit v6.0.0 (contexte exhaustif sans troncature silencieuse, vérification des sources, snapshot figé, fusion non destructive, strict+local, effacements journalisés), hors ligne strict = IA locale autorisée ; docs `docs/objectifs-smart/` (corrections-audit-v610.md, strategies.md, benchmark-v610.md, captures) + data-map D67–D70 + tests E2E `tests/e2e-610.spec.js` n°132–143.
- v6.0.0 : **socle de données Objectifs & Indicateurs SMART** (couche données uniquement) — schéma versionné v1.0.0 (`docs/objectifs-smart/schema-v1.0.0.json`) : objectifs historiques (id, année d’entretien ≠ exercice évalué selon RPC, indicateurs 6 types × 5 sens, résultat, appréciations, statut, sources/citations, `missing[]`, fiabilité), analyse historique (récurrents, reconduits, évolutions, contradictions, sans résultat ≠ échec), propositions futures distinctes (origine ia/utilisateur, `engagement=false` forcé si IA, justifications documentaires, critères SMART individuels A/R=`inconnu`) ; extraction `extraireObjectifs600()` = 1 appel IA explicite (job `objectifs600`) depuis les documents déjà parsés, 0 appel à la navigation, tous fournisseurs + hors ligne strict ; stockage `eap_objectifs600[sigHash][employee|manager]` (séparation dossier × perspective, purgé par « Tout effacer », jamais exporté dans le coffre) ; livrables `docs/objectifs-smart/` (schéma, dictionnaire, mapping, audit, limites, fixture fictif) + data-map famille F9 (D59–D66) + tests E2E `tests/e2e-600.spec.js` n°123–131.
- v5.9.6 : **endpoint OpenAI-compatible personnalisé** (option « custom » du sélecteur de fournisseur : base URL + modèle par défaut + pré-réglages Groq/OpenRouter/Cloudflare/OVHcloud/Scaleway/Cerebras/NVIDIA, persistance localStorage hors secrets) — généralise le client OAI de la v5.9.5 (`provBase595`/`provDefaultModel595`), liste des modèles `GET /v1/models` et chat `POST /v1/chat/completions` vers la base choisie, empreinte de cache par base+modèle, avertissement confidentialité US vs UE, FAQ + PRIVACY.md ; tests E2E `tests/e2e-596.spec.js` n°118–122.
- v5.9.5 : **fournisseur NVIDIA NIM (build.nvidia.com) en option** (sélecteur de fournisseur, clé `nvapi-…`, ~40 req/min en essai gratuit sans carte bancaire ; conversion automatique des requêtes au format OpenAI-compatible `chat/completions`, liste des modèles `/v1/models`, sonde, cache 1 h par fournisseur) — **avertissement de journalisation** (version d’essai : entrées + sorties journalisées par NVIDIA → jamais de vraies données RH, tests fictifs uniquement), masquage appliqué à tout fournisseur en ligne, C01/bandeaux/FAQ libellés selon le fournisseur, hors ligne strict bloque aussi NVIDIA ; doc (README/PRIVACY/flyer) + `docs/data-map` régénéré ; tests E2E `tests/e2e-595.spec.js` (n°112–117).
- v5.9.4 : **Réglages épurés, défaut adapté au portail** — champ « Mot de passe des PDF protégés » supprimé (UI Réglages, FAQ, persistance session/localStorage ; sur un PDF protégé, seul le mot de passe vide est tenté puis message explicite « non pris en charge ») ; case RPC « Pour ce dossier, l’entretien d’une année porte sur l’exercice précédent » **cochée par défaut** pour tout nouveau dossier (`rpc !== false` ; un `false` explicite est persisté et respecté, idem au chargement d’un profil) ; tests E2E `tests/e2e-594.spec.js` (n°109–111).
- v5.9.3 : **lancement sur l’Accueil + « Tout effacer » global** — au boot, l’onglet actif est toujours « Accueil » (la mémo `eap_tab_v1` reste pour la session) ; nouveau bouton « 🗑 Tout effacer (cet appareil) » dans Réglages → Outils & confidentialité : double confirmation, purge des clés localStorage de l’app (brouillons/fiche A4 compris) et des bases IndexedDB de l’app (connexions fermées d’abord), clés étrangères conservées, puis rechargement à zéro ; à noter : une simple relance conserve volontairement le dossier en cours (reprise), la fiche A4 brouillon n’est restaurée que pour le même dossier (clé = empreinte du dossier) ; tests E2E `tests/e2e-593.spec.js` (n°107–108).
- v5.9.2 : **correctif mode Assistant** — l’écran « 🏠 Accueil » docké était inséré avant la barre `.eap-tabs410`, ce qui poussait le menu « Accueil / Documents / Analyse / Résultats / 🚀 Ma carrière » **en bas de la page** ; il est désormais inséré après la barre (menu toujours en haut) ; test E2E `tests/e2e-592.spec.js` (n°106).
- v5.9.1 : **mode IA locale : aucun message « Gemini » parasite** — lecture C01 du PDF intégral non tentée en local (note calme « rien ne quitte le poste » au lieu de l’erreur rouge « Renseigne ta clé API Gemini… ») ; bandeau « Clé API Gemini absente » masqué en local/strict ; titre d’activité « L’IA locale (modèle) travaille sur tes documents » ; KPI « IA locale (WebGPU) » ; indexation auto OK sans clé en local ; tests E2E `tests/e2e-591.spec.js` (n°102–105).
- v5.9.0 : **robustesse relevé commun + pré-test WebGPU + nettoyage** — lots d’indexation du relevé 8→4 segments (40 000 car.), si la réponse est tronquée (`MAX_TOKENS`) le lot est scindé en 2 et réessayé (profondeur ≤ 3) avec une note explicite ; pré-test WebGPU (`webgpuPreflight590`) avant « Charger le modèle » : échoue en ~2 s sans télécharger les poids si le pilote rejette les shaders ; code mort supprimé (`#quickanalyse`/`#quickstop`) ; clés factices des tests construites par concaténation (plus d’alerte secret-scanning) ; `docs/architecture.md` + `CONTRIBUTING.md` ; actions CI épinglées par SHA ; tests E2E `tests/e2e-590.spec.js`.
- v5.8.4 : **correctif doublon Salarié/Manager** en mode Assistant (body.eap410) sur l’écran Accueil docké : `.hero550-switch` masqué (la perspective se règle dans l’en-tête 410) ; en mode classique rien ne change ; tests E2E `tests/e2e-584.spec.js` (n°95–97).
- v5.8.3 : **menu d’onglets sticky** dans la barre latérale — sur l’accueil (panneau long), `switchTab` scrollait le panneau et le menu disparaissait au-dessus de la zone visible ; désormais l’en-tête (marque + onglets) reste toujours affiché en haut, même après scroll ; tests E2E `tests/e2e-583.spec.js` (n°92–94).
- v5.8.2 : **diagnostic IA locale (WebGPU)** — si le chargement du modèle local échoue avec « Invalid ShaderModule » (shaders rejetés par le pilote, fréquent sur AMD GCN/Polaris ancien), le message sous « Charger le modèle » l’explique et oriente vers Gemini en ligne ; avertissement préventif sur la ligne « Carte détectée » pour les architectures connues (gcn-4, RX 4xx/5xx, Haswell/Broadwell) ; nouvelle entrée FAQ ; tests E2E `tests/e2e-582.spec.js` (n°89–91).
- v5.8.1 : **bouton « ■ Arrêter » restauré pendant toute l’analyse** — la barre de progression (`#prog`) s’affiche dés le début de « Tout analyser », y compris pendant la fiche A4, le relevé commun (lots de segments) et l’indexation des documents (auparavant visible seulement pendant les chapitres) ; elle affiche l’avancement en direct et le clic interrompt proprement (`aborted`/`indexAbort`) ; aucun changement de moteur, prompts ou caches ; tests E2E `tests/e2e-581.spec.js` (n°86–88).
- v5.8.0 : **trois modes de lancement** proposés à chaque ouverture (page d'accueil, mémoïsés `eap_launch_mode580`) — **Normal** (interface complète), **Assisté** (guide pas à pas visible + FAQ ouverte), **Ultra simple** (accueil réduit à 3 gros boutons : importer / lancer l'analyse / voir mes rapports, zones avancées masquées, bouton « ⚙ Mode » pour changer) ; rappel des fonctionnalités clefs sous les boutons ; persistance + restauration au lancement (ultra → retour forcé sur l'accueil) ; aucun changement de moteur/prompts/caches, aucune dépendance ; tests E2E `tests/e2e-580.spec.js` (n°82–85) ; docs (README, index.html, flyer) à jour.
- v5.4.4 (en cours, mesures) : test E2E n°36 — **10 PDF fictifs** (2016–2025), délai jusqu'à la **fiche A4** (`fiche.firstMs`) puis jusqu'au **rapport complet**, 1er passage vs **relance avec cache** après rechargement, avec séparation **indexation / rédaction / attente API (waitMs)** ; parallélisme `par531` volontairement OFF (mesure avant toute évolution) ; Gemini simulé en CI (durées non représentatives de la production) ; aucune trace de nom de document dans les mesures. Empilée sur la PR #54 (v5.4.3).
- v5.4.3 (en cours) : « Effacer de cet appareil » fiabilisé **dossier ouvert** — l'identifiant du dossier est mémorisé ET relu-vérifié **avant** toute suppression (gardé jusqu'à confirmation complète des suppressions ; si l'enregistrement échoue, l'effacement n'est pas entamé et l'erreur s'affiche) ; test E2E n°35 (dossier fictif ouvert, pannes brouillon/historique/identifiant simulées séparément, réessai sans rouvrir, aucun autre dossier touché).
- v5.4.2 (correctif) : la carte « Prochaines étapes » de l'onglet Analyse n'apparaît plus **qu'une seule fois** — `nextStepsCard438()` est idempotente (supprime la carte existante avant d'ajouter la nouvelle) ; avant, « Tout analyser »/le lancement 1-clic/la palette pouvaient l'empiler (runAll + lanceur) ; test E2E n°34 (compte les cartes après 2 lancements + palette).
- v5.4.1 (en cours) : **isolation des dossiers** — « ✕ Fermer le dossier » (session, copie appareil conservée, pas de restauration auto) vs « 🗑 Effacer de cet appareil » (suppression confirmée : mémoire + IndexedDB docs/relevés/snapshots + brouillon + historique du dossier, toast « Dossier vidé » après confirmation) ; test E2E n°29 (deux dossiers fictifs A/B, aucune trace de A dans B après rechargement).
- v5.4.1 (suite, chronos comparables) : comptage des requêtes au point d’envoi (`perfCall541` + contexte par chapitre `__ctx541`, attribution exacte même en parallèle), statut par exécution (terminé / partiel / annulé / échoué), attente entre 2 actions en ms (`waitMs`) séparée du reste (`idleMs` = report − import − OCR − indexation − rédaction − attente), tableau « Mesures » avec colonnes statut / attente ms / autre ms / total clic→résultat ; test E2E n°30 (terminé, annulé, partiel, attente ms, somme des appels des chapitres = appels émis).
- v5.4.1 (point 3, qualité du rapport) : test E2E n°31 avec **10 PDF fictifs générés dans le test** (fait de la 1re année 2016, contradiction prime 2020 entre deux documents, aucun CV) — le relevé réutilisé contient le fait ancien + les deux versions contradictoires + l'inventaire ; le rapport rendu cite [D1:L1] et signale « À VÉRIFIER » ; un chapitre sans référence valide est « À reprendre » et non historisé ; aucune affirmation d'absence de CV ; reprise après rechargement restaure les chapitres validés depuis l'historique sans les régénérer (1 seul appel rejoué). Gemini simulé en CI ; mesures réelles réservées à un essai manuel sur ce dossier fictif.
- v5.4.1 (effacement, suite) : « Fermer » mémorise la **signature** du dossier (effacement possible sans rouvrir après rechargement : A → Fermer → recharger → Effacer → recharger, pièces/brouillon/historique de A supprimés, test E2E n°32) ; toute étape de suppression en échec (IndexedDB ou stockage local) produit le toast « Effacement incomplet : … » et **jamais** « Dossier vidé / suppression confirmée » (échec simulé dans le test n°32).
- v5.4.1 (effacement localStorage) : `clearDocs435` vérifie le retour de `writeLocal410` (brouillons, récents) et de `historySave` (désormais `true`/`false`) **plus relecture** après écriture ; tout écart alimente « Effacement incomplet : … » et le drapeau « fermé » conserve la signature du dossier tant que l'effacement est incomplet (consommée seulement après succès) — relance sans rouvrir possible, test E2E n°33 (panne brouillons puis panne historique simulées).
- v5.4.0 : **fiche A4 en premier** (carte dédiée dans Dossier : aperçu/édition sans aucun appel IA, « Générer la fiche A4 avec Gemini » au clic explicite, export fiche seule — sans « Tout analyser ») ; **mesures de performance locales** (compteurs uniquement : import/OCR/indexation/rédaction/attente quota/erreurs 429-503/cache, jamais de documents, prompts ni clés — panneau « ⏱ Mesures » dans Outils, `assitrh_perf531`, drapeau « API simulée » quand `__perfSim531`) ; **chapitres par 2 en option** (`par531`, off par défaut) ; tests E2E n°24–26 (fiche sans appel puis génération au clic ; 10 entretiens fictifs simulés : 1er passage vs relance 100 % cache vs parallèle ; arrêt/reprise du rapport).
- v5.3.2 (formulation) : harmonisation de « 100 % local » (revendication globale) en **« stockage local, Gemini sur action explicite »** — page d’entrée `index.html` (titre + texte), sous-titre de l’app, note d’accueil, README (dont la description suggérée pour le dépôt) ; les mentions « 100 % local » restantes ne visent que des fonctions réellement locales (IndexedDB, compteur quota, coffre, TTS, détection d’échéances) ; assertion E2E (sous-titre sans « 100 % local »).
