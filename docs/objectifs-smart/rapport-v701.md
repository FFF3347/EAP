# Rapport de recette — Assist'RH v7.0.1 (consolidation, Phase 1)

**Branche** : `vibe/correctifs-701-04aa88` (base `main` @ `e09dc09`, v7.0.0 en ligne) · **PR** : brouillon (à numéroter, #108) · **aucun merge sans « GO PROD » explicite**.
**Fichier** : `AssistRH-v7_0_1.html` (`APP_VERSION='7.0.1'`) · tests : `tests/e2e-701.spec.js` n°308–319 + non-régression complète.

## 1. Contexte

La v7.0.0 PROSPECTIVE est en ligne (PR #107, squash `c5ca5a9`). La priorité devient l'adoption, la fiabilité et la simplicité. La Phase 1 (v7.0.1) corrige les anomalies identifiées au contre-audit du **simulateur GF/NR** et de la **conservation des décisions**, sans toucher à l'architecture (5 onglets, aucun nouveau champ, 0 appel IA supplémentaire). La Phase 2 (v7.1.0 SIMPLICITÉ, 4 services dans l'espace central) sera engagée dans une **PR distincte**, uniquement après validation de la v7.0.1.

## 2. Phase 1 — Simulateur GF/NR

| Anomalie | Correctif v7.0.1 | Test |
|---|---|---|
| `gfnrChart681()` plantait quand `projectionCarriere681()` retournait null (1 obs NR, ou plusieurs obs à la même date → d=0) | Historique seul affiché (chemin + points + période couverte), note « Données insuffisantes pour une projection … aucune courbe projetée », **aucun crash** | n°308, n°309 |
| Projection affichée pour un âge déjà dépassé | Règle centralisée : `projection434()` retourne null si `untilX <= anneeDec681(Date.now())` ; idem synthèse et exports | n°310 |
| Divergence possible entre les règles d'éligibilité | **Une seule fonction** `gfnrEligible681(rows,birth,age)` → `{ok, raisons, car, fen, obs, nowX, ageNow, horizonX, horizonPasse, last}` utilisée par le graphique, le tableau, la synthèse, le simulateur et les exports | n°310, n°311 |
| Repères 60/62/64 qui se chevauchent sur le graphique | Niveaux décalés automatiquement (T+12, T+24, …) tant que deux libellés sont à < 16 px | n°312 |
| `gfnrVerdict681()` produisait NaN si pente carrière = 0 (division par zéro) | Pente nulle → « stagnation du NR » explicite ; pente négative → « tendance carrière négative — ralentissement marqué » ; `!Number.isFinite(r)` gardé | n°313, n°314 |
| Période couverte peu fiable sur données anciennes | Légende « Période couverte » = vraies dates documentaires (ex. 1990–2005) | n°315 |
| Historique GF inaccessible hors projection | Détails repliable « Historique GF documenté (n) — aucune projection GF » dans le panneau (GF chaînés depuis l'embauche, aucune promotion future inventée) | n°316 |
| Dossier vide / incomplet / complet | Aucun crash, messages adaptés (« Aucun NR documenté », « Aucune donnée GF/NR… », historique seul si 1 obs, projections si complet), **0 appel IA** | n°319 |

## 3. Phase 1 — Conservation des décisions

Bug identifié : dans `parcScoreRapprochement681()`, les critères `critC` (compétences) et `critE` (échéance) étaient **calculés mais absents de la condition `auto`**.

Correctifs v7.0.1 :

- `auto = sA>=0.5 && typeOK && critR && critM && critI && **critC && critE**` — une **compétence différente, une cible différente ou une échéance modifiée bloque le transfert automatique** ;
- `parcCrit681()` : donnée manquante d'un côté = **false** (pas une preuve de concordance) — idem `parcNumsOK681()` (un seul côté chiffré = donnée manquante) et type/échéance exigés des deux côtés ;
- le schéma IA du parcours (`parcoursIA670`) transmet désormais `competences` (mapping ajouté), pour que le rapprochement multi-critères soit effectif aussi sur les suggestions IA ;
- **préservé** : historique des décisions (`historique[]`, « Décisions passées »), ids stables, anti-doublons intra-génération, rapprochements ambigus signalés (`rapprochementAmbigu`) sans transfert.

Tests : n°317 (compétence/cible/échéance différentes ou manquantes → `auto=false`, aucune décision transférée, ambigu signalé ; tous champs identiques → transfert OK) et n°318 (historique + id stable + anti-doublons). Les seeds des tests existants (n°284, n°285, n°295, n°306) ont été passés en champs réalistes multi-tokens avec `competences`.

## 4. Recette

- `node tests/check-html.js` : **ALL CHECKS PASSED**.
- Spécs ciblées `tests/e2e-701.spec.js` + `e2e-681` + `e2e-700` : **39/39**.
- Suite complète : **351/351** (run complet 344 passed + 7 initially failed, all 7 caused by a version-sed side effect `127.0.0.1`→`127.0.1.1` in test/doc strings — fixed — plus the data-map rescan after rename; rerun of e2e-560/612/bench561/datamap/docs : **32/32**).
- UX mesurée (mode défaut, mobile 390 px, parcours réels, données fictives) : **95 contrôles visibles** (identique v7.0.0, cible « ≤ v7.0.0 » respectée), **6 clics** sur les parcours principaux, **0 champ obligatoire**, simulateur ouvert en **1 clic** depuis l'accueil, **0 appel IA**, aucun débordement à **320/390/430 px**, chargement ~0,7 s.
- Confidentialité : 0 appel IA pour le simulateur (n°319 `calls=0`) ; aucune donnée transmise ; sauvegardes existantes relues telles quelles (rétrocompat n°285).

## 5. Résultat final de la suite

**351/351** (339 acquis + 12 nouveaux n°308–319), 10 m 12 s. check-html : ALL CHECKS PASSED. Data-map rescanée (version 7.0.1).

## 6. Limites

- La projection NR reste **indicative** (régression linéaire ancrée sur le dernier NR documenté) ; seule la CNIEG fait foi.
- Le transfert automatique de décisions exige désormais que **tous** les critères soient renseignés des deux côtés : une suggestion IA sans compétences/échéance ne transférera plus automatiquement (validation humaine) — comportement volontaire (« les données manquantes ne sont pas une preuve »).

## 7. Prochaine étape — v7.1.0 SIMPLICITÉ (PR distincte, après validation)

4 services dans l'espace central (Préparer mon entretien / Simulateur GF/NR / Mon développement professionnel / Mes outils de mobilité), 5 onglets conservés, 1 service à la fois sur mobile (−25 % de hauteur à données/état identiques), simulateur 1 clic, 0 nouvel onglet/champ obligatoire, 0 appel IA supplémentaire, graphique lisible à 320/390/430 px, phrase exacte « Le passé est utile pour éclairer l’avenir » conservée, PIH 2030 + 3 niveaux de restitution + passerelle IEG indépendante + données/sauvegardes préservées. Critères d'acceptation et tests e2e-710 définis dans la feuille de route.

## 8. Fichiers livrés

- `AssistRH-v7_0_1.html` (renommé depuis v7_0_0, `APP_VERSION='7.0.1'`, correctifs ci-dessus)
- `tests/e2e-701.spec.js` (n°308–319) · `tests/e2e-681.spec.js` (n°284/285/295 seeds réalistes) · `tests/e2e-700.spec.js` (n°306)
- `index.html`, `docs/flyer-a4-recto-verso.html` (liens v7_0_1), `README.md`, `docs/strategic-v6v7/04-feuille-de-route-v6-v7.md` (lignes 7.0.1/7.1.0), `docs/ordre-integration-pr.md` (état msg c4bf59dc, lignes 16–17), ce rapport.
