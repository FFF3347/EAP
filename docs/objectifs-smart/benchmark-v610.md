# Benchmark v6.1.0 — appels IA, volumes de contexte, délais

**Toutes les mesures ci-dessous sont SIMULÉES en CI** (routeGemini/moteur stubés, compteurs) — elles ne sont PAS représentatives d'un fournisseur réel. Les performances réelles dépendent du fournisseur, du modèle et du réseau.

## Métriques mesurées automatiquement (stockées dans chaque `generation`/`extraction`, affichées dans `#gen-metriques610`)

| Métrique | Champ | Valeur attendue (test) |
|---|---|---|
| Appels IA pour générer toutes les propositions | `appels` | **1** (n°135) |
| Appels IA à la navigation/consultation/cache | compteur `routeGemini` | **0** (n°135, n°142) |
| Volume de contexte envoyé | `octetsContexte` | logué (~ dizaines de kcar avec fenêtres ciblées) |
| Taille de la réponse | `octets` | logué |
| Durée de l'appel | `dureeMs` | logué (simulé : ~ms) |
| Documents/passages non analysés | `nonAnalyses.length` | signalé explicitement |

## Résultats des tests (simulés, CI 2026-12-16, branche v6.1.0)

- Génération de 5 propositions (fixture, 4 docs fictifs) : **1 appel** `propositions610`, 4 propositions valides / 1 rejetée (citation de document inexistant), cache hit au 2e clic = **0 appel**, régénération forcée = 1 nouvel appel sans écraser les conservées.
- Extraction v6.1.0 : **1 appel** `objectifs600` ; document de 20 000 car. avec objectif à +15 000 car. → **inclus** (fenêtre mot-clé) ; document > 30 000 car. → `nonAnalyses` explicite ; budget total dépassé → documents restants listés `nonAnalyses`.
- Hors ligne strict + IA locale (moteur stubé) : génération autorisée, **0 transmission externe** (compteur réseau `__EAP_NET571` non incrémenté côté cloud) ; IA en ligne bloquée.

## Comment mesurer en réel (hors CI)

1. Ouvrir l'app en local (`python -m http.server`), un dossier réel **fictif**.
2. Onglet « Préparer mon entretien » → régler les paramètres → « Proposer mes objectifs ».
3. Lire la ligne de métriques sous le bouton : `Dernier appel IA : 1 · contexte ~X kcar · réponse ~Y kcar · Z ms · fournisseur/modèle`.
4. Le panneau Dossier (index) et l'onglet Résultats restent à **0 appel** à la navigation.

## Limites

- Un seul appel IA ne garantit pas la qualité des 5 propositions : la validation locale rejette les citations invalides (comptées dans `rejetes`).
- Contexte tronqué au-delà de 120 000 car. au total : les documents non transmis sont listés (`nonAnalyses`) — relancer après avoir retiré des documents ou en plusieurs dossiers.
- Les délais simulés en CI ne préjugent pas des délais réels (réseau + file d'attente fournisseur).
