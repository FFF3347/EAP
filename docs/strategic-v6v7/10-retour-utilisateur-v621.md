# 10 — Retour utilisateur réel : comparaison v6.1.3 / v6.2.1 (2026-12-18)

Message propriétaire `61e88fd3-df99-471f-9cb9-f6ae7fcc7451`. Deux rapports **Vision Salarié** générés le 18 décembre 2026 à partir des **mêmes 33 documents** (données réelles de l'utilisateur, traitées localement — aucun envoi externe).

## Constats mesurés [FAIT = retour propriétaire]

| Indicateur | v6.1.3 | v6.2.1 | Lecture |
|---|---|---|---|
| Pages du rapport | 22 | 29 | Rapport plus riche mais plus long |
| Mots | 9 439 | 15 841 | +68 % de volume rédactionnel |
| Lignes d'objectifs/indicateurs analysés | 6 | 14 | Traçabilité documentaire nettement meilleure |
| Répétitions / incohérences entre chapitres | — | présentes | Coût de la richesse : relire demande plus d'effort |

**Verdict acté** : conserver la richesse analytique de la v6.2.1, viser une **lecture sensiblement plus rapide**.

**Principe directeur ajouté à la feuille de route (permanent)** : *plus Assist'RH exploite de données, plus sa restitution doit être simple.*

## Les 9 priorités et leur intégration progressive (sans toucher aux développements en cours #98/#99)

| # | Priorité | Version cible | Découpage proposé | État |
|---|---|---|---|---|
| 1 | Socle commun de **faits documentés**, réutilisé par tous les chapitres du rapport | **6.5.0** (bilan) ; amorce 6.4.0 | Une seule extraction par fait (provenance doc + passage), partagée par tous les chapitres ; plus de ré-extraction par chapitre | [PROPOSITION] planifié |
| 2 | **Contrôle des contradictions** entre chapitres (mêmes faits, interprétations divergentes) | **6.5.0** | Détection locale (0 appel IA) des contradictions sur le socle commun ; signalées, jamais résolues automatiquement | [PROPOSITION] planifié |
| 3 | Distinction stricte **exercice évalué / année d'entretien / année de versement / exercice cible** | **6.4.0** ( amorcée dans #98 : isolation par `exerciceCible`) puis **6.5.0** (rapport) | Généraliser le quadruplet à tout le rapport, pas seulement au plan annuel | partiellement en cours (#98) |
| 4 | Séparer **résultats collectifs** et **contributions individuelles** du salarié | **6.5.0** | Champ provenance collectif/individuel sur les faits du socle ; restitution filtrée | [PROPOSITION] planifié |
| 5 | **Supprimer les répétitions** de questions, faits et recommandations entre chapitres | **6.5.0** (quick win possible en 6.4.0 sur les exports) | Déduplication par fait du socle commun ; un fait = une occurrence + renvois | [PROPOSITION] planifié |
| 6 | **Cohérence objectifs SMART de l'interface ↔ objectifs cités dans le rapport PDF** | **6.4.0** (exports) | Le rapport cite exactement les objectifs confirmés de l'atelier (mêmes ids/statuts), sans reformulation libre | [PROPOSITION] planifié |
| 7 | **Trois niveaux de restitution** : fiche EAP A4 · rapport synthétique de préparation · rapport détaillé + annexes documentaires | **6.5.0** | Un même socle de faits, trois gabarits ; la fiche A4 reste la sortie par défaut | [PROPOSITION] planifié |
| 8 | **Réutiliser les données extraites** pour ces restitutions, **sans nouvel appel IA** | règle permanente, vérifiée à chaque version dès 6.4.0 | 0 appel IA pour toute restitution/naviguation (règle existante renforcée) | [FAIT = règle] étendu |
| 9 | **Pagination des PDF** + suppression des indications interactives inutilisables en PDF | **6.4.0** (quick win sur le moteur d'export existant) | Pas de « cliquez ici » dans un PDF ; pagination propre (déjà amorcée : `tr{page-break-inside:avoid}`) | [PROPOSITION] planifié |

## Règles de non-régression associées

- Aucune perte de la richesse v6.2.1 (14 lignes d'objectifs analysés, traçabilité) — la simplification porte sur la **restitution**, pas sur l'extraction.
- 0 appel IA pour produire ou naviguer dans ces restitutions.
- Les développements en cours (PR #98 v6.3.0, PR #99 v6.4.0) ne sont **pas** remis en cause : les priorités ci-dessus s'ajoutent à la feuille de route, elles ne décalent pas #98/#99.
- Simplicité UX comme critère d'acceptation permanent (voir `docs/UX_PRINCIPLES.md`).

## Liens

- Feuille de route : [04-feuille-de-route-v6-v7.md](04-feuille-de-route-v6-v7.md) (section « Retour utilisateur 2026-12-18 »)
- Principe UX : `docs/UX_PRINCIPLES.md` (« plus de données = restitution plus simple »)
- Ordre des PR : `docs/ordre-integration-pr.md`
