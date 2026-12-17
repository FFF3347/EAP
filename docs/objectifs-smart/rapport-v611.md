# Rapport de correction et de recette — v6.1.1 (GPEC & compétences + contre-audit Phase 1)

Date : 2026-12-17 — branche `vibe/gpec-competences-611-04aa88` (stackée sur `vibe/contre-audit-611-04aa88` = PR #92, elle-même stackée sur PR #90).
Base : commit audité `2dc727c`. **Données 100 % fictives** dans tous les tests. Aucun merge sans « GO PROD ».

## Phase 1 — correctifs préalables (détail dans `contre-audit-v611.md`, tests n°144–151)

| Domaine | Correctif | Test |
|---|---|---|
| Confidentialité | minimisation structurelle avant envoi IA en ligne (lignes sensibles exclues, identifiants masqués même si « anon » décoché, filet de sécurité `geminiIndexOnce`/`nvidiaIndexOnce595`, prévisualisation des compteurs, aucun masquage en local) | n°144, n°145 |
| Isolation | `eap_gen610` imbriqué `{__defaut,[sig]:[role]}` (migration non destructive) ; affichage toujours de la partition courante pendant/après un appel | n°146, n°147 |
| Persistance | `objSave600` : `writeLocal410=false` sans exception = `{ok:false}` tracé | n°148 |
| Purge | `wipeAllDevice593` purge `assitrh_autoeval501` + les deux orthographes `assitrh_`/`assistrh_` (coquille historique = cause racine) | n°149 |
| Fiabilité documentaire | `validateProposition610` : justification documentaire obligatoire + extrait vérifiable, INEXISTANT/non vérifiable rejetés, exercice normalisé + nb tronqué (tracés) | n°150, n°151 |
| Diagnostic SMART | recalcul systématique après échéance/jalons | n°151 |

## Phase 2 — v6.1.1 GPEC & compétences (tests n°152–160)

| Exigence | Réalisation | Test |
|---|---|---|
| Enrichir D33 sans second module | module `__EAP611` greffé à côté de `#sec-autoeval501` | n°152 |
| Référentiel configurable 10+10, ids stables, versionné, import/export local | `eap_refcomps611`, schéma v1.0.0, statut `interne-non-officiel`, exemples **fictifs** ; le 10+10 APA (privé) non repris | n°152 |
| Échelle 1–4 conservée ; non renseigné ≠ niveau 1 | échelle 0–4, `0 = non_renseigne`, exclu des moyennes et du radar | n°153, n°157 |
| APA 10+10 non validé → pas de compétences officielles inventées | statut affiché « interne — non officiel » ; source fictive affichée | n°152 |
| Historisation par compétence (requis/auto/manager/cible, campagne, date, provenance, justificatifs, statut, historique) | `eap_competences611[sig][role].evaluations[cptId].historique[]` poussé à chaque campagne (plafond 30) | n°153 |
| Migration sans perte ; legacy jamais auto-rattaché | bannière + bouton « Réaffecter vers CE dossier » (provenance `legacy-manuelle`), jamais automatique | n°154 |
| Interconnexion SMART (sélection explicite) | 5 cases à cocher (`params.comps` dans `eap_gen610[sig][role]`), 0 appel IA au changement, bloc COMPÉTENCES du prompt conditionnel et minimisé | n°155, n°159 |
| L'IA n'attribue jamais de niveau | `niveauxCompetences` supprimé à la validation + règle prompt n°10 + warning | n°155 |
| Chaque proposition développement justifiée | `validateProposition610` (Phase 1) : justification documentaire obligatoire | n°150 |
| Radar enrichi : actuel/requis/cible/évolution ; vues métier/transverse ; non renseigné non déformant | `renderRadar611` : 4 séries, 2 vues, trous pour les 0, moyennes sur renseignées seules | n°157 |
| Schéma SMART v1.2.0 | `competences[]` sur objectif/proposition, `migrerData600` non destructive, `schema-v1.2.0.json` + dictionnaire | n°156, n°140 |
| Hors ligne strict préservé | génération cloud bloquée, module GPEC 100 % local | n°160 |
| Purge « Tout effacer » couvre les nouvelles clés | `eap_refcomps611`, `eap_competences611` en `known[]` | n°158 |
| 0 appel IA à la navigation | onglets GPEC inclus | n°159 |

## Recette

- `node tests/check-html.js` → **ALL CHECKS PASSED**
- Suite E2E complète : **177/177** avant v6.1.1 ; après v6.1.1 : 38/38 sur les specs 600/610/611-audit/611 (177 + 9 nouveaux = 186 au total en suite complète — rejouée en CI)
- data-map : famille **F11** (D83–D88) — 83 items, 10 familles, taux 91,3 % ; `inventory --update/--docs/--check` OK
- docs : schéma v1.2.0, dictionnaire, mapping, limites, PRIVACY.md §9, README (roadmap + changelog), flyer v6.1.1

## Limites résiduelles

- Le référentiel par défaut est fictif ; les vraies bibliothèques métiers (APA/QF/AI) restent en F10 « à valider » (licences) — voir `docs/strategic-v6v7/`.
- Le bloc « compétences » du prompt reprend les évaluations de la partition courante ; en cas de doute, décocher les cases (défaut : rien).
- L'atelier d'édition complet des liens compétence↔objectif est reporté à la v6.2.0 (volontairement non anticipé).
