# Cartographie des caches — Assist’RH (audit avant v5.6.0, base v5.5.3)

## Stockages
- IndexedDB `moulinette-eap` (v3), stores : `records` (index doc + relevés d'évidence), `docs` (dossier persistant), `snapshots`.
- IndexedDB `moulinette-eap-ocr`, store `records` : cache OCR/extraction PDF (clé = hash des octets).
- localStorage : brouillons A4 (`moulinette-eap-v410-drafts`), lot (`…-batch-<rôle>`), historique (`V31_HISTORY`), perfs (`…perf531`, ≤10 runs), `assistrh_ana551`, `assistrh_nexus551`, réglages divers.
- Mémoire : `docIndex` (WeakMap id→fiche d'index), `evidenceMemory430` (Map, cap 240), `MD_CACHE530` (cap 200), `documentFingerprints` (WeakMap), `dossierInputs`, `msgs`.

## Niveaux
- **L1 extraction** : `readPdf` (pdf.js, lots de 4 pages) + OCR si <150 car. ; persistance du texte dans `docs` (réouverture sans re-parse) ; cache OCR par hash d'octets (seulement si texte scanné). **Gap v5.5.3** : pas de cache d'extraction pour les PDF texte (réimport = re-parse) ; pas de détection de doublon à l'import.
- **L2 indexation** : `docKey` = sha256(type+année+**nom**+texte) → `records` (fiche d'index `notes`). `buildIndex` saute les docs déjà en cache (incrémental par doc). Relevés factuels (évidence) : clé = policy + sha256(**nom**+type+année+contenu) → `records`. **Gap** : le nom dans les clés → renommage = réindexation complète du doc et des relevés.
- **L3 analyses** : lot `batch` + historique + brouillons A4 + NEXUS, tous indexés par `batchSignature()` = [rôle, dossierSignature()] où dossierSignature contient **les noms de fichiers** → renommage/ordre = invalidation totale. NEXUS dédupliqué en mémoire (`dossierInputs`) + marqueur persisté (v5.5.3).
- **Rendu** : `MD_CACHE530` (mémoire, cap 200) — OK.

## Correctifs v5.6.0 prévus
1. Signature dossier v2 = empreintes de **contenu** (nom exclu) + mémoïsation (recalculs à la navigation supprimés).
2. `docKey` v2 = empreinte de contenu (type+année+fp), repli lecture clé v1 (migration non destructive), mémo par doc.
3. Evidence policy `v2` (nom exclu), repli v1.
4. Cache d'extraction L1 pour tous les PDF (hash d'octets), pas seulement l'OCR.
5. Détection de doublon à l'import (empreinte de contenu) — pas de doublon ajouté.
6. Connexion IDB mémoïsée (évite open/close à chaque dbGet/dbPut).
7. buildIndex : skip mémoire d'abord, dbPut protégé par chunk (quota), compteur d'échecs.
8. Exports Word/HTML : filtrage strict dossier+perspective (`threadMsgsScoped560`).
9. Validation de chapitre unifiée (`chapterValidCore551`), synchro mode figé pendant l'analyse (`#modesel551`), brouillon A4 valide = ≥3 champs, anti-double-lancement pendant la fiche (test).
10. Indicateurs cache/perf dans les options avancées (`#sec-cache560`) : docs sélectionnés/indexés/à indexer, taux de réutilisation, pages OCR, temps extraction/indexation/rédaction, appels évités (cacheHit), stockage (`navigator.storage.estimate`).

---

# Après v5.6.0 (mesuré en E2E, API simulée — voir tests/e2e-560.spec.js)

## Ce qui change

| Mécanisme | v5.5.3 (avant) | v5.6.0 (après) |
|---|---|---|
| Bouton « Indexer » | **cassé** (`ReferenceError: signal is not defined` dans `indexNote`) | corrigé (`ctrl?.signal`) |
| Clé index doc (L2) | sha256(type+année+**nom**+texte) | sha256(v2+type+année+**empreinte contenu**) + repli lecture clé v1 (migration non destructive, réécriture v2) |
| Clé relevés (évidence) | policy `v1` avec **nom** de fichier | policy `v2` avec empreinte de contenu + repli v1 |
| Signature dossier (L3) | inclut les **noms** de fichiers | empreintes de **contenu** (mémoïsée) |
| Cache extraction L1 (PDF) | OCR seul (hash octets, texte scanné uniquement) | **tout** texte extrait de PDF persisté par hash d'octets |
| Doublon à l'import | ajouté comme document | ignoré (empreinte de contenu identique) + compteur affiché |
| Connexion IDB | open/close à chaque opération | connexion mémoïsée (`idbConn`) |
| Écriture cache (quota plein) | exception propagée | `catch` par extrait + compteur « écritures refusées » + message |
| Exports Word/HTML | tous les `.msg` du fil | filtrés strict **dossier + perspective** (`threadMsgsScoped560`) |
| Validation chapitre | code dupliqué (hero, bloc 24, runAll) | unifiée `chapterValidCore551` (jamais le seul id de `batch.completed`) |
| Mode affiché pendant l'analyse | mode sélectionné | **contexte figé** du lot (`batch.ctx`), sélecteur `#modesel551` verrouillé |
| Fiche A4 valide | ≥ 1 champ non vide | **≥ 3 champs** non vides ; brouillon édité jamais écrasé |
| Double lancement | possible pendant la fiche A4 | impossible (`runStarting560` posé avant la fiche, `batchRunning` sur le lot) |
| Effacement | purge IDB + localStorage | + purge des **caches mémoire** (docKeyMemo, evidenceMemory, MD_CACHE) |
| Indicateurs | panneau mesures (avancé) | + `#sec-cache560` : docs sélectionnés/indexés/à indexer, taux de réutilisation L2, dernière exécution (import/OCR/indexation/appels IA/réutilisations/rédaction/attente quota), stockage navigateur |

## Scénarios mesurés (10 PDF fictifs 2016–2025, appels IA comptés, réseau réel bloqué)

| Scénario | v5.5.3 | v5.6.0 |
|---|---|---|
| A — 1er import + indexation | indexation inutilisable (bug `signal`) | 10 parse PDF, **10 appels index** |
| B — rechargement, relance inchangée | — | **0 appel index**, 0 re-parse (L1+L2 persistants) |
| C — fermeture/réouverture navigateur (profil persistant) | — | **0 appel index, 0 re-parse** |
| D — ajout d'un 11e PDF | — | **1 seul appel index** |
| E — modification d'un PDF | — | **1 seul appel index** (les 10 autres en cache) |
| F — suppression d'un PDF | — | **0 appel** |
| G — renommage d'un PDF inchangé | réindexation (clé incluait le nom) | **0 appel index** (clé = contenu) |
| H — import d'un doublon | ajouté (11e doc) | **ignoré**, message « doublon(s) ignoré(s) », 0 appel |
| I — changement de perspective | réindexation | **0 appel index**, relevés communs réutilisés (0 appel évidence), chapitres L3 séparés |
| J — changement de mode (reprise) | — | 0 appel index, **delta chapitres seulement** |
| K — 2 collaborateurs, mêmes noms de fichiers | — | empreintes différentes → clés différentes, aucune contamination |

Robustesse testée : cache corrompu (réindexé sans casse), migration v1→v2 (0 appel), `dbPut` en échec (indexation continue + compteur), interruption mid-index + rechargement + reprise (seuls les extraits manquants), effacement = purge totale des caches.

**Limites** : durées mesurées avec API simulée en CI — elles ne démontrent pas un gain de temps réel avec Gemini (les *nombres d'appels évités* sont, eux, réels). Le cache L1/L2 est purgé avec le dossier (« Effacer de cet appareil »), jamais exporté, et ne contient aucune clé API.
