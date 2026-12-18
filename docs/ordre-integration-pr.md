# Ordre d'intégration des PR empilées (anti-conflits)

État au 2026-12-18 (GO PROD 77b706cd) — PR #89→#100 **toutes mergées** dans `main` (squash ; #100 `3ed57d0` = correctif pages blanches au clic des 3 cartes de l’Accueil en mode Assistant). En cours : **#98** (v6.3.0, `vibe/plan-annuel-630-04aa88`), puis **#99** (v6.4.0) et **#101** (v6.5.0, basée sur #99) — ordre de merge : **#100 → #98 → #99 → #101**, aucune merge sans « GO PROD » explicite.

État au 2026-12-18 — PR #89→#97 **toutes mergées** dans `main` (dernière : #97 `3808f25` = v6.2.1). Correctif prioritaire en attente : branche `vibe/fix-cartes-accueil-assistant-04aa88` (PR brouillon) — **pages blanches au clic des 3 cartes de l’Accueil en mode Assistant** (le panneau cible restait dans la barre latérale masquée en CSS ; `switchTab` repasse désormais en mode onglets avant d’afficher). À merger **avant #98** : même fichier app, même fonction `switchTab` ; #98/#99 héritent le correctif au rebase. Ensuite #98 puis #99 (brouillons, CI vertes).


État au 2026-12-17 — PR #89→#94 **mergées** dans `main` (squash, via « GO PROD » ; dernier : `a6915ab` = v6.1.2, PR #94). Trois PR en cours : **#95 brouillon** (v6.1.3), **#96 brouillon** (v6.2.0, basée sur #95), **#97 brouillon** (v6.2.1, basée sur #96), aucune mergée sans « GO PROD » explicite. GitHub recalcule automatiquement le diff d'une PR quand sa base avance, mais **l'ordre de merge ci-dessous doit être respecté** pour garder chaque diff lisible et les conflits triviaux.

État au 2026-12-18 — PR #89→#97 **toutes mergées** dans `main` (squash, via « GO PROD » ; dernières : #95 `7772f64` v6.1.3, #96 `208a23c` v6.2.0, #97 `3808f25` v6.2.1, branches rebases `--onto` + `--force-with-lease` entre chaque merge). Une PR en cours : **#98 brouillon** (v6.3.0, branche `vibe/plan-annuel-630-04aa88`, base `main` @ `3808f25`), aucune mergée sans « GO PROD » explicite. GitHub recalcule automatiquement le diff d'une PR quand sa base avance, mais **l'ordre de merge ci-dessous doit être respecté** pour garder chaque diff lisible et les conflits triviaux.

