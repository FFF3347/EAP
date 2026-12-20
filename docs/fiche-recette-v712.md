# Assist’RH v7.1.2 — RECETTE GF/NR
20 décembre 2026 · Correctif de la v7.1.1 · Candidat, pas de GO PROD implicite.

## Principes inchangés

Cinq onglets, accès direct au simulateur depuis l’accueil et Mon évolution. Même charte, même parcours de génération, aucun nouveau menu. Calcul GF/NR local, sans appel IA, sans nouveau stockage. « Le passé est utile pour éclairer l’avenir ». PIH 2030 et supports de communication inchangés.

## Contrôles techniques automatisés

`node tests/check-html.js` lance également `node --test tests/c01-712-unit.cjs` (8 scénarios synthétiques ; aucune donnée personnelle).
`python3 tools/inventory-data.py --check` contrôle la cartographie.
`npx playwright test tests/e2e-711.spec.js tests/e2e-712.spec.js` contrôle le parcours en navigateur après installation de Playwright/Chromium.

| Point de recette | Résultat attendu |
|---|---|
| C01 successives AA, AB, AC et imports inversés/doublés | 100 → 120 → 150 → 155 → 158, indépendamment de l'ordre d'import |
| Éditions du 02/06/2025, 02-06-2025, 2025-06-02, 02.06.2025 | Même date ; nouvelle édition explicite du même contrat, même si le NR baisse |
| Extraction PDF fragmentée | Date, événement, GF, NR, échelon lus sur plusieurs lignes, aucun en-tête confondu avec un mouvement |
| Débuts identiques, historique partagé, contrat inconnu | Pas d'arbitrage par suffixe, année du nom de fichier ou NR maximal |
| Dernier GF ou NR contradictoire | Message visible ; dernières valeurs confirmées ; aucune projection carrière, 10 ans ou scénario perso |
| Vérification/correction C01 existante | Correction validée propagée à la chronologie, au simulateur, au rapport et aux synthèses exportées dans le périmètre concerné |
| Filtre annuel du rapport | Simulateur = dossier entier ; rapport = sélection ; différence explicitement indiquée |
| UX et confidentialité | 5 onglets, accès en 1 clic, pas de nouvel écran ni d'appel IA |

## Recette utilisateur (sur poste autorisé, sans joindre de C01 à GitHub)

1. Ouvrir la **v7.1.2** et importer vos C01 successives, telles que dans la Moulinette retraite.
2. Comparer les dates d'effet, le dernier GF/NR confirmé, la tendance depuis l'embauche et le rythme des dix dernières années.
3. Vérifier les dates d'édition et les contrats sur les pièces lorsque l'outil signale un conflit. Une date de premier mouvement est un indice de début de contrat, pas une preuve absolue.
4. Si nécessaire, corriger via les commandes de vérification déjà existantes ; rouvrir le simulateur et régénérer le rapport. Comparer uniquement à périmètre identique.
5. Contrôler le graphique, le tableau et les exports ; toute incertitude sur le dernier GF/NR doit empêcher une projection.
6. Confirmer l'ouverture directe, les cinq onglets et la fluidité sur poste et mobile.

**Décision :** GO PROD uniquement après CI verte et validation de la recette sur les C01 réelles ; conserver la v7.1.1 en production jusqu'à la fusion autorisée. Les projections restent indicatives et ne garantissent pas une progression de carrière.
