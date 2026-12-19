# Rapport de recette — Assist'RH v6.8.0
## Alignement stratégique (socle public versionné, ex. Enedis PIH 2030 « Agir en grand »)

Branche `vibe/alignement-strategique-680-04aa88` — **PR #105 MERGEE** (squash `24a03f6`, GO PROD du 2026-12-19) : v6.8.0 en ligne, base `main` @ `07c8e35`. CI de la PR verte avant merge (check-html 15 s, playwright 9 m 44 s) ; CI main + Pages vérifiées après merge.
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
  - Socle **public embarqué** (`stratSocle680`, id `biblio-strat-enedis-pih2030`, version **1.1.0**, dateMaj 2026-12-19 — sources actualisées : communiqué de presse PIH 2030 du 24/04/2026, charte sécurité 2021, plan de vigilance 2025 « Branchés Sécurité », livret PIH 2030 (PDF), via `sourceUrl2`/`dateSource2` par ressource) : **10 orientations** (sécurité zéro accident, réseau résilient, expérience client, territoires, qualité de fourniture 48 h, grande électrification, environnement, numérique, coopération transverse, compétences/transmission), chacune avec **sourceUrl, dateSource, périmètre, version, statut `public`, conditions de réutilisation** et **exemples de déclinaison par famille métier** (APA / QF / Agences Interventions) marqués « proposés par Assist'RH, non officiels ».
  - **Mise à jour sans refonte** : `docs/objectifs-smart/fixtures/enedis-pih2030-v1.1.0.json` (identique au socle embarqué) importable via l'import JSON existant (même id = remplacement, cycle export/import OK, provenance conservée, fictifs exclus hors mode démo).
