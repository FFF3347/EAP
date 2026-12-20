# Rapport v7.1.1 FIABILITÉ — chronologie GF/NR consolidée + correctifs résiduels

**Branche** : `vibe/fiabilite-gfnr-711-04aa88` (base `main` @ `1ab3fa2`) · **PR #110 brouillon** · msg 07300cb3 · **exclusivement corrective** — aucun enrichissement fonctionnel, aucune complexification de l'interface, **aucun merge sans « GO PROD »**.
**Fichier** : `AssistRH-v7_1_1.html` (APP_VERSION 7.1.1). Version en ligne inchangée : **v7.1.0**.

## 1. Anomalie bloquante corrigée (retour utilisateur + contrôle indépendant)

La v7.1.0 consolide mal la chronologie de **C01 successives** : `careerRows434()` fusionnait les lignes par clé `date|GF|NR` sans chaînage des contrats, et `careerChronology438()` marquait « à vérifier » (puis `gfnrObs681()` excluait) toute valeur inférieure à une valeur antérieure — y compris une lecture d'**ancien contrat** au même mois qu'un **nouveau contrat**, et les **baisses réelles documentées** du NR. Résultat : pour un dossier type (juin 2020 : NR 145 C01 AA + NR 150 C01 AB), le simulateur retenait **145** au lieu de **150**. La MoulinetteRetraiteIEG traite ce dossier correctement.

## 2. Nouveau moteur : `c01Chronologie711()` (v7.1.1)

Moteur unique, inspiré du moteur éprouvé de la MoulinetteRetraiteIEG **sans recopier son arbitrage** (« NR max par mois », « dernier fichier importé par contrat »).

