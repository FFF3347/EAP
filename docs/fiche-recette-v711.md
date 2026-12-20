# Fiche de recette utilisateur — Assist'RH v7.1.1 FIABILITÉ

> Version concernée : **v7.1.1** (PR #110, branche `vibe/fiabilite-gfnr-711-04aa88`) — **exclusivement corrective** : aucun nouvel onglet, aucun nouveau champ obligatoire, aucun appel IA ajouté. La version en ligne reste v7.1.0 jusqu'au « GO PROD ».
> Données : utiliser un **dossier de démonstration fictif** (jamais de vraies fiches RH sur un poste partagé ou un service externe).
> Durée estimée : 15–20 minutes. Noter ✅ / ❌ + un commentaire libre par contrôle.

## 1. Importation des documents

- [ ] Importer plusieurs fiches C01 (successives, éventuellement de contrats différents) + un CV + un EA, dans **n'importe quel ordre** (y compris le même fichier deux fois).
- [ ] Un PDF dont le texte sort « à plat » (une seule ligne) est correctement lu.
- [ ] Aucun message d'erreur bloquant ; les documents apparaissent dans « Mes documents ».

## 2. Génération du rapport

- [ ] Le rapport se génère normalement (3 niveaux de restitution disponibles), sans appel IA supplémentaire.
- [ ] La synthèse « Simulateur GF/NR (indicatif) » est présente dans le rapport et reprend le **même dernier NR** que le simulateur.

## 3. Exactitude du GF/NR et de la chronologie (contrôle prioritaire)

- [ ] Ouvrir « Simulateur GF/NR » (1 clic depuis l'accueil ou depuis Mon évolution) : le **dernier GF/NR documenté** affiché correspond à la C01 la plus récente / au contrat actif.
- [ ] Cas typique : deux C01 avec un changement de contrat au même mois (ex. juin 2020 : NR 145 sur l'ancien contrat, NR 150 sur le nouveau) → c'est **150** qui est retenu (succession de contrats), jamais 145.
- [ ] Sans événement ultérieur, le dernier NR confirmé reste celui du **nouveau contrat**.
- [ ] Déplier « Sources et hypothèses » : la ligne **Périmètre** indique que le simulateur lit **toutes les C01 du dossier actif** (le rapport peut n'en retenir qu'une partie via le filtre annuel).
- [ ] S'il existe un mois avec des lectures contradictoires non résolues : il est **signalé** (« mois non résolu(s) »), exclu des projections, et **aucune projection incertaine n'est présentée comme fiable**.
- [ ] Une baisse réelle documentée du NR apparaît dans l'historique (elle n'est pas effacée ni signalée comme erreur).
- [ ] Aucune donnée n'est inventée quand l'historique est incomplet (historique seul, aucune projection).

## 4. Utilité des projections

- [ ] Le graphique montre l'historique réel + les tendances (carrière / 10 ans glissants) distinctes visuellement ; les âges 60/62/64 sont lisibles sans chevauchement.
- [ ] Le tableau comparatif (60/62/64 + horizon perso) affiche la **période réellement couverte** par chaque tendance et la date de référence de la fenêtre de 10 ans (dernier NR documenté, jamais une année fixe).
- [ ] Si la fenêtre de 10 ans contient moins de 2 points : **aucune courbe 10 ans**, aucune substitution silencieuse par la tendance carrière.
- [ ] Le verdict (accélération / stabilité / ralentissement) est factuel ; un scénario perso (y compris progression nulle) reste une **simulation** visuellement distincte.

## 5. Préparation du futur EAP

- [ ] La phrase exacte « **Le passé est utile pour éclairer l’avenir** » est présente dans Mon parcours de professionnalisation.
- [ ] Les pistes de développement (max 3) se recalculent localement (0 appel IA) ; une décision retenue/écartée **reste** après recalcul ou reformulation.
- [ ] Les orientations PIH 2030 restent contextualisées, jamais transposées telles quelles en objectif individuel.

## 6. Simplicité générale du parcours

- [ ] 5 onglets uniquement (Accueil · Mes documents · Préparer mon entretien · Mon évolution · Réglages) ; aucun nouveau menu ni écran de paramétrage.
- [ ] Simulateur GF/NR accessible en **1 clic** ; graphique pleine largeur sur ordinateur, lisible à **320 / 390 / 430 px** sur mobile.
- [ ] Sur mobile, un seul espace de travail à la fois ; la page ne défile pas anormalement (défilement mesuré sur la page entière).
- [ ] Toutes les fonctions existantes fonctionnent ; traitement **100 % local** (0 appel IA, aucune donnée transmise pour le simulateur).

## Bilan recette

- Nombre de contrôles ✅ : ___ / 6 sections
- Anomalies bloquantes : ___ (décrire)
- Commentaires libres :

> Rappel : seule la CNIEG fait foi pour la retraite ; la passerelle Moulinette Retraite IEG reste facultative, indépendante et cloisonnée. Aucune donnée RH réelle n'est jamais envoyée à un service externe dans cette recette.
