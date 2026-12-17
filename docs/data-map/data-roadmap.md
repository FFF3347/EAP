# Feuille de route données — Assist'RH (à partir de la cartographie v1)

Analyse du **2026-12-16** — branche `vibe/generateur-smart-610-04aa88` (PR v6.1.0, stackée sur #89), version v6.1.0. Chaque proposition est reliée aux items de `data-map.json` et évaluée selon : valeur métier · intérêt utilisateur · faisabilité · complexité · dépendances · risques · priorité. **Aucune modification de fonctionnalité existante** n'est proposée ici sans validation ; aucun merge/déploiement sans « GO PROD ».

## Quick Wins (forte valeur, faible effort)

| # | Opportunité | Items | Valeur | Complexité | Risque | Quand |
|---|---|---|---|---|---|---|
| QW1 | Lien vers `docs/data-map/` depuis le README (section Dépôt) + mention dans la FAQ app | D49 | moyenne (gouvernance) | très faible | nul | dès cette PR |
| QW2 | **Journal d'audit local** des actions sensibles (export coffre, effacements, ack C01) : 30 entrées max, horodaté, purgé avec « Tout effacer » | M01, D27/D36/D10 | haute (gouvernance/confiance) | faible (append-only localStorage) | faible (ne pas y mettre de contenu RH, juste l'action+date) | court terme |
| QW3 | **Purge sélective du cache modèles** + taille affichée par modèle dans Réglages | M07, D15 | moyenne (espace disque 1–2 Go) | faible | faible | court terme |
| QW4 | **Remplissage assisté** des champs CERNE/RPC (D35) depuis les documents (pré-remplissage modifiable, jamais auto-enregistré) + table persistante de relevés structurés (M02) pour graphe d'évolution local | D35, M02, D30 | haute (moins de ressaisie, comparaisons année/année) | moyenne | moyen (extraction regex imparfaite → toujours valider) | court terme |
| QW5 | **Recherche sémantique locale opt-in** sur l'index (D29) + résumé global du dossier (1 fiche) | D29, D02 | haute (retrouver un fait sans relire) | moyenne | moyen (modèle d'embedding local lourd → opt-in) | moyen terme |
| QW6 | **SRI (`integrity=`) sur les secours CDN + sha256 dans `tools/fetch-libs.sh`** | A8, D48, D54, R04 | haute (supply-chain) | faible | faible | court terme |
| QW7 | Panneau perf (D41) : export CSV des mesures + mini-tendances | D41 | moyenne | faible | nul | court terme |
| QW8 | Historique des auto-évaluations GPEC (D33) : courbe d'évolution des niveaux | D33 | moyenne | faible | nul | court terme |

## Court terme (1–2 versions)

1. **Schéma de stockage formel** embarqué dans `data-map.json` (`meta.storageSchema`) + vérification de dérive par `tools/inventory-data.py --check` en CI optionnel (M04) — pilier de la pérennisation.
2. **Export du diagnostic hors ligne** (D42) en texte, pour le support interne.
3. **Recherche plein texte dans l'historique** (D24) + filtres année/mode.
4. **Bandeau version** : proposer le lien raw de la nouvelle version (D44).
5. **Axe-core (accessibilité) en CI** en complément des tests existants (D46).

## Moyen terme

6. **Chiffrement au repos opt-in** (M08) des documents/IDB via WebCrypto (clé par session ou mémo, comme le coffre) — complexité : perf + recherche sur chiffré.
7. **Versioning des rapports** (M03) : snapshot par chapitre + diff de versions.
8. **Recommandations de formation croisées** annonces (D05) ↔ GPEC (D33) ↔ compétences de la fiche de poste.
9. **Comparaison de deux périodes/dossiers** dans les vues 360° (D31).
10. **Tendance de consommation quota** sur 7/30 jours (D40).

## Long terme (à discuter / dépendances externes)

