# Token GitHub (PAT) — à quoi il sert depuis le 30/07/2026

> **Mise à jour importante (v4.3.34)** : GitHub a **retiré complètement GitHub Models le
> 30 juillet 2026** (playground, catalogue de modèles, **API d'inférence
> `models.github.ai/inference`** et BYOK supprimés pour tous les clients — changelog GitHub
> du 2026-07-01 puis du 2026-07-30). Conséquence pour la Moulinette EAP : **le token GitHub ne
> sert plus aux analyses IA** ; seule une **clé API Google Gemini** (`AIza…`, gratuite sur
> [aistudio.google.com/apikey](https://aistudio.google.com/apikey)) lance les analyses et
> l'indexation.

## Ce qui reste utile : la vérification de version en ligne 🔍

Le bouton **🔍** à côté du tag de version (vX.Y.Z) compare ta version locale à la dernière
version publiée sur le dépôt privé `FFF3347/EAP` en lisant le `README.md` via l'**API REST
GitHub** (`api.github.com`, toujours active, distincte de GitHub Models). Pour cela, un PAT
« fine-grained » suffit.

## Créer le PAT (3 min)

1. Connecte-toi sur GitHub, ouvre **Settings → Developer settings → Personal access tokens →
   Fine-grained tokens**, ou directement :
   [github.com/settings/tokens](https://github.com/settings/tokens) → **« Generate new token »**.
2. **Token name** : `Moulinette EAP` ; **Expiration** : 90 jours (recommandé).
3. **Repository access** : « All repositories » + permission **Contents → Read-only**
   (lecture seule du contenu des dépôts — utilisée uniquement par le bouton 🔍).
   ⚠️ La permission **« Models → Read-only » n'est plus nécessaire** depuis le 30/07/2026.
4. Clique **« Generate token »**, copie la valeur affichée **une seule fois** (préfixe
   `github_pat_`) et colle-la dans la Moulinette : **Réglages → « Token GitHub (PAT) »**
   (le champ n'apparaît qu'en fournisseur « Auto »).
5. Clique sur **« Tester le token (API GitHub) »** : le test interroge `api.github.com/user`
   (aucun document n'est envoyé) et confirme que le token sert bien à la vérification de version.

## Sécurité

- Le token reste **dans ton navigateur uniquement** (session par défaut ; coche
  « Mémoriser » pour le conserver sur cet appareil).
- Ne le partage pas, ne le colle pas dans un ticket ou un e-mail.
- Pour révoquer : [github.com/settings/tokens](https://github.com/settings/tokens) →
  « Revoke » à côté du token.

## Historique

Ce guide s'appelait « Créer un token GitHub Models (PAT) » à l'époque de la v4.3.27, où
GitHub Models servait de second fournisseur d'IA (relais automatique de Gemini en cas de 503).
Depuis le 30/07/2026, ce fournisseur n'existe plus : voir le changelog du dépôt, entrée v4.3.34.
