# Dictionnaire des champs — Socle Objectifs & Indicateurs SMART (schéma v1.0.0)

- **Projet** : Assist'RH — dépôt `github.com/FFF3347/EAP`
- **Version du schéma** : `1.0.0` (introduit en v6.0.0) — fichier de référence : `schema-v1.0.0.json`
- **Stockage** : `localStorage`, clé racine **`eap_objectifs600`** (const `OBJ_KEY600`) — JAMAIS exportée dans le coffre (vault), purgée par « Tout effacer » (`wipeAllDevice593`)
- **Source de vérité** : `schema-v1.0.0.json` ; ce dictionnaire est tenu à jour à la main et **vérifié automatiquement** par `tests/e2e-600.spec.js` (chaque nom de propriété du schéma doit apparaître ici).

## Arborescence du stockage

```
eap_objectifs600 (localStorage)
└── "<empreinte dossier>"        ← sigHash553(dossierSignature()) : aucun nom de fichier en clair
    ├── `employee` → data          ← perspective Salarié
    └── `manager`  → data          ← perspective Manager (séparation dossier × perspective)
```

## Champs de `data` (par perspective)

| Champ | Type | Obligatoire | Description |
|---|---|---|---|
| `schemaVersion` | string | oui | Version du schéma (`"1.0.0"`). Toute évolution du schéma incrémente cette valeur. |
| `objectifs` | array de `objectif` | oui | Objectifs historiques extraits des documents du dossier. |
| `propositions` | array de `proposition` | oui | Propositions d'objectifs futurs (IA / utilisateur). **Distinct des objectifs historiques.** |
| `extractions` | array de `extraction` | oui | Journal des extractions IA (plafonné à 10 ; la plus ancienne est retirée). |

## Champs de `objectif` (objectif historique)

