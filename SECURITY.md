# Politique de sécurité — Assist’RH

## Périmètre

Assist’RH est une **application client mono-fichier** (`AssistRH-*.html`) : aucun serveur, aucun secret côté dépôt.
Un audit du dépôt et de **tout l’historique git** (v5.2.1) ne contient **aucune clé, aucun token, aucun secret**
(PAT, clés API, mots de passe).

Règles :

- **ne jamais publier de clé API / PAT dans le dépôt, une issue ou une PR** (même « pour tester ») ;
- les clés saisies dans l’app restent dans le navigateur de l’utilisateur (sessionStorage par défaut,
  localStorage uniquement sur opt-in « Mémoriser »), et ne figurent **jamais** dans l’export du coffre chiffré ;
- si une clé a été exposée par erreur : la **révoquer immédiatement** côté fournisseur (Google/GitHub), puis
  purger l’historique si elle a été commitée.

## Signaler une vulnérabilité

Ouvrir un **Security Advisory privé** : <https://github.com/FFF3347/EAP/security/advisories/new>
(ou, à défaut, une issue en évitant tout détail exploitable).

Merci de ne pas ouvrir de rapport public pour une faille non corrigée.
