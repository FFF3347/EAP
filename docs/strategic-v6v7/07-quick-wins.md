# 7️⃣ Quick wins (forte valeur, faible effort, faible risque)

Sélection issue de la matrice 06. Tous sont **locaux, sans dépendance réseau inter-dépôts, sans contenu externe non autorisé** [PROPOSITION]. Aucun n'est développé ici — ce sont des candidats pour 6.1.1/6.6.0.

| # | Quick win | Valeur | Effort | Risque | Source / preuve | Version cible |
|---|---|---|---|---|---|---|
| QW-A | **Filtre dur de confidentialité** : liste explicite de champs exclus (`rqth`, `mdph`, `enfants`, `numero_secu`, NNI…) appliquée au générateur d'objectifs v6.1.0 et à toute future évaluation — pattern `NE_JAMAIS_STOCKER` | ⭐⭐⭐⭐⭐ conformité | S | 🟢 | `MoulinetteRetraiteIEG/data/modele-donnees.json` (`personne.numero_secu = "NE_JAMAIS_STOCKER"`, `_regles_de_confidentialite`) [FAIT] + exigence propriétaire [FAIT] | 6.1.1 |
| QW-B | **Mention « quiz ≠ habilitation ≠ compétence validée »** affichée dès qu'un score de quiz est stocké/affiché | ⭐⭐⭐⭐⭐ conformité | S | 🟢 | Avertissements déjà présents dans `CapsulesQFPourTous/bilan-avance.html` et `diagnostic.html` (3 mentions « habilitation ») [FAIT] | 6.1.1 (générique) / 6.6.0 |
| QW-C | **Import manuel d'un référentiel JSON externe** (fichier choisi par l'utilisateur) avec métadonnées affichées : `version`, `dateVerification`, `statutValidation` par règle, `licence` si connue — **logique seule**, contenu à valider | ⭐⭐⭐⭐ | S | 🟢 | `CapsulesQFPourTous/src/data/qf-referentiel.json` v2.2 (2026-12-13, 18 règles + 20 sources) [FAIT — format déjà versionné] | 6.6.0 (proto) |
| QW-D | **`provenance` + `confiance` sur les sources des objectifs extraits** (schéma v1.2, migration non destructive) | ⭐⭐⭐⭐ traçabilité | S–M | 🟢 | `MoulinetteRetraiteIEG/data/modele-donnees.json` : chaque champ = `{valeur, provenance, confiance}` [FAIT] ; pattern déjà appliqué à `migrerData600` [FAIT] | 6.1.1 |
| QW-E | **Indicateurs « avant/après par exercice »** sur le tableau de bord SMART (exercice N vs N+1), inspiré des ratios « Ch./agent / Inc./agent avant/après » — **logique de calcul seule**, aucune donnée opérationnelle | ⭐⭐⭐ | S | 🟢 (aucune donnée réelle transférée [FAIT = exigence]) | `CartoBasOP/README.md` (ratios avant/après, dégradé PDF) [FAIT] | 6.3.0/6.4.0 |
| QW-F | **Historisation GPEC** : courbe d'évolution des niveaux depuis D33 existant (déjà listé QW8 dans `docs/data-map/data-roadmap.md`) | ⭐⭐⭐ | S | 🟢 | D33 [FAIT] + campagnes historisées d'APA_Cockpit (élément communiqué [FAIT]) | 6.1.1 |
| QW-G | **Check-list « licence » avant import de contenu externe** dans l'UI (badge « sans LICENSE — ne pas diffuser » quand le JSON/pack ne porte pas de licence) | ⭐⭐⭐⭐ juridique | S | 🟢 | CapsulesQFPourTous & CartoBasOP publics **sans LICENSE** [FAIT 01] | 6.6.0 |
| QW-H | **"Profil métier" paramétrable** (liste éditable localement : opérateur / programmeur / programmeur sénior…) servant de contexte au générateur `propositions610` — sans contenu externe tant que Temp-Perso non validé | ⭐⭐⭐⭐ | S | 🟢 | `eap_gen610` contexte libre déjà existant [FAIT] + livret APA (privé [À VALIDER]) | 6.1.1/6.2.0 |

## Non-« quick wins » (à ne pas précipiter) [PROPOSITION]

- Atelier complet (6.2.0), bibliothèques de contenus externes (6.6.0 — bloqué licence [À VALIDER]), passerelle retraite (7.0.0 — XL + arbitrage juridique CC BY-NC).
