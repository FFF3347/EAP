# Increment 2 — moteur GF/NR en mode parallèle

Cette étape isole les calculs de tendance GF/NR déjà présents dans Assist’RH, sans remplacer le moteur historique.

## Portée

- observations NR confirmées uniquement ;
- exclusion des valeurs en attente ou signalées comme litigieuses ;
- régression linéaire de carrière ;
- tendance sur fenêtre glissante de dix ans ;
- suspension si le dernier GF/NR est à confirmer ;
- éligibilité à une projection selon la date de naissance, l’âge cible et une date courante injectée ;
- estimation ancrée sur la dernière observation documentée.

Le module est pur : aucune lecture du DOM, aucun accès réseau et aucune dépendance à l’horloge implicite. L’appelant fournit `nowMs`.

## Limites

Il reproduit la logique de calcul de projection existante pour permettre une comparaison, pas une validation des règles réglementaires IEG. Les projections restent indicatives et ne constituent pas une détermination de droits. La consolidation des lignes C01, l’arbitrage des sources et les règles de contrat restent hors de ce module.

## Activation

À ce stade, le module et ses tests sont ajoutés à la branche de travail. Il n'est pas encore branché au parcours utilisateur. L'intégration en mode parallèle fera l'objet d'une étape distincte, avec journal de divergences sans modification des résultats affichés.