| Ordre | PR | Branche | Base | Contenu | Action au merge |
|---|---|---|---|---|---|
| 1 | #89 | `vibe/objectifs-smart-600-04aa88` | `main` | v6.0.0 — socle données SMART | merge squash ✅ `bd1c97c` |
| 2 | #90 | `vibe/generateur-smart-610-04aa88` | `main` | v6.1.0 — générateur intelligent | merge squash ✅ `cbfd010` |
| 3 | #91 | `vibe/roadmap-v6v7-docs-04aa88` | `main` | cadrage stratégique V6/V7 — **docs uniquement** (`docs/strategic-v6v7/`, data-map F10) | merge squash ✅ `d08061f` |
| 4 | #92 | `vibe/contre-audit-611-04aa88` | `main` | contre-audit v6.1.0 — correctifs confidentialité/isolation/fiabilité + tests n°144–151 + rapport | merge squash ✅ `11c29ff` |
| 5 | #93 | `vibe/gpec-competences-611-04aa88` | `main` (depuis la tête #92) | v6.1.1 — GPEC & compétences (référentiel éditable, historisation, lien SMART, radar, schéma v1.2.0) | merge squash ✅ `fca1b6c` |
| 6 | #94 | `vibe/nvidia-relay-cors-612-04aa88` | `main` (depuis la tête #93) | v6.1.2 — relais CORS local NVIDIA + libellés UI dynamiques par fournisseur | merge squash ✅ `a6915ab` |
| 7 | **#95** | `vibe/stabilisation-ux-613-04aa88` | `main` (@ `a6915ab`) | **v6.1.3 — stabilisation & simplification UX** : correctifs C01–C04 (isolation `ctx` SMART, minimisation IA renforcée + alias + aperçu, migration GPEC non destructive, contrôle des valeurs dans les citations) + UX (un seul espace « Mes compétences », générateur 1 bouton principal, libellés utilisateur, 0 débordement 390 px) + `docs/UX_PRINCIPLES.md` + `docs/audit-ux-v613.md` + `docs/rapport-v613.md` + tests n°165–172 | merge squash ✅ `7772f64` |
| 8 | **#96** | `vibe/atelier-smart-620-04aa88` | `main` (depuis la tête #95) | **v6.2.0 — atelier interactif SMART** : 3 temps (historique / préparer / construire, devise « Le passé est utile pour éclairer l’avenir »), édition simple + brouillon, restauration de l’original IA, confirmation manuelle (re-confirmation si modification substantielle), repère synthétique local + SMART actionnable recalculé en local, 0 appel IA hors génération explicite, tests n°178–184, rapport `docs/objectifs-smart/rapport-v620.md`, captures `docs/captures-v620/` | merge squash ✅ `208a23c` |
| 9 | **#97** | `vibe/fiabilisation-atelier-621-04aa88` | `main` (depuis la tête #96) | **v6.2.1 — fiabilisation & simplification de l'atelier SMART** : citations contradictoires rejetées (« exacte » = passage réel uniquement), preuves limitées aux passages transmis, re-confirmation après modification substantielle d'un confirmé, migration GPEC sans écrasement des métadonnées, UX ≤ 24 commandes visibles + bouton contextuel, tests n°185–193, rapport `docs/objectifs-smart/rapport-v621.md`, captures `docs/captures-v621/` | merge squash ✅ `3808f25` |
| 10 | **#98** | `vibe/plan-annuel-630-04aa88` | `main` (@ `3808f25`) | **v6.3.0 — plan d'action annuel & exports** : correctifs contre-audit (négations avec adverbes, doc multi-exercices, `valeurInitialeSource` documentée/saisie/à confirmer, migration `idsAvant`, dédoublonnage des régénérations + historique des écartées) + « Mon plan annuel » (confirmés triés par échéance, 0 appel IA, re-confirmation après modif) + `devMoyens` facultatifs + export A4/PDF (confirmés seuls, annexe facultative) + structure prête v6.4/v6.5/v6.6 ; tests n°194–202, rapport `docs/objectifs-smart/rapport-v630.md`, captures `docs/captures-v630/` | **brouillon** : merge squash sur « GO PROD » uniquement |

## Règles opérationnelles

1. **Jamais de merge sans « GO PROD »** explicite du propriétaire (squash via GraphQL ; REST mutating bloqué par le token App).
2. **Jamais de suppression de branche de PR avant son merge** (ferme la PR automatiquement).
3. Après chaque merge dans `main` : rebase des branches restantes (`git rebase --empty=drop main`), push `--force-with-lease` (jamais `--force` simple), la CI se rejoue seule.
4. Chaque PR reste en **brouillon** tant que la CI n'est pas verte ; un commit vide (`ci: …`) peut servir à relancer les checks après un changement de base (les workflows ne tournent que sur `pull_request` ciblant `main`).
5. En cas de conflit après rebase : résoudre en préservant **les deux côtés** pour les docs, et en gardant la version la plus récente du code app (check-html + suite E2E tranchent).

## Convention d'identifiants data-map (anti-collision)

- `D01–D70`, `M01–M08` : cartographie v6.1.0 (PR #89/#90).
- `D71–D82` + famille **F10** : **réservés à la PR #91** (opportunités interprojets V6/V7).
- `D83+` : ajouts ultérieurs (v6.1.1 GPEC & compétences = famille F11, D83–D88 ; **v6.3.0 plan annuel & exports = famille F12, D89–D93**) — ne jamais réutiliser D71–D82 ailleurs.
