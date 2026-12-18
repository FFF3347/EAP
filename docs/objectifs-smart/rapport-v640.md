# Rapport v6.4.0 — suivi annuel des objectifs SMART (recette)

Branche `vibe/suivi-annuel-640-04aa88` (basée sur la tête de la PR #98 corrigée, branche `vibe/plan-annuel-630-04aa88` @ `ef78e2a`). PR **#99 en brouillon** — aucun merge sans « GO PROD ». Fichier renommé `AssistRH-v6_4_0.html`, `APP_VERSION='6.4.0'`. Ordre d'intégration : **#98 puis #99** (`docs/ordre-integration-pr.md`). Données 100 % fictives.

## 1. Suivi d'un objectif (n°211, n°220)

Le plan annuel v6.3.0 sert de support de suivi : chaque carte d'objectif confirmé comporte, **par indicateur**, un repli « Suivi — libellé (n mesures) » avec :
- **dernière mesure** affichée (valeur + date + commentaire + difficulté éventuelle) ;
- bouton principal **« ✎ Mettre à jour »** ouvrant un formulaire inline : date **préremplie au jour courant**, champ mesure **uniquement si la cible est numérique** (objectif qualitatif → commentaire/constat/jalon, aucune mesure artificielle), commentaire facultatif, difficulté/besoin d'accompagnement ;
- **historique des mesures replié** avec bouton « Corriger » par mesure.

Enregistrement via `suiviAjouter640` → `p.suivi[]` (ajout uniquement). **0 appel IA**. **La saisie d'une mesure ne modifie jamais le statut ni `aReconfirmer`** (n°214 : confirmé reste confirmé et reste dans le plan).

## 2. Calcul automatique de la progression (n°212)

`progression640(p, indIdx)` calcule un **taux d'avancement vers la cible** (0–100 %, borné) à partir de la valeur initiale **uniquement si sa source est vérifiée** (`documentee`/`saisie_manuelle`), de la dernière mesure et de la cible courante :
- hausse : `(last − v0)/(cible − v0)` ; **baisse** : `(v0 − last)/(v0 − cible)` ; **v0 = 0** : `last/cible` ; cible = v0 géré ; **plage/qualitatif/non numérique → aucun %** ; **référence incertaine (`a_confirmer`) ou mesure manquante → aucun calcul** ;
- **multi-indicateurs** : calcul par indicateur ; **changement de cible** : recalculé sur la cible courante (n°212 : 50→200 donne 33,3 %).
- Distinct d'une variation de l'indicateur ; libellé explicite : « avancement vers la cible : X % (**indicateur local — pas une évaluation de performance**) » — jamais de note de performance, jamais de classement.

## 3. Vue synthétique

Le plan reste la vue synthétique : par objectif — résultat attendu, indicateurs (tous), dernière mesure, cible, échéance, avancement (barre compacte `.pfbar640` quand pertinent), action principale « Mettre à jour ». Historique et détails restent repliés. Aucun nouvel onglet, aucun tableau de bord.

## 4. Historisation et corrections (n°213, n°217, n°218)

- `p.suivi[]` conserve date, valeur/constat, commentaire, difficulté, provenance (`saisie`), index d'indicateur. **Aucune mesure n'est jamais écrasée** : la correction crée une nouvelle entrée `remplace=<ancien>` et marque l'ancienne `remplacePar=<nouveau>` (lien bidirectionnel, n°213 : 2 entrées conservées, active = corrigée).
- Échec d'écriture (`writeLocal410 → false`) → retour `false`, toast, **rien perdu** (n°217).
- Migration non destructive : props legacy sans `suivi` → liste vide, 0 erreur (n°218). Modifications de définition/cible d'un objectif confirmé restent soumises à re-confirmation (atelier v6.2.1, n°214).
- **Structure prête pour le bilan v6.5.0** (data-map D94–D96) sans le développer.

## 5. Export (n°215)

L'export A4/PDF v6.3.0 (corrigé Phase 1 : filtre `verifie===true`, masquage, échappement, pagination) ajoute par objectif la ligne « Dernière mesure : … le … — avancement vers la cible X % » quand une mesure existe. 0 appel IA. Propositions écartées toujours absentes.

## 6. Isolation et confidentialité (n°216)

Le suivi vit dans `eap_objectifs600`, isolé **dossier × perspective × exercice** : mesure enregistrée côté salarié invisible côté manager (partition vierge testée), exercices séparés (filtre plan v6.3.0 Phase 1). Hors ligne, stockage local, exclusions coffre inchangées.

## 7. Recette et métriques UX

- `node tests/check-html.js` : **ALL CHECKS PASSED**.
- `tests/e2e-640.spec.js` n°210–220 : **11/11**. Suite complète : **245 passed / 1 failed** avant rescan data-map (l'échec = `--check` de version, résolu par le rescan de cette branche) → 246/246 attendu en CI.
- Métriques à périmètre identique (`docs/captures-v640/mesures-ux.json`) : atelier **≤ 24 commandes visibles** (inchangé vs v6.2.1/v6.3.0), plan ouvert avec suivi replié **≤ 26**, 0 débordement horizontal à 390 px plan+suivi ouverts, boutons focusables + Tab OK (n°219), carte 448 px desktop / 358 px mobile (inchangé/réduit).
- Captures : `docs/captures-v640/` (desktop + mobile 390, plan avec mesure et barre d'avancement, export PDF avec mesure).
- Parcours testés : objectif historique → confirmé → plan → mesure → suivi (n°211) ; correction sans perte (n°213) ; cible modifiée → re-confirmation (n°214) ; séparation exercices/dossiers/perspectives (n°203 Phase 1 + n°216) ; indicateurs multiples et qualitatifs (n°205 + n°212 + n°220) ; export PDF (n°215) ; mobile+clavier (n°219) ; 0 appel IA partout hors génération explicite (n°211, n°218) ; échec de sauvegarde (n°217) ; migration (n°218).

## 8. Limites restantes connues

- L'avancement est un indicateur local d'avancement vers la cible, pas une trajectoire prévisionnelle (pas d'extrapolation de date d'atteinte).
- La barre est affichée uniquement quand le calcul est pertinent (référence vérifiée + mesure + cible numérique) ; sinon rien n'est affiché (neutre).
- L'export PDF liste la dernière mesure par objectif ; l'historique complet des mesures reste consultable dans l'app (pas dans le PDF par défaut — configurable plus tard si besoin RH).
- v6.5.0 (bilan) et v6.6.0 (bibliothèques) ne sont pas anticipés : seules les structures (D94–D96, `devMoyens`) sont en place.
- WebGPU jamais testé sur GPU réel en CI ; clés de test fictives (format non détectable).
