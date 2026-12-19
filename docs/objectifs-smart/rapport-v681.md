# Rapport de recette — Assist'RH v6.8.1
## Consolidation v6.8.0 + Simulateur GF/NR + simplification UX réelle

Branche `vibe/simulateur-gfnr-681-04aa88` — **PR brouillon**, base `main` @ `2aa825d` (v6.8.0 en ligne). **Aucun merge sans « GO PROD » explicite.** Présentation des résultats avant toute fusion.
Date de recette : 2026-12-19. Données de test : **fictives uniquement** (C01 fictives, clé fictive).

---

## 1. Consolidation v6.8.0 (conservation des décisions, anti-doublons, compatibilité)

- **Suggestions reformulées/régénérées** : `parcFusionner670` reconnaît désormais une suggestion reformulée par **similarité de Jaccard** (`similariteTexte681`, tokens normalisés sans accents, seuil ≥ 0,5) en plus de l'id stable : la suggestion retrouvée **conserve l'id d'origine et sa décision** (retenue/écartée/intégrée, `objectifId`) — test n°284 (IA reformule l'action → statut « retenue » préservé, même id, aucun doublon).
- **Historique des décisions** : chaque décision (retenue/écartée/intégrée) est journalisée dans `gen.historique[]` (50 dernières max), **préservé à toutes les sauvegardes** (y compris après l'appel IA — correctif : l'enregistrement IA le conservait auparavant à tort) — tests n°284/285.
- **Compatibilité des sauvegardes** : une sauvegarde v6.8.0 (sans `historique`) se lit telle quelle et se voit ajouter l'historique à la première décision — test n°285.
- **Propositions (re)générées** : une proposition dont l'intitulé est **similaire (≥ 0,6)** à une proposition existante non écartée n'est **pas ajoutée en double** ; la proposition existante et sa décision (ex. « validée manuellement ») sont conservées — test n°286. (Les écartées restent ré-proposables, comme en v6.3.0 — comportement validé non remis en cause.)
- **Acquis non remis en cause** : SMART v6.0+, PIH 2030 v1.1.0 (10 orientations publiques sourcées), parcours 670, biblio 660 — test n°289.

## 2. Simulateur GF/NR (espace dédié, sans nouvel onglet)