- **Croisement intelligent et local** : `stratPertinentes680(texte)` — pertinence 100 % déterministe (mots-clés de l'orientation dans le texte réellement transmis), **≤ 3 orientations**, **aucun rattachement artificiel** si aucun match (test n°265 : dossier « comptabilité fournisseurs » → `[]`).
- **Infusion dans le moteur existant** : `stratBlocPrompt680` injecté dans le **même** appel IA de `promptPropositions610` (0 appel supplémentaire), avec règle absolue n°12 : *ne JAMAIS transposer directement une ambition nationale en objectif individuel* ; en sécurité, prévention + transparence des remontées uniquement, **jamais de sous-déclaration** ; champ `stratRefs[]` ajouté au schéma des propositions (l'IA ne peut citer que des ids fournis). Les bibliothèques « strategie » **importées** ne partent que sur sélection explicite (case famille).
- **Traçabilité** : chaque proposition générée porte `stratRefs` + `stratRefsDetail` (id, label, version, dateMaj, source, sourceUrl, statut, hits) ; affiché en détail replié « Alignement stratégique (orientations publiques) » sur la carte, avec la justification courte (mots du dossier) et la source.
- **Parcours de professionnalisation** : `parcDonnees670` transporte `strat` ; bloc replié « Alignements stratégiques publics détectés (N) — consultables, jamais imposés » dans « Mon parcours de professionnalisation » (source publique, version, déclinaisons non officielles pour les familles détectées) ; la personnalisation IA (1 appel explicite, inchangé) reçoit `orientationsStrategiques` + la même règle anti-transposition.
- **UX** : aucun nouvel onglet (5 onglets inchangés), aucun nouveau contrôle ni saisie obligatoire (une note informative dans le panneau biblio avancé), détails repliés par défaut, devise « Le passé est utile pour éclairer l’avenir » conservée, 0 appel IA à la navigation/consultation, mobile 390 px sans débordement (test n°270 : scrollWidth = 390).

## 3. Recette automatisée

- `node tests/check-html.js` : **ALL CHECKS PASSED** (tous les blocs `node --check` + ids + harnais routeur).
- `tests/e2e-680.spec.js` : **15/15** (n°264-278) — version/module/socle sourcé + fixture valide ; pertinence locale (match sécurité/réseau, aucun match = vide) ; prompt (bloc présent si pertinent, absent sinon, règle anti-transposition, NNI masqué en ligne dans une biblio importée, fictif exclu hors démo, lib importée non transmise sans sélection, biblioPrompt660 délégué) ; génération stub (1 appel, stratRefs ⊆ pertinents, détail version/source, carte affichée) ; parcours (bloc replié, 0 appel, IA 1 appel avec payload + règle) ; import/validation (fixture OK, JSON invalide refusé sans exception, store préservé, pas de doublon, cycle export/import, provenance ≠ nom de fichier) ; non-régression navigation/mobile/devise ; **finalisation (n°271-278)** : ids stables + décisions préservées aux recalculs/IA + fusion sans doublon (271) ; sélecteur unique + intégration idempotente (`deja`) + brouillon sans objectif confirmé (272) ; moyens de développement en libellés humains partout, jamais « parcours670-… » (273) ; constat qualitatif neutre = non évaluable, jamais « non atteint » (274) ; réimport directe du fichier exporté (forme store) (275) ; « à valider » non transmissible + import 9.9.9 remplace l'embarquée 1.1.0, retour après retrait (276) ; mot entier (« poste » ≠ « posteur », « client » ≠ « clientèle ») (277) ; aucun id « CPT-… » visible (info-bulle), 320/390/430 px, devise, compte des contrôles par onglet (278).
- **Suite complète** : **312/312 tests passés (9 m 20 s), 0 échec** sur la branche (toutes les specs `tests/e2e-*.spec.js` + datamap + docs + shots), après correction des 3 assertions e2e-660 (4ᵉ famille « strategie »), du rescan data-map (item D97) et du rognage du flyer (page 2 : 1047 px ≤ 1070).
- `python3 tools/inventory-data.py --check` : OK après rescan au HEAD final (voir §5) — nouveau domaine `www.enedis.fr` qualifié « référence documentaire publique, aucun appel réseau ».

## 3bis. Finalisation (msg f242b1bc) — Phase 1 : correctifs contre-audit + simplification UX mesurée

30 patchs appliqués dans `AssistRH-v6_8_0.html` (`check-html` : ALL CHECKS PASSED) :

- **Parcours (v6.7.0)** : ids de suggestions **stables** (`parcIdStable670`, hash FNV du contenu métier) + **fusion idempotente** (`parcFusionner670`) aux recalculs déterministes **et** après l'appel IA — décisions retenue/écartée/intégrée et `objectifId` préservés, **0 doublon** (n°271) ; **un seul sélecteur** d'objectif (`#parcours-obj670`, hors des cartes) au lieu d'un par carte (n°272) ; **brouillon effectif même sans objectif confirmé** (« Créer un brouillon lié », réutilisé à la réintégration, jamais de second brouillon) ; intégration **idempotente** (`deja:true`, moyens sans doublon) (n°272) ; moyens de développement **en clair** (`devMoyenLabel680`) dans la carte plan, l'export A4/PDF et les restitutions niveaux 1/2/3 — jamais d'id technique « parcours670-… » ni d'objet brut (n°273).
- **Bilan (v6.5.1)** : un constat qualitatif **neutre** n'est plus jamais compté « non atteint » → état `constate` + statut `non_evaluable` ; « pas réalisé » → `non_atteint` (n°274).
- **Bibliothèques (v6.6.0)** : réimport **directe** du fichier exporté (forme store `{schemaVersion,libs[]}`) sans manipulation JSON (n°275) ; ressources « à valider / en attente / non validées » **jamais transmissibles** à l'IA hors mode démo (n°276) ; une version importée valide du même id **remplace effectivement** l'embarquée (`stratLibs680` : importées prioritaires, dedup par id) — retour à l'embarquée 1.1.0 après retrait (n°276) ; matching **par mot entier** (`stratMotPresent680`) : « poste » ≠ « posteur », « client » ≠ « clientèle » (n°277) ; mots-clés APA erronés retirés (« appui/protection des agents » ne désigne pas l'APA).
- **Stratégie (v6.8.0)** : rattachement **par proposition** (`stratPourProposition680`) — chaque objectif ne reçoit que les orientations pertinentes pour **lui** (n°267 : proposition générique → `stratRefs []`, proposition sécurité chantier/consignation/EPI → `STRAT-SEC-01`) ; sélection explicite « strategie » respectée dans **toutes** les transmissions IA, y compris le parcours (3ᵉ arg de `stratPertinentes680` dans `parcDonnees670`) ; socle embarqué **v1.1.0** (sources actualisées, `sourceUrl2`/`dateSource2`), régénéré depuis la fixture `enedis-pih2030-v1.1.0.json`.
- **Lisibilité (Phase 4)** : évaluation GPEC sans id « CPT-… » affiché (info-bulle « réf. CPT-… » uniquement, n°278) ; 320/390/430 px sans débordement horizontal ; devise exacte conservée ; 5 onglets inchangés ; alignements et justifications toujours repliés par défaut.

### Mesure UX réelle — v6.7.0 (prod, main @ 07c8e35) vs v6.8.0 (branche PR #105), données fictives identiques
(3 écarts GPEC, 1 objectif confirmé avec moyens, 3 documents, mobile 390 px + desktop 1280 px ; script Playwright dédié, JSON brut : `docs/captures-v680/mesures-ux-v680.json`)

| Métrique | v6.7.0 | v6.8.0 | Δ |
|---|---|---|---|
| Contrôles visibles, total 5 onglets (mobile) | 542 | 541 | −0,2 % |
| … dont sélecteurs sur l'écran le plus dense (evopro, 3 cartes de pistes) | 53 | 51 | **−2** (1 sélecteur unique au lieu d'un par carte) |
| Cartes visibles / hauteur moyenne / max (mobile) | 3 / 328 / 328 px | 3 / 328 / 328 px | 0 (ajouts v6.8.0 repliés par défaut) |
| Champs obligatoires visibles | 0 | 0 | **0** |
| Onglets | 5 | 5 | **0** |
| Appels IA (navigation + parcours déterministe + consultation) | 0 | 0 | **0** |
| Temps de chargement mesuré | 590 ms | 592 ms | +2 ms |

