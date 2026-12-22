# Assist’RH Intelligence 2.0 — audit initial et feuille de route

Date : 22 décembre 2026  
Branche : `ai/intelligence-2`  
Base : `ux/refonte-parcours` (la refonte UX et ses correctifs restent donc présents).  
Application de référence : `AssistRH-v7_1_1.html`.

## 1. Décision d’architecture

Ne pas créer un second moteur métier parallèle. L’application contient déjà plusieurs briques utiles ; Intelligence 2.0 doit les renforcer, les rendre testables et les relier par des contrats de données explicites.

Principes :
- local-first ; aucune transmission réseau ajoutée par défaut ;
- aucun abonnement ou service payant obligatoire ;
- toute affirmation issue d’un document doit conserver une provenance consultable ;
- distinguer strictement fait extrait, saisie utilisateur, proposition IA et inférence ;
- calculs de dates, durées, chevauchements, tris et contrôles simples réalisés par du code déterministe ;
- si les sources sont insuffisantes ou contradictoires : signaler l’incertitude, ne pas compléter par supposition ;
- conserver le fonctionnement actuel et les données locales ; migrations non destructives.

## 2. État de l’existant constaté dans le code

### Indexation et recherche documentaire
- Index local IndexedDB : `moulinette-eap-index-v2`, avec stores `records`, `docs`, `snapshots` (autour des lignes 3342–3366).
- Découpage en extraits de 6 500 caractères avec recouvrement de 450 caractères (`splitChunks`, ligne 3368).
- Indexation IA par extrait et cache persistant ; reprise possible après interruption (`buildIndex`, lignes 3388–3424).
- Recherche ciblée actuelle : score lexical très simple par présence de mots (`keywords`, `scoreText`, `smartContext`, lignes 3435–3451). Les fiches sont réparties dans le budget de contexte puis jusqu’à huit passages originaux sont retenus.
- L’application avertit déjà qu’une fiche d’index ne remplace pas la vérification du passage original.

### Extraction factuelle et contrôles
- `extraireFaitsDoc650` et `faitsDossier650` extraient des valeurs avec passage, document, année et provenance ; protections des lignes sensibles et identifiants en amont (lignes 5157–5186).
- `contradictions650` compare des faits de même sujet/exercice/nature et conserve les divergences visibles (à partir de la ligne 5188).
- Des règles métier existent déjà pour rapprocher des suggestions, avec rapprochement multi-critères et validation humaine des cas ambigus (autour des lignes 5593–5628).
- Des propositions de parcours sont déjà calculées localement à partir d’écarts documentés (à partir de la ligne 5631).

### Chronologie de carrière
- `careerFacts` regroupe des mentions datées à partir des lignes de documents, avec fichier, ligne et extrait source (lignes 7711–7735).
- Limite constatée : détection surtout heuristique, année à quatre chiffres, première date de la ligne ; elle ne constitue pas encore une chronologie certifiée des périodes d’emploi ou de mission.
- Les vues temporelles et indicateurs actuels sont des visualisations de mentions, pas des preuves d’exhaustivité ni de dates d’effet.

### IA et confidentialité
- Plusieurs fournisseurs sont déjà prévus : Gemini, fournisseur compatible OpenAI, endpoint personnel et modèle local WebGPU.
- Des protections de minimisation existent avant les appels IA en ligne. Intelligence 2.0 ne doit pas les contourner ni élargir les données envoyées.
- Le mode hors ligne strict bloque les appels externes. Toute nouvelle brique doit rester compatible avec ce mode.

## 3. Ce qu’Intelligence 2.0 doit apporter

### A. Recherche hybride locale et explicable
1. Garder la recherche lexicale comme socle.
2. Remplacer le score « présence d’un mot » par un classement lexical pondéré (BM25 ou équivalent léger), enrichi par les métadonnées documentaires.
3. Ajouter ensuite, seulement si le test local le justifie, un score sémantique via embeddings locaux.
4. Fusionner les classements sans masquer les raisons du résultat : mots correspondants, score lexical, score sémantique, document et ancre source.
5. Le résultat doit pointer vers le passage original, jamais seulement vers une fiche IA.

### B. Registre de preuves commun
Définir un objet stable et versionné, sans remplacer immédiatement les structures existantes :
- `id` stable ;
- `claim` / sujet et valeur normalisés ;
- `sourceDocumentId`, nom affiché, page ou ligne si disponible ;
- extrait exact et empreinte du document ;
- date de l’événement distincte de l’année du document ;
- `provenance` : `extrait`, `saisie`, `proposition_ia`, `inference` ;
- `confidence` et motif, sans transformer un score en vérité ;
- statut de validation humaine et historique de décision.
Les anciennes données restent lisibles ; toute migration est additive et réversible.

