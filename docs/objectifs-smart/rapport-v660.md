# Assist'RH v6.6.0 — rapport de recette : bibliothèques métiers intelligentes

**Branche** : `vibe/bibliotheques-metiers-660-04aa88` (base = tête de la **PR #102** `vibe/fiabilisation-bilan-651-04aa88` @ `e98ea33` — **dépendance : #102 doit être mergée avant**) · **PR** : brouillon, aucun merge sans « GO PROD ».
**Fichier** : `AssistRH-v6_6_0.html` (`APP_VERSION='6.6.0'`). **Tests** : `tests/e2e-660.spec.js` n°247–253 (7/7) + suite complète rejouée.
Toutes les données de test sont **fictives** (fixture `docs/objectifs-smart/fixtures/biblio-fixture-v660.json`, NNI fictif `1 85 05 78 123 456 78`) ; la consultation des bibliothèques fait **0 appel IA**.

## 1. Socle « bibliothèques métiers » (module `__EAP660`)

- **3 familles** : `apa` (Appui et protection des agents), `qf` (Qualité de fourniture), `agences-interventions` — chacune avec libellé métier compréhensible et mots-clés de détection. **7 types de ressource** : indicateur, modèle d'objectif SMART, compétence, situation pro, moyen de développement, ressource pédago, autre.
- Chaque ressource porte : **id stable** (regex 3–40 car.), type, label, contenu, mots-clés, `competencesRefs` (liens vers le **référentiel GPEC existant D33 — aucun second référentiel**).
- Chaque bibliothèque porte : id, famille, source/provenance, `meta` = **version + dateMaj + périmètre + statutValidation + conditionsReutilisation**. Le statut « officiel / validé métier » non justifié est refusé à l'import (garde-fou : on garde un statut exemple/fictif/test tant que la provenance réelle n'est pas indiquée).
- **Exemples fictifs intégrés** : 3 bibliothèques, 9 ressources, toutes `exemple-fictif-non-officiel` — l'app fonctionne normalement sans aucune bibliothèque importée (n°252).
- **Stockage** : clé locale unique `eap_biblio660` (ajoutée au wipe), **aucun schéma parallèle** ; compatibilité ascendante (aucune donnée existante modifiée).

## 2. Import local de bibliothèques JSON (sans réseau, non obligatoire)

`biblioImporter660(json, label)` + `biblioValider660` (n°248) :

| Cas | Résultat |
|---|---|
| Fixture valide (schéma 1.0.0, famille connue, meta complète) | import OK, 2 ressources, `biblioExiste660('QF-TEST-01')` = true |
| `schemaVersion` erroné | refus, erreur explicite « schemaVersion » |
| Famille inconnue | refus |
| Id de ressource déjà utilisé par une autre bibliothèque (exemples compris) | refus « déjà utilisé » |
| Source marquée « privé / confidentiel » | **refus — aucun contenu privé importé** |
| Réimport du même id de bibliothèque | **remplacement** (1 bibliothèque en stock, pas de doublon) |
| JSON illisible | refus avec message |

Export local `biblioExporter660` (téléchargement JSON — **aucune clé API**, le coffre est inchangé). Import/export 100 % local, aucun appel réseau.

## 3. Exploitation intelligente (0 appel IA pour consulter)

- `biblioFamillesDossier660()` détecte localement les familles présentes dans le dossier (mots-clés sur les documents **sélectionnés** via `pick()`) — n°249 : « Agences Interventions » détectée depuis la fiche de poste fictive, **0 appel IA** ; `biblioRessources660(famille, max)` renvoie les ressources pertinentes d'abord, plafonnées à 6.
- UI : panneau « Bibliothèques métiers » **dans les options avancées du générateur, replié par défaut** (`#gen-adv610` non ouvert — n°247/n°253), cases à cocher par famille + import/export + statut. **Aucun nouvel onglet** (5 onglets inchangés), aucun nouvel écran obligatoire, aucune double saisie, aucun paramétrage obligatoire.
- Sélection persistée par **dossier × perspective** dans `params610().biblio` (n°250, 0 appel IA).
- Bloc « BIBLIOTHÈQUES MÉTIERS SÉLECTIONNÉES » ajouté au prompt **uniquement** pour les familles cochées ; vide si aucune sélection (n°252). Règle système n°11 : jamais de référence/cible/compétence inventée, un quiz/ressource pédagogique n'est ni une habilitation ni une validation de compétence.
- `genererPropositions610` : `p.biblioRefs` **filtrées** aux ressources réellement présentes (`biblioExiste660`) — n°251 : `['AI-IND-01','INVENT-99']` → `['AI-IND-01']` (INVENT-99 supprimé : jamais de référence inventée).

## 4. Confidentialité du bloc bibliothèques (v6.5.1 renforcée)

