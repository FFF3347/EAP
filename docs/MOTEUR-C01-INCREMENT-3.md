# Incrément 3 — consolidation C01 déterministe (mode parallèle)

## Objectif
Introduire un premier noyau déterministe de consolidation à partir des événements déjà extraits par le parseur C01 historique. Cet incrément ne remplace ni l'extraction documentaire ni la chronologie affichée.

## Contrat de sécurité métier
- Les événements sont conservés individuellement ; aucune source n'est supprimée.
- Une valeur simplement extraite n'est jamais considérée comme validée.
- Une valeur marquée « à confirmer » bloque la conclusion du champ concerné.
- Deux valeurs confirmées différentes pour une même date et un même contrat produisent une contradiction ; aucun gagnant n'est choisi.
- Les contrats inconnus restent isolés.
- Les doublons sont signalés comme potentiels, sans déduplication destructive.
- Les dates partielles conservent leur précision.
- Le module est pur : aucune lecture du DOM, du réseau, du stockage ou de l'horloge.

## Limites assumées
Ce module ne décide pas de la succession réglementaire des contrats, de l'antériorité reconnue, de la validité juridique d'une pièce ou de l'effet d'un mouvement. Il ne fait pas d'OCR et ne réinterprète pas les PDF. Il fournit un diagnostic prudent sur les événements extraits. Les règles d'arbitrage nécessitent une spécification métier et un corpus de référence anonymisé/autorisé.

## Tests
Commande : node --test tests/c01-core.test.cjs

Les cas couverts : précision de date, extraction non validée, validation explicite, contradiction, attente, doublon potentiel, contrat inconnu et date invalide.