11. **Connecteur API SIRH / portail RH** (M05) — dépend du SI de l'employeur (souvent pas d'API, SSO) ; consentement explicite requis.
12. **Statistiques d'usage agrégées opt-in** (M06) — à arbitrer avec la charte confidentialité actuelle (aucun envoi).
13. **Prévisualisation Pages par PR** + protection de `main` (issue #24, réglage UI manuel).
14. **Traduction EN** de la documentation (D49).

## Synthèse de restitution

1. **Forces actuelles** : mono-fichier autonome, stockage 100 % local par défaut, caches par empreintes (0 réindexation), garde réseau « hors ligne strict » testée, coffre chiffré (clés exclues), 125 tests E2E + check-html en CI, documentation versionnée et testée.
2. **Données les plus stratégiques (★)** : D01 documents, D02 texte extrait, D13 IDB principale, D17 prompts, D18/D21 moteurs IA, D23 rapports, D24 historique, D25 fiche A4, D29 index, D35 CERNE/RPC, D42 garde hors ligne, D45 code, D47 CI, D52 API Gemini, D56 Pages, D11/D12 clés (sensibles), M01/M02/M05/M08 (manquantes stratégiques).
3. **Principales sous-exploitées (🟠)** : D06 identité pro (saisie double vs CERNE/RPC), D15 cache modèles (pas de purge sélective), D33 GPEC (pas d'historique), D38 profils (manuels), D41 mesures perf (brut), D44 vérif version (manuelle), D51 historique Git.
4. **Manquantes à forte valeur (🟣)** : M01 journal d'audit, M02 relevés structurés persistants, M08 chiffrement au repos, M05 connecteur SIRH (dépend SI), M03 versioning rapports, M07 purge sélective cache, M04 schéma formel, M06 stats opt-in.
5. **Risques principaux** : R01 stockage clair (M08), R02 envoi contenu à Google en mode Gemini (ack C01), R03 quota API, R04 CDN/lib, R05 encodage mixte, R08 WebGPU non testé en CI, R09 perte données.
6. **Top 5 opportunités** : QW4 (CERNE/RPC assisté + relevés structurés), QW2 (journal d'audit), QW5 (recherche sémantique locale), QW6 (SRI/sha256), QW3 (purge sélective modèles).
7. **Quick Wins** : QW1–QW8 ci-dessus.
8. **Roadmap priorisée** : court terme = QW1–QW8 + schéma formel (M04) ; moyen terme = chiffrement au repos (M08), versioning (M03), sémantique locale (QW5) ; long terme = connecteur SIRH (M05), stats opt-in (M06), i18n.

## Pérennisation de la cartographie elle-même

- `tools/inventory-data.py --update` : rescane le dépôt (clés de stockage, bases IDB, domaines externes, formats, endpoints, version) et met à jour `meta.auto` + `meta.history` de `data-map.json` **sans toucher aux annotations métier** (fusion par `id` ; les champs manuels sont préservés).
- `tools/inventory-data.py --check` : mode CI — exit 1 si dérive entre le scan et le JSON (nouvelle clé de stockage non référencée, domaine externe nouveau, version changée sans mise à jour de `meta.version`). Intégration GitHub Actions **proposée, non activée** (voir `docs/data-map/README.md`).
- `tools/inventory-data.py --docs` : régénère `data-dictionary.md` / `data-dictionary.csv` depuis le JSON.
- Détectable automatiquement : clés de stockage, noms IDB/stores, URLs externes, formats acceptés, noms de téléchargements, APP_VERSION, commit courant. **Qualification métier manuelle requise** : niveau d'exploitation, criticité, sensibilité, potentiels, recommandations.
- Historique des évolutions : `meta.history[]` (date, commit, version, note) — append-only.

---

## Cadrage stratégique V6/V7 (mission du 2026-12-17 — branche `vibe/roadmap-v6v7-docs-04aa88`)

Ajout **documentaire uniquement** (aucune fonctionnalité développée) : la famille **F10** de `data-map.json` (D71–D82, `missing`/`toQualify`) recense les opportunités issues des autres dépôts GitHub du propriétaire, clairement séparées des fonctionnalités actuelles (F1–F9). Livrables complets dans [`docs/strategic-v6v7/`](../strategic-v6v7/README.md) : audit des sources (visibilité/licence vérifiées le 2026-12-17), matrice de correspondance interprojets, carte d'interconnexions cible, feuille de route V6/V7 confrontée à l'hypothèse du propriétaire, évolutions futures du schéma (v1.2+, non appliquées), matrice valeur/complexité/risque/dépendances, quick wins, charge relative par version, prérequis/arbitrages/validations (licences, référentiels non officiels, exclusions données sensibles, passerelle retraite facultative isolée). Aucune donnée confidentielle, aucun contenu de dépôt privé publié. Aucun merge sans « GO PROD ».