- `biblioPrompt660` minimise **ligne à ligne** (`_ligneBiblioSur660`) : identifiants (NNI/e-mail/tél) masqués **en ligne** (`[NNI]`/`[identifiant]`) pour que l'id de ressource reste citable, puis exclusion structurelle des lignes medical/handicap/famille ; **en cas d'échec de la protection, jamais de texte brut** (`[protection indisponible — contenu masqué]`).
- n°250 : le NNI fictif de la fixture (`1 85 05 78 123 456 78`) **n'apparaît jamais** dans le prompt, remplacé par `[identifiant]`/`[NNI]`, tandis que `[QF-TEST-01]` reste présent et citable.

## 5. Non-régression & ergonomie

- n°247/n°253 : `APP_VERSION='6.6.0'`, 5 onglets (`accueil, dossier, analyser, evopro, reglages`), devise exacte « Le passé est utile pour éclairer l'avenir », panneau biblio replié, bilan + 3 niveaux de restitution OK, **mobile 390 px sans débordement horizontal** (`scrollWidth ≤ 391`), 0 appel IA à la navigation (seule la génération stubée compte 1 appel).
- `node tests/check-html.js` : **ALL CHECKS PASSED**.
- Suite E2E complète : voir §7 (résultats définitifs).
- Docs : README (badge v6.6.0, liens `AssistRH-v6_6_0.html`, roadmap, changelog, note « version en ligne = v6.5.0 »), feuille de route v6/v7 (ligne 6.6.0 : socle technique développé, contenus réels toujours bloqués sans licence), `docs/ordre-integration-pr.md` (ligne 13 = #102, ligne 14 = PR v6.6.0 dépendante), PRIVACY.md §11, data-map (rescan : nouvelle clé `eap_biblio660`), flyer régénéré.

## 6. Sources complémentaires (étude, sans import de contenu)

APA_Cockpit, CapsulesQFPourTous, CartoBasOP, CartoBase, Temp-Perso restent à l'état « à valider » (voir `docs/strategic-v6v7/01-audit-sources…`) : **aucun contenu privé, confidentiel ou non autorisé n'est importé** ; le socle technique (validation, import local, exploitation) est développé indépendamment des autorisations, avec des données fictives pour les tests.

## 7. Résultats des tests

- `tests/e2e-660.spec.js` : **7/7 passés** (n°247–253).
- Suite complète : **283 passés / 1 échec** = uniquement `e2e-datamap` (data-map pas encore rescannée pour la nouvelle clé `eap_biblio660`) — corrigé par `inventory --update/--docs` dans ce commit, puis spec `e2e-datamap` + `e2e-docs` rejouées au vert (voir ci-dessous).
- `python3 tools/inventory-data.py --check` : OK (clé `eap_biblio660` cartographiée).

## Limites restantes

- Les contenus réels des sources externes ne seront importés qu'après licence/validation écrite (statuts affichés) — le mécanisme est prêt.
- La détection de familles repose sur des mots-clés déclarés par famille (fictifs dans les exemples) ; elle pourra être affinée quand les bibliothèques validées arriveront.
- Le bloc prompt est plafonné à 6 ressources par famille sélectionnée pour maîtriser la taille du contexte.
- Aucun appel IA n'est fait pour consulter les bibliothèques ; l'enrichissement du prompt n'intervient que sur sélection explicite de l'utilisateur.

## 8. Correctifs contre-audit (tests n°248–254 mis à jour)

- **Schéma/import renforcés** (`biblioValider660`/`biblioImporter660`) : types stricts de tous les champs/tableaux/métadonnées (version X.Y.Z, date AAAA-MM-JJ ou JJ/MM/AAAA, label ≤ 200 car., `motsCles`/`competencesRefs` = tableaux de chaînes), **aucune exception non gérée** (JSON illisible, entrées null/chaîne/nombre → rejet propre) ; statut « officiel/validé métier » **exige `meta.autorisationEcrite`** — une validation technique ne vaut pas autorisation métier ; source privée/confidentielle refusée ; réimport du même id = remplacement (exemples toujours réservés).
- **Provenance conservée** : `lib.source` (origine) n'est jamais écrasée par le nom du fichier (`fichierImport` à part) ; écriture **vérifiée par relecture** ; en cas d'échec (écriture refusée ou non relue), la **bibliothèque précédente est restaurée** ; **cycle export/import** testé (`biblioExporterJson660` → réimport des libs → OK, provenance conservée). n°248.
- **Contenus fictifs isolés** : `biblioTransmissible660` exclut tout statut exemple/fictif/test du prompt et des `biblioRefs` **hors mode démonstration** (case `#biblio-demo660`, persistée, panneau avancé replié). En mode démo, le prompt les transmet avec **version + date + statut**. n°250, n°254.
- **Références IA filtrées** aux seules ressources des familles **sélectionnées ET réellement transmises** (`biblioIdsTransmises660`) ; `biblioRefsDetail` conserve **version/dateMaj/provenance/biblio**. n°251.
- **Label APA** : « APA » seul tant que l'intitulé exact n'est pas confirmé. n°247.
