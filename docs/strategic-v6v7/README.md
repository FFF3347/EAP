# 🎯 Cadrage stratégique V6/V7 — Assist'RH

Mission de **cadrage uniquement** demandée le 2026-12-17 (message `312ce3d6-79a9-4d91-8bd6-5b8f282bea01`), exécutée sur la branche documentaire `vibe/roadmap-v6v7-docs-04aa88`, **après finalisation de la v6.1.0** (tête `2dc727c` de la branche `vibe/generateur-smart-610-04aa88`, PR #90 en brouillon).

- **Version de référence analysée** : v6.1.0 (branche `vibe/generateur-smart-610-04aa88`) — aucune modification du fichier app, aucune régression visée (voir § Critères d'acceptation).
- **Aucune fonctionnalité développée ici** : ce dossier est 100 % documentaire.
- **Aucun merge ni déploiement** sans « GO PROD » explicite du propriétaire.

## 🎓 Conventions de lecture (obligatoires)

Chaque affirmation de ce dossier porte un marqueur :

| Marqueur | Signification |
|---|---|
| **[FAIT]** | vérifié par inspection directe du dépôt concerné (chemin de fichier cité) ou de l'API GitHub le 2026-12-17 |
| **[PROPOSITION]** | recommandation de l'auteur de ce cadrage, à discuter/arbitrer |
| **[À VALIDER]** | nécessite une validation explicite (propriétaire, expert métier, juridique/DPO) avant toute action ; rien de marqué « À VALIDER » ne doit être présenté comme acquis |

Règles permanentes rappelées : aucune donnée RH réelle n'est transférée ni publiée ; les dépôts privés ne sont jamais cités au-delà des éléments communiqués par le propriétaire ; un résultat de quiz n'est **ni une habilitation ni une validation de compétence** ; une proposition IA n'est **jamais un engagement acté** ; les référentiels non validés ne sont **jamais présentés comme officiels** ; aucune donnée médicale, de handicap ou de situation familiale n'entre dans le générateur d'objectifs ni dans aucune évaluation professionnelle.

## 📦 Les 9 livrables

| # | Fichier | Contenu |
|---|---|---|
| 1 | [01-audit-sources-complementaires.md](01-audit-sources-complementaires.md) | Audit des 6 autres dépôts GitHub du propriétaire : visibilité/licence, données disponibles, correspondances, risques, conditions de réutilisation |
| 2 | [02-matrice-correspondance-interprojets.md](02-matrice-correspondance-interprojets.md) | Matrice source ↔ données Assist'RH (data-map) ↔ schéma SMART v1.1.0 : exploité / sous-exploité / potentiel / doublons |
| 3 | [03-carte-interconnexions.mermaid.md](03-carte-interconnexions.mermaid.md) | Carte mentale Mermaid de l'architecture cible : Métier ↔ Compétences ↔ Objectifs SMART ↔ Indicateurs ↔ Actions ↔ Formations ↔ Résultats ↔ Mobilité |
| 4 | [04-feuille-de-route-v6-v7.md](04-feuille-de-route-v6-v7.md) | Feuille de route V6/V7 actualisée : hypothèse du propriétaire confrontée à la roadmap réelle du dépôt, réordonnancements justifiés |
| 5 | [05-evolutions-modele-donnees-futures.md](05-evolutions-modele-donnees-futures.md) | Évolutions prévues du schéma de données (v1.2+) — **aperçu, NON appliqué à la v6.1.0** |
| 6 | [06-matrice-valeur-complexite-risque-dependances.md](06-matrice-valeur-complexite-risque-dependances.md) | Matrice valeur métier / complexité / risque / dépendances par proposition, chacune reliée à sa source |
| 7 | [07-quick-wins.md](07-quick-wins.md) | Quick wins : forte valeur, faible effort, faible risque |
| 8 | [08-charge-relative-par-version.md](08-charge-relative-par-version.md) | Charge relative estimée par version (S/M/L/XL), avec hypothèses |
| 9 | [09-prerequis-arbitrages-validations.md](09-prerequis-arbitrages-validations.md) | Prérequis, arbitrages et validations nécessaires (licences, référentiels, exclusions, passerelle retraite) |
| 10 | [10-retour-utilisateur-v621.md](10-retour-utilisateur-v621.md) | **Retour utilisateur réel 2026-12-18** : comparaison v6.1.3/v6.2.1 (33 documents) + 9 priorités intégrées à la feuille de route (6.4.0/6.5.0), principe « plus de données = restitution plus simple » |

## 🔗 Intégration à la cartographie des données

La famille **F10 « Opportunités interprojets V6/V7 (NON implémenté) »** a été ajoutée à `docs/data-map/data-map.json` (items D71–D82) : chaque opportunité y est enregistrée comme `missing` (absente du produit) ou `toQualify`, **jamais comme exploitée**, avec un lien vers ce dossier. Les fonctionnalités actuelles restent dans les familles F1–F9. Voir `docs/data-map/README.md`.

## 🧭 Sources analysées (visibilité vérifiée le 2026-12-17 via l'API GitHub)

| Dépôt | Visibilité | Licence | Audit |
|---|---|---|---|
| `FFF3347/CapsulesQFPourTous` | **public** | aucune (pas de fichier LICENSE) [FAIT] | [01](01-audit-sources-complementaires.md#b-capsulesqfpourtous) |
| `FFF3347/MoulinetteRetraiteIEG` | **public** | LICENSE = **CC BY-NC 4.0** [FAIT] | [01](01-audit-sources-complementaires.md#c-moulinetteretraiteieg) |
| `FFF3347/CartoBasOP` | **public** | aucune (pas de LICENSE) [FAIT] | [01](01-audit-sources-complementaires.md#e-cartobasop-et-cartobase) |
| `FFF3347/APA_Cockpit` | **privé / inaccessible** (404 public + 404 API authentifiée) [FAIT] | inconnue | [01](01-audit-sources-complementaires.md#a-apa_cockpit) — contenu **non publiable** [À VALIDER] |
| `FFF3347/Temp-Perso` | **privé / inaccessible** [FAIT] | inconnue | [01](01-audit-sources-complementaires.md#d-temp-perso) — [À VALIDER] |
| `FFF3347/CartoBase` | **privé / inaccessible** [FAIT] | inconnue | [01](01-audit-sources-complementaires.md#e-cartobasop-et-cartobase) — [À VALIDER] |

Liste publique complète du profil (9 dépôts) : `BoisDesTouyas`, `CapsulesQFPourTous`, `CartoBasOP`, `DomoticzLinky` (AGPL-3.0), `EAP`, `light-show`, `LOWLIGHT-ASTEROID-BELT-3D` (MIT), `lowlight-worlds` (MIT), `MoulinetteRetraiteIEG` [FAIT].

## ✅ Critères d'acceptation (rappel de la demande) et statut

| Critère | Statut dans cette livraison |
|---|---|
| Aucune régression de la v6.1.0 | ✅ aucun fichier fonctionnel touché (app, tests inchangés) ; `check-html` + specs data-map/docs re-joués |
| Aucun développement en cours annulé/modifié | ✅ v6.1.0 (PR #90) et v6.0.0 (PR #89) non touchées |
| Aucune fonctionnalité dupliquée | ✅ matrice 02 + règle « ne pas réinventer D33 (GPEC existant) » |
| Chaque proposition reliée à une source identifiable | ✅ colonne « Source » dans 02/06, chemins de fichiers cités |
| Fait / proposition / à valider distingués | ✅ marqueurs ci-dessus dans tous les docs |
| Aucune divulgation de données confidentielles | ✅ dépôts privés documentés sans contenu ; aucune donnée RH réelle ; aucun secret |
| Architecture cohérente avec l'autonomie d'Assist'RH | ✅ 03/05/09 : local, hors ligne strict, séparation dossiers/perspectives, pas de dépendance réseau inter-dépôts, pas de fusion d'apps |
| Aucun merge/déploiement sans GO explicite | ✅ PR en **brouillon**, aucun merge effectué |