| Champ | Type | Obligatoire | Description / règles |
|---|---|---|---|
| `id` | string | oui | Identifiant stable (ex. `OBJ-2025-1`). Deux documents peuvent documenter le même `id` avec des valeurs divergentes → signalé comme contradiction par l'analyse. |
| `anneeEntretien` | integer | oui | Année de l'entretien annuel (ex. 2026). **Distincte de l'exercice évalué.** |
| `exerciceEvalue` | integer | oui | Exercice effectivement évalué. Règle RPC du dossier (`exerciceEvalue600`) : rpc actif (défaut v5.9.4) → `anneeEntretien - 1` ; sinon `anneeEntretien`. Toute incohérence → objectif rejeté. |
| `dateEntretien` | string \| null | non | Date de l'entretien `AAAA-MM-JJ`. Si null → `"dateEntretien"` dans `missing`. |
| `intitule` | string | oui | Intitulé de l'objectif. |
| `description` | string \| null | non | Description détaillée. |
| `famille` | string \| null | non | Famille métier (Production, Qualité, Management, Formation…). |
| `indicateurs` | array de `indicateur` | non | **Zéro, un ou plusieurs indicateurs.** |
| `unite` | string \| null | non | Unité au niveau objectif (miroir de l'indicateur principal). |
| `valeurInitiale` | number \| string \| null | non | Valeur de départ. |
| `cible` | number \| string \| null | non | Cible visée. |
| `resultat` | `resultat` \| null | non | Résultat constaté. **null = non documenté, ce qui n'est PAS un échec** (statut `non_documente`). |
| `echeance` | string \| null | non | Échéance (date ou période). |
| `ponderation` | number \| null | non | Pondération en % (0–100). |
| `moyens` | string \| null | non | Moyens alloués / demandés. |
| `dependances` | string \| null | non | Dépendances documentées. |
| `appreciationSalarie` | string \| null | non | Appréciation du salarié. |
| `appreciationManager` | string \| null | non | Appréciation du manager. |
| `statut` | enum | oui | `documente` · `atteint` · `partiellement_atteint` · `non_atteint` · `abandonne` · `reformule` · `non_documente`. `atteint` / `partiellement_atteint` / `non_atteint` exigent un `resultat` documenté, sinon rejet (passer en `non_documente`). |
| `sources` | array de `source` | oui | Citations `{doc, extrait}` vers les documents du dossier (ids internes `docs[].id`). Jamais de source imaginaire. |
| `missing` | array de string | oui | Liste des champs non documentés (valeur null). **Règle absolue : aucun champ surveillé absent ne peut rester non déclaré ; et une entrée `missing` alors qu'une valeur existe = contradiction → rejet.** Champs surveillés : `description`, `famille`, `dateEntretien`, `echeance`, `ponderation`, `moyens`, `dependances`, `appreciationSalarie`, `appreciationManager`, `resultat`, `fiabilite`. |
| `fiabilite` | enum | oui | `haute` (plusieurs documents concordants) · `moyenne` (un seul document) · `faible` (recoupement partiel) · `a_verifier` (contradiction détectée). |

## Champs de `indicateur`

| Champ | Type | Obligatoire | Description |
|---|---|---|---|
| `type` | enum | oui | `resultat` · `realisation` · `qualite` · `delai` · `qualitatif` · `progression` |
| `libelle` | string \| null | non | Libellé de l'indicateur. |
| `definition` | string \| null | non | Définition précise de ce qui est mesuré. |
| `unite` | string \| null | non | Unité de mesure (`%`, `h`, `note /5`, `nombre`…). |
| `formule` | string \| null | non | Formule de calcul. |
| `sourceMesure` | string \| null | non | Source de la mesure (outil, rapport, système). |
| `frequence` | string \| null | non | Fréquence de mesure (mensuelle, annuelle, à chaque jalon…). |
| `valeurInitiale` | number \| string \| null | non | Valeur initiale. |
| `cible` | number \| string \| null | non | Cible. **Absente = indicateur sans cible** (signalé par l'analyse, non bloquant). |
| `jalon` | string \| null | non | Jalon qualitatif (indicateurs `jalon` / `qualitatif`). |
| `sens` | enum | non | Sens d'évolution souhaité : `hausse` · `baisse` · `plage` (maintien dans une plage) · `jalon` (jalon atteint) · `qualitatif` (appréciation qualitative). |
| `resultat` | `resultat` \| null | non | Résultat constaté au niveau indicateur. |

Un indicateur doit comporter au moins une mesure (`valeurInitiale`, `cible` ou `jalon`), sinon rejet par `validateIndicateur600`.

## Champs de `resultat`

| Champ | Type | Obligatoire | Description |
|---|---|---|---|
| `valeur` | number \| string | oui | Valeur constatée (chiffrée ou textuelle). |
| `date` | string \| null | non | Date du constat. |
| `source` | string | oui | Document / passage dont est issu le résultat. |

## Champs de `source` (citation)

| Champ | Type | Obligatoire | Description |
|---|---|---|---|
| `doc` | string \| number | oui | Identifiant interne du document (`docs[].id`). |
| `extrait` | string \| null | non | Passage exact cité. |

## Champs de `proposition` (objectif futur — modèle DISTINCT)

| Champ | Type | Obligatoire | Description |
|---|---|---|---|
| `id` | string | oui | Identifiant (préfixe `P…`). |
| `origine` | enum | oui | `ia` (proposition générée par l'IA) · `utilisateur` (saisie / édition). |
| `statut` | enum | oui | `proposee` · `editee` · `convenue` · `validee_manuellement`. |
| `engagement` | boolean | oui | `true` UNIQUEMENT si validée manuellement comme engagement acté. **Une proposition d'origine `ia` a TOUJOURS `engagement = false` : une cible suggérée par l'IA n'est jamais présentée comme un engagement acté.** |
| `intitule` | string | oui | Intitulé proposé. |
| `description` | string \| null | non | Description. |
| `famille` | string \| null | non | Famille métier. |
| `exerciceCible` | integer \| null | non | Exercice auquel s'applique la proposition. |
| `indicateurs` | array de `indicateur` | oui | Indicateurs proposés. |
| `justifications` | array de `justification` | oui | Justifications documentaires (`{doc, extrait, note}`). |
| `smart` | array de `smartCritere` | oui | Évaluation individuelle des critères SMART — **qualité de formulation uniquement, jamais évaluation de la performance professionnelle**. |
| `dateCreation` | string (date-time) | oui | Date de création. |
| `dateValidation` | string \| null (date-time) | non | Date de validation manuelle (`validerProposition600`). |

## Champs de `justification`

| Champ | Type | Obligatoire | Description |
|---|---|---|---|
| `doc` | string \| number | oui | Document du dossier qui justifie la proposition. |
| `extrait` | string \| null | non | Passage exact. |
| `note` | string \| null | non | Pourquoi ce document justifie la proposition. |

## Champs de `smartCritere`

| Champ | Type | Obligatoire | Description |
|---|---|---|---|
| `code` | enum | oui | `S` · `M` · `A` · `R` · `T`. |
| `etat` | enum | oui | `ok` · `ko` · `inconnu`. **`A` et `R` sont toujours `inconnu`** : atteignabilité et pertinence métier se confirment avec le manager, jamais déduites d'un texte. |
| `justification` | string | oui | Justification de l'état. |

## Champs de `extraction` (journal)

| Champ | Type | Obligatoire | Description |
|---|---|---|---|
| `at` | string (date-time) | oui | Date/heure de l'extraction. |
| `model` | string | oui | Modèle utilisé. |
| `provider` | string | oui | `gemini` · `nvidia` · `custom` · `local`. |
| `octets` | integer | oui | Taille de la réponse brute. |
| `total` | integer | oui | Objectifs reçus avant validation. |
| `valides` | integer | oui | Objectifs acceptés par `validateObjectif600`. |
| `rejetes` | integer | oui | Objectifs rejetés. |
| `erreurs` | array de `erreur` | oui | Détail des rejets. |

## Champs de `erreur`

| Champ | Type | Obligatoire | Description |
|---|---|---|---|
| `id` | string \| null | oui | Identifiant de l'objectif rejeté. |
| `erreurs` | array de string | oui | Messages d'erreur de validation. |

## Analyse historique (`analyseHistorique600`) — champs produits

`recurrents` (titres normalisés présents ≥ 2 fois), `reconduits` (≥ 2 exercices), `evolutions` (cible/résultat par exercice), `atteintes` (`atteint` / `partiel` / `nonAtteint` / `nonDocumente`), `abandonnes`, `contradictions` (même `id`, cible ou résultat divergent), `sansIndicateur`, `indicateursSansCible`, `moyens`, `sansResultatDocumente` (**absence de résultat documenté ≠ échec**).

---

# Évolutions schéma v1.1.0 (v6.1.0) — migration non destructive (`migrerData600`)

Nouveaux champs de `data` :

| Champ | Type | Description |
|---|---|---|
| `generations` | array de `generation` | Journal des générations IA (plafonné à 5) : cache + métriques. |
| `suppressions` | array de `suppression` | Journal des effacements individuels (plafonné à 20). |
| `parametres` | `parametres` | Paramètres figés à l'enregistrement : `rpc` (booléen) — un changement de RPC invalide le cache (`alerteParametres600`). |

Champs de `generation` : `id`, `at`, `paramsHash` (empreinte dossier × perspective × RPC × paramètres — hit = **0 appel IA**), `params` (`paramsGen` : `exercice`, `nb`, `strategies`, `ambition`, `ctx`), `nbDemande`, `nbPropositions`, `valides`, `rejetes`, `erreurs`, `provider`, `model`, `appels` (toujours **1**), `octetsContexte`, `octets`, `dureeMs`, `contexte` (snapshot figé : `sig`, `role`, `rpc`, `provider`, `model`, `at`), `nonAnalyses` (items : `doc`, `name`, `raison`, `taille`), `sig`, `role`, `rpc`.

Champs de `suppression` : `type` (`objectif`/`proposition`), `id`, `at`.

Nouveaux champs de `proposition` (v6.1.0) : `strategie` (`continuite`/`progression`/`innovation`/`developpement`), `justification`, `echeance`, `jalons` (array), `moyens`, `dependances`, `risques` (array), `aConfirmer` (array), `variantes` (array de `variante` : `niveau` = `consolidation`/`progression`/`ambition_renforcee`, `cible`, `justification`, `hypotheses`, `moyens`, `dependances`), `generationId`, `conservee` (bool — jamais écrasée par une régénération), `labelStatut` (« Proposition IA — à discuter »). Le statut `ecartee` est ajouté à l'enum.

Nouveaux champs de `extraction` (v6.1.0) : `contexte` (snapshot), `nonAnalyses`, `dureeMs`, `octetsContexte`, `fusion` (compteurs `ajoutes`/`completes`), `sources` (rapport `verifierSources600`), `note`.

Règles v6.1.0 : plus de troncature silencieuse à 6 000 car. (fenêtres mots-clés + tête/fin, passages non transmis **signalés** dans `nonAnalyses`) ; vérification des sources (`verifierSources600` : doc existant + extrait conforme, sinon `fiabilite=a_verifier`) ; contexte figé au lancement (`sig`, `role`, `rpc`, `provider`, `model`) ; fusion non destructive (`fusionObjectifs600` : jamais d'écrasement, un historique valide n'est jamais remplacé par une extraction vide/invalide) ; anti double lancement ; hors ligne strict = IA en ligne bloquée, **IA locale autorisée** ; effacements journalisés dans `suppressions`.

## v1.2.0 (v6.1.1) — lien GPEC ↔ SMART

| Champ | Où | Description |
|---|---|---|
| `competences` | `objectif.competences[]`, `proposition.competences[]` | Tableau d'ids stables du référentiel de compétences (`CPT-…`, schéma `eap_refcomps611`). Lien multiple sans duplication. Une compétence n'est jamais une habilitation ; l'IA propose des liens, jamais des niveaux de maîtrise. Migration non destructive depuis v1.1.0 (tableau vide ajouté si absent). |

Nouvelles clés de stockage (v6.1.1) : `eap_refcomps611` (référentiel, bibliothèque globale — pas de données personnelles ; statut `interne-non-officiel` ; exemples fictifs) et `eap_competences611` (évaluations isolées `{sigHash:{employee|manager:{campagne,dateEvaluation,provenance,evaluations:{cptId:{requis,auto,manager,cible,justificatifs,statutValidation,historique[]}}}}}` — purgées par « Tout effacer », jamais dans le coffre). Échelle 0–4, 0 = non renseigné (distinct du niveau 1). Anciennes données globales `assitrh_autoeval501` : proposées à la réaffectation **manuelle** uniquement.
