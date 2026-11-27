# Créer un token GitHub Models (PAT) pour la Moulinette EAP

Depuis la v4.3.27, la Moulinette peut utiliser **GitHub Models** (endpoint
`https://models.github.ai/inference`, compatible API OpenAI « chat/completions ») comme
fournisseur d'IA — seul, ou en **relais automatique** de Google Gemini (utile le soir quand
Gemini renvoie des 503).

L'authentification se fait avec un **Personal Access Token (PAT) « fine-grained »** de ton
compte GitHub, avec la permission **Models → Read-only**. C'est **gratuit** mais bridé
(gros modèles ≈ 10 req/min et ~50 req/jour ; petits modèles plus généreux).

## Étapes (5 min)

1. Connecte-toi sur GitHub, puis ouvre **Settings → Developer settings → Personal access tokens →
   Fine-grained tokens**, ou directement :
   [github.com/settings/tokens](https://github.com/settings/tokens) → bouton **« Generate new token »**.
2. **Token name** : `Moulinette EAP`.
3. **Expiration** : **90 jours** (recommandé — à renouveler ensuite, voir « Révoquer » ci-dessous).
4. **Repository access** : « **All repositories** » + permission **Contents → Read-only**
   (la lecture « Contents » ne sert qu'au bouton 🔄 de vérification de version dans l'app ;
   elle ne touche pas au contenu de tes dépôts. La permission « Models » du point 5 reste
   requise pour l'IA).
5. Dans **Account permissions**, ajoute la permission **Models** avec le niveau **Read-only**.
6. Clique **« Generate token »** en bas de page.
7. **Copie immédiatement** la valeur affichée : elle commence par `github_pat_` et **n'est
   affichée qu'une seule fois**. Ne la partage pas, ne la colle pas dans un ticket.
8. Dans la Moulinette, onglet **Réglages**, choisis le **Fournisseur d'IA** (le bouton 🔄 à côté
   du tag de version utilise aussi ce token pour vérifier les mises à jour du dépôt) :
   - « **GitHub Models** — token PAT » pour l'utiliser seul ;
   - « **Auto** — Gemini d'abord, relais sur GitHub Models » pour garder ta clé Gemini et
     basculer automatiquement en cas de quota/503 (et inversement).
   Colle le token dans le champ **« Token GitHub »**, éventuellement ajuste la liste
   **« Modèles GitHub Models »** (un par ligne, ordre de relais), puis clique
   **« Tester le token »** : ce test ne fait que lire le catalogue des modèles — **aucun
   document n'est envoyé**.

## Sécurité et confidentialité

- Le token reste dans le navigateur : `sessionStorage` par défaut ; la case
  **« Mémoriser »** (même bloc que la clé Gemini) le conserve sur cet appareil uniquement
  (`localStorage`, opt-in). Décoche-la avant de prêter l'appareil.
- Un token refusé (HTTP 401/403) est automatiquement ignoré 10 min (blacklist locale), comme
  les clés API invalides.
- Tes documents ne partent vers GitHub Models **que quand tu lances une analyse ou
  l'indexation**, via le fournisseur choisi. Rien n'est envoyé au test du token.
- Pour révoquer le token : [github.com/settings/tokens](https://github.com/settings/tokens)
  → « Delete » à côté du token.

## Limites indicatives du palier gratuit (GitHub Models)

- Gros modèles (ex. `openai/gpt-4o`) : ≈ 10 requêtes/min, ~50 requêtes/jour.
- Petits modèles (ex. `openai/gpt-4o-mini`, `openai/gpt-4.1-mini`) : ≈ 15 req/min, ~150 req/jour.
- En cas de 429 ou d'indisponibilité d'un modèle, la Moulinette relaie automatiquement sur le
  modèle suivant de ta liste (puis, en mode Auto, sur l'autre fournisseur).

## Dépannage

- **« Token refusé (401/403) »** → permission **Models → Read-only** manquante, ou token
  recopié incomplet : recrée le token et copie-le en entier.
- **« Test impossible : problème réseau / CORS »** → vérifie la connexion. Depuis `file://`,
  certains navigateurs restreignent les appels cross-origin : dans ce cas, lance un petit
  serveur local dans le dossier de l'app (ex. `python -m http.server 8000`) et ouvre
  `http://localhost:8000/LH82SdlM-Moulinette_EAP_v4_3_27.html`.
- **Modèle inconnu (HTTP 404)** → corrige l'identifiant dans « Modèles GitHub Models ».
  Identifiants usuels : `openai/gpt-4o`, `openai/gpt-4o-mini`, `openai/gpt-4.1-mini`.
- **429 fréquent** → réduis la liste à des petits modèles, ou laisse le mode **Auto** relayer
  sur Gemini.
