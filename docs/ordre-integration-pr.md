# Ordre d'intégration des PR empilées (anti-conflits)

État au 2026-12-17 — 4 PR **brouillon**, aucune mergée sans « GO PROD » explicite. Les branches sont empilées ; GitHub recalcule automatiquement le diff d'une PR quand sa base avance, mais **l'ordre de merge ci-dessous doit être respecté** pour garder chaque diff lisible et les conflits triviaux.

| Ordre | PR | Branche | Base | Contenu | Action au merge |
|---|---|---|---|---|---|
| 1 | #89 | `vibe/objectifs-smart-600-04aa88` | `main` | v6.0.0 — socle données SMART | merge squash → `main` ; puis rebase des PR suivantes |
| 2 | #90 | `vibe/generateur-smart-610-04aa88` | `main` (était la branche de #89) | v6.1.0 — générateur intelligent | après #89 : `git rebase --empty=drop main` sur la branche, push `--force-with-lease`, CI reverte, merge squash |
| 3 | #91 | `vibe/roadmap-v6v7-docs-04aa88` | `main` (depuis la tête #90) | cadrage stratégique V6/V7 — **docs uniquement** (`docs/strategic-v6v7/`, data-map F10) | après #90 : rebase `--empty=drop main`, force-with-lease, CI, merge squash (peut aussi merger avant #90 : contenu documentaire indépendant, mais la data-map F10 référence la branche — préférer après) |
| 4 | #92 | `vibe/contre-audit-611-04aa88` | `main` (depuis la tête #90) | contre-audit v6.1.0 — correctifs confidentialité/isolation/fiabilité + tests n°144–151 + rapport | après #90 (et #91 si doc) : rebase, force-with-lease, CI, merge squash |
| 5 | #93 | `vibe/gpec-competences-611-04aa88` | `main` (depuis la tête #92) | v6.1.1 — GPEC & compétences (référentiel éditable, historisation, lien SMART, radar, schéma v1.2.0) | après #92 : rebase, force-with-lease, CI, merge squash |

## Règles opérationnelles

1. **Jamais de merge sans « GO PROD »** explicite du propriétaire (squash via GraphQL ; REST mutating bloqué par le token App).
2. **Jamais de suppression de branche de PR avant son merge** (ferme la PR automatiquement).
3. Après chaque merge dans `main` : rebase des branches restantes (`git rebase --empty=drop main`), push `--force-with-lease` (jamais `--force` simple), la CI se rejoue seule.
4. Chaque PR reste en **brouillon** tant que la CI n'est pas verte ; un commit vide (`ci: …`) peut servir à relancer les checks après un changement de base (les workflows ne tournent que sur `pull_request` ciblant `main`).
5. En cas de conflit après rebase : résoudre en préservant **les deux côtés** pour les docs, et en gardant la version la plus récente du code app (check-html + suite E2E tranchent).

## Convention d'identifiants data-map (anti-collision)

- `D01–D70`, `M01–M08` : cartographie v6.1.0 (PR #89/#90).
- `D71–D82` + famille **F10** : **réservés à la PR #91** (opportunités interprojets V6/V7).
- `D83+` : ajouts ultérieurs (ex. v6.1.1 GPEC & compétences, famille F11) — ne jamais réutiliser D71–D82 ailleurs.
