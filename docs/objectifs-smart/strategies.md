# Stratégies de génération — v6.1.0

Le générateur (`genererPropositions610`, 1 appel IA `propositions610`) s'appuie sur :

- **l'historique structuré v6.0.0** (objectifs extraits + `analyseHistorique600` : récurrents, reconduits, évolutions, contradictions, sans indicateur/cible/résultat) injecté tel quel dans le prompt ;
- **les documents du dossier** via `contexteDetail600()` (documents déjà parsés, fenêtres mots-clés + fin de document, non analysés signalés) : missions, compétences, appréciations, formations, aspirations, engagements, moyens, dépendances ;
- **les paramètres utilisateur** (exercice cible, nombre, ambition, orientations, contexte complémentaire saisi).

## Les 4 stratégies (champ `strategie` de chaque proposition)

| Stratégie | Principe | Garde-fous |
|---|---|---|
| 🔄 `continuite` | Reconduire les objectifs toujours pertinents et les engagements encore d'actualité | **Jamais** un objectif obsolète ou non pertinent reconduit automatiquement |
| 📈 `progression` | Évolution raisonnable depuis les résultats historiques | Jamais d'extrapolation mécanique d'une tendance ; valeur initiale = documentée ou `null` |
| 💡 `innovation` | Nouvelles opportunités cohérentes avec missions et projets documentés | Justification par faits cités (doc + extrait) |
| 🌱 `developpement` | Montée en compétences, formation, autonomie, aspirations | Lié aux compétences/aspirations documentées |

**Pas de répartition forcée à parts égales** (instruction explicite du prompt) ; l'utilisateur peut n'en cocher que certaines (paramètre `strategies`).

## Variantes d'ambition (`variantes[]`)

Quand justifiable : 3 niveaux — `consolidation`, `progression`, `ambition_renforcee` — chacun avec `cible`, `justification`, `hypotheses`, `moyens`, `dependances`. Sinon la carte affiche « non proposées (non justifiables) ». Si aucune cible chiffrée raisonnable : `cible: "à définir"` + méthode de détermination proposée (ex. mesurage sur 3 mois).

## Règles absolues du prompt (extraits)

1. Jamais de proposition générique indépendante du dossier — chaque proposition justifiée par des faits cités.
2. `justifications[].doc` doit exister parmi les documents fournis (validation locale : rejet sinon).
3. Indicateurs compréhensibles, vérifiables, source de mesure identifiable, proportionnés, maîtrisables ; résultat ≠ réalisation ; pas d'indicateurs contre-productifs ; sécurité = prévention sans décourager la déclaration d'incidents.
4. Qualitatifs = critères de réussite observables (jalons), pas de % artificiels.
5. Pas de pondération imposée sans règle métier documentée.
6. Pas de notation/classement/recommandation de rémunération ou sanction ; pas de données sensibles hors missions.
7. `valeurInitiale` documentée ou `null` — jamais inventée.
8. Statut implicite `proposee`, `engagement=false` (côté app) — **jamais un engagement acté**.
9. `aConfirmer[]` = moyens/faisabilité/dépendances à confirmer.

## Perspectives

- **Salarié** : valoriser réalisations/compétences, tenir compte des aspirations, moyens à demander, points à discuter en entretien. Bouton « 🎯 Proposer mes objectifs ».
- **Manager** : missions et résultats documentés, moyens d'accompagnement, critères transparents, distinguer maîtrisable par le collaborateur vs dépendances collectives. Bouton « 🎯 Proposer les objectifs du collaborateur ».

## Performances

- 1 appel IA pour toutes les propositions (jamais un appel par carte ou critère SMART).
- Cache : `paramsHash` = empreinte dossier × perspective × RPC × paramètres → hit = **0 appel IA**.
- 0 appel IA à la navigation/consultation (réaffichage au boot depuis le cache local).
- Métriques par génération : `appels`, `octetsContexte`, `octets`, `dureeMs` (voir `benchmark-v610.md`).
- Compatibilité : Gemini, NVIDIA NIM, endpoint perso, WebLLM local (autorisé en hors ligne strict) ; hors ligne strict bloque l'en ligne sans jamais basculer automatiquement.
