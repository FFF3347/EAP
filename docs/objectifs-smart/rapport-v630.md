# Rapport v6.3.0 — plan d'action annuel et exports (recette)

Branche `vibe/plan-annuel-630-04aa88` (base `main` @ `3808f25`, v6.2.1 mergée PR #97 après #95 `7772f64` et #96 `208a23c`). PR **#98 en brouillon** — aucun merge sans « GO PROD ». Fichier renommé `AssistRH-v6_3_0.html`, `APP_VERSION='6.3.0'`. Tests : `tests/e2e-630.spec.js` n°194–209 + mises à jour n°135/n°179/n°191 + **suite complète 228 tests** (226 OK + 2 résolus par la passe documentaire de cette branche : README + data-map). Données 100 % fictives (fixture v1.1.0 + docs DOC1–DOC4 fictifs) ; aucune donnée RH réelle envoyée anywhere.

## 1. Phase 1 — correctifs issus du contre-audit

### 1a. Fiabilité documentaire (`extraitDetail600`, test n°195)
- **Négations avec adverbes** : `_hasNeg621` accepte jusqu'à 2 adverbes entre la négation et le terme (« pas **encore** atteint », « plus … ») ; `_hasPos621` utilise un lookbehind équivalent pour ne PAS compter une forme négative comme positive. « Objectif atteint » cité contre « Objectif **pas encore** atteint » → contradiction → `non_verifiable` (rejet).
- **Document multi-exercices** : une contradiction n'est retenue que si le document ne contient PAS la forme opposée (`&&!_hasPos621(docN,b)`) — une citation littéralement exacte (« Objectif atteint » présent dans « Exercice 2025 : objectif atteint… Exercice 2026 : objectif pas encore atteint ») reste `exacte`, pas rejetée à tort.
- L'inverse reste rejeté : « Objectif atteint en 2025 » vs citation « Objectif pas encore atteint » → contradiction.

### 1b. `valeurInitialeSource` (tests n°196, n°179 mise à jour)
- `validateProposition610` pose `indicateurs[].valeurInitialeSource` = `documentee` si la valeur est retrouvée dans les documents **transmis** (virgule française normalisée des deux côtés : `99,1` == `99.1`), sinon `a_confirmer` (+ warning, jamais rejet silencieux). `atelierSave620` pose `saisie_manuelle` sur édition manuelle de la valeur.
- `repere620` distingue désormais : « dernière valeur connue **(documentée)** » / « valeur de référence **(saisie)** » / « valeur de départ **à confirmer** ». **Écart, progression et « ambitieuse » ne sont calculés que sur une référence vérifiée** (documentée ou saisie) — jamais sur `a_confirmer`.

### 1c. Migration GPEC (`compMigrerLegacy611`, test n°197)
- `idsAvant` = clés des évaluations **mémorisées avant toute modification** ; `dejaIds` n'est construit que depuis `idsAvant`, donc une évaluation nouvellement ajoutée ne peut plus passer pour préexistante lors du contrôle d'intégrité après relecture.
- Test de sensibilité : relecture corrompue de la nouvelle éval (auto lu à 99 au lieu de 1) → migration **échouée**, original `assitrh_autoeval501` **conservé**, éval préexistante validée (requis 4) et métadonnées de campagne **jamais écrasées** ; réexécution propre → succès, archive réversible écrite/reluue, 0 doublon, 2 « déjà présentes ».

### 1d. Régénérations (tests n°135 mise à jour, n°198)
- **Dédoublonnage** : clé `intitulé normalisé|cible|unité|échéance` ; les propositions identiques déjà actives sont ignorées et comptées (`generations[].doublons`) — n°135 : 4 doublons, 0 ajout, total inchangé à 4 ; n°198 : après écarter, régénération = 3 doublons + 1 réapparition active de la jumelle, historique des écartées stable à 1.
- **Protection** : modifiées/conservées/confirmées jamais écrasées (existant inchangé, non destructif).
- **Historique** : les propositions `ecartee` sont regroupées dans un `<details>` « Historique des propositions écartées (n) » replié.
- **Messages techniques** : le statut de génération n'affiche plus de hash de cache (vérifié n°198 : aucun `paramsHash`/hex10 dans le message).

## 2. Phase 2 — « Mon plan annuel » (tests n°199, n°194)
- `planObjectifs630()` = propositions `statut==='validee_manuellement' && !aReconfirmer` de la partition courante, **triées par échéance** ; ids existants réutilisés, aucune ressaisie, aucune duplication.
- Un seul bouton « 📄 Mon plan annuel (n) » pour consulter (bascule du panneau replié par défaut), un seul « ⬇ Exporter le plan (A4/PDF) » + case « Annexe sources » jamais cochée par défaut. Aucun nouvel onglet ; la devise exacte « Le passé est utile pour éclairer l’avenir » est conservée (n°194).
- Champs restitués par objectif : objectif, résultat attendu, indicateur (+unité), valeur de réf (avec sa source), cible, échéance, exercice cible, actions/moyens/jalons/dépendances, compétences mobilisées si renseignées.
- **Re-confirmation** : modification d'un objectif confirmé → `editee` + `aReconfirmer` → exclu du plan (n°199 : plan passe de 2 à 1) ; re-confirmation → réintégré (2). **0 appel IA** sur tout le parcours (compteur vérifié).
- Mention explicite : la confirmation est une « validation locale par toi, ce n’est pas un engagement RH ».

## 3. Phase 3 — Moyens de développement (`devMoyens`, test n°200)
- Zone repliée « Moyens de développement des compétences (facultatif) » par objectif du plan : cases formation / accompagnement / mise en pratique / immersion + champ libre « autres moyens personnalisés ».
- Persistés dans `p.devMoyens` (délégation change/input sur `#planannuel630`), re-rendus cochés après re-rendu, **0 appel IA**. Aucun contenu de bibliothèque inventé — simple préparation structurelle de la v6.6.0 (D90).

## 4. Phase 4 — Export annuel A4/PDF (test n°201 + exemple réel)
- Moteur d'export existant réutilisé (popup `window.open` + barre « Imprimer / Enregistrer en PDF » + `popup.print()`, impression auto après 250 ms) — test n°201 : popup reçue, `prints ≥ 1`, 0 appel IA.
- Contenu : **objectifs confirmés uniquement** (la proposition écartée est absente du HTML, vérifié), tableau A4 (`@page size:A4`) avec n°/objectif/résultat/indicateur/valeur de réf/cible/échéance/actions+moyens+développement/compétences, en-tête « validation locale par l’utilisateur — ce document n’est pas un engagement RH officiel · 0 appel IA ».
- **Annexe facultative** (case off par défaut) : sources et justifications **vérifiées uniquement** (`verifie!==false`), extraits tronqués à 200 car. Sans annexe : aucune référence DOC en clair (vérifié).
- Exemple généré : `docs/captures-v630/exemple-export-plan-annuel-v630.pdf` (1 page A4, avec annexe) et `…-sans-annexe.pdf`, + le HTML source `exemple-export-plan-annuel-v630.html`.

## 5. Phase 5 — UX (tests n°194, n°202 + mesures)

Comparatif **v6.2.1 → v6.3.0, mêmes données fictives, mêmes conditions** (4 docs, génération stubée, `docs/captures-v630/mesures-ux.json`) :

| Mesure | v6.2.1 | v6.3.0 | Commentaire |
|---|---|---|---|
| Commandes visibles `#sec-gen610`, 4 cartes, replis fermés | 17 | **20** | +2 boutons plan +1 case annexe ; objectif ≤ 24 **maintenu** |
| Commandes visibles, plan ouvert (2 confirmés) | — | **22** | ≤ 24 maintenu |
| Hauteur d'une carte (desktop) | 448 px | **448 px** | inchangée |
| Hauteur d'une carte (mobile 390 px) | 383 px | **358 px** | −7 % |
| Débordement horizontal 390 px (cartes + plan ouvert) | 0 | **0** (sw=cw=390) | n°202 |
| Boutons plan au clavier | — | focusables, Tab atteint la section | n°202 |
| Replis du plan | — | fermés par défaut | n°202 |
| Nouveaux onglets / tableaux de bord | 0 | **0** | n°194 |
| Appels IA (consultation/modif/export du plan) | 0 | **0** | n°199–201 |

Captures : `docs/captures-v630/apres-v630-desktop-sec-gen610.png`, `apres-v630-desktop-plan.png`, `apres-v630-mobile-sec-gen610.png`, `apres-v630-mobile-plan.png` (avant = `docs/captures-v621/apres-v621-*.png`).

## 6. Phase 6 — Structure prête pour v6.4/v6.5/v6.6 (sans les développer)
- Aucun nouveau stockage : tout reste dans `eap_objectifs600` (isolation dossier × perspective × exercice inchangée, exclusions du coffre conservées) ; le plan et l'export sont **dérivés** (D92/D93).
- `devMoyens` réserve la forme attendue par les bibliothèques métiers v6.6.0 sans aucune ressource prédéfinie (D90).
- Migrations non destructives (GPEC `idsAvant`, schéma v1.2.0 inchangé — aucun changement de schéma en v6.3.0).
- Data-map : famille **F12**, items **D89–D93** (100 items, 12 familles, taux global 87,5 %, taux produit 91,9 %).

## 6b. Correctifs Phase 1 (contre-audit de la PR #98, avant fusion)

- **Isolation des exercices** (n°203, n°204) : `planObjectifs630()` et l'export filtrent sur l'exercice sélectionné (`exPlan630()` = `params610(...).exercice`) ; le plan se réactualise au changement d'exercice (bouton « Mon plan annuel (n) » + panneau) ; les historiques restent dans le store (3 objectifs 2026/2027/2028 testés simultanément, store intact à 3) ; la clé de dédoublonnage inclut désormais `exerciceCible` (même intitulé/cible mais exercice différent = pas un doublon : 2 props 2026+2027 coexistent).
- **Indicateurs multiples** (n°205) : `repere620` refactorisé en `repereInd630(ind,p)` ; la carte plan et l'export restituent **tous** les indicateurs (une seule carte par objectif, indicateurs en liste/ `<br>` dans le PDF).
- **Fiabilité des valeurs de référence** (n°206 + n°191 MAJ) : `valeurInitialeSource='documentee'` exige désormais le lien valeur ↔ libellé d'indicateur (token ≥ 4 cars dans les docs référencés) ↔ unité compatible ↔ doc historique (année ≤ exercice cible) ; sinon `a_confirmer`. Les propositions legacy sans source explicite passent `a_confirmer` à la migration et ne sont **jamais** assimilées à une saisie ; `repereInd630` traite toute source inconnue comme « à confirmer » — aucune progression/écart/ambition affichée dessus.
- **Export et confidentialité** (n°207, n°208) : annexe = `verifie===true` uniquement (statut absent exclu) ; contenus libres exportés masqués (`masquerIdentifiants600` : email/tél/NNI) ; guillemets échappés dans les attributs (`esc610`/`esc` → `&quot;`, test d'injection `"piège" <b>` neutralisé, valeur round-trip intacte) ; pagination testée à 2/6/10 objectifs (lignes toutes présentes, `tr{page-break-inside:avoid}`) + PDF réel 10 objectifs (`docs/captures-v630/exemple-export-plan-annuel-10-objectifs-v630.pdf`).
- **UX mobile** (n°209 + captures regénérées) : barre plan séparée en 2 lignes (consulter / exporter + annexe regroupée avec Exporter) ; à ≤ 480 px les boutons plan passent en pleine largeur (~324 px à 390 px, 1 ligne, min-height 40 px) ; 0 débordement horizontal plan ouvert ; captures desktop/mobile regénérées sans chevauchement d'en-tête (cadrage par élément).

## 7. Phase 7 — Recette

- `node tests/check-html.js` : **ALL CHECKS PASSED** (29 blocs inline + ids + harnais routeur).
- Suite Playwright complète : **226 passed / 2 failed** avant la passe doc ; les 2 échecs (e2e-docs README, e2e-datamap `--check`) sont résolus **dans cette branche** (README v6.3.0 + `inventory-data.py --update`) → re-run ciblé : e2e-610/620/621/630 = **37/37**, e2e-630 = **16/16** (n°194–209).
- Parcours « confirmé → plan → PDF » : n°199 (confirm ×2 → plan trié → modif → exclu → re-confirm → réintégré, 0 appel) + n°201 (export HTML/popup/print, annexe off/on, écartee absente, 0 appel) — **sans ressaisie ni appel IA**.
- Exemple de plan fictif : captures `apres-v630-desktop-plan.png` (2 objectifs confirmés du fixture : polyvalence échéance 2027-06-30, disponibilité 99,1 %→99,5 % échéance 2027-12-31, devMoyens « formation + accompagnement par un référent fictif »).
- Exemple de PDF : `docs/captures-v630/exemple-export-plan-annuel-v630.pdf` (1 page A4) et version sans annexe.

## 8. Limites restantes connues

- Le plan reprend l'échéance telle quelle (pas de regroupement par trimestre) — volontaire en v6.3.0 (tri simple, lisible) ; v6.4.0 pourra ajouter le suivi sans changer le stockage.
- L'export A4 tient sur 1 page pour 2 objectifs ; au-delà d'environ 6–8 objectifs confirmés, prévoir une pagination (le tableau reste A4 mais multi-pages — le moteur `window.print()` gère déjà, non testé au-delà de 2 objectifs fictifs).
- `devMoyens` est du texte libre + 4 cases fixes ; les bibliothèques v6.6.0 pourront structurer davantage (ressources référencées) sans migration destructive.
- La re-confirmation après modification reste manuelle (volontaire : maîtrise humaine) ; un objectif `aReconfirmer` reste visible dans l'atelier mais hors du plan et de l'export.
- WebGPU (IA locale navigateur) jamais testé sur GPU réel en CI ; les clés de test fictives peuvent déclencher le secret-scanning GitHub (format non détectable choisi).
