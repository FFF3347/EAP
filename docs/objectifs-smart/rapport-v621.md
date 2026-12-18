# Rapport v6.2.1 — fiabilisation et simplification de l'atelier SMART (recette)

Branche `vibe/fiabilisation-atelier-621-04aa88` (base = tête de la PR #96, branche `vibe/atelier-smart-620-04aa88` @ `9dac70b`, v6.2.0). PR dédiée en **brouillon** — aucun merge sans « GO PROD ». Ordre : #95 → #96 → #97 (`docs/ordre-integration-pr.md`).
Fichier renommé `AssistRH-v6_2_1.html`, `APP_VERSION='6.2.1'`. Tests : `tests/e2e-621.spec.js` n°185–193 + non-régression complète. **Ne démarre pas la v6.3.0.**

## 1. Fiabilité documentaire (priorité haute)

`extraitDetail600()` réécrite (v6.2.1) :
- **« exacte » = passage réellement présent uniquement** (normalisation typographique) — la qualification sur ratio lexical ≥ 90 % est supprimée : un paraphrasé à 100 % de mots communs reste « reformulée », jamais « exacte ».
- **Négations et inversions de sens** : détection par paires (atteint/non atteint, réalisé/non réalisé, validé/non validé, hausse/baisse, supérieur/inférieur, augmentation/diminution, abandonné/reconduit) avec gestion des négations (non/pas/jamais/aucun/sans/ni) — toute contradiction explicite → `ok=false`, `type='non_verifiable'`.
- Signes, unités, dates, décimales déjà contrôlés avec contexte de passage (v6.1.3) : « +10 % » vs « −10 % » et « 10 heures » vs « 10 jours » rejetés.
- Doute → `non_verifiable` ; aucune similarité lexicale présentée comme validation sémantique.
- **Preuves limitées aux passages réellement transmis** : `genererPropositions610` vérifie désormais les justifications contre `ctx.docs` (texte minimisé + fenêtré réellement envoyé à l'IA), et non plus contre les documents bruts locaux.
- **UI** : une justification rejetée est affichée « ⚠ citation REJETÉE (non vérifiable), non retenue comme source » — jamais présentée comme source valide.
- **0 appel IA** pour tous ces contrôles.
- Tests : n°186 (13 cas : 11 contradictions rejetées, exacte/reformulée) et n°187 (génération stubée : proposition à citation contradictoire rejetée, doc non transmis rejeté, citation rejetée marquée ⚠ dans la carte).

## 2. Confirmation humaine des objectifs

`atelierSave620()` v6.2.1 : comparaison **normalisée champ par champ** avant/après (intitulé, résultat attendu, libellé + nature de l'indicateur, valeur de référence, cible, unité, sens, échéance, jalons, moyens/dépendances/risques). Toute modification substantielle d'un objectif `validee_manuellement` → `editee` + `aReconfirmer=true` (nouvelle confirmation humaine requise) ; une simple modification typographique (casse/espaces) ne l'invalide pas. `historiqueModifs[]` détaille chaque champ modifié (avant/après). Échec d'écriture (`writeLocal410` → false) → retour `false`, toast, **la modification reste affichée** (aucune perte). L'original IA (`iaOriginal`) est toujours préservé. Test n°188.

## 3. Migration GPEC

`compMigrerLegacy611()` v6.2.1 : `campagne` / `dateEvaluation` / `provenance` existants **jamais écrasés** (valeurs par défaut posées seulement si vides) ; provenance des éléments importés conservée au niveau élément (`historique[].provenance='legacy-manuelle'`) ; le contrôle d'intégrité après relecture n'exige `a_valider` + valeurs exactes que pour les évals **ajoutées** — les évals déjà validées ne sont requises que présentes (jamais réécrites). Archive toujours écrite/reluue/validée avant toute suppression ; échec d'archivage → original conservé. Test n°189 (campagne existante + éval validée + échec d'archivage).

## 4. Simplification UX (objectif central)

Comparatif **v6.2.0 → v6.2.1, mêmes données fictives, mêmes conditions** (script Playwright identique, 4 documents, génération stubée ; `docs/captures-v621/mesures-ux.json`) :

| Mesure | v6.2.0 | v6.2.1 | À périmètre égal (4 cartes) |
|---|---|---|---|
| Commandes visibles dans `#sec-gen610` (rendu, replis fermés) | 39 (4 cartes) | 29 (8 cartes, même page réutilisée) | **39 → 17 (−56 %)** — objectif ≤ 24 atteint, proche de 20 |
| — boutons visibles | 19 | 17 | 19 → 9 |
| — champs visibles | 14 | 2 | 14 → 2 |
| — replis (`summary`) | 6 | 10 | 6 → 8 |
| Hauteur d'une carte (desktop) | 712 px | 448 px | **−37 %** |
| Hauteur d'une carte (mobile 390 px) | 580 px | 383 px | −34 % |
| Actions visibles par carte | 4 (Modifier/Confirmer/Conserver/Écarter) | **2 (Modifier/Confirmer)** ; Conserver/Écarter dans « Comprendre cette proposition » | — |
| Bouton principal | « Proposer mes objectifs » (et « Régénérer » séparé) | **contextuel** : Proposer avant, « 🔄 Régénérer mes objectifs » après, avec message de protection des propositions modifiées/confirmées | — |
| Débordement horizontal 390 px | 0 | 0 (n°193) | — |
| Clics pour construire + confirmer un objectif | — | 4 clics locaux (Proposer → Modifier → Enregistrer → Confirmer), 0 appel IA hors génération | — |

Mesures honnêtes : la colonne « v6.2.1 » brute (29) a été mesurée avec 8 cartes (même page réutilisée entre les deux runs, donc 4 anciennes + 4 nouvelles) ; ramenée à 4 cartes identiques à v6.2.0, on obtient **17 commandes visibles**. Aucun contrôle indispensable n'a été masqué : aperçu de l'envoi, réaffectation d'ancien contexte, métriques/cache et paramètres avancés restent accessibles dans « ⚙ Personnaliser mes objectifs » (repli réel désormais, le contenu n'est plus rendu quand fermé) ; « Comprendre mon historique » et « Comprendre cette proposition » restent des replis explicites.

- Cartes : présentation synthétique par défaut (intitulé, repère 📍, courte justification, « À préciser » si besoin) ; plus de répétition de cible/unité/échéance (affichées une seule fois, dans le repère) ; le formulaire d'édition **remplace** le résumé (pas de doublon).
- Repère métier (n°191) : 99,1 % → 99,5 % s'affiche « **progression de +0,4 points de pourcentage** » (pas une variation relative) ; « ambitieuse » seulement si le sens de progression est cohérent ET l'écart relatif > 20 % ; sans valeur de départ → « valeur de départ à confirmer », neutre.
- Captures : `docs/captures-v621/` (avant/après desktop + mobile 390 px, mode édition).

## 5. Principes produit permanents

`docs/UX_PRINCIPLES.md` complété (bilan v6.2.1 + principe renforcé : **toute version doit réduire ou maintenir la charge visible** — la dérive 24→29 de la v6.2.0 est explicitement notée et corrigée) ; feuille de route `docs/strategic-v6v7/04-feuille-de-route-v6-v7.md` et README à jour. Aucun nouvel onglet, aucun tableau de bord, aucun jargon ajouté ; 0 appel IA à la navigation et pour toute action manuelle (n°192/193 + non-régression n°171).

## 6. Recette

- `node tests/check-html.js` → **ALL CHECKS PASSED**.
- `tests/e2e-621.spec.js` → **9/9** (n°185–193).
- Suite complète `npx playwright test` → **219 tests** : 217/217 verts + datamap/docs après `inventory --update` (voir CI PR) — aucun échec fonctionnel.
- `python3 tools/inventory-data.py --check` → OK après `--update` (aucune nouvelle clé de stockage).
- Flyer PDF régénéré (2 pages A4).

## 7. Limites restantes connues

- Le seuil « ambitieuse » (> 20 % d'écart relatif, sens cohérent) reste heuristique et informatif — jamais une évaluation de performance.
- `historiqueModifs` borné à 20 entrées par proposition.
- Le compteur de commandes visibles dépend du nombre de propositions affichées (3 visibles par carte) — la cible ≤ 24 s'entend à périmètre comparable (4 cartes).
- WebGPU toujours non testé sur GPU réel en CI.
- PR #95/#96/#97 en brouillon : la version en ligne (Pages) reste `main` = v6.1.2 tant qu'aucun « GO PROD ».
