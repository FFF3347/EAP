# Rapport de recette — Assist'RH v6.8.0
## Alignement stratégique (socle public versionné, ex. Enedis PIH 2030 « Agir en grand »)

Branche `vibe/alignement-strategique-680-04aa88` — PR en **brouillon**, base `main` @ `07c8e35` (v6.7.0 en ligne). Aucun merge sans « GO PROD ».
Date de recette : 2026-12-19. Données de test : **fictives uniquement**.

---

## 1. Sources utilisées (publiques uniquement)

| Source | URL | Contenu retenu |
|--------|-----|----------------|
| Projet d'entreprise (PIH 2030) | https://www.enedis.fr/enedis-en-bref/notre-projet-dentreprise | 3 priorités (réseau harmonieux/robuste/résilient, expérience client simple et fluide, aménagement électrique des territoires), engagements concrets (sécurité, 90 % réalimentés < 48 h, environnement, coopération transverse, compétences), livret PIH 2030 (PDF) |
| Santé et sécurité | https://www.enedis.fr/sante-et-securite | ambition « zéro accident grave ou mortel », 9 règles vitales, 7 risques majeurs, STOP Sécurité, démarche « Branchés Sécurité » (transparence des remontées) |
| Presse (CP PIH 2030, 24/04/2026) | https://www.enedis.fr/presse/enedis-devoile-son-projet-industriel-et-humain-2030-agir-en-grand-pour-reussir-la-grande | grande électrification, investissements réseau, ~3 000 recrutements/an 2026-2028, transmission des savoir-faire |

Aucune source privée, aucun contenu non autorisé (APA_Cockpit, CartoBase, Temp-Perso, etc. restent « à valider » et ne sont PAS utilisés). **Aucun appel réseau** vers ces domaines : les URL sont des références textuelles (`sourceUrl`).

## 2. Ce qui a été livré

- **Socle stratégique léger, versionné, actualisable** : nouvelle famille de bibliothèques `strategie` (mécanisme v6.6.0 réutilisé, schéma 1.0.0 étendu de façon additive et rétrocompatible : types `orientation-strategique` / `exemple-declinaison`).
  - Socle **public embarqué** (`stratSocle680`, id `biblio-strat-enedis-pih2030`, version 1.0.0, dateMaj 2026-12-19) : **10 orientations** (sécurité zéro accident, réseau résilient, expérience client, territoires, qualité de fourniture 48 h, grande électrification, environnement, numérique, coopération transverse, compétences/transmission), chacune avec **sourceUrl, dateSource, périmètre, version, statut `public`, conditions de réutilisation** et **exemples de déclinaison par famille métier** (APA / QF / Agences Interventions) marqués « proposés par Assist'RH, non officiels ».
  - **Mise à jour sans refonte** : `docs/objectifs-smart/fixtures/enedis-pih2030-v1.0.0.json` (identique au socle embarqué) importable via l'import JSON existant (même id = remplacement, cycle export/import OK, provenance conservée, fictifs exclus hors mode démo).
