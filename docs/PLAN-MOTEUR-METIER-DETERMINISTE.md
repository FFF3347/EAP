# Assist’RH — chantier « moteur métier déterministe »

Statut : cadrage technique initial  
Branche : `feat/rules-first-engine`  
Base : `main` / Assist’RH v7.1.2  
Orientation : remplacement progressif de Gemini  
Priorité : fiabilité des calculs et des conclusions

## 1. Objectif

Faire du moteur métier local et déterministe la source de vérité pour les calculs, rapprochements, contrôles et conclusions Assist’RH. Gemini reste temporairement disponible comme aide facultative pour les tâches de compréhension documentaire ou de rédaction qui ne sont pas encore couvertes par des traitements fiables.

Aucune bascule globale ne sera faite sur la seule base de tests unitaires. Chaque fonction sera activée après comparaison sur un corpus de dossiers de référence, avec validation humaine des écarts.

## 2. Invariants non négociables

1. **Aucune invention** : une donnée absente reste inconnue ; une date partielle conserve sa précision ; une contradiction reste visible.
2. **Traçabilité** : toute affirmation issue d'un document doit pointer vers le document et, si disponible, la page, la ligne et le passage exact.
3. **Séparation des statuts** : extrait documentaire, saisie utilisateur, proposition IA et inférence ne sont jamais confondus.
4. **Validation explicite** : une proposition IA ou une donnée en attente ne devient jamais un fait validé sans règle d'acceptation clairement définie ou validation humaine.
5. **Calculs purs** : les fonctions de calcul ne dépendent ni du DOM, ni du réseau, ni de l'heure système implicite.
6. **Local-first** : aucun nouvel appel réseau ; compatibilité avec le mode hors ligne strict.
7. **Non-régression** : aucune suppression ou migration destructive des données locales existantes.
8. **Réversibilité** : chaque nouveau moteur peut être désactivé sans perdre les données ni les résultats précédents.

## 3. Architecture cible

- **Adaptateurs documentaires** : PDF texte, OCR, tableaux et métadonnées. Ils produisent des candidats-faits, jamais des conclusions.
- **Registre de preuves** : objets versionnés avec valeur brute, valeur normalisée, provenance, source, précision temporelle et statut de validation.
- **Moteur de règles** : calculs de périodes, chronologie, GF/NR, rapprochements, contrôles et détection de contradictions.
- **Moteur de décision** : classe chaque résultat en établi, probable/à confirmer, contradictoire ou indéterminé, avec justification.
- **Restitution** : rapports et tableaux construits exclusivement à partir des résultats validés et de leurs références.
- **Adaptateur IA facultatif** : Gemini peut proposer une extraction ou une reformulation ; ses sorties restent des propositions non fiables tant qu'elles ne sont pas vérifiées.

## 4. Priorités de développement

### P0 — Socle de fiabilité

- Définir un contrat de données unique et versionné pour les preuves.
- Normaliser dates et nombres sans perte de la valeur brute ni de la précision.
- Distinguer date du document, date de l'événement, période de validité et date d'effet.
- Détecter les doublons, contradictions et chevauchements sans fusion automatique hasardeuse.
- Exclure les preuves rejetées des conclusions ; conserver les propositions IA comme non validées.
- Produire un journal explicable : règle déclenchée, entrées utilisées, résultat et limites.

### P1 — Calculs métier

- Chronologie des périodes et événements de carrière.
- Rapprochement GF/NR et mouvements C01.
- Contrôles de cohérence des progressions et des dates d'effet.
- Calculs et agrégations EAP fondés sur des objectifs/résultats sourcés.
- Détection des informations manquantes nécessaires à une conclusion.

Les règles IEG doivent être documentées avec leur source réglementaire ou métier, leur période d'application et leur date de dernière vérification. Aucune règle non documentée ne sera codée comme vérité.

### P2 — Réduction de la dépendance IA

- Indexation lexicale locale et recherche de passages originaux.
- Extraction déterministe des structures fréquentes (dates, tableaux, GF, NR, objectifs, demandes).
- OCR local ou bibliothèque embarquée pour les documents numérisés, sous réserve de tests de qualité et de compatibilité.
- Gemini conservé en mode « proposition » pour les documents atypiques, sans écriture directe dans le registre validé.

### P3 — Retrait progressif

