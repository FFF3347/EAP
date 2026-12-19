# Rapport de recette — Assist'RH v7.0.0 PROSPECTIVE

Branche `vibe/prospective-700-04aa88` — **PR #107 brouillon**, base = branche v6.8.1 (`vibe/simulateur-gfnr-681-04aa88` @ `d0aadf5`, PR #106). **Aucun merge sans « GO PROD » explicite.** Résultats présentés avant toute fusion. Données de test : **fictives uniquement**. Date : 2026-12-19.

Principe directeur : *plus Assist'RH exploite de données, plus son utilisation doit devenir simple.* La v7.0.0 réutilise toutes les briques v6.0.0→v6.8.1 sans en ajouter de nouvelle IA.

---

## 1. Parcours structuré en trois questions (Mon évolution, aucun nouvel onglet)

- Itinéraire visible en tête de **Mon évolution** : **« 1 · Où en suis-je ? »** (→ Mes compétences), **« 2 · Où puis-je aller ? »** (→ ouvre le **Simulateur GF/NR**), **« 3 · Comment y parvenir ? »** (→ espace objectifs/plan annuel) — 1 clic chacun, 0 appel IA — test n°301.
- **5 onglets principaux inchangés**, 0 nouveau champ obligatoire — tests n°300/305.
- Phrase exacte en introduction de Mon évolution **et** du générateur d'objectifs : **« Le passé est utile pour éclairer l’avenir »** — test n°300.

## 2. A. Préparer mon futur EAP (générateur d'objectifs)

- Croisement inchangé : réalisations passées, compétences, aspirations déclarées, objectifs précédents, données métier, orientations stratégiques pertinentes (mêmes moteurs v6.0-v6.8).
- **Max 3 recommandations prioritaires** affichées directement actionnables ; le reste replié dans « Voir les N autres proposition(s) » — test n°302.
- **Nature distinguée systématiquement** sur chaque carte : 🧭 faits documentés (justifications), ⚠ à confirmer (`aConfirmer`), ❓ hypothèses (variantes), badge « proposition à valider » — test n°302.
- 1 appel IA explicite inchangé, cache dossier × perspective, 0 appel à la navigation.

## 3. B. Valoriser le PIH 2030 (contextualisé, jamais transposé)

- Les **6 thèmes** sont listés explicitement dans le parcours pro : zéro accident mortel/grave (prévention + transparence, jamais de sous-déclaration), réseau électrique harmonieux, qualité de fourniture, performance collective, développement des compétences, transition énergétique — test n°303.
- Règle anti-transposition toujours dans le prompt IA (« ne JAMAIS transposer directement une ambition nationale en objectif individuel ») — test n°303. Aucune ambition nationale transformée en objectif individuel chiffré.
- Socle public versionné v1.1.0 inchangé ; 0 appel réseau vers les sources.

## 4. C. Vision carrière (sans prédire de promotion)

- Simulateur GF/NR valorisé (bouton principal + itinéraire « Où puis-je aller ? »), parcours de professionnalisation et perspectives d'évolution rapprochés (aspirations ↔ compétences documentées ↔ moyens) — note explicite **« aucune promotion prédite ni garantie »** — test n°303.
- Acquis v6.8.1 conservés et revérifiés : fenêtre 10 ans dynamique ancrée sur la dernière observation, décisions multi-critères, anti-doublons, synthèse dans le rapport — test n°306.

## 5. D. Passerelle Moulinette Retraite IEG (facultative, indépendante, cloisonnée)

- Bloc replié « 🌉 Passerelle retraite IEG » avec **lien manuel** vers `github.com/FFF3347/MoulinetteRetraiteIEG` — aucune fusion d'apps, **aucun transfert automatique**, **aucune donnée retraite dans les prompts IA** (vérifié sur les prompts de génération ET de parcours : 0 occurrence) — test n°304.
- Aucun contenu soumis à autorisation réutilisé sans validation ; seule la CNIEG fait foi.

## 6. E. Simplicité UX — la v7.0.0 n'est pas plus complexe que la v6.8.1

Mesure identique à la v6.8.1 (mode défaut, mobile 390 px, contrôles circonscrits au panneau actif, données fictives identiques) :

| Métrique | v6.8.0 | v6.8.1 | v7.0.0 |
|---|---|---|---|
| Contrôles visibles, total 5 panneaux | 166 | 91 (−45,2 %) | **94** (+3 itinéraire, +1 passerelle repliée) — cible −30 % toujours tenue (≤ 116) |
| … dont evopro | 105 | 29 | 32 |
| Onglets principaux | 5 | 5 | 5 |
| Champs obligatoires | 0 | 0 | 0 |
| Appels IA (navigation + simulateur) | 0 | 0 | 0 |
| Débordement 320/390/430 px | non | non | non |
| Simulateur depuis l'accueil | absent | 1 clic | 1 clic |

JSON brut : `docs/captures-v700/mesures-ux-v700.json` ; captures avant (v6.8.1) / après (v7.0.0) desktop + mobile : `docs/captures-v700/`.

## 7. F. Recette

- `node tests/check-html.js` : ALL CHECKS PASSED.
- `tests/e2e-700.spec.js` : **8/8** (n°300-307).
- Suite complète : voir §8 (résultat final).
- Confidentialité : ressources « à valider » jamais transmissibles, synthèse GF/NR 100 % locale 0 appel IA — test n°307 ; prompts IA sans aucune donnée retraite/IEG — test n°304.
- `python3 tools/inventory-data.py --check` : OK après rescan au HEAD.

## 8. Résultat final de la suite

Suite complète Playwright (chromium, `npx playwright test`, 9,9 min) : **337 passed / 2 failed** au premier passage (n°289 : note interne restée « v6.8.1 » — corrigée en « v7.0.0 » ; e2e-datamap — rescan au HEAD final). Après correction + rescan + re-jeu ciblé (e2e-681 + e2e-700 : **27/27 PASS**) : **339/339, 0 échec**. check-html : ALL CHECKS PASSED. e2e-700 8/8 (n°300-307) ; aucune régression des acquis v6.8.1 (e2e-681 19/19).

## 9. Limites

- Itinéraire = aide à la navigation, pas de nouveau moteur : chaque question pointe vers un espace existant.
- Passerelle IEG = lien manuel uniquement ; aucune donnée ne transite par Assist'RH.
- Projections GF/NR toujours indicatives (seule la CNIEG fait foi).

## 10. Fichiers livrés

- `AssistRH-v7_0_0.html` (renommé depuis v6_8_1 ; `APP_VERSION='7.0.0'`) : module `__EAP700` (itinéraire), itinéraire HTML + CSS, badges de nature, max 3 reco, thèmes PIH, passerelle IEG, devise dans le générateur.
- `tests/e2e-700.spec.js` (n°300-307) ; sed de version sur `tests/*.spec.js`, `index.html`, flyer.
- `docs/captures-v700/` + `mesures-ux-v700.json`.
- Docs : README, feuille de route v6/v7, ordre d'intégration, `docs/objectifs-smart/README.md`, data-map rescanée.
