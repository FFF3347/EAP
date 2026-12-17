# Rapport de limites — informations non extractibles / non fiables (v6.0.0)

Ce socle de données extrait des **faits documentés**. Les éléments suivants sont structurellement hors de portée ou à treat avec prudence :

## 1. Non extractibles (absence de trace documentaire)

- **Absence de résultat ≠ échec** : un objectif sans résultat documenté est `non_documente` + `resultat` dans `missing` — jamais `non_atteint`. (Règle absolue du prompt, testée.)
- Tout champ non présent dans les documents → `null` + entrée `missing[]`. **Aucune valeur n'est jamais inventée**, ni par l'IA (règle 1 du prompt), ni par la validation (rejet si `missing` contredit une valeur existante).
- Les **appréciations orales**, échanges informels, promesses non écrites : non documentées → non extractibles.
- Les objectifs **non actés** (simplement évoqués) : extractibles uniquement comme `statut: documente` s'ils figurent dans un document ; jamais comme engagements.

## 2. Fiabilité documentaire

- `fiabilite` reflète le **nombre de documents concordants**, pas la vérité absolue : `haute` = plusieurs documents concordants, `moyenne` = un seul, `faible` = recoupement partiel, `a_verifier` = contradiction détectée (ex. même `id`, cibles différentes — voir fixture `OBJ-2025-9`).
- **Contradictions entre documents** : détectées et remontées (`analyseHistorique600().contradictions`), jamais résolues automatiquement.
- L'extraction tronque chaque document à **6000 caractères** pour le contexte IA : un objectif documenté plus loin dans un très long document peut être manqué → le rapport d'extraction (`valides`/`rejetes`) et le statut permettent de relancer.

## 3. Limites du modèle

- L'extraction est un **1 appel IA explicite** : qualité dépendante du fournisseur (Gemini / NVIDIA NIM / endpoint perso / WebLLM local). En mode local, la qualité d'extraction est celle du modèle local chargé (souvent inférieure).
- **Hors ligne strict** : extraction IA bloquée (message explicite) ; les données déjà extraites restent disponibles localement (0 appel IA à la navigation, par conception).
- Les critères **A (atteignable)** et **R (réaliste/pertinent)** du SMART sont **toujours `inconnu`** : ils se confirment avec le manager, jamais déduits d'un texte.
- **Qualité de formulation SMART ≠ évaluation de la performance** : `smartCritere600` évalue la formulation uniquement.
- **Cibles IA ≠ engagements** : toute proposition d'origine `ia` a `engagement=false` (structurellement imposé par `nouvelleProposition600`).
- Année d'entretien vs exercice évalué : la règle RPC du dossier est appliquée strictement ; si le réglage RPC est modifié après extraction, les objectifs existants dont `exerciceEvalue` devient incohérent sont signalés à la prochaine validation (mais conservés tels quels — pas de réécriture silencieuse).

## 4. Limites techniques

- Stockage `localStorage` : limite de quota navigateur (~5–10 Mo) — le journal `extractions[]` est plafonné à 10 entrées, les objectifs eux-mêmes restent compacts (texte, pas de binaires).
- Pas de chiffrement au repos (cohérent avec le reste de l'app — voir data-map M08).
- Suppression d'un document source : les objectifs restent, mais `objectifsSourcesCassees600()` liste les citations orphelines (le doc supprimé n'apparaît plus dans `docs`). L'objectif n'est pas supprimé automatiquement : décision laissée à l'utilisateur.
- Changement de perspective : données séparées (`employee`/`manager`), jamais fusionnées automatiquement.
- Effacement complet : « Tout effacer » purge `eap_objectifs600` avec tout le reste (test E2E).

## 5. Tests

Validation exclusivement sur **données fictives** (`fixtures/objectifs-fixture.json`, 9 objectifs couvrant : multi-années, reconduit, sans indicateur, indicateur sans cible, qualitatif, multi-indicateurs, résultat non documenté, contradictoire, abandonné, année d'entretien ≠ exercice). Scénarios E2E : `tests/e2e-600.spec.js` (n°123–131) + suite complète existante.

---

# Mises à jour v6.1.0 (générateur)

- **Contexte IA** : plus de troncature silencieuse à 6 000 car. ; au-delà de 30 000 car./document, seules les fenêtres mots-clés + tête/fin sont transmises et le reste est **signalé** dans `nonAnalyses` (budget total 120 000 car. ; au-delà, les documents restants sont listés comme non transmis). Un objectif situé hors fenêtre peut donc être manqué → il est compté dans `nonAnalyses`, jamais ignoré silencieusement.
- **Génération** : 1 appel IA produit toutes les propositions ; la validation locale rejette les citations de documents inexistants (`rejetes`). Une réponse illisible/tronquée n'écrase **rien**.
- **Cache** : `paramsHash` = dossier × perspective × RPC × paramètres. Un changement de réglage RPC invalide le cache et déclenche une alerte (`alerteParametres600`).
- **Variantes d'ambition** : proposées uniquement si justifiables par le dossier ; sinon « non justifiables ». Aucune extrapolation mécanique des tendances.
- **Hors ligne strict** : l'IA en ligne est bloquée, l'IA locale (WebLLM) reste autorisée si le modèle est chargé ; aucun basculement automatique vers le cloud. En local, la qualité dépend du modèle chargé (contexte court, qualité inférieure au cloud sur petit matériel).
- **Métriques** : les chiffres affichés en CI sont **simulés** (stubs) ; voir `benchmark-v610.md`.
- **Atelier d'édition/validation complet, tableau de bord annuel, bilan de fin d'année** : volontairement hors v6.1.0 (v6.2.0+).

## v6.1.1 — limites GPEC & compétences

- Le référentiel 10+10 par défaut est **fictif et interne** : le référentiel APA (dépôt privé) n'est ni repris ni validé ; aucun référentiel non validé n'est présenté comme officiel.
- Échelle 0–4 : **0 = non renseigné**, jamais interprété comme un niveau de maîtrise (distinct du niveau 1) et exclu des moyennes/radar.
- L'IA **n'attribue jamais de niveau de maîtrise** (`niveauxCompetences` supprimé à la validation) ; une compétence n'est jamais une habilitation ; un quiz n'est pas une habilitation non plus.
- Données legacy globales (`assitrh_autoeval501`) : réaffectation manuelle uniquement (jamais rattachées automatiquement à un autre salarié).
- Les évaluations GPEC restent locales (jamais dans le coffre, jamais envoyées à l'IA hors bloc « compétences » explicitement sélectionné, lui-même minimisé).
