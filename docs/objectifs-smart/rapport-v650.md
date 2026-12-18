# Rapport de recette — Assist’RH v6.5.0 (bilan annuel intelligent & fiabilisation des rapports)

Branche `vibe/bilan-annuel-650-04aa88`, base = PR #99 corrigée (Phase 1). **Brouillon — aucun merge sans GO PROD.**

Données de test : 100 % fictives (fixture + documents synthétiques). Aucun appel IA réel.

## Phase 1 — correctifs contre-audit #98/#99 (livrés sur la branche #99, hérités ici)

| Anomalie | Correctif | Test |
|---|---|---|
| `derniereMesure640` = ordre d’ajout | dernière mesure **active et compatible** selon la **date effective** (`at`) ; égalité = saisie la plus récente ; correction prise en compte | n°221 |
| `parseFloat` sur une plage | `_plage640` : cible « 90-95 % » traitée comme plage (atteinte = dans la plage), jamais comme nombre unique | n°222 |
| cible vs sens incohérents | `progression640` renvoie `{taux:null, incoherent:true}` + libellé « à confirmer » affiché | n°222 |
| saisie numérique invalide | `suiviValider640` refuse **avant** écriture ; le handler garde le formulaire ouvert avec la saisie (toast explicite) | n°223, n°224 |
| null vs zéro | `''` → constat qualitatif (null), `'0'` → vrai zéro ; aucun % artificiel sur qualitatif/jalon | n°222, n°223 |
| mesure réutilisée après modif d’indicateur | `mesureCompatible640` (snapshot libellé/unité + `indId` stable) ; mesures incompatibles exclues du calcul, notées dans l’historique, jamais supprimées | n°225 |
| anciennes cibles perdues | `p.ciblesHist[]` : ancienne/nouvelle cible + unité + provenance (`edition_manuelle`) à chaque édition | n°225 |
| constats qualitatifs absents de l’export | `mesuresTxt640` restitue constat + commentaire + difficulté + avancement | n°226 |
| valeur + nom d’indicateur dans le même document = « documenté » | correspondance **au niveau du passage** (`_segPassage650` : « disponibilité constatée : 98 %. Satisfaction constatée : 90 %. » ne documente PAS 90 % pour la disponibilité), unité compatible, doc historique (année ≤ exercice cible) | n°227 |

## Phase 2 — Socle commun de faits documentés (`__EAP650`)

- `extraireFaitsDoc650` : faits extraits **au niveau du passage** (valeur, unité, date, sujet, docId, année/exercice, provenance `extrait`, passage source) + faits d’état (atteint/non atteint/partiellement/abandonné/incertain), échelons (GF/NR/GR), prime/rémunération (liée/incertaine), collectif sans preuve individuelle.
- `faitsDossier650` : socle commun = faits des documents + valeurs des objectifs (provenance distincte `extrait` / `saisie` / `proposition`). **Pas de second modèle parallèle** : dérivé des structures existantes.
- `contradictions650` : regroupement par sujet normalisé + exercice ; valeurs divergentes → contradiction **visible, statut « non résolue — à clarifier »**, jamais arbitrée silencieusement.
- Test n°229 : scénarios fictifs reproduisant les anomalies observées (GF 10 vs GF 11 même période, atteint vs partiellement atteint, prime liée vs incertaine, 2 échéances CERNE, résultat collectif sans contribution individuelle).

## Phase 3 — Cohérence transversale

Distinction stricte exercice évalué / année d’entretien / année de versement / date du document / exercice cible (le plan filtre déjà sur `exerciceCible`, n°196/n°216). Contradictions centralisées dans une liste courte « À clarifier » (max 10 affichées + compteur) — pas répétées dans chaque chapitre.

## Phase 4 — Bilan annuel automatique (`bilan650`)

Dérivé des objectifs confirmés + mesures de l’exercice choisi. Par objectif : résultat attendu, valeur de référence (+ provenance documentée/saisie/à confirmer), cible, dernière mesure (date effective), évolution/avancement quand calculable, jalons, difficultés, moyens, éléments à confirmer. Statuts : **atteint / partiellement atteint / non atteint / abandonné / non évaluable** — l’absence de mesure = non évaluable, **jamais un échec** ; constats qualitatifs = même valeur documentaire (pas de % artificiel) ; **aucune note globale, aucun classement, aucune décision RH automatisée** ; 100 % local, 0 appel IA. Test n°230.

## Phase 5 — Préparer le prochain EAP (`suggestions650`)

Orientations proposées par objectif (clôturé/reconduit, consolidé, révisé, reconduit à évaluer, + nouveau si moyens de développement renseignés), **toujours `aValiderHumaine:true`** (cases à cocher, rien d’appliqué automatiquement). Phrase exacte conservée : « Le passé est utile pour éclairer l’avenir ». Aucune ressaisie. Test n°231 + UI n°233.

## Phase 6 — Trois niveaux de restitution (`restitutionHtml650`)

Même moteur d’export (popup + impression → PDF), mêmes données, **0 appel IA**, aucune analyse régénérée pour changer de format :

1. **Fiche EAP 1 page** — réalisations majeures, projet professionnel, décisions à obtenir, points prioritaires à clarifier.
2. **Rapport synthétique 3–5 pages** (format privilégié, sélectionné par défaut) — parcours, bilan de l’exercice, indicateurs significatifs, demandes/engagements en attente, professionnalisation, objectifs du prochain exercice.
3. **Rapport complet** — export existant + bilan + contradictions + socle de faits avec passages.

Améliorations d’impression : `page-break-inside:avoid`, `page-break-after:avoid` sur les titres, `.page` par section, barre d’impression masquée à l’impression (`@media print`), aucun texte interactif dans le PDF. Test n°232.

## Phase 7 — Simplicité UI

Aucun nouvel onglet (5 onglets inchangés, n°228). Bilan intégré dans la section « Construire mes objectifs » : 1 bouton « 📊 Mon bilan de l’exercice (n) », choix du niveau de restitution (select 1/2/3) + 1 bouton « Exporter la restitution ». Détails repliés (« À clarifier », « Préparer le prochain EAP »). Le bilan suit l’exercice sélectionné. Mobile 390 px : 0 débordement horizontal (n°233). Isolation dossier × perspective × exercice préservée (n°234 : manager ne voit pas le bilan salarié). 0 appel IA à la navigation/consultation.

## Recette

- `node tests/check-html.js` : ALL CHECKS PASSED.
- `tests/e2e-650.spec.js` : 7/7 (n°228–234).
- Suite complète : voir CI (run local complet vert).
- Métriques : 0 appel IA pour bilan/restitutions/navigation ; 3 niveaux générés depuis les mêmes données ; pagination propre.

## Limites restantes

- La détection de contradictions est volontairement prudente (sujet + exercice) : elle peut regrouper des valeurs de natures différentes sous un même sujet générique (« fait ») — elles restent visibles, à clarifier, jamais arbitrées.
- La fiche A4 (niveau 1) reste une synthèse : le rapport complet (niveau 3) garde toute la richesse analytique.
- v6.6.0 (bibliothèques métiers) non anticipée.
