# 6️⃣ Matrice valeur métier / complexité / risque / dépendances

Chaque proposition est reliée à une **source identifiable** (chemin de fichier dans un dépôt du propriétaire — voir 01). Échelles : Valeur (métier + intérêt utilisateur) : ⭐ faible → ⭐⭐⭐⭐⭐ très forte ; Complexité : S < M < L < XL ; Risque : 🟢 faible / 🟡 moyen / 🔴 élevé (confidentialité, juridique, technique).

Légende : **[FAIT]** · **[PROPOSITION]** · **[À VALIDER]**.

| # | Proposition (version cible) | Source identifiable | Valeur | Complexité | Risque | Dépendances |
|---|---|---|---|---|---|---|
| P1 | Enrichir la GPEC existante (D33) : historisation des campagnes + échelle de maîtrise affichée (6.1.1) | `APA_Cockpit`: `shared/apa-gpec.js`, `shared/apa-data.js`, `docs/INDICATEURS.md` (privé [À VALIDER]) + D33 existant [FAIT] | ⭐⭐⭐⭐ | M | 🟢 (données locales) | Validation référentiel 10+10 [À VALIDER] ; sinon référentiel interne éditable |
| P2 | Référentiel 10+10 importable (JSON versionné, `statutValidation`) (6.1.1) | `APA_Cockpit` `docs/ARCHITECTURE_DONNEES_v21.md` + `projets/Referentiels.html` (privé [À VALIDER]) | ⭐⭐⭐⭐⭐ | M | 🟡 (non officiel → à ne jamais présenter comme tel) | Licence/autorisation [À VALIDER] ; validation référents métier |
| P3 | Atelier interactif SMART : édition non destructive des propositions conservées (6.2.0) | Socle v6.1.0 PR #90 [FAIT] (`fusionObjectifs600`, cartes keep/drop) | ⭐⭐⭐⭐⭐ | L | 🟢 | 6.0.0 + 6.1.0 mergées (GO PROD) |
| P4 | Plan annuel + exports A4/PDF dédiés objectifs SMART (6.3.0) | Exports existants D26 [FAIT] + schéma v1.1.0 | ⭐⭐⭐⭐ | M | 🟢 (jamais dans le coffre [FAIT]) | P3 |
| P5 | Tableau de bord de suivi (0 appel IA à la navigation) (6.4.0) | Règles v6.0.0 [FAIT] (cache, 0 appel) + D64 analyse historique | ⭐⭐⭐⭐ | M | 🟢 | P4 (résultats saisis) |
| P6 | Bilan de fin d'année (réutilise `analyseHistorique600`) (6.5.0) | PR #89 [FAIT] | ⭐⭐⭐⭐ | M | 🟢 | P5 |
| P7 | Bibliothèque métier QF : référentiel JSON v2.2 (18 règles, 20 sources, statuts) + 24 capsules + simulateurs + quiz (6.6.0) | `CapsulesQFPourTous/src/data/qf-referentiel.json`, `QF_capsule1..24`, `docs/MATRICE_PEDAGOGIQUE.md` [FAIT — public **sans LICENSE**] | ⭐⭐⭐⭐⭐ | L | 🔴 tant que licence absente [À VALIDER] ; 🟡 contenus V01–V12 « à valider » | Licence écrite [À VALIDER] ; validation métier V01–V12 |
| P8 | Parcours de professionnalisation reliant compétences ↔ besoins ↔ ressources ↔ objectifs (6.7.0) | Matrice pédagogique QF [FAIT] + Temp-Perso (privé [À VALIDER]) | ⭐⭐⭐⭐⭐ | XL | 🟡 | P7, P2, P1 |
| P9 | Fiches métiers / parcours mobilité (opérateur, programmeur, programmeur sénior) (6.6.0/6.7.0) | `Temp-Perso` livret APA v4 PPTX (privé [À VALIDER]) | ⭐⭐⭐⭐ | M | 🟡 (données nominatives à exclure [FAIT = exigence]) | Validation propriétaire du contenu générique |
| P10 | Indicateurs « avant/après » et ratios par agent appliqués aux objectifs SMART (6.3.0/6.4.0) | `CartoBasOP` README : « Ch./agent », « Inc./agent » avant/après, étude « Proposer » (public, sans LICENSE [À VALIDER]) | ⭐⭐⭐ | S (logique seule) | 🟢 (aucune donnée op. réelle transférée [FAIT = exigence]) | Aucun — logique locale [PROPOSITION] |
| P11 | Pattern `provenance/confiance` sur toutes les extractions SMART (6.1.1, schéma v1.2) | `MoulinetteRetraiteIEG/data/modele-donnees.json` (`donnees-ieg/0.1`) [FAIT — CC BY-NC 4.0] | ⭐⭐⭐⭐ | S | 🟢 | Arbitrage licence usage interne [À VALIDER] |
| P12 | Extracteurs C01/CRI/CET mutualisés en logique + contrôles de cohérence inter-documents (6.6.0/7.0.0) | `MoulinetteRetraiteIEG/index.html` (auto-type C01/CRI/CET/MDPH, OCR) [FAIT] | ⭐⭐⭐⭐ | M | 🟡 (MDPH exclu du périmètre EAP) | CC BY-NC 4.0 [À VALIDER usage interne] |
| P13 | Passerelle retraite IEG **facultative**, module isolé `eap_ieg_*`, opt-in, « seule la CNIEG fait foi » (7.0.0) | `MoulinetteRetraiteIEG` `data/rules.json` (`rules-ieg/0.1`, 24 sources, `verifie`), projection NR 60/62/64 ans [FAIT] | ⭐⭐⭐ | XL | 🟡 (NC, périmètre IEG, CNIEG seule foi) | P11/P12 ; **jamais de fusion d'apps** [FAIT = principe] ; jamais dans le coffre ni envoyé à l'IA |
| P14 | Filtre dur données médicales/handicap/familiales hors générateur d'objectifs & évaluations | Exigence propriétaire [FAIT] + pattern `NE_JAMAIS_STOCKER` [FAIT] | ⭐⭐⭐⭐⭐ (conformité) | S | 🟢 | Aucune — à poser dès 6.1.1 (quick win 07) |
| P15 | Mention systématique « quiz ≠ habilitation ≠ compétence validée » sur toute ressource importée | Avertissements existants dans `bilan-avance.html`/`diagnostic.html` [FAIT] | ⭐⭐⭐⭐⭐ (conformité) | S | 🟢 | P7 |
| P16 | Import manuel de référentiels JSON externes avec métadonnées (licence, statutValidation, dateVerification) | `qf-referentiel.json` v2.2 [FAIT] | ⭐⭐⭐⭐ | S | 🟢 | P7 licence pour le contenu, logique utilisable avant |

## Synthèse [PROPOSITION]

- **Plus forte valeur / plus faible complexité** : P14, P15, P16, P11, P10 → quick wins (voir 07).
- **Bloquées sur validation externe** : P2, P7, P9, P13 (licences/validations [À VALIDER]) → ne pas engager de développement de contenu avant.
- **Gros chantiers structurants** : P3 (atelier), P8 (parcours), P13 (passerelle) → versions dédiées (6.2.0, 6.7.0, 7.0.0).