- **Périmètre** : `c01Docs711()` = **toutes les fiches C01 du dossier actif** (`docs`), indépendamment du filtre annuel (`yrs`) du rapport. Le simulateur (`gfnrRows681()` → `c01Lignes711(c01Chronologie711(c01Docs711()))`) et la synthèse du rapport (`gfnrSyntheseHtml681()`) utilisent ce même moteur ; le rapport détaillé (`careerLevels433()`) garde son périmètre filtré — la **différence de périmètre est affichée** dans « Sources et hypothèses » (« Périmètre : le simulateur consolide toutes les fiches C01 du dossier actif (N fichiers → M mois documentés) ; le rapport peut n'en retenir qu'une partie (filtre annuel) »).
- **Parsing robuste** : extraction sur le **texte complet normalisé** (et non ligne à ligne) — un PDF extrait sur une seule ligne est lu correctement ; fenêtre bornée à la ligne, à 180 caractères et à la prochaine date ; dates `JJ/MM/AAAA`, `AAAA-MM-JJ`, `MM/AAAA`, `MM-AAAA` ; GF/NR étiquetés ou en paire `GF - NR` (format Moulinette `[X] AAAA GF - NR EC`) ; échelon ; dates de naissance ignorées (en-tête) ; dates futures ignorées (comme la Moulinette).
- **Contrats** : suffixe lu comme la Moulinette (`E\d{5} … AA/AB`, repli nom de fichier) ; **chaînage par (début du contrat = 1er événement ou embauche, suffixe alphabétique)** — les lectures de l'ancien contrat à/ après le début du contrat suivant sont **écartées** (comptées dans `nbSupersedes`, affichées dans les sources).
- **Doublons** : même fichier importé deux fois = une seule lecture (empreinte `nom|contenu`) ; doublons exacts (même mois, mêmes valeurs) fusionnés, références conservées.
- **Éditions successives d'une même C01** : même mois + valeurs différentes → **date d'édition la plus récente** gagne (repli année du document, puis position), jamais l'ordre d'import.
- **Conflits non résolus** (même contrat, même mois, NR différents, ni édition ni année différenciantes) : point marqué **`ambigue`** → `NRPending`/`NRIssue`, **exclu des observations et des projections**, listé dans « Sources et hypothèses » (« N mois non résolu(s) … à vérifier dans les C01 ») — **jamais présenté comme fiable**, et jamais arbitré par NR max / dernier import / ordre alphabétique.
- **Baisse réelle documentée du NR** : conservée comme point réel (plus aucun marquage « baisse » qui l'excluait).
- **Recalcul intégral** : `gfnrObs681`, `projectionCarriere681`, `projectionFenetre681`, `gfnrEligible681`, `gfnrChart681`, `gfnrTableau681`, `gfnrSyntheseHtml681`, `projection434` consomment tous les lignes consolidées. Fenêtre de 10 ans = **glissante, ancrée sur la dernière observation NR documentée** (date de référence affichée : « 10 ans glissants : A–B (n pts) » ; < 2 points = aucune courbe 10 ans, **pas de substitution silencieuse** par la tendance carrière). Phrase exacte « Le passé est utile pour éclairer l'avenir » conservée.

## 3. Cross-check avec la MoulinetteRetraiteIEG (critère GO/NO GO)

Le moteur C01 de la Moulinette est extrait **tel quel** dans `tests/fixtures/moulinette-c01-ref.js` (regex de `ext('c01')` + consolidation de `nr()`), exécuté en Node sur le **même jeu de données synthétique** que les tests E2E, et comparé point par point à `c01Chronologie711()`.

| Cas (données 100 % synthétiques) | Moulinette (référence) | Assist'RH v7.1.1 | Identique |
|---|---|---|---|
| Référence : 2004-01 NR100 AA · 2010-03 NR120 AA · 2020-06 NR145 AA · 2020-06 NR150 AB · 2024-06 NR155 AB | 100→120→150→155 | 100→120→150→155 | ✅ |
| Sans l'événement 2024 | 100→120→150 (dernier = **150**, pas 145) | 100→120→150 | ✅ |
| 3 C01 (AA, AB, AC), imports inversés | 100→120→150→155→158 | idem | ✅ |
| Même fichier importé deux fois | 100→120→150→155 (pas de doublon) | idem (nbDocsUniques=2) | ✅ |
| PDF mono-ligne (texte sur une seule ligne) | 100→120→150→155 | idem | ✅ |
| Baisse réelle documentée (2024-06 NR 140 après 150) | 100→120→150→140 | 100→120→150→140 (baisse conservée) | ✅ |
| Éditions successives même C01 (2020-06 : 145 éd.2023 vs 150 éd.2025) | 100→150 (dernier fichier) | 100→150 (édition la plus récente) | ✅ |
| Conflit non résolu (2020-06 : 145 vs 150, même année, sans édition) | 100→**150** (arbitrage « max par mois ») | 100 + **mois signalé ambigu, exclu des projections** | ⚠️ divergence **expliquée** : EAP signale au lieu d'arbitrer (conforme au cahier : « si une ambiguïté subsiste, la signaler ») |

**GO/NO GO : aucune divergence historique inexpliquée** entre Assist'RH et la MoulinetteRetraiteIEG sur les mêmes sources — ✅ (la seule divergence est le cas de conflit non résolu, arbitré « max » par la Moulinette et **signalé** par Assist'RH, par conception).

Différences de méthode documentées : (1) Moulinette = max NR par mois et dernier fichier par contrat ; EAP v7.1.1 = chaînage contractuel + date d'édition + signalement des ambiguïtés ; (2) Moulinette ancre sa fenêtre de 10 ans sur la date du jour et retombe sur la tendance carrière si < 3 points ; EAP ancre sur la **dernière observation documentée** et n'affiche **aucune** courbe 10 ans si < 2 points (pas de substitution silencieuse) ; (3) les projections à 60/62/64 restent ancrées sur le dernier NR documenté dans les deux outils.

## 4. Correctifs résiduels v7.0.1

- **`parcFusionner670`** : le repli sur l'ancien id (hash calculé **sans** les compétences) pouvait transférer une décision validée à une suggestion concernant une **compétence différente**. v7.1.1 : le repli ne transfère que si `parcScoreRapprochement681(n, ancien).auto` est confirmé (compétences complètes comprises) ; sinon le cas est marqué `rapprochementAmbigu` (validation humaine) et **l'ancienne décision n'est jamais écrasée**. Test n°347.
- **`parcNumsOK681`** : les cibles numériques sont comparées en **séquence ordonnée** (le rôle compte) : « 3 sur 4 » ≠ « 4 sur 3 » ≠ « 2 sur 4 », mais « 2 sur 4 » = « 2/4 » ; un seul côté chiffré = donnée manquante (pas une preuve). Test n°348.