### C. Chronologie déterministe
- Séparer date du document, date mentionnée, période de validité et date d’effet.
- Normaliser les dates explicites et les intervalles ; gérer les dates partielles sans inventer le jour ou le mois.
- Détecter chevauchements, trous apparents, doublons et contradictions ; un trou documentaire ne signifie jamais absence d’activité.
- Chaque événement reste relié à un ou plusieurs passages sources.
- Ne pas calculer une durée certifiée à partir d’une simple année de document.

### D. Validation et abstention
- Vérifier que chaque fait présenté possède une source consultable.
- Détecter les citations absentes, les valeurs incohérentes, les dates impossibles et les conflits de sources.
- Les inférences sont explicitement étiquetées ; les éléments insuffisamment étayés sont laissés « à confirmer ».
- Les contrôles déterministes ne dépendent pas de la disponibilité de Gemini.

## 4. Séquencement proposé

**Phase 0 — audit et cadrage (présente)**  
Cartographier les fonctions réutilisables, les limites et les risques de régression. Aucun changement au moteur métier de production.

**Phase 1 — socle testable**  
Créer un module JavaScript autonome, sans dépendance distante, pour normalisation des dates, représentation des preuves, classement lexical pondéré et détection de conflits. Ajouter un jeu de tests synthétiques reproductibles. Ne pas encore remplacer `smartContext`.

**Phase 2 — branchement en mode comparaison**  
Exécuter le nouveau classement en parallèle de l’ancien, afficher un diagnostic facultatif et comparer les passages retrouvés. Aucun changement aux réponses générées tant que les tests ne sont pas concluants.

**Phase 3 — chronologie enrichie**  
Ajouter les dates explicites et périodes, conserver les événements heuristiques existants en tant que mentions non certifiées. Tester les chevauchements et les cas ambigus.

**Phase 4 — embeddings locaux facultatifs**  
Étudier les modèles compatibles WebGPU/ONNX et les coûts mémoire/temps sur un dossier réel anonymisé. Aucun téléchargement automatique lourd ; consentement et cache local explicites.

**Phase 5 — validation de bout en bout**  
Jeu de dossiers de référence anonymisés, résultats attendus relus humainement, tests de non-régression et mesure des erreurs avant activation par défaut.

## 5. Critères d’acceptation

- Aucune perte de documents, d’index ou d’historique existant.
- Aucun appel réseau supplémentaire en mode local ou hors ligne strict.
- Toute proposition factuelle expose une provenance consultable.
- Les contradictions restent visibles et ne sont jamais arbitrées silencieusement.
- Les dates partielles ne deviennent pas artificiellement des dates complètes.
- Recherche : comparer précision des 5 premiers passages et taux de passages non pertinents sur des questions de référence.
- Chronologie : mesurer les événements correctement datés, les périodes correctement normalisées et les faux positifs.
- Tests automatisés exécutables sans clé API ni accès réseau.

## 6. Première réalisation retenue

Commencer par la Phase 1, isolée dans un module et son banc de tests. Ne modifier ni le moteur d’indexation actuel ni les appels IA avant validation du socle. Le branchement à l’interface se fera ensuite en mode comparaison, avec possibilité de désactivation immédiate.


## 7. Phase 2 — comparaison parallèle (implémentée)

Le moteur I2 est embarqué dans le HTML principal afin de préserver le mode fichier autonome. Le fichier séparé dans `lib/` reste la source lisible et testable du module.

Le diagnostic est **désactivé par défaut** et ne modifie ni les passages transmis au modèle, ni le texte de contexte, ni les réponses.

Pour l'activer volontairement dans la console du navigateur, sur la page Assist’RH ouverte :
```js
eapI2Compare(true)
```
Lancer ensuite une analyse habituelle. Chaque comparaison affiche uniquement des métriques agrégées (nombre de termes, passages candidats, résultats de l'ancien/nouveau classement, recouvrement des 8 premiers). Aucun prompt, extrait de document, nom de fichier ou contenu RH n'est enregistré par ce diagnostic.

Consulter les résultats de la session :
```js
eapI2CompareReport()
```
Désactiver :
```js
eapI2Compare(false)
```

Les résultats restent uniquement en mémoire dans l'onglet et sont limités aux 50 dernières comparaisons. Fermer l'onglet les efface.

Validation technique effectuée sur cette livraison :
- syntaxe du bloc I2 embarqué vérifiée ;
- 8 contrôles de non-régression du moteur passés ;
- point d'appel placé après le classement historique, sans modifier la sélection historique ni le contexte retourné.