- **Croisement intelligent et local** : `stratPertinentes680(texte)` — pertinence 100 % déterministe (mots-clés de l'orientation dans le texte réellement transmis), **≤ 3 orientations**, **aucun rattachement artificiel** si aucun match (test n°265 : dossier « comptabilité fournisseurs » → `[]`).
- **Infusion dans le moteur existant** : `stratBlocPrompt680` injecté dans le **même** appel IA de `promptPropositions610` (0 appel supplémentaire), avec règle absolue n°12 : *ne JAMAIS transposer directement une ambition nationale en objectif individuel* ; en sécurité, prévention + transparence des remontées uniquement, **jamais de sous-déclaration** ; champ `stratRefs[]` ajouté au schéma des propositions (l'IA ne peut citer que des ids fournis). Les bibliothèques « strategie » **importées** ne partent que sur sélection explicite (case famille).
- **Traçabilité** : chaque proposition générée porte `stratRefs` + `stratRefsDetail` (id, label, version, dateMaj, source, sourceUrl, statut, hits) ; affiché en détail replié « Alignement stratégique (orientations publiques) » sur la carte, avec la justification courte (mots du dossier) et la source.
- **Parcours de professionnalisation** : `parcDonnees670` transporte `strat` ; bloc replié « Alignements stratégiques publics détectés (N) — consultables, jamais imposés » dans « Mon parcours de professionnalisation » (source publique, version, déclinaisons non officielles pour les familles détectées) ; la personnalisation IA (1 appel explicite, inchangé) reçoit `orientationsStrategiques` + la même règle anti-transposition.
- **UX** : aucun nouvel onglet (5 onglets inchangés), aucun nouveau contrôle ni saisie obligatoire (une note informative dans le panneau biblio avancé), détails repliés par défaut, devise « Le passé est utile pour éclairer l’avenir » conservée, 0 appel IA à la navigation/consultation, mobile 390 px sans débordement (test n°270 : scrollWidth = 390).

## 3. Recette automatisée

- `node tests/check-html.js` : **ALL CHECKS PASSED** (tous les blocs `node --check` + ids + harnais routeur).
- `tests/e2e-680.spec.js` : **7/7** (n°264-270) — version/module/socle sourcé + fixture valide ; pertinence locale (match sécurité/réseau, aucun match = vide) ; prompt (bloc présent si pertinent, absent sinon, règle anti-transposition, NNI masqué en ligne dans une biblio importée, fictif exclu hors démo, lib importée non transmise sans sélection, biblioPrompt660 délégué) ; génération stub (1 appel, stratRefs ⊆ pertinents, détail version/source, carte affichée) ; parcours (bloc replié, 0 appel, IA 1 appel avec payload + règle) ; import/validation (fixture OK, JSON invalide refusé sans exception, store préservé, pas de doublon, cycle export/import, provenance ≠ nom de fichier) ; non-régression navigation/mobile/devise.
- **Suite complète** : **296/296 tests passés (8 m 36 s), 0 échec** sur la branche (toutes les specs `tests/e2e-*.spec.js` + datamap + docs + shots), après correction des 3 assertions e2e-660 (4ᵉ famille « strategie »), du rescan data-map (item D97) et du rognage du flyer (page 2 : 1047 px ≤ 1070).
- `python3 tools/inventory-data.py --check` : OK après rescan au HEAD final (voir §5) — nouveau domaine `www.enedis.fr` qualifié « référence documentaire publique, aucun appel réseau ».

## 4. Comparatif UX (périmètre identique v6.7.0 → v6.8.0)

- Onglets principaux : **5 → 5** (aucun ajout).
- Nouvelles saisies obligatoires : **0**. Nouveau paramétrage stratégique : **aucun** (le socle public est actif d'office quand pertinent ; les libs importées restent opt-in).
- Nouveaux contrôles visibles par défaut : **0** (une note texte dans un panneau déjà replié ; les alignements sont dans des `<details>` fermés).
- Appels IA : navigation/consultation/validation/export = **0** ; génération d'objectifs = **1 (inchangé, le bloc stratégique y est intégré)** ; personnalisation parcours IA = **1 sur clic explicite (inchangé)**.

## 5. Résultat final de la suite

Suite complète Playwright du 2026-12-19 sur la branche @ `75ee6cf` : **296 passed, 0 failed (8 m 36 s)** — aucune régression (les 289 tests v6.7.0 et anteriores passent à l'identique) + 7 nouveaux tests n°264-270. `check-html` : ALL CHECKS PASSED. `inventory-data.py --check` : OK (v6.8.0, 104 items, domaine `www.enedis.fr` qualifié D97). Flyer : 2 pages A4 (PDF 518 Ko régénéré, page 2 = 1047 px ≤ 1070). Captures `docs/captures-v680/` vérifiées visuellement (desktop + mobile 390 px, bloc alignements déplié, aucune donnée sensible).

## 6. Limites restantes

- Le socle embarqué est un **snapshot** (dateMaj 2026-12-19) : les prochaines communications Enedis passent par le JSON réimporté (mécanisme prévu), pas par une mise à jour auto de l'app.
- La pertinence repose sur des mots-clés (déterministe, explicable) : elle peut manquer une correspondance sémantique fine — d'où l'affichage « mots du dossier » qui rend le lien auditable, et l'absence totale de rattachement quand rien ne correspond.
- Les exemples de déclinaison sont des **propositions non officielles** d'Assist'RH, jamais des règles métier : aucune cible officielle n'est jamais affichée comme telle.
- Aucune donnée RH n'accompagne le socle ; seules les orientations publiques (≤ 3 pertinentes) sont ajoutées au prompt, minimisées ligne à ligne.

## 7. Fichiers livrés

- `AssistRH-v6_8_0.html` (renommé depuis v6_7_0 ; `APP_VERSION='6.8.0'`) : famille `strategie` + 2 types (additif), module `__EAP680`, patchs `promptPropositions610` / `genererPropositions610` / `rendrePropositions610` / `parcDonnees670` / `parcoursIA670` / `renderParcours670`, note UI `biblio-strat680-note`.
- `docs/objectifs-smart/fixtures/enedis-pih2030-v1.0.0.json` (socle public importable).
- `tests/e2e-680.spec.js` (n°264-270) ; sed de version sur `tests/*.spec.js`, `index.html`, flyer.
- Docs : `README.md` (badge/liens/roadmap/changelog/version en ligne), `docs/strategic-v6v7/04-feuille-de-route-v6-v7.md` (ligne 6.8.0), `docs/ordre-integration-pr.md` (état post-GO PROD + v6.8.0), `PRIVACY.md` §13, `docs/objectifs-smart/README.md`, flyer (1 puce, 2 pages A4 vérifié), data-map rescanée, captures `docs/captures-v680/`.