Bilan honnête des objectifs de la phase 5 : **0 nouvelle saisie obligatoire ✓, 0 nouvel onglet ✓, 0 appel IA redondant ✓, 0 perte fonctionnelle ✓ (15/15 e2e-680 + 312/312 suite complète), −30 % de contrôles visibles sur écrans complexes ✗ non atteint** — livraison volontairement conservative : la simplification mesurée porte sur la déduplication du sélecteur (−2 sur l'écran le plus dense) ; les suppressions/regroupements de contrôles (Phases 2-3) et la réduction de hauteur des cartes (Phase 4) sont des **pistes retenues pour une prochaine itération, hors v6.8.0**, afin de ne pas fragiliser les 312 tests existants. Principe respecté : « la complexité reste dans le moteur, jamais dans l'expérience utilisateur ».

## 4. Comparatif UX (périmètre identique v6.7.0 → v6.8.0)

- Onglets principaux : **5 → 5** (aucun ajout).
- Nouvelles saisies obligatoires : **0**. Nouveau paramétrage stratégique : **aucun** (le socle public est actif d'office quand pertinent ; les libs importées restent opt-in).
- Nouveaux contrôles visibles par défaut : **0** (une note texte dans un panneau déjà replié ; les alignements sont dans des `<details>` fermés).
- Appels IA : navigation/consultation/validation/export = **0** ; génération d'objectifs = **1 (inchangé, le bloc stratégique y est intégré)** ; personnalisation parcours IA = **1 sur clic explicite (inchangé)**.

## 5. Résultat final de la suite

Suite complète Playwright du 2026-12-19 sur la branche `vibe/alignement-strategique-680-04aa88` (PR #105, brouillon) après finalisation : **312 passed, 0 failed (9 m 20 s)** — aucune régression + 15 tests e2e-680 (n°264-278). `check-html` : ALL CHECKS PASSED. `inventory-data.py --check` : OK (v6.8.0, 104 items, domaine `www.enedis.fr` qualifié D97). Flyer : 2 pages A4 (PDF 518 Ko régénéré, page 2 = 1047 px ≤ 1070). Captures `docs/captures-v680/` vérifiées visuellement (desktop + mobile 390 px, bloc alignements déplié, aucune donnée sensible).

## 6. Limites restantes

- Le socle embarqué est un **snapshot** (dateMaj 2026-12-19) : les prochaines communications Enedis passent par le JSON réimporté (mécanisme prévu), pas par une mise à jour auto de l'app.
- La pertinence repose sur des mots-clés (déterministe, explicable) : elle peut manquer une correspondance sémantique fine — d'où l'affichage « mots du dossier » qui rend le lien auditable, et l'absence totale de rattachement quand rien ne correspond.
- Les exemples de déclinaison sont des **propositions non officielles** d'Assist'RH, jamais des règles métier : aucune cible officielle n'est jamais affichée comme telle.
- Aucune donnée RH n'accompagne le socle ; seules les orientations publiques (≤ 3 pertinentes) sont ajoutées au prompt, minimisées ligne à ligne.

## 7. Fichiers livrés

- `AssistRH-v6_8_0.html` (renommé depuis v6_7_0 ; `APP_VERSION='6.8.0'`) : famille `strategie` + 2 types (additif), module `__EAP680`, patchs `promptPropositions610` / `genererPropositions610` / `rendrePropositions610` / `parcDonnees670` / `parcoursIA670` / `renderParcours670`, note UI `biblio-strat680-note`.
- `docs/objectifs-smart/fixtures/enedis-pih2030-v1.1.0.json` (socle public importable).
- `tests/e2e-680.spec.js` (n°264-278, 15/15) ; sed de version sur `tests/*.spec.js`, `index.html`, flyer. Mesure UX : `docs/captures-v680/mesures-ux-v680.json`.
- Docs : `README.md` (badge/liens/roadmap/changelog/version en ligne), `docs/strategic-v6v7/04-feuille-de-route-v6-v7.md` (ligne 6.8.0), `docs/ordre-integration-pr.md` (état post-GO PROD + v6.8.0), `PRIVACY.md` §13, `docs/objectifs-smart/README.md`, flyer (1 puce, 2 pages A4 vérifié), data-map rescanée, captures `docs/captures-v680/`.
