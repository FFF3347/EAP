# Assist'RH v6.7.0 — rapport de recette : parcours personnalisés de professionnalisation

**Branche** : `vibe/parcours-pro-670-04aa88` (base = tête de la **PR #103** `vibe/bibliotheques-metiers-660-04aa88` @ `1eb6af4`, elle-même sur #102 corrigée @ `3a68625`) · **PR** : brouillon, aucun merge sans « GO PROD ».
**Fichier** : `AssistRH-v6_7_0.html` (`APP_VERSION='6.7.0'`). **Tests** : `tests/e2e-670.spec.js` n°255–263 (9/9) + non-régression 80/80 (660/651/650/640/630/620/621) + suite complète (voir §6).
Données de test 100 % fictives. **0 appel IA** pour consulter, valider, intégrer ou exporter les parcours.

## 1. Parcours dans l'espace existant (aucun nouvel onglet)

- Section `#sec-parcours670` dans l'onglet **« Mon évolution »** (`evopro`) : 5 onglets inchangés (n°255). Devise exacte conservée : **« Le passé est utile pour éclairer l’avenir »**.
- Présentation directe : **Mes points forts / Mes pistes de progression (max 3) / Mes prochaines actions** ; une action principale par carte (« ✔ Retenir cette action ») ; « Pourquoi cette suggestion ? (faits et sources) » + « Écarter » + « Ajouter à cet objectif » **repliés par défaut** (`<details>`).
- Moteur **100 % local et déterministe** (`parcCalculer670`) : rassemble uniquement les données existantes — documents sélectionnés (`pick()`), évaluations GPEC (`compLoad611` + référentiel D33, aucun second référentiel), bilan `bilan650`, aspirations (contexte saisi), bibliothèques **validées non fictives** (`biblioTransmissible660`, hors mode démo) — n°256, n°262 (0 appel IA à la navigation/consultation).

## 2. Suggestions justifiées, jamais inventées

- Chaque piste : `type` (whitelist `PARC_TYPES670` : consolidation, approfondissement, acquisition, formation, tutorat, immersion, mise en pratique, découverte, mobilité), action, intérêt, résultat attendu, moyens, échéance indicative, **justification factuelle** (id compétence GPEC + niveaux, statut du bilan + détail des états, ressource biblio validée avec id, aspiration déclarée).
- Écart GPEC documenté → acquisition/consolidation avec moyens issus des bibliothèques validées (n°256 : `AI-MOY-REEL-01` cité). Bilan non atteint/partiel → consolidation avec les moyens déjà connus. Aspiration déclarée → **découverte « sans engagement »**, poste actuel (fiche de poste) et métier envisagé **distincts**, « aucune mobilité imposée » (n°260).
- **Dossier incomplet = 0 piste + note explicite**, aucune compétence inventée, interface utilisable (n°257). Absence d'aspiration = aucune piste mobilité (l'absence de données n'est jamais une insuffisance) (n°260).
- Plafond **3 pistes** par défaut (n°256).

## 3. Décisions humaines vs suggestions

- `retenue` / `ecartee` persistés dans `eap_parcours670` (isolation dossier × perspective), réaffichés après rechargement, badge distinct « retenue par vous (décision validée) » vs « suggestion (pas une décision) » (n°258).
- **Intégration en 1 action** : « Ajouter à cet objectif » écrit dans `devMoyens['parcours670-…']` de l'objectif confirmé du plan annuel (aucune double saisie, lien `parcours670Refs` tracé) ou crée un brouillon lié dans l'atelier si aucun objectif (n°259). 0 appel IA. Aucune perte en cas d'échec d'écriture (retour d'erreur explicite).
- Aucune note de performance, aucun classement, aucune décision RH automatisée ; les compétences restent sur l'échelle 0–4 et ne sont jamais des habilitations.

## 4. Personnalisation IA strictement optionnelle

- Bouton « Affiner avec l'IA (1 appel) » **replié** dans les options ; sans clic : **0 appel** (n°261). Au clic : 1 seul appel, prompt **minimisé ligne à ligne** (NNI du contexte → `[NNI]`, jamais de brut en cas d'échec), réponses validées localement (types inconnus rejetés — `TYPE-INCONNU` écarté), **jamais de niveau de compétence** même si l'IA en renvoie un, mobilité toujours « ENVISAGÉE » (n°261).

## 5. UX & recette

- Mobile 390 px sans débordement horizontal avec la section rendue (n°263, `scrollWidth ≤ 391`) ; captures `docs/captures-v670/parcours-{desktop,mobile}-v670.png` (données fictives, aucune donnée sensible).
- Non-régression : 5 onglets, bilan + 3 niveaux de restitution, 0 appel IA à la navigation (n°262) ; suite ciblée 80/80.
- `node tests/check-html.js` : ALL CHECKS PASSED. Flyer A4 régénéré : 2 pages OK (512 Ko). Data-map rescanée (clé `eap_parcours670`).

## 6. Résultats des tests

- `tests/e2e-670.spec.js` : **9/9** (n°255–263).
- Ciblée 660+651+650+640+630+620+621 : **80/80**.
- Suite complète : **voir commit / CI de la PR** (lancée après ce rapport).

## 7. Limites restantes

- Le moteur déterministe reste volontairement simple (écarts GPEC, bilan, aspirations) ; il sera enrichi quand les bibliothèques métiers validées et les profils (Temp-Perso, à valider) arriveront.
- La personnalisation IA reste une option explicite ; par défaut aucune donnée ne quitte l'appareil pour les parcours.
- Pas de v7.0.0 (passerelle retraite) anticipée.

## Hors périmètre (volontairement)
Aucun nouvel onglet/écran/tableau de bord, aucune double saisie, aucun paramétrage obligatoire, aucun appel IA automatique, aucune donnée médicale/familiale exploitée, hors ligne et isolation préservés, compatibilité ascendante (aucune donnée existante modifiée).
