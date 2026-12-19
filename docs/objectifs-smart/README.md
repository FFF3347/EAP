# Objectifs & Indicateurs SMART — v6.0.0 → v6.1.0 → v6.1.1 (GPEC & compétences)

> **Couche données uniquement.** Pas de générateur intelligent, d'atelier interactif ni de tableau de bord annuel dans cette version — ils feront l'objet des versions suivantes. Ici : modèle versionné, extraction, validation, analyse historique, persistance isolée.

## Contenu

| Fichier | Rôle |
|---|---|
| `schema-v1.0.0.json` | **Schéma versionné** du stockage (JSON Schema draft-07 + règles métier en français). |
| `dictionnaire.md` | **Dictionnaire des champs** (vérifié automatiquement contre le schéma par `tests/e2e-600.spec.js`). |
| `mapping.md` | **Matrice de correspondance** avec le patrimoine de données existant (data-map D01/D29/D35…). |
| `audit-existant.md` | **Audit de l'existant** (🟢🟠🟣) : chapitre « Préparer le prochain EAP », prompts SMART, relevés, RPC/CERNE, citations/cache/isolation. |
| `limites.md` | **Rapport de limites** : ce qui n'est pas extractible, fiabilité, règles de prudence. |
| `fixtures/objectifs-fixture.json` | **Jeu de données 100 % fictif** représentatif (9 objectifs + 2 propositions + réponses IA de test + cas invalides + résultats attendus). |
| `contre-audit-v611.md` | **Rapport de contre-audit v6.1.0** (branche `vibe/contre-audit-611-04aa88`) : minimisation avant envoi IA (exclusion structurelle données médicales/handicap/familiales + identifiants), isolation `eap_gen610` dossier × perspective, `objSave600` (retour `false` sans exception), purge effective `assitrh_autoeval501` (double orthographe `assitrh_`/`assistrh_`), `validateProposition610` renforcé (justification documentaire obligatoire + extrait vérifiable + exercice/nb), recalcul SMART après échéance/jalons — tests n°144–151. |
| `rapport-v611.md` | **Rapport de correction et de recette v6.1.1** (branche `vibe/gpec-competences-611-04aa88`, PR #93) : Phase 1 (contre-audit, tests n°144–151) + Phase 2 GPEC & compétences (référentiel interne éditable 10+10 fictif, historisation, migration manuelle legacy, lien SMART explicite, radar 4 séries, schéma v1.2.0) — tests n°152–160. |
| `../rapport-v613.md` | **Rapport v6.1.3** (branche `vibe/stabilisation-ux-613-04aa88`, PR #95 livrée (squash `7772f64`)) : correctifs C01–C04 (isolation `ctx`, minimisation IA + alias + aperçu de l'envoi, migration GPEC legacy non destructive + archive, contrôle des valeurs numériques dans les citations) + simplification UX (`../audit-ux-v613.md`, `../UX_PRINCIPLES.md`) — tests n°165–172. |

| `rapport-v620.md` | **Rapport v6.2.0 — atelier interactif SMART** (branche `vibe/atelier-smart-620-04aa88`, PR #96 livrée (squash `208a23c`), basée sur #95) : 3 temps + devise, édition/brouillon/restauration/confirmation, repère local, SMART actionnable recalculé en local, 0 appel IA hors génération, mesures UX avant/après, captures, limites restantes, tests n°178–184 |

| `rapport-v621.md` | **Rapport v6.2.1 — fiabilisation & simplification de l'atelier** (branche `vibe/fiabilisation-atelier-621-04aa88`, PR #97 livrée (squash `3808f25`), basée sur #96) : citations contradictoires, re-confirmation, migration GPEC campagne, comparatif UX v6.2.0/v6.2.1 + captures, tests n°185–193 |
| `rapport-v630.md` | **Rapport v6.3.0 — plan d'action annuel & exports** (branche `vibe/plan-annuel-630-04aa88`, PR #98 brouillon, depuis `main` @ `3808f25`) : correctifs contre-audit (n°195–198 : négations avec adverbes, doc multi-exercices, `valeurInitialeSource` documentée/saisie/à confirmer, migration `idsAvant`, dédoublonnage + historique des écartées) + plan annuel (n°199–200 : confirmés triés par échéance, re-confirmation, `devMoyens`) + export A4/PDF (n°201 : confirmés seuls, annexe facultative, 0 appel IA) + UX mobile/clavier/mesures (n°202) — recette complète, comparatif v6.2.1/v6.3.0, exemple de plan et de PDF fictifs, limites |
| `rapport-v640.md` | **Rapport v6.4.0 — suivi annuel des objectifs** (branche `vibe/suivi-annuel-640-04aa88`, PR #99 brouillon, basée sur #98 corrigée) : mesures historisées + correction traçable (n°211–213, 217), progression locale hausse/baisse/v0=0/multi/cible changée (n°212), mesure sans re-confirmation vs cible (n°214), export avec mesures (n°215), isolation (n°216), migration (n°218), mobile/clavier/mesures (n°219), qualitatif (n°220) — recette, comparatif UX, limites |
- Rapport v6.5.0 (bilan annuel intelligent, socle de faits, contradictions, 3 niveaux de restitution, correctifs Phase 1) : `rapport-v650.md` — tests `tests/e2e-650.spec.js` n°228–234 + Phase 1 n°221–227 dans `tests/e2e-640.spec.js`.
- Rapports v6.6.0 (bibliothèques métiers) / v6.7.0 (parcours pro) : `rapport-v660.md`, `rapport-v670.md` (PR #103/#104 livrées) — tests n°247-254, n°255-263.
- **Rapport v7.0.0 — prospective (assistant de développement pro)** : `rapport-v700.md` (branche `vibe/prospective-700-04aa88`, PR #107 brouillon, basée sur #106) — itinéraire 3 questions, phrase exacte « Le passé est utile pour éclairer l’avenir », max 3 reco + badges de nature, PIH 2030 6 thèmes sans transposition, passerelle IEG cloisonnée (0 transfert / 0 prompt IA), UX 94 contrôles (≤ 116) — tests n°300-307, captures + `docs/captures-v700/mesures-ux-v700.json`.
- **Rapport v6.8.1 — consolidation + Simulateur GF/NR + UX mesurée** : `rapport-v681.md` (branche `vibe/simulateur-gfnr-681-04aa88`, PR #106 brouillon, base `main` @ `2aa825d`) — conservation des décisions à la reformulation (id stable + similarité, historique, rétrocompat), anti-doublons, espace « Simulateur GF/NR » 1 clic (fenêtre 10 ans dynamique, ancré, 0 IA), gains UX mesurés 166→91 (−45,2 %) / 8→6 clics (−25 %) — tests n°280-289, captures + `docs/captures-v681/mesures-ux-v681.json`.
- **Rapport v6.8.0 — alignement stratégique (socle public Enedis PIH 2030)** : `rapport-v680.md` (branche `vibe/alignement-strategique-680-04aa88`, PR brouillon, base `main` @ `07c8e35`) — famille biblio « strategie », 10 orientations publiques sourcées, pertinence locale, bloc dans le même appel IA, anti-transposition, `stratRefsDetail`, fixture `fixtures/enedis-pih2030-v1.1.0.json`, 0 appel réseau vers les sources — tests n°264-270.

## Principes intangibles

1. **Jamais de valeur inventée** : champ non documenté = `null` + entrée dans `missing[]` ; contradiction `missing`/valeur → objectif rejeté.
2. **Année d'entretien ≠ exercice évalué** : `anneeEntretien` et `exerciceEvalue` sont deux champs ; `exerciceEvalue` est calculé selon le réglage RPC du dossier (défaut : exercice N-1 pour l'entretien de l'année N).
3. **Absence de résultat documenté ≠ échec** : statut `non_documente`, jamais `non_atteint` sans preuve.
4. **Cibles proposées par l'IA ≠ engagements actés** : `proposition.engagement` est structurellement `false` pour toute origine `ia`.
5. **Qualité de formulation SMART ≠ performance professionnelle** : critères SMART évalués individuellement, `A`/`R` toujours `inconnu`.
6. **0 appel IA à la simple navigation** : l'extraction est un **1 appel explicite** ; les documents déjà parsés sont réutilisés (`pick()`), aucun re-parse.
7. **Compatible tous fournisseurs** (Gemini, NVIDIA NIM, endpoint OpenAI-compatible perso, WebLLM local) et **hors ligne strict** (extraction IA bloquée, données locales lisibles).
8. **Isolation dossier × perspective** : `eap_objectifs600[sigHash][employee|manager]` ; purgé par « Tout effacer » ; **jamais dans l'export coffre** (pas de clés ni de données RH dans le vault).

## Utilisation dans l'app

Panneau **Dossier** (sous l'index) → bloc « 🎯 Objectifs & indicateurs SMART (v6.0.0) » → bouton **« Extraire les objectifs historiques (1 appel IA) »**. Résultat mis en cache local par dossier et par perspective.

## Tests

- `tests/e2e-600.spec.js` (n°123–131) : version, UI, validation (cas valides/invalides du fixture), règle RPC, séparation perspectives, extraction stubée (exactement 1 appel `objectifs600`), 0 appel IA à la navigation, hors ligne strict, source documentaire supprimée, « Tout effacer », cohérence schéma ↔ dictionnaire.
- Données de test : `fixtures/objectifs-fixture.json` uniquement (100 % synthétique).
- Suite complète : `npm test` (Playwright) + `node tests/check-html.js`.


## v6.1.0 — Générateur intelligent de propositions SMART

- **UI** (onglet « Préparer mon entretien », `#sec-gen610`) : exercice cible (auto, modifiable), nombre 3/5/7 (défaut 5), 4 stratégies (🔄 continuite / 📈 progression / 💡 innovation / 🌱 développement), niveau d'ambition, contexte complémentaire facultatif — **persistés** (`eap_gen610`), **0 appel IA** à la modification ; boutons « Proposer mes objectifs » (salarié) / « Proposer les objectifs du collaborateur » (manager) + « Régénérer ». Libellés adaptés à la perspective.
- **Génération** : `genererPropositions610()` — **1 appel IA** (`propositions610`), réponse JSON validée localement (`validateProposition610` : stratégie valide, indicateur(s) valide(s), citations vers des documents existants sinon rejet), **0 appel IA** à la navigation/consultation ; cache par `paramsHash` (dossier × perspective × RPC × paramètres) ; non destructif (régénération = ajout, jamais d'écrasement des propositions conservées/éditées/écartées).
- **Cartes** : intitulé, indicateur principal, cible, échéance, justification synthétique, points à confirmer, `<details>` (sources, moyens, risques, variantes d'ambition, diagnostic SMART) ; boutons **✔ Conserver** / **✖ Écarter** (0 appel IA). Statut affiché : « Proposition IA — à discuter », `engagement=false`.
- **Correctifs d'audit v6.0.0** : voir `corrections-audit-v610.md` (40 points : contexte exhaustif sans troncature silencieuse, vérification des sources, contexte figé, fusion non destructive, strict+local, SMART reformulé, effacements journalisés…).
- **Schéma v1.1.0** (`schema-v1.1.0.json`) + migration non destructive ; dictionnaire et tests de cohérence mis à jour.
- **Docs** : `strategies.md` (4 stratégies + variantes + règles du prompt), `corrections-audit-v610.md`, `benchmark-v610.md` (métriques simulées vs réelles), `limites.md` (MAJ), captures `captures/` (2 perspectives).
- **Tests** : `tests/e2e-610.spec.js` n°132–143 + suite complète.