Chaque fonction est retirée du chemin Gemini uniquement après satisfaction des critères d'acceptation. Le fournisseur IA reste sélectionnable pendant la phase de comparaison. Aucun retrait de Gemini par défaut avant validation du corpus de référence.

## 5. Contrat minimal d'une preuve

Champs attendus (schéma logique, à implémenter après validation) :

- `id`, `schemaVersion`
- `claim`, `rawValue`, `normalizedValue`, `unit`
- `sourceDocumentId`, `sourceName`, `documentFingerprint`
- `page`, `line`, `passage`
- `documentDate`, `eventDate`, `validityPeriod`, `effectiveDate`
- `provenance` : `extrait`, `saisie`, `proposition_ia`, `inference`
- `validation` : `a_confirmer`, `valide`, `rejete`
- `confidence` (indicatif uniquement) et `validationHistory`

Une preuve de provenance `extrait` sans identifiant de document et sans passage source ne peut pas être promue en fait exploitable. Une page ou ligne peut être absente si le format source ne la fournit pas, mais cette limite doit être affichée.

## 6. Matrice de tests obligatoire

- Dates : jour valide/invalide, mois, année, format ISO, année bissextile, précision conservée.
- Nombres : virgule/point décimal, espaces, séparateurs de milliers, signe, unités distinctes, valeurs équivalentes (ex. 12 et 12,0).
- GF/NR : valeurs manquantes, changements, doublons, contradictions, corrections et dates d'effet.
- Preuves : document absent, passage absent, preuve rejetée, saisie, proposition IA, empreinte modifiée.
- Chronologie : périodes adjacentes, chevauchantes, inversées, ouvertes et dates partielles.
- Décisions : faits suffisants, faits contradictoires, sources insuffisantes, proposition non validée.
- Non-régression : conservation des données locales, anciens dossiers lisibles, export/import inchangés.
- Exécution : navigateur desktop, iPad/mobile, mode hors ligne strict, aucun appel réseau ajouté.

## 7. Critères d'acceptation avant activation

- 100 % des tests unitaires et de non-régression passent.
- Aucun résultat métier validé ne dépend d'une proposition IA non confirmée.
- Chaque résultat calculé expose les données d'entrée, la règle appliquée et les sources.
- Les contradictions et informations manquantes sont visibles ; elles ne sont pas masquées par un score de confiance.
- Sur le corpus de référence, aucun écart silencieux avec le résultat attendu ; tout écart est expliqué et arbitré.
- Aucun appel réseau n'est déclenché par le moteur déterministe.
- Le retour à l'ancien chemin reste possible sans perte de données.

## 8. Réutilisation de l'expérimentation Intelligence 2.0

La branche `ai/intelligence-2` contient un prototype utile (normalisation de dates, registre de preuves, recherche BM25, détection de chevauchements et conflits) ainsi qu'un audit initial. Elle est divergente de `main` et fondée sur une version antérieure de l'application : ne pas la fusionner directement.

Les idées et tests seront portés sélectivement sur la présente branche après revue. Les défauts déjà identifiés à corriger avant réemploi sont notamment :
- provenance `extrait` acceptée sans document et passage ;
- comparaison des valeurs numériques fondée sur le texte normalisé, sans normalisation numérique/unité ;
- distinction insuffisante entre date partielle et date estimée ;
- gestion des statuts de validation dans les conflits et conclusions.

## 9. Plan d'exécution proposé

1. Auditer les calculs existants de v7.1.2 et inventorier leurs entrées/sorties.
2. Constituer un corpus synthétique couvrant les cas limites, puis un corpus réel anonymisé et autorisé.
3. Implémenter le registre de preuves et les fonctions pures de normalisation/validation.
4. Ajouter les tests de référence GF/NR et chronologie.
5. Exécuter le nouveau moteur en parallèle sans modifier les résultats affichés.
6. Comparer les résultats, corriger les écarts et publier un rapport d'audit.
7. Activer progressivement les fonctions dont les critères sont satisfaits.

## 10. Hors périmètre de cette première étape

- Suppression immédiate de Gemini.
- Réécriture complète de l'application monolithique.
- Déduction automatique de droits ou de règles IEG non documentés.
- Envoi de dossiers RH réels vers un fournisseur tiers pour constituer le corpus de test.
- Fusion ou déploiement sur `main` sans validation explicite.
