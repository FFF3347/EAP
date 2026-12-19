# Audit qualité & gouvernance des données — Assist'RH v6.1.0

Analyse du **2026-12-16** — commit `f382824ab335f60c8be9f6be40712a859f13b04e`.
Méthode : inspection directe du dépôt (code, config, workflows, historique) + inventaire outillé (`tools/inventory-data.py`). **Faits vérifiés** (avec preuve) distingués des **risques** (potentiels). Aucun secret, clé API ou donnée personnelle n'est reproduit ici.

## 1. Synthèse chiffrée (calculée depuis `data-map.json`, règles dans `meta.countingRules`)

| Indicateur | Valeur | Règle de calcul |
|---|---|---|
| Items recensés | **104** (88 présents + 16 manquantes) | `items[]` |
| Familles | 13 (F1–F9 produit + **F10 opportunités interprojets V6/V7, NON implémenté** + F11 GPEC v6.1.1 + F12 plan annuel & exports v6.3.0 + F13 suivi annuel v6.4.0) | `families[]` |
| ★ stratégiques | 53 | `strategic=true` |
| 🟢 exploitées | 74 (71.2 % de 104) | `exploitation=exploited` / 104 |
| 🟠 sous-exploitées | 7 (6.7 %) | idem |
| 🔴 non exploitées | **0** | idem — le dépôt est resserré ; 7 items ⚪ à qualifier (D32, D50, D66 + D74, D75, D81, D82) |
| 🟣 manquantes | 16 (dont 8 de la famille F10 = opportunités futures documentées, ex. référentiels externes non importés) | `exploitation=missing` |
| Taux d'exploitation | (74 + 0,5×7) / (104−16) = **88.1 %** | règle affichée dans le tableau de bord |
| Taux d'exploitation **produit** (hors F10) | (74 + 0,5×7) / (92−8) = **92.3 %** | items hors famille F10 « NON implémenté » — le tableau de bord affiche les deux taux (la famille F10 est une opportunité documentée, pas une donnée perdue) |
| Flux cartographiés | 6 | `flows[]` |
| Risques/anomalies | 12 (4 hautes/moyennes marquantes ci-dessous) | `risks[]` |

Tous ces chiffres sont **calculés**, jamais estimés (règle : 1 item = 1 donnée ou groupe homogène). La famille **F10** (ajoutée le 2026-12-17, branche `vibe/roadmap-v6v7-docs-04aa88`, mission `312ce3d6`) ne contient que des opportunités **documentées mais non implémentées** — voir `docs/strategic-v6v7/` ; elle fait baisser mécaniquement le taux d'exploitation (les items F10 sont `missing`/`toQualify` par construction) sans refléter de données perdues du produit. La famille **F12** (v6.3.0, branche `vibe/plan-annuel-630-04aa88`, mission `4d1455f4`) ajoute 5 items D89–D93, tous exploités, **sans aucun nouveau stockage** : `valeurInitialeSource`, `devMoyens`, `doublons` des régénérations, plan annuel dérivé et export A4/PDF — tout vit dans `eap_objectifs600` (isolation dossier × perspective × exercice conservée) ou est calculé à la volée (0 appel IA). La famille **F13** (v6.4.0, branche `vibe/suivi-annuel-640-04aa88`, mission `2b16e3e4`) ajoute 3 items D94–D96 : mesures constatées `p.suivi[]` (correction traçable, jamais d'écrasement), avancement vers la cible calculé localement (jamais une note de performance), liens de correction — 0 appel IA, prêt pour le bilan v6.5.0. La **v6.8.0** (branche `vibe/alignement-strategique-680-04aa88`) ajoute l'item **D97** : le domaine `www.enedis.fr` n'est qu'une **référence documentaire publique** du socle stratégique embarqué (0 appel réseau, aucun stockage nouveau, mise à jour par import JSON).

## 2. Anomalies avérées (constatées, avec preuve)