## 5. UX sanctuarisée (aucun changement structurel)

5 onglets conservés, accès direct au simulateur (accueil + Mon évolution, 1 clic), graphique viewBox 480×400 pleine largeur, améliorations mobiles conservées, toutes les fonctions existantes, traitement local (0 appel IA pour le simulateur), phrase exacte conservée, PIH 2030 / 3 niveaux / passerelle IEG / sauvegardes préservés. **Aucun nouveau menu, sous-menu, tableau de bord ou écran de paramétrage.** Les infos de fiabilité/provenance (périmètre, mois non résolus) sont **discrètes et à la demande** (« Sources et hypothèses » replié). Le défilement est mesuré sur **la page entière** (`document.documentElement.scrollHeight` par onglet — test n°350 + mesure comparative v7.1.0 vs v7.1.1, voir §7).

## 6. Tests

- Nouveaux : `tests/e2e-711.spec.js` **n°337–350 (14/14)** — cas de référence + sans-2024 + 3 C01 inversés + doublon de fichier + PDF mono-ligne + périmètre filtre annuel + conflit non résolu + baisse réelle + éditions successives + cohérence simulateur/rapport/projection434 + correctif parcFusionner670 + séquence ordonnée des cibles + cohérence graphique/tableau + UX sanctuarisée/scrollHeight — **chaque cas multi-C01 est aussi cross-checké contre le moteur Moulinette** (fixture) dans le même test.
- Non-régression : `node tests/check-html.js` = ALL CHECKS PASSED ; **suite Playwright complète : 376/376** (362 existants + 14 nouveaux ; run complet 10,5 min : 375 passed + 1 data-map initialement en échec après renommage du fichier app, corrigé par rescan `tools/inventory-data.py --update` + `--docs`, puis 12/12 sur e2e-datamap).
- Confidentialité : aucune donnée RH réelle dans les tests GitHub (jeu 100 % synthétique) ; 0 appel IA sur tous les parcours testés.

## 7. Mesure UX (page entière)

`document.documentElement.scrollHeight` (page ENTIÈRE, pas seulement la hauteur des panneaux actifs) mesuré par onglet, v7.1.0 (`main`) vs v7.1.1 (branche), mêmes données synthétiques et mêmes conditions — mesures brutes `docs/mesures-ux-v711.jsonl` :

| métrique (mobile 390 px) | v7.1.0 | v7.1.1 | écart |
|---|---|---|---|
| contrôles visibles (total 5 onglets) | 94 | 94 | 0 |
| champs requis | 0 | 0 | 0 |
| clics parcours simulateur | 4 | 4 | 0 |
| scrollHeight page entière — accueil | 3030 | 3030 | 0 |
| — dossier | 3388 | 3388 | 0 |
| — analyser | 3622 | 3622 | 0 |
| — evopro | 5689 | 5689 | 0 |
| — reglages | 2260 | 2260 | 0 |
| largeur horizontale 320/390/430 px | 320/390/430 | 320/390/430 | aucune (pas de débordement) |
| desktop 1440 : graphique / panneau / main / aside | 1000 / 1127 / 1440 / 0 px | idem | 0 |
| texte du graphique (équiv. px) | 25 | 25 | 0 |
| temps de chargement | 669 ms | 616 ms | −53 ms |
| appels IA | 0 | 0 | 0 |

**Conclusion : aucune régression UX** — v7.1.1 n'ajoute aucun contenu visible par défaut (les lignes périmètre / mois non résolus sont dans « Sources et hypothèses », `<details>` replié).

## 8. Livrables

- `AssistRH-v7_1_1.html` (v7.1.1), `tests/e2e-711.spec.js`, `tests/fixtures/moulinette-c01-ref.js`
- Ce rapport, `docs/fiche-recette-v711.md` (recette utilisateur : import, rapport, exactitude GF/NR + chronologie, projections, futur EAP, simplicité)
- README (changelog + « en revue »), feuille de route (ligne 7.1.1), `docs/ordre-integration-pr.md` (état msg 07300cb3, ligne 18)
- **PR #110 brouillon** soumise à revue avant toute fusion définitive — **aucun merge sans « GO PROD »**.