- **Accès** : bouton identifiable **« 📈 Simulateur GF/NR »** dans **Mon évolution** (evopro) **et sur l'accueil** (1 clic depuis l'accueil : onglet evopro + panneau ouvert) — test n°280. **5 onglets principaux inchangés.**
- **Moteurs réutilisés, sans duplication des calculs** : `careerLevels433()` (historique réel chaîné depuis l'embauche, fiches C01), `birth434()`, `projection434()` (cohérence avec le rapport affichée), `careerChart433()` (graphique historique GF/NR) — plus un moteur de fenêtre `projectionFenetre681`.
- **Fenêtre de 10 ans glissante DYNAMIQUE** (`last.x − 10 … last.x`) — **aucune année fixe** (le piège `x >= 2013` de la MoulinetteRetraiteIEG est volontairement évité) — test n°281 (`fen.from` calculé depuis les données).
- **3 courbes simultanées, visuellement distinctes** : historique NR (points/ligne bleue), tendance carrière ancrée (tirets bleus), tendance 10 ans glissants (pointillés orange) + **scénario perso facultatif** (violet tirets-pointillés, libellé « simulation — jamais une donnée réelle ») — tests n°281/283.
- **Projections ancrées sur le dernier NR documenté** (`lastNR + pente × Δannées`) — aucune extrapolation artificielle des promotions GF ; aucune promotion hypothétique présentée comme acquise — test n°281 (`ancreOK`).
- **Tableau comparatif** : NR estimés à **60 / 62 / 64 ans** (calculés depuis la date de naissance) + **horizon personnalisable** ; rythmes moyens NR/an des deux périodes ; **verdict factuel** (accélération / stabilité / ralentissement) — test n°281.
- **Données insuffisantes** : < 2 points → **aucune projection** (ni carrière ni 10 ans), message explicite, aucune courbe trompeuse ; C01 sans NR → « Aucune donnée… » — test n°282.
- **Sources et hypothèses** accessibles à la demande (détails replié) ; paramètres avancés (naissance, horizon, scénario) **repliés par défaut**.
- **100 % local** : 0 appel IA, 0 quota, aucune donnée personnelle transmise, **indépendant de la génération du rapport** — tests n°280/281 (`calls = 0`).
- **Synthèse conservée dans le rapport Assist'RH** (restitutions niveaux 1/2/3 : « Simulateur GF/NR (indicatif) ») — test n°288.

## 3. Gains UX mesurés (avant/après, parcours réels)

Méthode : Playwright chromium, **mode défaut** (Options avancées repliées), mobile **390 px**, contrôles visibles **circonscrits au panneau d'onglet actif** (pas le total HTML), données fictives identiques (EA + C01 + 3 écarts GPEC + 1 objectif confirmé + parcours recalculé). Captures : `docs/captures-v681/` (avant = v6.8.0, après = v6.8.1, desktop 1280 + mobile 390). JSON brut : `docs/captures-v681/mesures-ux-v681.json`.

| Métrique (mode défaut, 390 px) | v6.8.0 | v6.8.1 | Δ |
|---|---|---|---|
| Contrôles visibles, total 5 panneaux | **166** | **91** | **−45,2 %** (cible −30 %) |
| … dont evopro (Mon évolution) | 105 | 29 | −72,4 % |
| … dont accueil | 14 | 15 | +1 (bouton Simulateur GF/NR) |
| Clics sur 4 parcours réels (simulateur depuis accueil / parcours pro / lancer analyse / voir rapports) | 8 | 6 | **−25 %** (cible −20 %) |
| Accès simulateur GF/NR depuis l'accueil | 3 clics (onglet + rapport + déplier) | **1 clic** | −2 clics |
| Nouveaux champs obligatoires | 0 | 0 | 0 |
| Onglets principaux | 5 | 5 | 0 |
| Appels IA (navigation + simulateur + parcours) | 0 | 0 | 0 |
| Débordement horizontal 320/390/430 px | non | non (320/390/430) | OK |
| Temps de chargement | 656 ms | 645 ms | −11 ms |

**Coupe réalisée** (divulgation progressive, sans toucher aux espaces de premier niveau — contrainte validée n°169) :
- « Mes compétences » reste un espace de **premier niveau**, mais sa grille détaillée (« Modifier mes niveaux », ~100 contrôles) et la gestion du référentiel passent en `<details>` **fermés par défaut**, avec une règle CSS ciblée qui masque réellement le contenu fermé (`#gpec-…:not([open])>*:not(summary){display:none!important}` — comportement standard des navigateurs) ; un **résumé GPEC toujours visible** (`gpec-synthese681`) indique compétences/évaluations/écarts et comment modifier.
- La boîte à outils evopro (`sec-tools440`) passe en « Options avancées » (`adv520`).
- Le simulateur GF/NR est un **bouton principal** de Mon évolution (et de l'accueil), son panneau replié par défaut.
- Tout reste accessible et testé (les tests E2E tournent avec Options avancées ouvertes et accèdent aux grilles par id : 0 perte fonctionnelle).

## 4. Recette automatisée

- `node tests/check-html.js` : **ALL CHECKS PASSED**.
- `tests/e2e-681.spec.js` : **19/19** (n°280-298) — n°280-289 (lot initial) + **Phase 1 contre-audit n°290-298** : n°290 stagnation NR = points réels, projection ET fenêtre 10 ans ancrées sur la dernière observation (2024, pas le dernier changement 2022) ; n°291 période réellement couverte affichée par tendance ; n°292 aucun chiffre/projection pour un âge déjà dépassé ; n°293 unification exacte des calculs simulateur↔rapport (mêmes dates décimales, mêmes observations triées : |Δ estimate| < 1e-9) ; n°294 scénario perso isolé par dossier + progression nulle (0) acceptée et persistée ; n°295 décisions jamais transférées sur la seule similarité textuelle (type + indicateur/cible chiffré + moyens + contexte + compétences + échéance ; ambigus signalés « à valider manuellement » ; doublons intra-génération éliminés) ; n°296 doublons de propositions au sein d'un même lot IA ; n°297 décisions historiques conservées et restituées (« Décisions passées ») même si la suggestion disparaît ; n°298 graphique mobile unique (1 seul SVG, viewBox 360, axes chiffrés NR + années, légende lisible), 0 débordement 320/390/430 px — version/module/boutons 1 clic ; simulateur (moteurs réutilisés, fenêtre 10 ans dynamique, ancré, tableau 60/62/64, rythmes, verdict, cohérence rapport) ; données insuffisantes ; scénario distinct ; conservation décisions à la reformulation (parcours + propositions) ; rétrocompat v6.8.0 ; gains UX mesurés (−45,2 % contrôles, −25 % clics, 1 clic simulateur, 0 required, 0 appel IA, 320/390/430 px) ; synthèse dans le rapport ; non-régression PIH/strat.
- **Suite complète** : voir §5 (résultat final).
- `python3 tools/inventory-data.py --check` : OK après rescan au HEAD.

## 5. Résultat final de la suite

Suite complète Playwright (chromium, `npx playwright test`) : **322/322** au HEAD `4c27d12` (après rescan data-map), puis **331/331** après la Phase 1 contre-audit (9,7 min, 0 échec) au HEAD final de la branche. check-html : ALL CHECKS PASSED. e2e-681 19/19 (n°280-298), e2e-680 15/15, e2e-613 n°169 OK (« Mes compétences » reste un espace de premier niveau), e2e-630 n°204 OK (dédoublonnage borné au même exercice), e2e-433/434/670 non régressés (projection434 unifiée : mêmes dates/observations que le simulateur).

## 6. Évaluation des critères de validation pour engager la v7.0.0

| Critère | Seuil | Mesuré | OK |
|---|---|---|---|
| Non-régression | suite complète 0 échec | 321/322 au 1er passage (seul échec = data-map, résolu par rescan au HEAD) → 322/322 après rescan | ✅ |
| Gains UX contrôles | −30 % | −45,2 % (166 → 91 ; test n°287 : 90 ≤ 116) | ✅ |
| Gains UX clics | −20 % | −25 % | ✅ |
| Simulateur GF/NR en 1 clic, 0 IA | oui | oui (n°280) | ✅ |
| 0 perte fonctionnelle / 0 nouvel onglet / 0 saisie obligatoire | oui | oui (n°287) | ✅ |
| Conservation décisions + compat sauvegardes | oui | n°284/285/286 | ✅ |
| Cohérence GF/NR + données absentes | oui | n°281/282 | ✅ |
| Correctifs contre-audit Phase 1 (ancrage obs, stagnation, période, âge dépassé, dates unifiées, scénario isolé/0, multi-critères décisions, doublons, historique, mobile) | oui | n°290-298 (9/9) | ✅ |

**Conclusion** : les critères sont satisfaits → la **v7.0.0 peut être engagée** (évolution vers un assistant de développement professionnel : indicateurs SMART du futur EAP introduits par « Le passé est utile pour éclairer l'avenir », consolidation PIH 2030 contextualisée au métier sans inventer d'objectifs/indicateurs individuels, passerelle IEG facultative indépendante et cloisonnée). La v7.0.0 fera l'objet d'une **PR distincte, présentée avant fusion** — aucune fusion dans cette PR.

## 7. Limites

- Projections **indicatives** (régression linéaire ancrée) : seule la CNIEG fait foi ; la passerelle IEG (MoulinetteRetraiteIEG) reste facultative et cloisonnée.
- La fenêtre 10 ans nécessite ≥ 2 points NR dans la fenêtre ; sinon seule la tendance carrière est affichée (jamais de courbe trompeuse).
- Le résumé GPEC accompagne « Mes compétences » en vue par défaut ; les grilles détaillées (« Modifier mes niveaux », gestion du référentiel) restent accessibles en dépliant les sections repliées de « Mes compétences » (contenu réellement masqué quand fermé).

## 8. Fichiers livrés

- `AssistRH-v6_8_1.html` (renommé depuis v6_8_0 ; `APP_VERSION='6.8.1'`) : module `__EAP681` (simulateur GF/NR), consolidation `parcFusionner670`/`similariteTexte681`/historique/dedup, synthèse rapport `gfnrSyntheseHtml681`, coupes UX (`adv520` sur tools440 ; grilles GPEC en `<details>` fermés à masquage effectif + résumé `gpec-synthese681`), note biblio v6.8.1 + fixture v1.1.0.
- `tests/e2e-681.spec.js` (n°280-289) ; sed de version sur `tests/*.spec.js`, `index.html`, flyer.
- Captures `docs/captures-v681/` (avant/après desktop + mobile) + `mesures-ux-v681.json`.
- Docs : `README.md` (changelog/roadmap/version), `docs/strategic-v6v7/04-feuille-de-route-v6-v7.md`, `docs/ordre-integration-pr.md`, data-map rescanée.