| # | Anomalie | Preuve | État |
|---|---|---|---|
| A1 | Encodage mixte du fichier app (UTF-8 réel + séquences `\uXXXX` littérales) : 174 séquences littérales vs 3356 caractères réels mesurés | comptage direct sur `AssistRH-v5_9_6.html` (2026-12-16) | documenté (R05) ; mitigations : check-html + 125 tests E2E + backups avant patch |
| A2 | Champ « Mot de passe des PDF protégés » inutile (aucun PDF protégé) | supprimé en v5.9.4 (PR #83) | **corrigé** |
| A3 | Doublons de boutons (`#quickanalyse`/`#quickstop`) | supprimés v5.9.0 (PR #77) | **corrigé** |
| A4 | Police Google Fonts = appel externe au démarrage | supprimée v5.7.1 (PR #68) | **corrigé** |
| A5 | Clés API factices dans les tests au format détectable (alerte secret-scanning) | remplacées par un format non détectable v5.9.0 | **corrigé** (cosmétique) |
| A6 | Traces « Enedis » / « Pers. 946 » dans l'historique Git, visibles publiquement | `git log -p` | assumé par le propriétaire (dépôt public) — R07 |
| A7 | Branche `main` non protégée ; description/homepage du dépôt vides | `gh api repos/FFF3347/EAP` (2026-12-16) | **ouvert** — issue #24, réglage UI manuel |
| A8 | Pas de SRI (`integrity=`) sur les secours CDN ; pas de sha256 dans `fetch-libs.sh` | `webllmCandidates570` L2462, `tools/fetch-libs.sh` | ouvert — QW6 |
| A9 | `wipeLocal521` (mode discret) : vérifier s'il couvre IndexedDB à la fermeture | L7670-7694 à relire | à qualifier (D39) |
| A10 | WebGPU/inférence locale jamais testée en CI (pas de GPU headless) | `docs/audit-v571.md` §5-6 | limitation documentée, test manuel requis |

## 3. Risques potentiels (pas des anomalies constatées)

| # | Risque | Sévérité | Mitigations en place |
|---|---|---|---|
| R01 | Stockage navigateur **en clair** (documents, historique, clés mémo opt-in) | haute | mode discret (D39), coffre AES-GCM (D27), « Tout effacer » (wipe L7639) ; chiffrement au repos = M08 (manquant) |
| R02 | Transmission du contenu documentaire à Google en mode Gemini (C01 = PDF intégral/images **non masqués**) | haute | ack obligatoire (v5.7.1), warn UI, PRIVACY.md §3 (conditions EEE/hors-EEE/payant ai.google.dev/gemini-api/terms) ; aucune conformité RGPD revendiquée |
| R03 | Dépendance quota/disponibilité API Gemini (429/503 le soir) | moyenne | multi-clés + blacklist 10 min (D19), cooldown, caches L2/L3 (0 réindexation, BENCH560), mode local (D21) |
| R04 | Dépendance CDN si `lib/` absent (hors ligne strict indisponible) | moyenne | lib/ prioritaire (sonde HEAD), diagnostic D42 liste les prérequis manquants ; QW6 (SRI/sha256) |
| R05 | Encodage mixte → casse possible lors des patchs du fichier unique | moyenne | check-html (node --check par bloc + ids + harnais routeur), 125 tests E2E, backups |
| R08 | Pas de test réel WebGPU en CI | moyenne | pré-test WebGPU (L2500), message `Invalid ShaderModule` ciblé (v5.8.2), FAQ |
| R09 | Perte de données si purge navigateur sans coffre ni snapshot | moyenne | snapshots auto (D04, 10 max), restauration IDB au boot, FAQ |
| R11 | `file://` bloque ESM/worker OCR → mode local partiel | faible | documenté (FAQ L727, README §Lancer) : `python -m http.server` |
| R12 | Licence CC BY-NC-SA (NonCommercial) : usage interne entreprise à valider juridiquement | faible | LICENSE + README §Licence |

## 4. Qualité des données : doublons, validation, intégrité, traçabilité

- **Doublons/redondances** : déduplication par empreinte de contenu (documents D01, index v2 D29) — un réimport identique est ignoré (compteur affiché). Cache OCR (D03/D14) et cache L1 (D02) coexistent : L1 couvre tout depuis v5.6.0 (documenté `docs/cache-map-560.md`).
- **Validation des entrées** : champs numériques bornés (nr 1–99, points 1–999, month AAAA-MM, gcap 0–900), type/année auto-détectés à l'import, mot de passe coffre ≥ 8 car. ; **pas de validation** sur les textes libres (attendu) ni sur l'identité pro (D06).
- **Contrôle d'intégrité** : empreintes de contenu (hash octets / FNV de secours si WebCrypto absent), cache corrompu retiré sans casse (v5.6.0), GCM pour le coffre ; **pas de checksum global du dossier** ni de schéma formel des stockages (M04).
- **Traçabilité** : citations `[type · l. n]` dans les rapports, liens GitHub dans ce dictionnaire, historique Git (42 commits squash), `meta.history` de la cartographie. Manque : journal d'audit des actions sensibles (M01).
- **Données codées en dur** : prompts (D17, versionnés avec le code — assumé), limites de quota indicatives (D40, affichées comme telles), versions des libs (fetch-libs.sh épinglé).
- **Données obsolètes** : aucune trouvée dans le dépôt ; migrations de clés v1→v2 non destructives (D02/D29).
- **Dépendances externes fragiles** : API Gemini (quota), CDNs (supply-chain, A8), api.github.com (60 req/h anonyme), Hugging Face (miroir interne possible), Pages (délai de rebuild).
- **Exposition de données personnelles** : données RH dans le navigateur de l'utilisateur uniquement (jamais dans le dépôt ni dans cette cartographie) ; clés API jamais exportées (coffre exclu — note en code L6707) ; **ce dossier `docs/data-map/` contient 0 secret / 0 donnée personnelle** (vérifié par test E2E : aucun pattern `AIza…`).
- **Performance** : cache L1/L2/L3 (0 réindexation au rechargement/renommage), compteur d'appels, mesures perf (D41) ; point de vigilance : fichier unique ~683 Ko et ~2 Go de poids modèle en cache navigateur.

## 5. Ce qui n'a pas pu être vérifié automatiquement

- Comportement réel WebGPU/inférence locale (pas de GPU en CI) — test manuel requis (R08).
- Couverture exacte de `wipeLocal521` sur IndexedDB (A9) — à relire L7670-7694.
- Présence/absence de SRI sur chaque balise CDN de secours (A8) — grep à faire lors du QW6.
- Waivers juridiques de la licence NC pour un usage interne (R12).

## 6. Conformité & confidentialité (rappel)

Stockage 100 % local par défaut ; seules les actions IA explicites envoient du contenu vers le fournisseur choisi (Gemini = Google, conditions officielles documentées ; mode local = rien ne sort). Masquage e-mails/téléphones/matricules ≠ anonymisation. Aucune conformité RGPD automatique — politique SI/RSSI/DPO de l'employeur. Détails : `PRIVACY.md`.
