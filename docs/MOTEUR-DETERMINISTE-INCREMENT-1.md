# Moteur déterministe Assist’RH — premier incrément

Statut : socle technique expérimental, non activé dans le parcours utilisateur.

## Livré

- Module pur `lib/assist-rh-rules-core.js`, utilisable côté navigateur via `window.AssistRHRulesCore` et côté Node pour les tests.
- Contrat de preuve versionné (schéma 1) avec provenance et validation séparées.
- Rejet des extraits sans identifiant de document et passage source.
- Une proposition IA ne peut être exploitable qu'après validation humaine explicite.
- Normalisation des dates ISO année/mois/jour en conservant la précision.
- Normalisation des nombres décimaux français, avec séparation stricte des unités.
- Classement des affirmations : établi, contradictoire ou indéterminé ; les preuves rejetées et en attente sont exclues.
- Comparaison de périodes et tri chronologique déterministes ; les dates partielles ambiguës produisent un avertissement.

## Tests

`node --test tests/rules-core.test.cjs`

Les tests sont synthétiques. Ils valident le socle technique, pas encore les règles réglementaires IEG ni les calculs GF/NR de production.

## Limites / garde-fous

- Aucun calcul de droit, d'éligibilité retraite, de GF ou de NR n'est encore substitué au code existant.
- Aucune donnée réelle de dossier RH n'est utilisée.
- Le module n'est pas encore branché à l'interface ni aux résultats affichés : il ne peut donc pas modifier un dossier existant.
- L'intégration au chemin applicatif attendra un adaptateur et des tests de concordance sur corpus de référence anonymisé et autorisé.
