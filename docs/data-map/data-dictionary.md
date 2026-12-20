# Dictionnaire des données — Assist'RH

- **Projet** : Assist'RH (ex-« Moulinette EAP ») — dépôt `github.com/FFF3347/EAP`
- **Version analysée** : v7.1.0 — commit `4477978ecdbc8abc1124beee4191ef4c426e0a23` — analyse du 2026-12-20T08:06:10Z
- **Source de vérité** : `data-map.json` (ce dictionnaire en est généré ; ne pas éditer à la main — régénérer via `tools/inventory-data.py --docs`)
- **Règle de comptage** : Granularité = 1 item de items[] (une donnée ou un groupe homogène : ex. les ~30 clés localStorage = 1 item D10, pas 30). Tous les indicateurs du tableau de bord sont calculés UNIQUEMENT depuis items[] (jamais estimés) ; la règle de calcul est affichée à côté de chaque indicateur.

**Légende** : 🟢 exploitée · 🟠 sous-exploitée · 🔴 non exploitée · 🟣 manquante · ⚪ à qualifier · ★ = donnée stratégique

## Sommaire

- [F1 — Entrées & documents du dossier RH](#f1) (9 items)
- [F2 — Persistance navigateur (localStorage / sessionStorage / IndexedDB)](#f2) (9 items)
- [F3 — Traitements IA (Gemini en ligne ou WebLLM local) + OCR](#f3) (6 items)
- [F4 — Résultats, rapports & exports](#f4) (10 items)
- [F5 — Carrière, visualisations 360° & paramètres métier](#f5) (9 items)
- [F6 — Métriques, diagnostic & qualité](#f6) (7 items)
- [F7 — Projet & dépôt Git (code, tests, CI, docs, libs)](#f7) (8 items)
- [F8 — Services externes (API, CDN, hébergement)](#f8) (8 items)
- [F9 — Objectifs & indicateurs SMART (v6.0.0–v6.1.0)](#f9) (12 items)
- [F10 — Opportunités interprojets V6/V7 (NON implémenté — cadrage documentaire)](#f10) (12 items)
- [F11 — GPEC & compétences (v6.1.1)](#f11) (6 items)
- [F12 — Plan d'action annuel & exports (v6.3.0)](#f12) (5 items)
- [F13 — Suivi annuel des objectifs (v6.4.0)](#f13) (3 items)

---

## F1 — Entrées & documents du dossier RH

Fichiers importés par l'utilisateur et saisies libres (jamais envoyés hors action explicite vers l'IA choisie).

### D01 — Documents importés (fichiers du dossier RH) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `docs[] en mémoire → IDB 'moulinette-eap-index-v2' / store 'docs'` |
| Description / finalité | Fichiers déposés par l'utilisateur (glisser-déposer, sélecteur, dossier). Chaque document = {id, name, type, year, text, alias, empreinte}. |
| Source | utilisateur-local — Saisie / import utilisateur (fichiers locaux) |
| Emplacement dans le dépôt | app — handleFiles L2779, openIndexDB L3090, accept L511/L786 |
| Type | fichiers binaires + métadonnées |
| Format / unité | .pdf .txt .md .xlsx .xls .csv .docx |
| Valeurs possibles / contraintes | types auto-détectés : Auto, EA, EP, Fiche C01, PIF, CV, Contrat CERNE, Historique RPC, Fiche de poste, Annonce, Diplôme/Certificat, Lettre, Autre ; année extraite du nom/contenu |
| Fréquence d'actualisation | à chaque import ; restaurés automatiquement au boot (IndexedDB) |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | indexation (D29) ; analyses (D23) ; visualisations (D31) ; exports (D26) ; snapshots (D04) ; coffre (D27) |
| Relations avec d'autres données | D02 ; D04 ; D13 ; D29 |
| Règles de transformation / calcul | extraction du texte (readPdf L2705, DOCX via JSZip, XLSX/CSV via SheetJS, OCR si scan) ; empreinte de contenu (documentFingerprint L4120) ; déduplication par empreinte |
| Qualité / fiabilité | haute : hash d'octets, reprise partielle, cache L1 ; risque de perte si purge du stockage navigateur (atténué par snapshots + coffre) |
| Potentiel d'exploitation | croisement automatique avec CERNE/RPC (D35) ; table structurée des faits extraits par année (M02) |
| Recommandations | QW4 — table persistante de relevés structurés ; voir data-roadmap.md |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L2779](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L2779) · [AssistRH-v5_9_6.html#L3090](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L3090) · [AssistRH-v5_9_6.html#L511](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L511) |

### D02 — Texte extrait des documents + cache L1 d'extraction 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `IDB 'moulinette-eap-index-v2' / store 'records' (clé = hash d'octets v1 ou empreinte v2)` |
| Description / finalité | Texte brut extrait de chaque fichier, persisté pour éviter tout re-parse (rechargement, réimport, renommage). |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — readPdf L2705, docRecordLookup560 L3104, splitChunks L3114 |
| Type | texte UTF-8 par extrait (chunks ~6500 car., chevauchement 450) |
| Format / unité | IndexedDB records |
| Valeurs possibles / contraintes | clés : empreinte de contenu (v2, nom exclu) avec repli v1 ; migration non destructive |
| Fréquence d'actualisation | écrit à l'import/OCR ; relu à chaque boot |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | indexation (D29) ; recherche dans les documents (docsearch) ; analyses (D23) ; visualisations (D31) |
| Relations avec d'autres données | D01 ; D13 ; D29 |
| Règles de transformation / calcul | découpage en chunks (splitChunks L3114) ; hash FNV-1a avec fallback si WebCrypto indisponible (fnv1aHex443) |
| Qualité / fiabilité | haute : cache corrompu retiré sans casse (v5.6.0) ; compteur « écritures refusées » |
| Potentiel d'exploitation | réutilisation systématique déjà en place ; index sémantique local (voir QW5) |
| Recommandations | conserver la migration v1→v2 non destructive |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L2705](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L2705) · [AssistRH-v5_9_6.html#L3104](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L3104) · [AssistRH-v5_9_6.html#L3114](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L3114) |

### D03 — Cache OCR (PDF scannés) 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `IDB 'moulinette-eap-ocr' (OCR_DB), version de cache 'tesseract-5.1.1-fra-scale2-v1'` |
| Description / finalité | Résultat OCR page par page des PDF scannés (tesseract.js 5.1.1, français), mis en cache pour ne jamais refaire le même travail. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — OCR_DB/OCR_CACHE_VERSION, lib/ocr/ via tools/fetch-libs.sh, langPath lib/ocr/lang/4.0.0_best_int |
| Type | texte OCR par page |
| Format / unité | IndexedDB moulinette-eap-ocr + fichiers lib/ocr (wasm, worker, fra.traineddata) |
| Valeurs possibles / contraintes | progression page par page ; cache vidé via Réglages → Avancé ou « Tout effacer » |
| Fréquence d'actualisation | écrit pendant l'OCR ; relu si le même PDF revient |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | extraction texte (D02) ; indexation ; analyses |
| Relations avec d'autres données | D02 ; D14 |
| Règles de transformation / calcul | OCR tesseract local (hors ligne strict OK si lib/ présent) ; mise en cache par empreinte |
| Qualité / fiabilité | bonne ; dépend de la qualité du scan ; re-dépôt possible si interrompu |
| Potentiel d'exploitation | prévisualisation de la qualité OCR par page ; purge sélective par document |
| Recommandations | documenter le vidage du cache OCR (déjà en FAQ) |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L3090](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L3090) |

### D04 — Snapshots du dossier (reprise après erreur) 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `IDB 'moulinette-eap-index-v2' / store 'snapshots' (clés 'snap-…', 10 max)` |
| Description / finalité | Photo du dossier (documents + réglages) prise automatiquement avant chaque « Tout analyser » ; restauration avec confirmation. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — snapPut510 L7442 |
| Type | JSON sérialisé du dossier |
| Format / unité | IndexedDB snapshots |
| Valeurs possibles / contraintes | 10 snapshots max conservés (rotation) |
| Fréquence d'actualisation | à chaque lancement d'analyse |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | reprise après incident ; comparaison avant/après analyse |
| Relations avec d'autres données | D01 ; D13 |
| Règles de transformation / calcul | sérialisation JSON du dossier + empreinte |
| Qualité / fiabilité | bonne ; restauration remplace le dossier courant (confirmation demandée) |
| Potentiel d'exploitation | diff visuel entre deux snapshots |
| Recommandations | préférer le coffre chiffré pour l'archivage long |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L7442](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L7442) |

### D05 — Textes libres saisis (recherche, question, texte collé) 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `champs input/textarea (docsearch, nexus-input, facts, annonces…) — mémoire + persistance partielle` |
| Description / finalité | Recherche dans les documents, question libre à l'IA, faits saisis, annonces d'emploi collées pour CV/lettre. |
| Source | utilisateur-local — Saisie / import utilisateur (fichiers locaux) |
| Emplacement dans le dépôt | app — #docsearch, #nexus-input, #facts, #searchpanel |
| Type | texte libre |
| Format / unité | mémoire (session) + localStorage pour facts/alias/années (eap_facts_auto, eap_alias_auto, eap_yrs_auto) |
| Valeurs possibles / contraintes | sans contrainte de format ; masquage e-mails/téléphones/matricules optionnel avant envoi IA (eap_anon571, activé par défaut) |
| Fréquence d'actualisation | à la saisie |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | recherche documentaire ; analyses ciblées ; génération CV/lettre (D31) |
| Relations avec d'autres données | D07 ; D08 ; D17 |
| Règles de transformation / calcul | masquage regex e-mails/téléphones/matricules avant envoi (pas une anonymisation complète) |
| Qualité / fiabilité | correcte ; dépend de la saisie utilisateur |
| Potentiel d'exploitation | historique des questions posées (hors lot) ; suggestions de questions contextuelles |
| Recommandations | rappeler dans l'UI que le masquage n'est pas une anonymisation (déjà en FAQ) |

### D06 — Carte d'identité pro (poste, employeur, GF/NR, ancienneté, rémunération) 🟠

| Champ | Valeur |
|---|---|
| Nom technique | `localStorage 'assitrh_identite500' (ID_KEY500)` |
| Description / finalité | Fiche identité saisie manuellement, reprise dans le passeport carrière et les exports. |
| Source | utilisateur-local — Saisie / import utilisateur (fichiers locaux) |
| Emplacement dans le dépôt | app — ID_KEY500, section « Carte d'identité pro » (accueil) |
| Type | objet {poste, employeur, gf, nr, ancienneté, rémunération?} |
| Format / unité | localStorage |
| Valeurs possibles / contraintes | rémunération optionnelle ; jamais envoyée (note UI « enregistrée localement ») |
| Fréquence d'actualisation | persistante sur l'appareil |
| Niveau d'exploitation | 🟠 Sous-exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | passeport carrière (D28) ; exports ; projection (D32) |
| Relations avec d'autres données | D28 ; D32 |
| Règles de transformation / calcul | aucune (saisie manuelle) |
| Qualité / fiabilité | dépend de la saisie ; pas de validation de format |
| Potentiel d'exploitation | croisement auto avec l'historique RPC/CERNE (D35) au lieu de saisie double ; chiffrement au repos optionnel (M08) |
| Recommandations | QW4 — alimenter depuis les relevés extraits plutôt que ressaisie |

### D07 — Faits & contexte saisis pour l'analyse (facts) 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `#facts + eap_facts_auto (auto) + dossierInputs par signature de dossier` |
| Description / finalité | Contexte métier saisi par l'utilisateur, injecté dans les prompts d'analyse (par dossier, scopé par empreinte). |
| Source | utilisateur-local — Saisie / import utilisateur (fichiers locaux) |
| Emplacement dans le dépôt | app — dossierOptions, syncDossier L4157, eap_facts_auto |
| Type | texte libre |
| Format / unité | mémoire (Map dossierInputs) + localStorage (auto) |
| Valeurs possibles / contraintes | scopé par dossier (signature = empreintes de contenu) |
| Fréquence d'actualisation | à la saisie ; rechargé au changement de dossier |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | prompts d'analyse (D17 → D23) ; NEXUS (D08) |
| Relations avec d'autres données | D17 ; D23 |
| Règles de transformation / calcul | injection dans le prompt système + consignes |
| Qualité / fiabilité | bonne ; persistance par empreinte de dossier (v5.6.0) |
| Potentiel d'exploitation | suggestions de faits détectés automatiquement dans les documents (pré-rempli, modifiable) |
| Recommandations | croiser avec sourceFacts (D30) pour pré-remplir |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L4157](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L4157) |

### D08 — Scénarios de trajectoire NEXUS 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `#nexus-input + localStorage 'assistrh_nexus551' (hash de signature, jamais la signature en clair)` |
| Description / finalité | Jusqu'à 3 pistes de carrière par dossier, utilisées pour le graphe Temporal Nexus et les suggestions. |
| Source | utilisateur-local — Saisie / import utilisateur (fichiers locaux) |
| Emplacement dans le dépôt | app — nexusEvidence L4638, suggestNexus L4705, markNexus553 |
| Type | texte (1 piste/ligne, max 3) |
| Format / unité | mémoire + localStorage (clé = hash) |
| Valeurs possibles / contraintes | dédupliqué par empreinte de dossier ; rétention ≤ 40 entrées |
| Fréquence d'actualisation | à la saisie / génération automatique |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | Temporal Nexus (D31) ; rapport chapitre trajectoire |
| Relations avec d'autres données | D31 ; D23 |
| Règles de transformation / calcul | hash de la signature dossier (sigHash553) pour ne jamais stocker de nom de fichier en clair |
| Qualité / fiabilité | bonne (v5.5.3 : plus de noms en clair) |
| Potentiel d'exploitation | historique d'évolution des scénarios (versions) |
| Recommandations | versionner les scénarios (M03) |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L4638](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L4638) · [AssistRH-v5_9_6.html#L4705](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L4705) |

### M05 — Connecteur API SIRH / portail RH (import automatique) 🟣 ★

| Champ | Valeur |
|---|---|
| Nom technique | `(absent) — import manuel de fichiers uniquement` |
| Description / finalité | Aucun connecteur vers un SIRH ; l'utilisateur exporte lui-même ses pièces depuis le portail RH. |
| Source | api-externe — API externe (GitHub REST) |
| Emplacement dans le dépôt | — |
| Type | — |
| Format / unité | — |
| Valeurs possibles / contraintes | — |
| Fréquence d'actualisation | — |
| Niveau d'exploitation | 🟣 Manquante |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | D01 |
| Relations avec d'autres données | D01 ; D52 |
| Règles de transformation / calcul | OAuth/API SIRH selon employeur |
| Qualité / fiabilité | n/a (dépend de l'employeur : portail souvent sans API, SSO…) |
| Potentiel d'exploitation | connecteur portail RH si API disponible, consentement explicite |
| Recommandations | Long terme (dépend du SI employeur) |


## F2 — Persistance navigateur (localStorage / sessionStorage / IndexedDB)

Tout ce qui survit à la fermeture du navigateur sur l'appareil : préférences, brouillons, documents, caches, clés (session ou mémo opt-in).

### D10 — localStorage — l'ensemble des clés de l'app (~30 clés) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `localStorage.* + readLocal410/writeLocal410 L1065/L1068 + consts (BATCH_KEY, CKEY, DOCKEY_V2, EAP_TAB_KEY, ID_KEY500, LAUNCH_KEY580, MODELS_CACHE561, PERF_KEY, SKEY, payKey432, reviewKey410, c01*, eap_*)` |
| Description / finalité | Préférences, brouillons, historique, compteurs, réglages métier — tout le petit persistant de l'app, en clair, scopé par appareil. |
| Source | navigateur-localStorage — Navigateur — localStorage |
| Emplacement dans le dépôt | app — ~30 clés détectées (voir meta.auto) |
| Type | valeurs JSON/texte |
| Format / unité | localStorage (clair) |
| Valeurs possibles / contraintes | préfixes : eap_, eap-, moulinette-, assistrh_ ; « Tout effacer » (wipeAllDevice593 L7639) purge ces préfixes + clés connues, clés étrangères conservées |
| Fréquence d'actualisation | à chaque changement de réglage / fin d'analyse |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | restauration au boot ; toutes les fonctionnalités |
| Relations avec d'autres données | D13 ; D16 |
| Règles de transformation / calcul | sérialisation JSON ; préfixes pour purge sélective |
| Qualité / fiabilité | bonne ; pas chiffré (risque si appareil partagé — mitigé par mode discret + « Tout effacer ») |
| Potentiel d'exploitation | chiffrement au repos optionnel (M08) ; export sélectif des réglages (hors clés) |
| Recommandations | ne jamais inclure les clés API dans un export (coffre : déjà exclu, D27) |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L1065](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L1065) · [AssistRH-v5_9_6.html#L7639](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L7639) |

### D11 — sessionStorage — clés de session (clés API, fournisseur) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `sessionStorage : eap_key, eap_keys_extra, eap_prov427, eap_gh_pat, eap_strict_offline571` |
| Description / finalité | Clés API Gemini (principale + rotation) et PAT GitHub gardés en session uniquement par défaut : disparaissent à la fermeture de l'onglet. |
| Source | navigateur-sessionStorage — Navigateur — sessionStorage |
| Emplacement dans le dépôt | app — persistMemKeys L2355, restauration session L2377-2384 |
| Type | texte (clés API) |
| Format / unité | sessionStorage (clair, mémoire de l'onglet) |
| Valeurs possibles / contraintes | jamais exportées (coffre exclu), jamais dans le fichier HTML |
| Fréquence d'actualisation | à la saisie ; effacées à la fermeture de session |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | appels Gemini (D18) ; vérification version (D44) ; fournisseur d'IA (D16) |
| Relations avec d'autres données | D12 ; D18 |
| Règles de transformation / calcul | aucune transformation ; persistance « Mémoriser » = copie opt-in vers localStorage (D12) |
| Qualité / fiabilité | bonne ; risque : lisible en clair en mémoire tant que l'onglet est ouvert (standard navigateur) |
| Potentiel d'exploitation | masquage visuel du champ (déjà type=password) |
| Recommandations | garder le défaut session ; ne jamais « mémoriser » par défaut |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L2355](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L2355) |

### D12 — Clés API « mémorisées » (opt-in) sur l'appareil 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `localStorage : eap_key_mem='1', eap_key, eap_keys_extra (et eap_gh_pat) — seulement si case « Mémoriser » cochée` |
| Description / finalité | Persistance facultative et explicite des identifiants sur l'appareil (localStorage en clair). |
| Source | navigateur-localStorage — Navigateur — localStorage |
| Emplacement dans le dépôt | app — persistMemKeys L2355 |
| Type | texte (clés API) |
| Format / unité | localStorage (clair) |
| Valeurs possibles / contraintes | opt-in ; décochage « Mémoriser » purge immédiatement (removeItem) |
| Fréquence d'actualisation | persistante tant que la case reste cochée |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | appels Gemini au prochain lancement sans ressaisie |
| Relations avec d'autres données | D11 ; D18 |
| Règles de transformation / calcul | copie session → localStorage si opt-in |
| Qualité / fiabilité | fonctionnel mais stockage en clair : risque si poste partagé/volé (documenté PRIVACY.md) |
| Potentiel d'exploitation | chiffrement au repos via WebCrypto (M08) ; expiration optionnelle de la mémo |
| Recommandations | recommander la session par défaut (déjà le cas) ; avertir (déjà en UI) |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L2355](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L2355) |

### D13 — IndexedDB principale 'moulinette-eap-index-v2' (stores records, docs, snapshots) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `openIndexDB L3090 (version 3), idbConn L3092 (connexion mémoïsée IDB_CONNS560)` |
| Description / finalité | Cœur du stockage persistant des documents : textes extraits (records), documents (docs), snapshots. |
| Source | navigateur-indexedDB — Navigateur — IndexedDB |
| Emplacement dans le dépôt | app — L3090-3092 ; purge par wipeAllDevice593 L7639 (connexions fermées d'abord) |
| Type | objets structurés |
| Format / unité | IndexedDB v3, 3 stores |
| Valeurs possibles / contraintes | migration onupgradeneeded non destructive (ajout de stores si absents) |
| Fréquence d'actualisation | écrit à l'import/OCR/snapshot ; lu au boot (restauration « N documents restaurés ») |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | restauration documents (D01) ; cache L1 (D02) ; snapshots (D04) |
| Relations avec d'autres données | D01 ; D02 ; D04 ; D10 |
| Règles de transformation / calcul | hash/empreintes comme clés ; fermeture des connexions avant deleteDatabase (évite onblocked) |
| Qualité / fiabilité | haute : compteur écritures refusées, cache corrompu retiré, reprise après interruption (26/26 testé v5.6.0) |
| Potentiel d'exploitation | chiffrement au repos optionnel (M08) ; indicateur d'espace utilisé (#sec-cache560 partiel) |
| Recommandations | schéma formel versionné (M04) |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L3090](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L3090) · [AssistRH-v5_9_6.html#L7639](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L7639) |

### D14 — IndexedDB OCR 'moulinette-eap-ocr' 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `OCR_DB const ; purge dans wipeAllDevice593 (pattern ^(moulinette-|…) L7657)` |
| Description / finalité | Cache OCR séparé (voir D03). |
| Source | navigateur-indexedDB — Navigateur — IndexedDB |
| Emplacement dans le dépôt | app — OCR_DB, tools/fetch-libs.sh (lib/ocr/) |
| Type | texte par page |
| Format / unité | IndexedDB |
| Valeurs possibles / contraintes | vidé via Réglages → Avancé ou « Tout effacer » |
| Fréquence d'actualisation | à l'OCR |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | D03 |
| Relations avec d'autres données | D03 ; D13 |
| Règles de transformation / calcul | cache par empreinte |
| Qualité / fiabilité | bonne |
| Potentiel d'exploitation | purge sélective par document |
| Recommandations | [documenté FAQ] |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L3090](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L3090) |

### D15 — Cache des poids du modèle local (WebLLM, ~1–2 Go) 🟠 ★

| Champ | Valeur |
|---|---|
| Nom technique | `IndexedDB cache webllm (useIndexedDBCache), purge pattern 'webllm' dans wipeAllDevice593` |
| Description / finalité | Poids du modèle téléchargés une fois (Hugging Face ou miroir interne eap_lmirror570), réutilisés hors ligne ensuite. |
| Source | navigateur-indexedDB — Navigateur — IndexedDB |
| Emplacement dans le dépôt | app — appConfig cache IndexedDB, eap_lmirror570, offlineDiag571 L8153 (vérifie la présence) |
| Type | binaire (shards safetensors) |
| Format / unité | IndexedDB (db 'webllm') |
| Valeurs possibles / contraintes | 1–2 Go selon le modèle ; miroir interne remplaçable (hôte huggingface.co remplacé) |
| Fréquence d'actualisation | au premier « Charger le modèle » ; persistant ensuite |
| Niveau d'exploitation | 🟠 Sous-exploitée |
| Criticité | ★ stratégique · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | inférence 100 % locale (D21) ; mode hors ligne strict (D42) |
| Relations avec d'autres données | D21 ; D42 ; D55 |
| Règles de transformation / calcul | téléchargement par shards + cache IndexedDB ; pré-test WebGPU avant téléchargement (webgpuPreflight590 L2500) |
| Qualité / fiabilité | bonne ; volumineuse (espace navigateur) |
| Potentiel d'exploitation | purge sélective par modèle (M07) ; UI d'espace utilisé par modèle ; reprise de téléchargement (checkpoints) |
| Recommandations | QW3 — purge sélective + taille affichée par modèle |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L2500](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L2500) · [AssistRH-v5_9_6.html#L8153](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L8153) |

### D16 — Préférences d'interface & de lancement 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `eap_launch_mode580, eap-assistant420, eap_adv439, eap_adv520, eap_theme420/eap_theme, eap_tab_v1, eap_kswitch551, eap_discret521, eap_anon571, eap_strict_offline571, eap_prov571, eap_welcome420, eap_expected438, eap_alias_auto, eap_yrs_auto, moulinette-side-width, eap434-projection, eap-evopro-screen440` |
| Description / finalité | Modes de lancement (Normal/Assisté/Ultra), thème, options avancées visibles, anonymisation, hors ligne strict, fournisseur, etc. |
| Source | navigateur-localStorage — Navigateur — localStorage |
| Emplacement dans le dépôt | app — LAUNCH_KEY580, applyLaunchMode580 L8180, setProv L2479 |
| Type | valeurs simples (texte/bool) |
| Format / unité | localStorage |
| Valeurs possibles / contraintes | restaurées à chaque lancement (ex. mode ultra rechargé ; boot toujours sur l'Accueil depuis v5.9.3) |
| Fréquence d'actualisation | persistantes |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | boot de l'app ; toutes les vues |
| Relations avec d'autres données | D10 |
| Règles de transformation / calcul | restauration + application au DOM (applyLaunchMode580) |
| Qualité / fiabilité | bonne |
| Potentiel d'exploitation | profils d'interface partageables (export réglages hors secrets) |
| Recommandations | export/import de préférences sans secrets (coffre partiel) |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L8180](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L8180) |

### M07 — Purge sélective du cache modèles par modèle 🟣

| Champ | Valeur |
|---|---|
| Nom technique | `(absent) — seul « Tout effacer » purge tout (wipeAllDevice593 L7639)` |
| Description / finalité | Impossible de libérer de l'espace en ne supprimant qu'un modèle. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | — |
| Type | — |
| Format / unité | — |
| Valeurs possibles / contraintes | — |
| Fréquence d'actualisation | — |
| Niveau d'exploitation | 🟣 Manquante |
| Criticité | standard · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | D15 |
| Relations avec d'autres données | D15 |
| Règles de transformation / calcul | vidage partiel de la db webllm par modèle |
| Qualité / fiabilité | n/a |
| Potentiel d'exploitation | UI « libérer ce modèle » avec taille affichée |
| Recommandations | QW3 |

### M08 — Chiffrement au repos optionnel des données sensibles (IDB/localStorage) 🟣 ★

| Champ | Valeur |
|---|---|
| Nom technique | `(absent) — stockage en clair ; atténué par mode discret D39 + coffre D27` |
| Description / finalité | Documents, historique et clés mémo sont en clair dans le stockage du navigateur. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | — |
| Type | — |
| Format / unité | — |
| Valeurs possibles / contraintes | — |
| Fréquence d'actualisation | — |
| Niveau d'exploitation | 🟣 Manquante |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | D10 ; D12 ; D13 |
| Relations avec d'autres données | D12 ; D13 ; D27 |
| Règles de transformation / calcul | WebCrypto AES-GCM, clé dérivée d'un mot de passe (comme le coffre) |
| Qualité / fiabilité | n/a |
| Potentiel d'exploitation | chiffrement au repos opt-in (clé par session ou mémo) |
| Recommandations | Moyen terme (complexité : perf + recherche sur chiffré) |


## F3 — Traitements IA (Gemini en ligne ou WebLLM local) + OCR

Prompts embarqués, routage des appels, moteur local WebGPU, OCR tesseract local.

### D17 — Prompts & référentiels embarqués (en dur dans le fichier) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `ACTIONS L2337, ROLE_GUIDANCE, auditInstructions, remunerationGuidance432 L2276, guides par chapitre` |
| Description / finalité | Le « cerveau » déclaratif de l'app : liste des chapitres, consignes par perspective (Salarié/Manager), règles CERNE/RPC, audit. Versionnés avec le code. |
| Source | depot-git — Dépôt Git (code, docs, CI) |
| Emplacement dans le dépôt | app — L2337 et suivants (blocs de prompts) |
| Type | texte (prompts système) |
| Format / unité | dans le fichier HTML (mono-fichier) |
| Valeurs possibles / contraintes | modifiés uniquement par édition du code (versionning Git) |
| Fréquence d'actualisation | à chaque release |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | toutes les analyses (D23) ; indexation (D29) ; fiche A4 (D25) |
| Relations avec d'autres données | D18 ; D21 ; D23 |
| Règles de transformation / calcul | injection dans les requêtes chat completions (Gemini ou local) |
| Qualité / fiabilité | haute (versionnés, testés E2E) ; évolution = nouvelle version du fichier |
| Potentiel d'exploitation | prompts externalisés (JSON) chargeables à côté (hors ligne) ; A/B de formulations |
| Recommandations | garder le mono-fichier ; un prompts.json optionnel chargé à côté est envisageable |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L2337](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L2337) · [AssistRH-v5_9_6.html#L2276](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L2276) |

### D18 — Appels à l'API Gemini (chat completions + liste des modèles) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `routeGemini L3489, geminiIndexOnce L3115, trackReq439 L6400, generativelanguage.googleapis.com/v1beta/models` |
| Description / finalité | Envoi des prompts + extraits documentaires à Google avec la clé de l'utilisateur (contenu transmis : textes ; C01 = PDF intégral/images avec case de confirmation obligatoire). |
| Source | ia-gemini — IA externe — API Google Gemini |
| Emplacement dans le dépôt | app — L3489, L3115 ; endpoint /v1beta/models/:generateContent |
| Type | JSON requêtes/réponses HTTPS |
| Format / unité | API REST Google |
| Valeurs possibles / contraintes | modèles listés (pageSize=200), relais auto sur 503/429, blacklist 10 min, cooldown réseau 2 s / rate 15 s (harnais check-html) |
| Fréquence d'actualisation | à chaque action IA explicite |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | rapports (D23) ; indexation cloud (D29) ; fiche A4 (D25) ; NEXUS (D08) |
| Relations avec d'autres données | D17 ; D52 ; D19 ; D20 |
| Règles de transformation / calcul | routage multi-clés (round-robin), relais de modèles, retry borné, troncature contexte (gcap, défaut 90k tokens) ; masquage optionnel avant envoi (eap_anon571) |
| Qualité / fiabilité | robuste côté client (retries/cooldown) ; dépendance quota Google (429/503 le soir) ; conditions EEE documentées (ai.google.dev/gemini-api/terms) |
| Potentiel d'exploitation | résumé incrémental des longs documents pour réduire les tokens ; file search côté Google si disponible |
| Recommandations | garder le cache L2/L3 (0 réindexation) ; documenter les conditions EEE (déjà fait) |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L3489](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L3489) · [AssistRH-v5_9_6.html#L3115](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L3115) |

### D19 — Routeur multi-clés & blacklist temporaire 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `geminiKeys439, keyCursor439, keyBlacklist439 (clé invalide ignorée 10 min)` |
| Description / finalité | Rotation round-robin entre la clé principale et les clés supplémentaires ; une clé en 401/403 est écartée 10 min. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — geminiKeys439 / blacklist (bloc L2390-2400) |
| Type | état en mémoire (Map) |
| Format / unité | mémoire |
| Valeurs possibles / contraintes | clés en session (D11) ; jamais persistées sauf opt-in (D12) |
| Fréquence d'actualisation | par requête |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | D18 |
| Relations avec d'autres données | D11 ; D18 |
| Règles de transformation / calcul | round-robin + blacklist 10 min |
| Qualité / fiabilité | bonne |
| Potentiel d'exploitation | indicateur « clé active » dans l'UI |
| Recommandations | [déjà dans le tableau de bord quota] |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L3489](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L3489) |

### D20 — Cache local de la liste des modèles Gemini 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `localStorage 'eap_models561' (MODELS_CACHE561) : TTL 1 h + empreinte des clés (jamais les clés en clair)` |
| Description / finalité | Évite tout appel GET /models au rechargement dans l'heure (v5.6.1) ; invalidé au changement de clés ou bouton ↻. |
| Source | api-externe — API externe (GitHub REST) |
| Emplacement dans le dépôt | app — loadModels L4333, MODELS_CACHE561 |
| Type | JSON {ts, fp, models[]} |
| Format / unité | localStorage |
| Valeurs possibles / contraintes | TTL 1 h ; empreinte = hash des clés (pas les clés) |
| Fréquence d'actualisation | au chargement des modèles (manuel ou changement de clé) |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | sélecteur de modèle (gmodel) ; D18 |
| Relations avec d'autres données | D18 ; D52 |
| Règles de transformation / calcul | mise en cache + empreinte |
| Qualité / fiabilité | bonne |
| Potentiel d'exploitation | rafraîchissement en arrière-plan |
| Recommandations | [déjà] |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L4333](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L4333) |

### D21 — Moteur IA local WebLLM/WebGPU (navigateur) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `engine (web-llm 0.2.79), webllmCandidates570 L2462 (lib/ d'abord puis CDN), webgpuPreflight590 L2500, modèles Qwen/Llama 0,5B–3B, contexte 4096–16384` |
| Description / finalité | Inférence 100 % locale : aucun octet ne quitte le poste ; poids en cache IndexedDB (D15) → fonctionne hors ligne ensuite. |
| Source | ia-locale — IA locale — WebLLM/WebGPU dans le navigateur |
| Emplacement dans le dépôt | app — L2462, L2500 ; lib/web-llm-0.2.79.mjs via tools/fetch-libs.sh |
| Type | modèle quantifié + poids |
| Format / unité | IndexedDB cache + mémoire GPU (VRAM) |
| Valeurs possibles / contraintes | pré-test WebGPU (échec en 2 s si shaders rejetés, ex. AMD GCN ancien → message ciblé v5.8.2) |
| Fréquence d'actualisation | au « Charger le modèle » puis persistant |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | indexation locale (D29) ; analyses locales (D23) ; hors ligne strict (D42) |
| Relations avec d'autres données | D15 ; D17 ; D42 ; D55 |
| Règles de transformation / calcul | téléchargement shards (HF/miroir) → cache → chargement GPU ; pas d'appel cloud en mode local (garde D42) |
| Qualité / fiabilité | fonctionnelle mais qualité < cloud, vitesse selon VRAM, contexte court (troncature) ; WebGPU jamais testé en CI (pas de GPU headless) — test manuel documenté |
| Potentiel d'exploitation | sélection auto du plus gros modèle compatible VRAM ; résumé de conversation local |
| Recommandations | pré-test WebGPU systématique (déjà v5.9.0) ; FAQ carte ancienne (déjà v5.8.2) |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L2462](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L2462) · [AssistRH-v5_9_6.html#L2500](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L2500) |

### D22 — OCR local tesseract (compatible hors ligne strict) 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `lib/ocr/ : tesseract.min.js, worker, cœurs wasm (simd-lstm), fra.traineddata (4.0.0_best_int + 4.0.0) ; langPath lib/ocr/lang/…` |
| Description / finalité | Reconnaissance des PDF scannés en local (CDN en secours si lib/ absent, sauf hors ligne strict). |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — ocrOpts571 (chemins locaux), tools/fetch-libs.sh |
| Type | texte |
| Format / unité | fichiers lib/ocr + IndexedDB (D03/D14) |
| Valeurs possibles / contraintes | worker local en http(s) ; bloqué en file:// (documenté) |
| Fréquence d'actualisation | à l'import d'un scan |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | D02 ; D03 |
| Relations avec d'autres données | D03 ; D14 |
| Règles de transformation / calcul | OCR page par page + cache ; garde hors ligne strict (pas de CDN si strict) |
| Qualité / fiabilité | bonne |
| Potentiel d'exploitation | OCR multilingue optionnel |
| Recommandations | [documenté] |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L2705](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L2705) |


## F4 — Résultats, rapports & exports

Rapports par chapitre, fiche A4, historique, exports PDF/Word/HTML, coffre chiffré, passeport carrière.

### D23 — Rapports par chapitre + état du lot 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `thread (DOM #thread), msgs[], BATCH_KEY 'moulinette-eap-v400-batch' + suffixe rôle, runAll L4192, ACTIONS L2337` |
| Description / finalité | Résultats des analyses : un message par chapitre, scopés dossier+perspective, progression n/total, reprise sans regénération, bouton « ■ Arrêter ». |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — L4192, renderBatch, chapterValidCore551 L4146 |
| Type | HTML structuré (citations [type · l. n]) |
| Format / unité | mémoire (DOM) + localStorage (lot) + historique (D24) |
| Valeurs possibles / contraintes | validation unifiée par chapitre (DOM ou historique label+signature), jamais le seul id de lot |
| Fréquence d'actualisation | pendant/après chaque analyse |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | exports (D26) ; historique (D24) ; progression ; audit cohérence (D30) |
| Relations avec d'autres données | D17 ; D18 ; D21 ; D24 ; D26 ; D29 |
| Règles de transformation / calcul | normalisation (normalizeReport L1006, chapterOutput433 L1267, rpcOutput433 L2228) ; citations traçables ; bandeau RAPPORT PARTIEL si incomplet |
| Qualité / fiabilité | haute : reprise, anti-double-lancement (runStarting560), validation unifiée v5.6.0 |
| Potentiel d'exploitation | versioning des rapports (M03) ; comparaison de deux versions d'un chapitre |
| Recommandations | historique déjà plat ; ajouter un diff de versions (M03) |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L4192](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L4192) · [AssistRH-v5_9_6.html#L1006](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L1006) |

### D24 — Historique des analyses (cet appareil) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `localStorage V31_HISTORY='moulinette-eap-v400-reports' ; historyGet L4578 / historyRecord L4581` |
| Description / finalité | Toutes les réponses terminées (label, texte, perspective, signature dossier, date, format=APP_VERSION, mode) — restaurable dans le fil. |
| Source | navigateur-localStorage — Navigateur — localStorage |
| Emplacement dans le dépôt | app — L4578-4581 |
| Type | JSON array |
| Format / unité | localStorage |
| Valeurs possibles / contraintes | sig = hash (jamais la signature en clair, v5.5.3) ; purge via « Effacer » |
| Fréquence d'actualisation | à chaque réponse terminée (pas les erreurs/interrompues) |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | reprise de chapitres (D23) ; exports scopés (D26) ; validation (D23) |
| Relations avec d'autres données | D23 ; D10 |
| Règles de transformation / calcul | dédup par label+signature ; purge par « Effacer de cet appareil » / wipe (D10) |
| Qualité / fiabilité | bonne |
| Potentiel d'exploitation | recherche dans l'historique + filtres par année/mode |
| Recommandations | QW : recherche plein texte dans l'historique |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L4578](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L4578) · [AssistRH-v5_9_6.html#L4581](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L4581) |

### D25 — Fiche A4 (brouillon éditable + cache L3) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `moulinette-eap-v410-drafts (localStorage, clé = empreinte dossier) + IDB cache L3 'eap-fiche-v1-<empreinte>' (ficheKey561)` |
| Description / finalité | Fiche A4 générée puis éditable ; jamais écrasée silencieusement ; restaurée avec 0 appel si même dossier (cache L3, v5.6.1). |
| Source | ia-gemini — IA externe — API Google Gemini |
| Emplacement dans le dépôt | app — ficheKey561, brouillons v410, génération au clic (v5.4.0) |
| Type | objet champs (poste, réalisations, projet pro, décisions, à confirmer…) |
| Format / unité | localStorage + IndexedDB |
| Valeurs possibles / contraintes | clé = perspective + empreinte de contenu du dossier ; brouillon édité manuellement préservé |
| Fréquence d'actualisation | générée au 1er lancement la prévoyant ; éditable à tout moment |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | exports (D26) ; rapport complet |
| Relations avec d'autres données | D23 ; D01 |
| Règles de transformation / calcul | génération IA → brouillon → cache L3 ; restauration sans appel si empreinte identique |
| Qualité / fiabilité | haute (0 appel en relance, testé BENCH561) |
| Potentiel d'exploitation | édition guidée par les sources (citations) |
| Recommandations | [déjà : aperçu sans appel v5.4.0] |

### D26 — Exports PDF / Word / HTML 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `exportAll439, wordExport L4586, a.download='AssistRH_rapport.doc' / 'AssistRH_dossier_…' ; impression navigateur pour le PDF` |
| Description / finalité | Rapport complet ou partiel (sélection de chapitres + visualisations), fiche seule, dossier. Bandeau « RAPPORT PARTIEL » si incomplet. 0 appel IA à l'export. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — L4586, exportAll439, closeExport |
| Type | fichiers générés |
| Format / unité | .doc (Word), .html, PDF via boîte d'impression |
| Valeurs possibles / contraintes | filigrane version (V+APP_VERSION), date, nb documents, scopé dossier+perspective (threadMsgsScoped560 L4590) |
| Fréquence d'actualisation | à la demande |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | utilisateur (livraison RH) |
| Relations avec d'autres données | D23 ; D24 ; D31 |
| Règles de transformation / calcul | sérialisation HTML/Word (Blob + BOM UTF-8 pour Word) ; PDF via print CSS |
| Qualité / fiabilité | bonne ; test E2E d'export partiel réel |
| Potentiel d'exploitation | export chiffré direct (vers coffre) ; modèles d'export personnalisables |
| Recommandations | proposer le coffre chiffré à la place d'un .doc non chiffré (recommandation UI) |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L4586](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L4586) |

### D27 — Coffre chiffré (transfert entre postes) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `vaultExport435 L6696 / vaultImport435 L6719 ; AES-GCM 256, PBKDF2 120 000 itérations, sel+IV aléatoires ; fichier moulinette-coffre-YYYY-MM-DD.json` |
| Description / finalité | Export chiffré du dossier (documents, réglages hors secrets, historique). NOTE en code : clés API JAMAIS dans le coffre. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — L6696-6719 ; WebCrypto requis (contexte sécurisé : localhost/https) |
| Type | JSON chiffré {salt, iv, data} |
| Format / unité | fichier .json téléchargé |
| Valeurs possibles / contraintes | mot de passe ≥ 8 car. (askPassword435 L6683) ; hors contexte sécurisé → refus explicite |
| Fréquence d'actualisation | à la demande |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | transfert entre appareils ; sauvegarde externe chiffrée |
| Relations avec d'autres données | D01 ; D24 ; D10 |
| Règles de transformation / calcul | PBKDF2 → AES-GCM ; payload = docs + settings (yrs/facts/alias/profiles/theme/prov) + history — sans clés |
| Qualité / fiabilité | bonne ; dépend du mot de passe ; indisponible hors contexte sécurisé (documenté FAQ) |
| Potentiel d'exploitation | le GCM fournit déjà un tag d'intégrité ; chiffrement des clés dans le coffre : exclu volontairement (risque fuite) — choix à documenter (déjà fait) |
| Recommandations | garder l'exclusion des clés (sécurité) |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L6696](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L6696) · [AssistRH-v5_9_6.html#L6719](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L6719) |

### D28 — Passeport carrière (fiche imprimable) 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `génération HTML imprimable (ficheHtml + msgs + vizHtml), exportBanner553` |
| Description / finalité | Récapitulatif imprimable de la carrière (identité D06, fiches, rapports, visualisations). |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — passeport (génération HTML L6884) |
| Type | HTML autonome |
| Format / unité | téléchargement/impression |
| Valeurs possibles / contraintes | version + date dans l'en-tête |
| Fréquence d'actualisation | à la demande |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | utilisateur |
| Relations avec d'autres données | D06 ; D23 ; D31 |
| Règles de transformation / calcul | agrégation des vues existantes |
| Qualité / fiabilité | bonne |
| Potentiel d'exploitation | ajout des compétences GPEC (D33) |
| Recommandations | [lien avec D33] |

### D29 — Index documentaire (mémoire + persistance v2) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `docIndex (Map en mémoire), DOCKEY_V2='eap-docindex-v2', buildIndex L3132, indexNote L3126, docRecordLookup560 L3104` |
| Description / finalité | Fiches d'indexation par extrait (notes IA), persistées par empreinte de contenu v2 → 0 réindexation au renommage/ajout. Mode local = 0 appel cloud (v5.7.1). |
| Source | ia-gemini — IA externe — API Google Gemini |
| Emplacement dans le dépôt | app — L3132, L3126 |
| Type | Map id→record {notes[] par chunk} |
| Format / unité | mémoire + IndexedDB records v2 |
| Valeurs possibles / contraintes | lookup v2 puis repli v1 (migration) ; autoindex optionnel après import |
| Fréquence d'actualisation | à l'indexation (manuelle ou auto) |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | analyses (citations, contexte) ; recherche ; relevés communs (D30) |
| Relations avec d'autres données | D02 ; D13 ; D18 ; D21 |
| Règles de transformation / calcul | résumé par chunk (850 tokens) via Gemini Flash-Lite ou moteur local ; clés v2 = empreinte contenu (nom exclu) |
| Qualité / fiabilité | haute (scénarios A–K testés BENCH560 : 0 index au rechargement) |
| Potentiel d'exploitation | recherche sémantique locale sur l'index ; résumé global du dossier (1 fiche) |
| Recommandations | QW5 — recherche sémantique locale opt-in ; résumé global dossier |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L3132](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L3132) · [AssistRH-v5_9_6.html#L3126](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L3126) |

### D30 — Relevés communs & contrôle de cohérence 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `evidencePolicy430='eap-common-evidence-v2', registerPerformance431 L2961, objectiveComparisons430, sourceFacts L5443, alerts L5445, moulinetteAuditExport L5492` |
| Description / finalité | Relevés factuels communs mis en cache (policy v2), comparaison objectifs/résultats, extraction de faits des sources, alertes heuristiques du rapport. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — L2961, L5443-5492 |
| Type | structures JSON + texte |
| Format / unité | IndexedDB/localStorage (policy v2) + mémoire |
| Valeurs possibles / contraintes | alertes = heuristiques, « ni preuve ni validation RH » (affiché) |
| Fréquence d'actualisation | à chaque analyse / export d'audit |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | rapports (D23) ; export d'audit (contrôle qualité) |
| Relations avec d'autres données | D02 ; D23 ; D29 |
| Règles de transformation / calcul | extraction regex des faits (dates, montants, NR…), comparaison aux seuils, dédup |
| Qualité / fiabilité | correcte (heuristiques documentées comme non probantes) |
| Potentiel d'exploitation | tendance des alertes récurrentes par dossier ; détection d'anomalies entre exercices (même montant, exercices différents) |
| Recommandations | agrégation des alertes dans le temps (tendance) |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L2961](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L2961) · [AssistRH-v5_9_6.html#L5443](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L5443) |

### M02 — Table persistante de relevés RH structurés (GF/NR/taux par exercice) 🟣 ★

| Champ | Valeur |
|---|---|
| Nom technique | `(absent) — calculs à la volée (rpcOutput433 L2228, L2167-2191)` |
| Description / finalité | Les montants/NR extraits le sont à la volée dans les prompts ; pas de table persistante requêtable localement. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — L2167-2228 |
| Type | — |
| Format / unité | — |
| Valeurs possibles / contraintes | — |
| Fréquence d'actualisation | — |
| Niveau d'exploitation | 🟣 Manquante |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | relevés comparables année/année ; tableaux de bord rémunération |
| Relations avec d'autres données | D02 ; D35 ; D30 |
| Règles de transformation / calcul | extraction regex → stockage structuré (IDB) |
| Qualité / fiabilité | n/a |
| Potentiel d'exploitation | table structurée + graphe d'évolution locale |
| Recommandations | QW4 |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L2228](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L2228) |

### M03 — Versioning des rapports (au-delà de l'historique plat) 🟣

| Champ | Valeur |
|---|---|
| Nom technique | `(partiel) — historique D24 + snapshots dossier D04, mais pas de versions d'un même chapitre` |
| Description / finalité | Impossible de comparer deux versions d'un même rapport/chapitre côte à côte. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | — |
| Type | — |
| Format / unité | — |
| Valeurs possibles / contraintes | — |
| Fréquence d'actualisation | — |
| Niveau d'exploitation | 🟣 Manquante |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | D23 ; D24 |
| Relations avec d'autres données | D23 |
| Règles de transformation / calcul | snapshot par chapitre à chaque regénération |
| Qualité / fiabilité | n/a |
| Potentiel d'exploitation | diff de versions de chapitre |
| Recommandations | Moyen terme |


## F5 — Carrière, visualisations 360° & paramètres métier

Vues 360°, NEXUS, GPEC, simulation d'entretien, CERNE/RPC par dossier, consentements.

### D31 — Visualisations 360° carrière 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `Executive Timeline, Career Layers, Temporal Nexus, frise documentaire, radar thématique, heatmap, couverture documentaire, cartographie réseau (SVG inline)` |
| Description / finalité | Toutes les vues calculées localement depuis docs[] (années, types, mentions) — aucune évaluation inventée (notes UI explicites). |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — nexusEvidence L4638, network(), renderHero550, vues carrière |
| Type | SVG généré en JS |
| Format / unité | mémoire (DOM/SVG) |
| Valeurs possibles / contraintes | max 24 documents affichés dans le réseau (lisibilité) |
| Fréquence d'actualisation | à chaque changement de dossier / navigation |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | exports (D26 incluent les vues sélectionnées) ; passeport (D28) |
| Relations avec d'autres données | D01 ; D02 ; D08 |
| Règles de transformation / calcul | extraction d'événements (regex dates/postes/formations) ; comptage de mentions par catégorie/année |
| Qualité / fiabilité | indicative (UI : « occurrences repérées, pas des faits certifiés ») |
| Potentiel d'exploitation | timeline par compétence avec niveaux sourcés ; vue comparative de deux périodes |
| Recommandations | vue « écarts annonce ↔ profil » persistante (D05 annonces) |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L4638](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L4638) |

### D32 — Projection (âge / date de naissance) ⚪

| Champ | Valeur |
|---|---|
| Nom technique | `localStorage 'eap434-projection' {enabled, age, birth} par signature dossier` |
| Description / finalité | Données d'âge utilisées pour la projection ; date de naissance optionnelle. |
| Source | utilisateur-local — Saisie / import utilisateur (fichiers locaux) |
| Emplacement dans le dépôt | app — L2024-2133 (eap434-projection) |
| Type | objet {enabled, age, birth} |
| Format / unité | localStorage |
| Valeurs possibles / contraintes | birth au format date ; scopé par dossier |
| Fréquence d'actualisation | persistante |
| Niveau d'exploitation | ⚪ À qualifier |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | projection âge dans la vue carrière |
| Relations avec d'autres données | D06 |
| Règles de transformation / calcul | calcul d'âge |
| Qualité / fiabilité | à confirmer : date de naissance = donnée personnelle sensible stockée en clair (localStorage) |
| Potentiel d'exploitation | chiffrement au repos (M08) ou âge seul sans date exacte ; suppression facilitée (déjà via wipe) |
| Recommandations | préférer l'âge saisi à la date de naissance quand possible (UI) |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L2024](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L2024) |

### D33 — Auto-évaluation GPEC (10 métiers × 10 compétences) 🟠

| Champ | Valeur |
|---|---|
| Nom technique | `localStorage 'assitrh_autoeval501' (AE_KEY501)` |
| Description / finalité | Grille d'auto-évaluation (requis vs mon niveau 1–4), compétences transverses extraites de la fiche de poste, bilan croisé. |
| Source | utilisateur-local — Saisie / import utilisateur (fichiers locaux) |
| Emplacement dans le dépôt | app — AE_KEY501, section auto-évaluation (carrière) |
| Type | matrice 10×10 + libellés |
| Format / unité | localStorage |
| Valeurs possibles / contraintes | niveaux 1=notions…4=expert ; requis vs niveau (légende couleurs) |
| Fréquence d'actualisation | à la saisie |
| Niveau d'exploitation | 🟠 Sous-exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | radar thématique (D31) ; bilan GPEC |
| Relations avec d'autres données | D31 ; D06 |
| Règles de transformation / calcul | extraction des compétences de la fiche de poste (bouton dédié) |
| Qualité / fiabilité | dépend de la saisie ; pas d'historique d'évolution des niveaux |
| Potentiel d'exploitation | historique des auto-évaluations (courbe d'évolution) ; recommandations de formation croisées avec les annonces (D05) |
| Recommandations | QW : historique + courbe d'évolution des niveaux (petit graphe SVG local) |

### D34 — Simulation d'entretien (mode jury + grille) 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `localStorage 'eap_sim_history' + fil de simulation` |
| Description / finalité | Questions du jury, réponses, grille d'évaluation ; historique local. |
| Source | ia-gemini — IA externe — API Google Gemini |
| Emplacement dans le dépôt | app — eap_sim_history, mode simulation (Analyser) |
| Type | échanges + notes |
| Format / unité | localStorage + mémoire |
| Valeurs possibles / contraintes | — |
| Fréquence d'actualisation | à chaque simulation |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | préparation entretien (D23) |
| Relations avec d'autres données | D23 ; D17 |
| Règles de transformation / calcul | prompt jury + grille |
| Qualité / fiabilité | bonne |
| Potentiel d'exploitation | comparaison des simulations (progression dans le temps) |
| Recommandations | [historique déjà là ; ajouter un récap comparatif] |

### D35 — CERNE & RPCM de ce dossier (règle « exercice précédent » cochée par défaut depuis v5.9.4) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `payKey432='moulinette-eap-v432-pay' → {nr, month, points, rpc, rpcYear} par signature dossier ; syncPay432 L4613, payOptions432 L2266` |
| Description / finalité | Précisions métier CERNE (NR attribués, mois, points C01) et RPC (règle exercice précédent, année portée). rpc par défaut = true (v5.9.4, rpc !== false). |
| Source | utilisateur-local — Saisie / import utilisateur (fichiers locaux) |
| Emplacement dans le dépôt | app — L4613, L2266, bloc #pay-dossier432 |
| Type | objet {nr:int, month:AAAA-MM, points:int, rpc:bool, rpcYear:'exercise'|'eap'|''} |
| Format / unité | localStorage |
| Valeurs possibles / contraintes | validation : nr 1-99, points 1-999, month AAAA-MM ; confirmation CERNE affichée (cerneConfirmation432) |
| Fréquence d'actualisation | persistante par dossier (empreinte) |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | guidage rémunération (remunerationGuidance432 L2276) ; relevé RPCM (rpcOutput433 L2228) ; fiche A4 ; exports |
| Relations avec d'autres données | D23 ; D25 ; D30 |
| Règles de transformation / calcul | injection dans les prompts (règle déclarée « pour ce dossier uniquement ») ; calcul des lignes du relevé (exercice N vs année EAP N+1) |
| Qualité / fiabilité | bonne ; persistance par empreinte de dossier ; défaut v5.9.4 testé (E2E n°110-111) |
| Potentiel d'exploitation | import auto depuis le contrat CERNE / historique RPC (évite la ressaisie) ; détection d'incohérence CERNE vs points C01 |
| Recommandations | QW4 — extraction auto des champs CERNE/RPC depuis les documents (remplissage assisté) |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L4613](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L4613) · [AssistRH-v5_9_6.html#L2266](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L2266) |

### D36 — Revue & édition de la fiche C01 (lecture PDF intégral / images) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `c01ReviewStorage435='eap435-c01-edits', c01FieldsStorage436='eap436-c01-fields', reviewKey410='moulinette-eap-v410-reviews', case de confirmation obligatoire ack-c01 (v5.7.1)` |
| Description / finalité | Revue page par page du C01 ; envoi du PDF intégral/images à Gemini UNIQUEMENT après case cochée (contenu non masqué). En mode local : non tenté (note calme, v5.9.1). |
| Source | ia-gemini — IA externe — API Google Gemini |
| Emplacement dans le dépôt | app — lecture C01 (L1822-1851), ack-c01 |
| Type | JSON éditions/champs + accusé de réception |
| Format / unité | localStorage |
| Valeurs possibles / contraintes | ack obligatoire ; hors ligne strict → désactivé (garde D42) |
| Fréquence d'actualisation | à la revue |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | analyse C01 (D23) |
| Relations avec d'autres données | D18 ; D42 ; D01 |
| Règles de transformation / calcul | rendu pages PDF (pdf.js) → images → envoi conditionné ; sinon texte extrait local |
| Qualité / fiabilité | bonne (garde stricte v5.7.1 testée E2E n°75-81) |
| Potentiel d'exploitation | masquage de zones sur les images C01 avant envoi ; revue C01 avec le moteur local (qualité inférieure) |
| Recommandations | documenter le risque d'envoi du PDF intégral (déjà : warn rouge + ack) |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L1822](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L1822) |

### D37 — Échéances & rappels (section accueil) 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `liste « Mes échéances » (accueil) — libellé + date` |
| Description / finalité | Échéances personnelles liées au dossier (ex. échéance CERNE). |
| Source | utilisateur-local — Saisie / import utilisateur (fichiers locaux) |
| Emplacement dans le dépôt | app — section échéances (accueil) |
| Type | objets {label, date} |
| Format / unité | mémoire / localStorage |
| Valeurs possibles / contraintes | affichage trié par date |
| Fréquence d'actualisation | à la saisie |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | accueil (rappel visuel) |
| Relations avec d'autres données | D01 |
| Règles de transformation / calcul | tri chronologique |
| Qualité / fiabilité | simple |
| Potentiel d'exploitation | rappels actifs (notification navigateur opt-in) |
| Recommandations | à confirmer : pas de notification quand l'onglet est fermé |

### D38 — Profils de dossier nommés 🟠

| Champ | Valeur |
|---|---|
| Nom technique | `localStorage 'eap_profiles' ; profileSaveAll L6306 / profile-load L6309` |
| Description / finalité | Sauvegarde nommée d'un dossier (années, faits, CERNE/RPC, liste des fichiers attendus) — rechargement manuel. |
| Source | utilisateur-local — Saisie / import utilisateur (fichiers locaux) |
| Emplacement dans le dépôt | app — L6306-6315 |
| Type | JSON {nom: {saved, yrs, facts, cerne…, rpcEnabled, rpcYear, docs[]}} |
| Format / unité | localStorage |
| Valeurs possibles / contraintes | rpcEnabled chargé avec défaut coché depuis v5.9.4 (p.rpcEnabled!==false) |
| Fréquence d'actualisation | persistante |
| Niveau d'exploitation | 🟠 Sous-exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | reprise rapide d'un dossier type ; fichiers attendus |
| Relations avec d'autres données | D35 ; D10 |
| Règles de transformation / calcul | sérialisation du contexte dossier |
| Qualité / fiabilité | bonne ; manuel (pas de synchro auto) |
| Potentiel d'exploitation | attacher les documents eux-mêmes au profil (via coffre) ; profils partagés chiffrés |
| Recommandations | croiser avec le coffre (D27) pour un dossier complet portable |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L6306](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L6306) |

### D39 — Consentements & mode discret 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `CKEY='assistrh_consent521', SKEY='eap_discret521' ; wipeLocal521 à pagehide si mode discret` |
| Description / finalité | Case de consentement (C01 etc.) et mode discret qui purge le stockage à la fermeture de l'onglet. |
| Source | navigateur-localStorage — Navigateur — localStorage |
| Emplacement dans le dépôt | app — CKEY, SKEY, wipeLocal521 L7670, pagehide L7694 |
| Type | booléens |
| Format / unité | localStorage |
| Valeurs possibles / contraintes | mode discret = purge à la fermeture (évite la persistance sur poste partagé) |
| Fréquence d'actualisation | persistante (le mode), purgées (les données) |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | toute l'app (comportement) |
| Relations avec d'autres données | D10 |
| Règles de transformation / calcul | purge ciblée à pagehide |
| Qualité / fiabilité | bonne |
| Potentiel d'exploitation | mode discret renforcé : purger aussi IndexedDB à la fermeture (à vérifier : L7670-7694) |
| Recommandations | étendre le mode discret à IndexedDB si ce n'est pas le cas (audit) |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L7670](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L7670) |


## F6 — Métriques, diagnostic & qualité

Compteurs d'appels/quota, mesures de performance, diagnostic hors ligne, état des modèles, vérification de version.

### D40 — Compteurs d'appels & quota estimé (100 % local) 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `localStorage 'eap_quota439' ; quotaContext L3417, trackReq439 L6400, panneau #quota-panel, gem-health439` |
| Description / finalité | Compteur local des appels + tokens estimés (~3,5 car./token) par jour (reset ~8 h, heure de Paris) ; aucune API consultée. Limites indicatives codées en dur et affichées comme telles. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — L3417, L6400 |
| Type | JSON {jour, appels[], tokens} |
| Format / unité | localStorage |
| Valeurs possibles / contraintes | reset journalier ~8 h (Paris) |
| Fréquence d'actualisation | à chaque appel IA |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | UI quota ; routeur (cooldown) |
| Relations avec d'autres données | D18 ; D19 |
| Règles de transformation / calcul | comptage + estimation tokens ; cooldown réseau/rate (harnais testé) |
| Qualité / fiabilité | indicatif (estimations, pas des quotas officiels) — affiché comme tel |
| Potentiel d'exploitation | tendance sur 7/30 jours ; alerte avant la limite estimée |
| Recommandations | mini-graphe de conso sur 7 jours dans le panneau quota |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L3417](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L3417) · [AssistRH-v5_9_6.html#L6400](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L6400) |

### D41 — Mesures de performance locales 🟠

| Champ | Valeur |
|---|---|
| Nom technique | `PERF_KEY='assitrh_perf531' (localStorage) ; panneau #perf531-panel` |
| Description / finalité | Durées, appels, réutilisations de cache (fiche, index, modèles) — compteurs locaux, jamais de documents/prompts/clés. « API simulée » = durées de test (non représentatives de Gemini). |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — perf531-panel, BENCH552/553/561 |
| Type | JSON compteurs |
| Format / unité | localStorage |
| Valeurs possibles / contraintes | affichage brut en liste |
| Fréquence d'actualisation | à chaque opération mesurée |
| Niveau d'exploitation | 🟠 Sous-exploitée |
| Criticité | standard · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | panneau mesures ; benchmarks E2E |
| Relations avec d'autres données | D40 |
| Règles de transformation / calcul | chronométrage local |
| Qualité / fiabilité | bonne ; brut (pas d'agrégation) |
| Potentiel d'exploitation | tendances, moyennes par type d'opération, export CSV des mesures ; détection de régressions entre versions (V n vs n-1) |
| Recommandations | QW : export CSV + mini-tendances dans le panneau perf |

### D42 — Diagnostic hors ligne & garde réseau (« hors ligne strict ») 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `strictOffline571 L13, eap571Block571 L15, window.__EAP_NET571 (compteur), offlineDiag571 L8153, offlineVerdict571 L8143, eap_strict_offline571` |
| Description / finalité | Mode hors ligne strict : fetch/XHR/sendBeacon enveloppés, seules les URL locales autorisées (same-origin/localhost/blob/data/file) ; verdict « HORS LIGNE OPÉRATIONNEL » affiché seulement si tous les prérequis réunis (serveur local + WebGPU + lib/ + poids en cache). |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — L13-15, L8143-8153, section #sec-offline571 |
| Type | état + compteur de requêtes bloquées |
| Format / unité | mémoire + localStorage (case) |
| Valeurs possibles / contraintes | 0 appel externe toléré en strict (Gemini, CDN, GitHub) |
| Fréquence d'actualisation | à la demande (bouton « Vérifier ») |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | sécurité/confidentialité ; mode local (D21) |
| Relations avec d'autres données | D15 ; D21 ; D18 |
| Règles de transformation / calcul | enveloppement des appels réseau + comptage ; diagnostic des prérequis |
| Qualité / fiabilité | haute (testé E2E n°75-81, compteur réseau) |
| Potentiel d'exploitation | rapport de diagnostic exportable (support interne) ; liste des ressources externes restantes hors mode strict |
| Recommandations | export du diagnostic (texte) depuis le panneau hors ligne |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L13](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L13) · [AssistRH-v5_9_6.html#L8143](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L8143) |

### D43 — État des modèles & erreurs rendues lisibles 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `eap_gemini_state439, friendly() L3269 (traduction 503/429/401/404/CORS…), sonde « Réponds OK » manuelle (jamais auto)` |
| Description / finalité | Tableau de bord local des derniers appels + traduction des erreurs fréquentes en français explicite. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — L3269, #gem-health439 |
| Type | JSON états + texte |
| Format / unité | localStorage (état) + mémoire |
| Valeurs possibles / contraintes | sonde manuelle uniquement (1 requête, aucune pièce RH) |
| Fréquence d'actualisation | à chaque appel |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | D18 ; D40 |
| Relations avec d'autres données | D18 |
| Règles de transformation / calcul | classification d'erreurs → message ciblé (dont Invalid ShaderModule GPU ancien, v5.8.2) |
| Qualité / fiabilité | bonne |
| Potentiel d'exploitation | corrélation erreur ↔ modèle ↔ heure |
| Recommandations | [partiel via quota] |

### D44 — Vérification de version en ligne (GitHub) 🟠

| Champ | Valeur |
|---|---|
| Nom technique | `checkVersion428 L2424 ; api.github.com/repos/FFF3347/EAP/contents/README.md?ref=main ; eap_vercheck, eap_gh_pat (session, read-only)` |
| Description / finalité | Compare APP_VERSION à la version du README sur main (bouton 🔓 manuel ; jamais d'appel auto en hors ligne strict). |
| Source | api-externe — API externe (GitHub REST) |
| Emplacement dans le dépôt | app — L2424 |
| Type | texte (version extraite) |
| Format / unité | localStorage (dernier check) + sessionStorage (PAT) |
| Valeurs possibles / contraintes | manuel ; bloqué en mode strict (D42) |
| Fréquence d'actualisation | au clic |
| Niveau d'exploitation | 🟠 Sous-exploitée |
| Criticité | standard · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | bandeau « vX disponible » ; vertag L2459 |
| Relations avec d'autres données | D42 ; D53 |
| Règles de transformation / calcul | GET README → regex version → comparaison semver (versionCmp428) |
| Qualité / fiabilité | bonne ; dépendance api.github.com (rate limit anonyme 60/h) |
| Potentiel d'exploitation | téléchargement direct de la nouvelle version proposé (lien raw) ; canal de release notes (changelog #versions, déjà lié) |
| Recommandations | proposer le lien raw de la nouvelle version dans le bandeau |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html#L2424](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html#L2424) |

### M01 — Journal d'audit local des actions sensibles 🟣 ★

| Champ | Valeur |
|---|---|
| Nom technique | `(absent) — serait dans localStorage/IDB` |
| Description / finalité | Qui a exporté/effacé/envoyé (C01) quoi et quand, sur l'appareil. Actuellement : aucune trace persistante de ces actions. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | — |
| Type | — |
| Format / unité | — |
| Valeurs possibles / contraintes | — |
| Fréquence d'actualisation | — |
| Niveau d'exploitation | 🟣 Manquante |
| Criticité | ★ stratégique · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | gouvernance ; support interne |
| Relations avec d'autres données | D27 ; D36 ; D10 |
| Règles de transformation / calcul | append-only local, purgé avec « Tout effacer » |
| Qualité / fiabilité | n/a |
| Potentiel d'exploitation | journal local horodaté des exports/effacements/ack C01 |
| Recommandations | QW2 — journal d'audit local (30 entrées max, purgé avec wipe) |

### M06 — Statistiques d'usage agrégées (opt-in, anonymisées) 🟣

| Champ | Valeur |
|---|---|
| Nom technique | `(absent volontairement — confidentialité)` |
| Description / finalité | Aucune télémétrie : par choix (PRIVACY.md). Reste un manque pour piloter l'adoption du produit. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | — |
| Type | — |
| Format / unité | — |
| Valeurs possibles / contraintes | — |
| Fréquence d'actualisation | — |
| Niveau d'exploitation | 🟣 Manquante |
| Criticité | standard · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | pilotage produit |
| Relations avec d'autres données | D41 |
| Règles de transformation / calcul | compteurs locaux agrégés, export manuel volontaire |
| Qualité / fiabilité | n/a |
| Potentiel d'exploitation | opt-in explicite, agrégé, jamais automatique |
| Recommandations | À discuter (charte privacy actuelle : aucun envoi) |


## F7 — Projet & dépôt Git (code, tests, CI, docs, libs)

Patrimoine du dépôt lui-même : code source, tests E2E, workflows CI, documentation, librairies vendangées.

### D45 — Code source de l'app (mono-fichier HTML ~683 Ko, ~29 blocs <script>) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `AssistRH-v5_9_6.html à la racine du dépôt ; APP_VERSION L2233` |
| Description / finalité | Tout le patrimoine applicatif en un fichier autonome (HTML+CSS+JS inline) : UI, moteur, prompts, caches, confidentialité. |
| Source | depot-git — Dépôt Git (code, docs, CI) |
| Emplacement dans le dépôt | dépôt — racine ; check-html.js valide chaque bloc (node --check) + ids + harnais routeur |
| Type | HTML/CSS/JS inline |
| Format / unité | 1 fichier .html |
| Valeurs possibles / contraintes | encodage mixte UTF-8 / séquences \uXXXX selon les régions (les patchs doivent matcher les octets exacts) |
| Fréquence d'actualisation | à chaque version (squash merge sur main) |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | l'app elle-même ; tests E2E (D46) ; Pages (D56) |
| Relations avec d'autres données | D46 ; D56 |
| Règles de transformation / calcul | — |
| Qualité / fiabilité | haute (CI check-html + 125 tests E2E) ; risque de maintenance : fichier unique très gros + encodage mixte (R05) |
| Potentiel d'exploitation | normaliser l'encodage (tout UTF-8) ; découpage en modules = perte du mono-fichier autonome (à peser) |
| Recommandations | garder le mono-fichier (choix assumé) ; documenter l'encodage mixte |
| Traçabilité (liens GitHub) | [AssistRH-v5_9_6.html](https://github.com/FFF3347/EAP/blob/main/AssistRH-v5_9_6.html) |

### D46 — Tests E2E Playwright + check-html (22 specs, 125 tests) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `tests/*.spec.js (e2e, e2e-560…594, bench, mesures, shots, docs, datamap) + tests/check-html.js ; playwright.config.js (webServer 8123)` |
| Description / finalité | Couverture : chargement, import, persistance IDB, palette, FAQ, diagnostic, brouillons, cache (scénarios A–K), robustesse, hors ligne strict, launch modes, réglages v5.9.4, data-map. Documents 100 % synthétiques (makePdf). |
| Source | depot-git — Dépôt Git (code, docs, CI) |
| Emplacement dans le dépôt | dépôt — tests/ ; CI e2e.yml |
| Type | code JS (Playwright) |
| Format / unité | fichiers .js |
| Valeurs possibles / contraintes | clés de test factices au format non détectable (v5.9.0) |
| Fréquence d'actualisation | à chaque PR/push (CI) |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | CI (D47) ; confiance dans les releases |
| Relations avec d'autres données | D45 ; D47 |
| Règles de transformation / calcul | fixtures synthétiques uniquement ; interception réseau (compteur d'appels réels) |
| Qualité / fiabilité | haute (125/125) ; WebGPU réel non testable en CI (pas de GPU) — documenté |
| Potentiel d'exploitation | tests de charge du cache modèles ; audit accessibilité automatisé (axe-core) en CI |
| Recommandations | ajouter axe-core en CI (WCAG partiellement vérifié manuellement) |
| Traçabilité (liens GitHub) | [tests](https://github.com/FFF3347/EAP/tree/main/tests) |

### D47 — CI GitHub Actions + déploiement Pages 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `.github/workflows/ci.yml (check-html), .github/workflows/e2e.yml (playwright + artefacts shots) ; actions épinglées par SHA (v5.9.0) ; Pages : main/root, HTTPS` |
| Description / finalité | Vérifications automatiques à chaque PR/push sur main ; déploiement du site public (landing + app + docs). |
| Source | ci-github — CI GitHub Actions / Pages |
| Emplacement dans le dépôt | dépôt — .github/workflows/ ; Pages FFF3347.github.io/EAP |
| Type | YAML workflows |
| Format / unité | GitHub Actions |
| Valeurs possibles / contraintes | déclenchement PR/push main ; artefact 'shots' (always) |
| Fréquence d'actualisation | à chaque PR/push |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | confiance release (D45) ; site public (D56) |
| Relations avec d'autres données | D45 ; D46 ; D56 |
| Règles de transformation / calcul | — |
| Qualité / fiabilité | haute (checks vus en revue) ; branche main non protégée (issue #24 — réglage UI manuel) |
| Potentiel d'exploitation | protection de branche (issue #24) ; check data-map (inventory-data.py --check) en CI optionnel |
| Recommandations | activer la protection de main (manuel, issue #24) |
| Traçabilité (liens GitHub) | [workflows](https://github.com/FFF3347/EAP/tree/main/.github/workflows) |

### D48 — Librairies vendangées lib/ (hors dépôt, téléchargeables) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `tools/fetch-libs.sh → lib/ : pdf.js 3.11.174 (+worker), jszip 3.10.1, xlsx 0.18.5 (cdnjs) ; web-llm 0.2.79, tesseract.js 5.1.1 + worker + 4 cœurs wasm + fra traineddata ×2 (jsdelivr) ; .gitignore exclut lib/ et lib/ocr/` |
| Description / finalité | Permet le fonctionnement 100 % local / hors ligne ; sinon secours CDN automatique (bloqué en hors ligne strict). |
| Source | cdn — CDN (secours si lib/ absent) |
| Emplacement dans le dépôt | dépôt — tools/fetch-libs.sh, lib/README.md, .gitignore |
| Type | fichiers JS/wasm/binaires |
| Format / unité | lib/ (non versionné) |
| Valeurs possibles / contraintes | versions épinglées dans fetch-libs.sh |
| Fréquence d'actualisation | au fetch manuel (une fois) ou miroir interne |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | lecture PDF/DOCX/XLSX (D02) ; web-llm (D21) ; OCR (D22/D03) ; hors ligne (D42) |
| Relations avec d'autres données | D21 ; D22 ; D42 ; D54 |
| Règles de transformation / calcul | téléchargement ; chargement lib/ d'abord, CDN ensuite (sonde HEAD) |
| Qualité / fiabilité | bonne ; risque : lib/ absent = dépendance CDN (hors ligne strict indisponible) — le diagnostic D42 le liste |
| Potentiel d'exploitation | empreintes sha256 des libs téléchargées (intégrité supply-chain) ; SRI sur les balises CDN de secours |
| Recommandations | QW6 — sha256 dans fetch-libs.sh + integrity= sur les secours CDN |
| Traçabilité (liens GitHub) | [fetch-libs.sh](https://github.com/FFF3347/EAP/blob/main/tools/fetch-libs.sh) |

### D49 — Documentation du projet 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `README.md (408 l.), PRIVACY.md, SECURITY.md, CONTRIBUTING.md, docs/*.md (architecture, audit-v571, cache-map-560, creer-pat-github-models), docs/flyer-a4-recto-verso.html+.pdf, index.html (landing Pages), docs/data-map/ (ce livrable)` |
| Description / finalité | Doc utilisateur, confidentialité, sécurité, contribution, architecture, audits, flyer imprimable, page d'accueil publique, cartographie de données. |
| Source | depot-git — Dépôt Git (code, docs, CI) |
| Emplacement dans le dépôt | dépôt — racine + docs/ ; test e2e-docs (cohérence version, liens, fit flyer) |
| Type | Markdown / HTML / PDF |
| Format / unité | fichiers du dépôt |
| Valeurs possibles / contraintes | version maintenue à chaque release (test e2e-docs version-agnostic) |
| Fréquence d'actualisation | à chaque release |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | utilisateurs ; Pages (D56) ; revue de code |
| Relations avec d'autres données | D45 ; D56 |
| Règles de transformation / calcul | — |
| Qualité / fiabilité | bonne (testée : liens, version, fit PDF) ; le changelog historique contient des traces « Enedis »/« Pers. 946 » (accepté, dépôt public — R07) |
| Potentiel d'exploitation | traduction EN optionnelle de la doc |
| Recommandations | maintenir la cohérence de version (déjà testé) |
| Traçabilité (liens GitHub) | [README.md](https://github.com/FFF3347/EAP/blob/main/README.md) |

### D50 — Captures d'écran shots/ + test-results/ ⚪

| Champ | Valeur |
|---|---|
| Nom technique | `shots/*.png (accueil 2 perspectives × 2 modes × 3 résolutions, progression…) ; test-results/ (gitignored)` |
| Description / finalité | Artefacts visuels produits par e2e-shots.spec.js et uploadés comme artefact CI ; quelques PNG commités pour la doc. |
| Source | ci-github — CI GitHub Actions / Pages |
| Emplacement dans le dépôt | dépôt — shots/ ; .gitignore (test-results/) |
| Type | PNG |
| Format / unité | fichiers du dépôt (shots) / artefacts CI (test-results) |
| Valeurs possibles / contraintes | régénérées à chaque run de shots |
| Fréquence d'actualisation | à chaque CI (artefacts) |
| Niveau d'exploitation | ⚪ À qualifier |
| Criticité | standard · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | revue visuelle manuelle ; artefact de PR |
| Relations avec d'autres données | D46 ; D47 |
| Règles de transformation / calcul | captures Playwright |
| Qualité / fiabilité | utiles pour la revue ; aucun flux fonctionnel (non consommées par l'app) |
| Potentiel d'exploitation | galerie de régression visuelle (comparaison auto d'images) |
| Recommandations | à qualifier : ne garder que les captures de référence utiles à la revue |
| Traçabilité (liens GitHub) | [shots](https://github.com/FFF3347/EAP/tree/main/shots) |

### D51 — Historique Git (42 commits, merges squash) 🟠

| Champ | Valeur |
|---|---|
| Nom technique | `.git (pack ~2 Mo) ; PRs squashées sur main, branches nettoyées après merge` |
| Description / finalité | Traçabilité complète des évolutions (quoi/quand via PR + commits squash). |
| Source | depot-git — Dépôt Git (code, docs, CI) |
| Emplacement dans le dépôt | dépôt — git log / PRs GitHub |
| Type | objets Git |
| Format / unité | .git |
| Valeurs possibles / contraintes | squash merge (1 commit/PR) ; branches supprimées après merge |
| Fréquence d'actualisation | à chaque merge |
| Niveau d'exploitation | 🟠 Sous-exploitée |
| Criticité | standard · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | revue de code ; audit rétrospectif ; recherche (git log -S) |
| Relations avec d'autres données | D45 |
| Règles de transformation / calcul | — |
| Qualité / fiabilité | bonne ; contient des traces historiques sensibles acceptées (R07), visibles publiquement |
| Potentiel d'exploitation | analyse de vélocité (commits/semaine) ; recherche dans l'historique via l'UI GitHub |
| Recommandations | rien (dépôt public : traces assumées) |
| Traçabilité (liens GitHub) | [main](https://github.com/FFF3347/EAP/commits/main) |

### M04 — Schéma formel versionné des stockages (IDB + clés) 🟣

| Champ | Valeur |
|---|---|
| Nom technique | `(absent) — documenté seulement en code (consts) et docs/cache-map-560.md` |
| Description / finalité | Pas de contrat de schéma (champs, types, migrations) ; la migration IDB est en code (onupgradeneeded). |
| Source | depot-git — Dépôt Git (code, docs, CI) |
| Emplacement dans le dépôt | — |
| Type | — |
| Format / unité | — |
| Valeurs possibles / contraintes | — |
| Fréquence d'actualisation | — |
| Niveau d'exploitation | 🟣 Manquante |
| Criticité | standard · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | maintenance ; onboarding dev |
| Relations avec d'autres données | D10 ; D13 |
| Règles de transformation / calcul | schéma JSON embarqué (meta.storageSchema) + vérification auto (drift) |
| Qualité / fiabilité | n/a |
| Potentiel d'exploitation | schéma de stockage versionné + --check |
| Recommandations | QW : schéma dans data-map.json + inventory-data.py --check |


## F8 — Services externes (API, CDN, hébergement)

Dépendances réseau : API Gemini, API GitHub, CDN jsdelivr/cdnjs, Hugging Face (poids), GitHub Pages.

### D52 — API Google Gemini (génération + liste des modèles) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `https://generativelanguage.googleapis.com/v1beta/models (liste, pageSize=200) et …/models/<m>:generateContent` |
| Description / finalité | Service IA principal (mode en ligne). Transmet le contenu documentaire avec la clé de l'utilisateur. Conditions officielles EEE/hors-EEE/payant documentées (PRIVACY.md, warn UI). |
| Source | api-externe — API externe (GitHub REST) |
| Emplacement dans le dépôt | app — routeGemini L3489 ; PRIVACY.md §3 |
| Type | JSON REST |
| Format / unité | HTTPS |
| Valeurs possibles / contraintes | quota palier gratuit (≈10–15 req/min, centaines de milliers de tokens/min, reset ~8 h) ; 429/503 fréquents le soir |
| Fréquence d'actualisation | à chaque action IA |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | D18 ; D20 ; D40 |
| Relations avec d'autres données | D18 |
| Règles de transformation / calcul | retries/cooldown côté client ; — |
| Qualité / fiabilité | dépendance externe forte (quota, disponibilité) ; client robuste (relais, blacklist) |
| Potentiel d'exploitation | file search / cache de contexte côté Google pour réduire les envois ; mode local par défaut quand le cloud est proscrit (déjà possible) |
| Recommandations | avertissement avant chaque envoi C01 (déjà : ack obligatoire) |
| Traçabilité (liens GitHub) | [terms](https://ai.google.dev/gemini-api/terms) |

### D53 — API GitHub REST (lecture seule) 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `https://api.github.com/repos/FFF3347/EAP/contents/README.md?ref=main (checkVersion428 L2424)` |
| Description / finalité | Vérification de version (lecture du README sur main) ; PAT read-only en session si renseigné. |
| Source | api-externe — API externe (GitHub REST) |
| Emplacement dans le dépôt | app — L2424 |
| Type | JSON REST |
| Format / unité | HTTPS |
| Valeurs possibles / contraintes | rate limit anonyme 60 req/h ; bloqué en hors ligne strict |
| Fréquence d'actualisation | au clic manuel |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | D44 |
| Relations avec d'autres données | D44 ; D42 |
| Règles de transformation / calcul | — |
| Qualité / fiabilité | dépendance faible (1 appel manuel) |
| Potentiel d'exploitation | [voir D44] |
| Recommandations | [voir D44] |
| Traçabilité (liens GitHub) | [EAP](https://api.github.com/repos/FFF3347/EAP) |

### D54 — CDN (secours) : cdnjs.cloudflare.com, cdn.jsdelivr.net 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `pdf.js/jszip/xlsx (cdnjs), web-llm 0.2.79 + tesseract 5.1.1 + wasm + traineddata (jsdelivr)` |
| Description / finalité | Chargés uniquement si lib/ est absent (sonde HEAD, lib/ prioritaire) ; bloqués en mode hors ligne strict. |
| Source | cdn — CDN (secours si lib/ absent) |
| Emplacement dans le dépôt | app — webllmCandidates570 L2462, chargeurs lib/→CDN ; tools/fetch-libs.sh |
| Type | JS/wasm/binaires |
| Format / unité | HTTPS CDN |
| Valeurs possibles / contraintes | versions épinglées |
| Fréquence d'actualisation | au boot si lib/ absent |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | D21 ; D22 ; D48 |
| Relations avec d'autres données | D48 ; D42 |
| Règles de transformation / calcul | sonde HEAD puis chargement |
| Qualité / fiabilité | risque supply-chain (CDN) atténué par lib/ local prioritaire ; pas de SRI actuellement sur les secours CDN — à vérifier (R04) |
| Potentiel d'exploitation | integrity="sha384-…" (SRI) sur les <script src> CDN ; sha256 dans fetch-libs.sh (voir D48) |
| Recommandations | QW6 — SRI sur les secours CDN + sha256 dans fetch-libs.sh |
| Traçabilité (liens GitHub) | [fetch-libs.sh](https://github.com/FFF3347/EAP/blob/main/tools/fetch-libs.sh) |

### D55 — Hugging Face (poids des modèles locaux) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `hôte huggingface.co dans le catalogue web-llm ; remplaçable par un miroir interne (champ Miroir + eap_lmirror570, remplace l'hôte dans model_url/weight_url)` |
| Description / finalité | Source des poids téléchargés une fois puis mis en cache (D15) → hors ligne ensuite. |
| Source | api-externe — API externe (GitHub REST) |
| Emplacement dans le dépôt | app — remplacement d'hôte (replace huggingface.co par le miroir), eap_lmirror570 |
| Type | binaire (shards) |
| Format / unité | HTTPS |
| Valeurs possibles / contraintes | miroir interne possible (usage interne sans Internet) |
| Fréquence d'actualisation | au premier chargement du modèle |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | D21 ; D15 |
| Relations avec d'autres données | D15 ; D21 |
| Règles de transformation / calcul | téléchargement shards → cache IndexedDB |
| Qualité / fiabilité | bonne avec cache ; sans cache = dépendance réseau à chaque modèle |
| Potentiel d'exploitation | miroir interne (déjà) ; autres sources de poids en option |
| Recommandations | documenter le miroir (déjà) |

### D56 — GitHub Pages (hébergement public) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `FFF3347.github.io/EAP — déploiement auto depuis main/root (HTTPS)` |
| Description / finalité | Sert la landing (index.html), l'app (AssistRH-vX_Y_Z.html), le flyer PDF et docs/ — dont cette cartographie après merge. |
| Source | ci-github — CI GitHub Actions / Pages |
| Emplacement dans le dépôt | dépôt — settings Pages ; vérifié en ligne après chaque merge |
| Type | fichiers statiques |
| Format / unité | HTTPS |
| Valeurs possibles / contraintes | rebuild ~1–2 min après push sur main |
| Fréquence d'actualisation | à chaque push main |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | utilisateurs (accès en ligne) ; D45 ; D49 |
| Relations avec d'autres données | D47 ; D49 |
| Règles de transformation / calcul | — |
| Qualité / fiabilité | bonne ; délai de rebuild à connaître ; data-map sera public après merge (0 secret/PII — voir data-audit.md) |
| Potentiel d'exploitation | prévisualisation par PR (Pages preview) si activé ; cache CDN contourné par ?query lors des vérifications |
| Recommandations | règle : 0 secret/PII dans docs/ (appliquée ici) |
| Traçabilité (liens GitHub) | [](https://FFF3347.github.io/EAP/) |

### D57 — API NVIDIA NIM (build.nvidia.com — chat/completions + models, OpenAI-compatible) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `https://integrate.api.nvidia.com/v1/chat/completions et /v1/models` |
| Description / finalité | Fournisseur IA en ligne alternatif (v5.9.5) : option « nvidia » du sélecteur #prov, clé nvapi-…, modèle par défaut nvidia/nemotron-3.5-lightning-30b-a3b. Version d'essai : entrées ET sorties journalisées par NVIDIA (Trial Terms §3.3) → réservé aux tests (documents fictifs), jamais de données RH réelles. Poids ouverts OpenMDW-1.1 (self-host NIM/vLLM possible sur GPU NVIDIA ≥ 24 Go, hors appli). |
| Source | api-externe — API externe (GitHub REST) |
| Emplacement dans le dépôt | app — nvidiaStream595 / nvidiaIndexOnce595 / nvidiaLoadModels595 / nvidiaProbe595 (v5.9.5) ; PRIVACY.md §3 |
| Type | JSON REST |
| Format / unité | HTTPS |
| Valeurs possibles / contraintes | ~40 req/min en essai gratuit, sans carte bancaire ; pas de facturation au token en essai |
| Fréquence d'actualisation | à chaque action IA |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | D18 |
| Relations avec d'autres données | D18 |
| Règles de transformation / calcul | conversion body natif Gemini → messages OpenAI (geminiBodyToMessages595) ; — |
| Qualité / fiabilité | dépendance externe forte ; essai journalisé (pas de données RH) |
| Potentiel d'exploitation | self-host NIM/vLLM 100 % local sur GPU NVIDIA ≥ 24 Go (option B, non retenue pour l'instant) ; endpoints partenaires payants au token si besoin de production |
| Recommandations | avertissement UI permanent en mode NVIDIA (#nvidia-warn595, #nvidia-see595) ; hors ligne strict bloque tout appel NVIDIA ; clé nvapi- jamais dans l'export du coffre |
| Traçabilité (liens GitHub) | [](https://build.nvidia.com/) · [nvidia](https://huggingface.co/nvidia) |

### D58 — Endpoint OpenAI-compatible personnalisé (v5.9.6 : Groq, OpenRouter, Cloudflare, OVHcloud, Scaleway, Cerebras…) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `base URL libre (pré-réglages CPRESET596) + /v1/models et /v1/chat/completions (Bearer)` |
| Description / finalité | Fournisseur « custom » : l'utilisateur saisit base URL + modèle par défaut + clé (pré-réglages avec quotas indicatifs). Couvre d'un coup tous les fournisseurs OAI. Confidentialité = celle du fournisseur choisi (avertissement #custom-warn596, US vs UE). Hors ligne strict bloque tout. Persistance localStorage : eap_custom_base596 / eap_custom_model596 (jamais de clé). |
| Source | api-externe — API externe (GitHub REST) |
| Emplacement dans le dépôt | app — provBase595 / customBase596 / customModel596 / CPRESET596 / nvidiaLoadModels595 généralisée (v5.9.6) ; PRIVACY.md §3 |
| Type | JSON REST |
| Format / unité | HTTPS |
| Valeurs possibles / contraintes | quotas propres à chaque fournisseur (déc. 2026) : Groq ~10 req/min & 100 req/j ; OpenRouter :free 20 req/min & 50 req/j (1 000/j après 10 $) ; Cloudflare 10 000 Neurons/j ; OVH 2 req/min anonyme (400 avec clé) ; Scaleway 1 M tok one-shot ; Cerebras essai 5 $/30 j ; NVIDIA NIM ~40 req/min (essai journalisé) |
| Fréquence d'actualisation | à chaque action IA |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | D18 |
| Relations avec d'autres données | D18 ; D57 |
| Règles de transformation / calcul | conversion body Gemini → messages OpenAI (geminiBodyToMessages595) ; normalisation base URL (slash final) ; — |
| Qualité / fiabilité | dépend entièrement du fournisseur choisi ; avertissement UI permanent + hors ligne strict |
| Potentiel d'exploitation | routeur multi-fournisseurs (rotation multi-clés déjà en place) ; sélection auto du fournisseur selon zone/confidentialité souhaitée |
| Recommandations | pré-réglages avec avertissement US/UE ; jamais de vraies données RH sans validation SI ; vérifier les quotas dans la console du fournisseur (ils changent souvent) |
| Traçabilité (liens GitHub) | [rate-limits](https://console.groq.com/docs/rate-limits) · [docs](https://openrouter.ai/docs) · [](https://developers.cloudflare.com/workers-ai/platform/pricing/) · [](https://www.ovhcloud.com/en/public-cloud/ai-endpoints/) · [](https://www.scaleway.com/en/generative-apis/) |

### D97 — enedis.fr — référence documentaire PUBLIQUE (socle stratégique v6.8.0, AUCUN appel réseau) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `https://www.enedis.fr/... — URLs textuelles (sourceUrl) embarquées dans stratSocle680() (module __EAP680) et dans docs/objectifs-smart/fixtures/enedis-pih2030-v1.0.0.json` |
| Description / finalité | Domaine détecté par le scan (meta.auto.externalDomains) mais JAMAIS appelé : simples références de source publiques (PIH 2030 « Agir en grand », santé-sécurité, presse) pour le socle stratégique embarqué. 0 requête, aucun contenu privé ; mise à jour du socle par réimport du JSON à jour (même id = remplacement), sans refonte de l'app. |
| Source | depot-git — Dépôt Git (code, docs, CI) |
| Emplacement dans le dépôt | app — module __EAP680 (stratSocle680, stratBlocPrompt680) ; fixture JSON ; PRIVACY.md §13 |
| Type | référence textuelle (URL) |
| Format / unité | HTTPS (non appelée) |
| Valeurs possibles / contraintes | 0 requête ; hors ligne strict sans effet |
| Fréquence d'actualisation | à chaque mise à jour manuelle du socle (JSON) |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : public — Publique |
| Fonctionnalités utilisatrices | D17 |
| Relations avec d'autres données | D17 |
| Règles de transformation / calcul | minimisation ligne à ligne avant envoi IA (_ligneBiblioSur660) |
| Qualité / fiabilité | sources publiques citées et versionnées (version/dateMaj/sourceUrl par orientation) |
| Potentiel d'exploitation | nouvelles communications Enedis = nouveau JSON importé, sans refonte |
| Recommandations | ne jamais appeler automatiquement ce domaine ; conserver la distinction orientations publiques vs exemples de déclinaison non officiels (Assist'RH) |
| Traçabilité (liens GitHub) | [notre-projet-dentreprise](https://www.enedis.fr/enedis-en-bref/notre-projet-dentreprise) · [sante-et-securite](https://www.enedis.fr/sante-et-securite) · [presse](https://www.enedis.fr/presse) |


## F9 — Objectifs & indicateurs SMART (v6.0.0–v6.1.0)

Socle de données versionné (schéma v1.0.0) : objectifs historiques extraits des documents, indicateurs, propositions futures, analyse historique. Stockage local isolé par dossier × perspective ; 1 appel IA explicite pour l'extraction, 0 appel à la navigation. v6.1.0 : générateur intelligent de propositions (1 appel IA, 4 stratégies, variantes d’ambition, cartes conserver/écarter), correctifs d’audit (contexte exhaustif, vérification des sources, cache figé dossier×perspective×RPC×params).

### D59 — Schéma versionné Objectifs & SMART (v1.0.0 → v1.1.0 : docs/objectifs-smart/schema-v1.1.0.json) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `JSON Schema draft-07 + règles métier ; SMART_SCHEMA_VERSION='1.0.0' (app L3664) ; v6.1.0 : SMART_SCHEMA_VERSION='1.1.0' + migrerData600 (migration non destructive)` |
| Description / finalité | Modèle de données des objectifs historiques (20 champs), indicateurs (6 types × 5 sens), propositions futures, journal d'extraction. Règles : jamais de valeur inventée (missing[]), année d'entretien ≠ exercice évalué (règle RPC), absence de résultat ≠ échec. v1.1.0 ajoute : generations (cache+métriques), suppressions, parametres.rpc, proposition enrichie (strategie, variantes, risques, aConfirmer, conservee, ecartee). |
| Source | depot-git — Dépôt Git (code, docs, CI) |
| Emplacement dans le dépôt | docs/objectifs-smart/ + app L3663-3829 |
| Type | schéma JSON versionné |
| Format / unité | .json |
| Valeurs possibles / contraintes | statuts: documente/atteint/partiellement_atteint/non_atteint/abandonne/reformule/non_documente ; fiabilite: haute/moyenne/faible/a_verifier |
| Fréquence d'actualisation | à chaque évolution du schéma (versionnage) |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | extraction IA (D61) ; validation (app) ; tests e2e-600 (D65) ; futurs générateur/atelier/tableau de bord (v6.x) |
| Relations avec d'autres données | D60 ; D61 ; D62 ; D63 |
| Règles de transformation / calcul | validateObjectif600/validateIndicateur600 (app L3700/L3690) : rejet des incohérences, missing[] obligatoire |
| Qualité / fiabilité | haute : test de cohérence schéma ↔ dictionnaire automatisé (e2e-600) |
| Potentiel d'exploitation | générateur intelligent de propositions (v6.x) ; atelier interactif ; tableau de bord annuel |
| Recommandations | préparer v6.1 : générateur de propositions branché sur ce schéma |
| Traçabilité (liens GitHub) | [objectifs-smart](https://github.com/FFF3347/EAP/tree/main/docs/objectifs-smart) · [AssistRH-v6_1_1.html#L3664](https://github.com/FFF3347/EAP/blob/main/AssistRH-v6_1_1.html#L3664) |

### D60 — Store localStorage 'eap_objectifs600' — objectifs historiques extraits par dossier × perspective 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `OBJ_KEY600='eap_objectifs600' (app L3665) ; readLocal410/writeLocal410 (L1095/L1098) ; {sigHash553(dossierSignature()): {employee: data, manager: data}}` |
| Description / finalité | Persistance locale des objectifs extraits, propositions et journal d'extraction (plafond 10). Isolation dossier (empreinte contenu, aucun nom en clair) × perspective (employee/manager). Purgé par « Tout effacer » (wipeAllDevice593 L7990, liste known L7995). JAMAIS dans l'export coffre. |
| Source | navigateur-localStorage — Navigateur — localStorage |
| Emplacement dans le dépôt | app — objStore600/objLoad600/objSave600 (L3671-3684) |
| Type | objet JSON sérialisé |
| Format / unité | localStorage |
| Valeurs possibles / contraintes | clé racine eap_objectifs600 ; sous-clés = empreinte dossier ; rôles employee/manager |
| Fréquence d'actualisation | à chaque extraction IA explicite (bouton #obj-extract600) ou saisie manuelle |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | analyse historique (D64) ; UI panneau Dossier #objpanel600 (L543-548) ; tests e2e-600 |
| Relations avec d'autres données | D01 ; D02 ; D35 ; D10 ; D11 |
| Règles de transformation / calcul | objSave600 : sérialisation + schemaVersion forcé ; purge par wipeAllDevice593 (préfixe eap_) |
| Qualité / fiabilité | bonne : séparation dossier × perspective testée (e2e-600) ; pas de chiffrement au repos (cohérent app, cf. M08) |
| Potentiel d'exploitation | chiffrement au repos optionnel (M08) ; export coffre des objectifs (hors clés) sur demande explicite |
| Recommandations | v6.1 : UI de consultation/édition des objectifs extraits dans le panneau Dossier |
| Traçabilité (liens GitHub) | [AssistRH-v6_1_1.html#L3665](https://github.com/FFF3347/EAP/blob/main/AssistRH-v6_1_1.html#L3665) · [AssistRH-v6_1_1.html#L543](https://github.com/FFF3347/EAP/blob/main/AssistRH-v6_1_1.html#L543) |

### D61 — Extraction IA des objectifs — job 'objectifs600' (1 appel explicite, 0 appel à la navigation) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `extraireObjectifs600() (app L3789) ; promptObjectifs600() (L3784) ; routeGemini/trackReq439/geminiIndexOnce ou engine.chat.completions.create (local) ; bouton #obj-extract600` |
| Description / finalité | Extraction factuelle STRICT (7 règles absolues dans le prompt) depuis les documents DÉJÀ parsés (pick(), tronqués 6000 car/doc) : aucun re-parse, aucune relecture fichier, aucun appel IA lors d'une simple navigation. Compatible Gemini, NVIDIA NIM, endpoint perso, WebLLM local ; bloquée en hors ligne strict. |
| Source | ia-gemini — IA externe — API Google Gemini |
| Emplacement dans le dépôt | app — L3784-3827, bloc #objpanel600 L543 |
| Type | texte JSON (réponse IA) → objets validés |
| Format / unité | JSON |
| Valeurs possibles / contraintes | 1 appel par clic explicite ; résultat mis en cache dans D60 |
| Fréquence d'actualisation | manuelle (clic bouton) |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | D59 (validation) ; D60 (stockage) ; D01/D29 (contexte réutilisé) |
| Relations avec d'autres données | D01 ; D29 ; D23 ; D57 ; D58 |
| Règles de transformation / calcul | contexteExtraction600() : pick() sans re-parse ; parsing JSON tolérant (fence ```json, extraction {…}) ; validateObjectif600 : rejets journalisés dans extractions[].erreurs |
| Qualité / fiabilité | bonne : tests E2E avec routeGemini stubé (exactement 1 appel, compté) ; rejets tracés |
| Potentiel d'exploitation | extraction incrémentale (seuls les nouveaux documents) ; extraction locale peu fiable sur petit matériel (cf. limites) |
| Recommandations | v6.1 : relance ciblée sur documents modifiés uniquement |
| Traçabilité (liens GitHub) | [AssistRH-v6_1_1.html#L3789](https://github.com/FFF3347/EAP/blob/main/AssistRH-v6_1_1.html#L3789) · [AssistRH-v6_1_1.html#L3784](https://github.com/FFF3347/EAP/blob/main/AssistRH-v6_1_1.html#L3784) |

### D62 — Indicateurs (6 types × 5 sens) + validation individuelle 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `IND_TYPES600 (resultat/realisation/qualite/delai/qualitatif/progression), IND_SENS600 (hausse/baisse/plage/jalon/qualitatif) — app L3668-3669 ; validateIndicateur600 (L3690)` |
| Description / finalité | Chaque indicateur : définition, unité, formule, source de mesure, fréquence, valeur initiale, cible (ou jalon), sens d'évolution. Au moins une mesure requise. Indicateur sans cible signalé par l'analyse (non bloquant). |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — L3668-3693 ; schéma D59 |
| Type | sous-objet objectif/proposition |
| Format / unité | JSON |
| Valeurs possibles / contraintes | types et sens énumérés ; cible optionnelle |
| Fréquence d'actualisation | avec l'objectif parent |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | analyse historique (D64) : indicateursSansCible ; futur tableau de bord annuel |
| Relations avec d'autres données | D59 ; D60 ; D64 |
| Règles de transformation / calcul | validateIndicateur600 : type requis, sens valide, ≥1 mesure |
| Qualité / fiabilité | bonne : couverte par le fixture (objectif sans indicateur, indicateur sans cible, qualitatif, multi-indicateurs) |
| Potentiel d'exploitation | formules de calcul exécutables (pas seulement textuelles) ; seuils d'alerte sur dérive |
| Recommandations | v6.2 : seuils et alertes de dérive sur indicateurs |
| Traçabilité (liens GitHub) | [AssistRH-v6_1_1.html#L3668](https://github.com/FFF3347/EAP/blob/main/AssistRH-v6_1_1.html#L3668) |

### D63 — Propositions d'objectifs futurs (modèle distinct : origine ia/utilisateur, statuts, engagement, justifications, SMART) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `nouvelleProposition600/validerProposition600 (app L3763-3764) ; PROP_ORIGINES600/PROP_STATUTS600 (L3670-3671) ; smartCritere600 (L3729)` |
| Description / finalité | Modèle DISTINCT des objectifs historiques : proposition IA jamais présentée comme engagement (engagement=false forcé), statuts proposee/editee/convenue/validee_manuellement, justifications documentaires {doc, extrait, note}, critères SMART individuels (A et R toujours 'inconnu'). Qualité de formulation SMART ≠ évaluation de performance. v6.1.0 : exploité par le générateur (cartes + conserver/écarter), plus seulement un modèle posé. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — L3670-3771 ; schéma D59 |
| Type | sous-objet data.propositions |
| Format / unité | JSON |
| Valeurs possibles / contraintes | origine: ia/utilisateur ; statut: proposee/editee/convenue/validee_manuellement ; engagement: bool |
| Fréquence d'actualisation | à la création/validation d'une proposition |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | futur générateur intelligent (v6.1+) ; tests e2e-600 |
| Relations avec d'autres données | D59 ; D60 ; D61 |
| Règles de transformation / calcul | nouvelleProposition600 : engagement=false si origine=ia ; smart=smartCritere600 automatique |
| Qualité / fiabilité | haute : générateur + correctifs testés (e2e-610 n°132–143) |
| Potentiel d'exploitation | générateur intelligent de propositions (v6.1) ; atelier interactif de validation ; confrontation proposition IA ↔ historique |
| Recommandations | v6.1 — Quick Win : bouton « Proposer des objectifs » branché sur ce modèle |
| Traçabilité (liens GitHub) | [AssistRH-v6_1_1.html#L3763](https://github.com/FFF3347/EAP/blob/main/AssistRH-v6_1_1.html#L3763) |

### D64 — Analyse historique structurée (récurrents, évolutions, contradictions, sans résultat…) 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `analyseHistorique600() (app L3743) ; _norm600 (L3687) ; affichage dans #obj-status600 (L3824)` |
| Description / finalité | Calcul local (0 appel IA) : objectifs récurrents/reconduits (titre normalisé), évolution des cibles et résultats par exercice, atteintes (atteint/partiel/non atteint/non documenté), abandonnés/reformulés, contradictions (même id, cible/résultat divergents), objectifs sans indicateur, indicateurs sans cible, moyens, sans résultat documenté (≠ échec). |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — L3743-3761 |
| Type | objet d'analyse |
| Format / unité | JSON (calcul local) |
| Valeurs possibles / contraintes | — |
| Fréquence d'actualisation | calcul à la demande (à l'extraction) |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | #obj-status600 (résumé chiffré) ; futur tableau de bord annuel |
| Relations avec d'autres données | D60 ; D62 |
| Règles de transformation / calcul | regroupement par titre normalisé (_norm600) ; détection de contradictions par id + comparaison cible/résultat |
| Qualité / fiabilité | bonne : résultats attendus figés dans le fixture (attendus) et vérifiés en E2E |
| Potentiel d'exploitation | visualisations (courbes de cibles/résultats par exercice) ; détection d'engagements sans suite |
| Recommandations | v6.2 : visualisation de l'évolution des cibles |
| Traçabilité (liens GitHub) | [AssistRH-v6_1_1.html#L3743](https://github.com/FFF3347/EAP/blob/main/AssistRH-v6_1_1.html#L3743) |

### D65 — Fixtures synthétiques + tests E2E du socle Objectifs & SMART 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `docs/objectifs-smart/fixtures/objectifs-fixture.json ; tests/e2e-600.spec.js (n°123-131)` |
| Description / finalité | Jeu de données 100 % fictif (9 objectifs : multi-années, reconduit, sans indicateur, indicateur sans cible, qualitatif, multi-indicateurs, résultat non documenté, contradictoire, abandonné, RPC) + cas invalides + attendus ; tests : validation, RPC, perspectives, extraction stubée (1 appel), 0 appel à la navigation, hors ligne strict, source supprimée, Tout effacer, schéma↔dictionnaire. |
| Source | depot-git — Dépôt Git (code, docs, CI) |
| Emplacement dans le dépôt | dépôt — docs/objectifs-smart/fixtures/ + tests/e2e-600.spec.js |
| Type | JSON + code JS Playwright |
| Format / unité | .json/.js |
| Valeurs possibles / contraintes | documents fictifs uniquement |
| Fréquence d'actualisation | à chaque PR (CI) |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | CI (D47) ; D59 ; D60 |
| Relations avec d'autres données | D46 ; D47 ; D59 |
| Règles de transformation / calcul | routeGemini stubé (compteur d'appels) ; docs[] injectés en mémoire (pick()) |
| Qualité / fiabilité | haute : scénarios de la spec rejoués à chaque CI |
| Potentiel d'exploitation | tests de charge du store objectifs ; scénarios multi-dossiers simultanés |
| Recommandations | étendre le fixture si nouveau champ ajouté au schéma |
| Traçabilité (liens GitHub) | [tests](https://github.com/FFF3347/EAP/tree/main/tests) · [fixtures](https://github.com/FFF3347/EAP/tree/main/docs/objectifs-smart/fixtures) |

### D66 — Limites & informations non extractibles (rapport) ⚪

| Champ | Valeur |
|---|---|
| Nom technique | `docs/objectifs-smart/limites.md` |
| Description / finalité | Ce qui ne peut pas être extrait ou fiable : absence de résultat ≠ échec ; appréciations orales non tracées ; troncature 6000 car/doc ; A et R toujours 'inconnu' ; qualité de formulation ≠ performance ; cibles IA ≠ engagements ; stockage localStorage non chiffré ; source documentaire supprimée → citation orpheline signalée, objectif conservé. |
| Source | depot-git — Dépôt Git (code, docs, CI) |
| Emplacement dans le dépôt | docs/objectifs-smart/limites.md |
| Type | rapport Markdown |
| Format / unité | .md |
| Valeurs possibles / contraintes | — |
| Fréquence d'actualisation | à chaque version du socle |
| Niveau d'exploitation | ⚪ À qualifier |
| Criticité | standard · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | utilisateur (lecture) ; data-map (référencement) |
| Relations avec d'autres données | D59 ; D60 ; D63 |
| Règles de transformation / calcul | — |
| Qualité / fiabilité | à qualifier métier : certaines limites dépendent du contexte entreprise (ex. ce qui est « acté » ou non) |
| Potentiel d'exploitation | ajouter des exemples concrets issus de dossiers fictifs enrichis |
| Recommandations | revoir à chaque version |
| Traçabilité (liens GitHub) | [limites.md](https://github.com/FFF3347/EAP/blob/main/docs/objectifs-smart/limites.md) |

### D67 — Générateur intelligent de propositions SMART v6.1.0 — job 'propositions610' (1 appel IA, réponse JSON validée localement) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `genererPropositions610/promptPropositions610/validateProposition610 (app bloc v6.1.0) ; routeGemini('propositions610') ou engine local ; 4 stratégies (continuite/progression/innovation/developpement) + variantes d'ambition ; anti double lancement (__busy600) ; snapshot figé (sig, role, rpc, provider, model)` |
| Description / finalité | Génère toutes les propositions d'un coup depuis l'historique structuré v6.0.0 + documents (fenêtres mots-clés, non analysés signalés) + paramètres utilisateur. Validation locale : citation de doc inexistant = rejet. Non destructif (ajout, jamais d'écrasement). Hors ligne strict : cloud bloqué, IA locale autorisée. Jamais de basculement auto. |
| Source | ia-gemini — IA externe — API Google Gemini |
| Emplacement dans le dépôt | app — bloc v6.1.0 (genererPropositions610) ; UI #sec-gen610 onglet Entretien |
| Type | JSON réponse IA → propositions validées |
| Format / unité | JSON |
| Valeurs possibles / contraintes | statut: proposee (jamais engagement acté, engagement=false si origine ia) ; strategie ∈ 4 valeurs |
| Fréquence d'actualisation | 1 appel explicite par clic (cache paramsHash = 0 appel) |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | cartes UI (D70) ; cache générations (D69) ; analyse historique (D64) ; extraction (D61) |
| Relations avec d'autres données | D59 ; D60 ; D61 ; D63 ; D64 ; D69 ; D70 |
| Règles de transformation / calcul | prompt 4 stratégies + règles absolues (pas de valeur inventée, cible 'à définir' + méthode, qualitatif = jalons observables) ; parse JSON tolérant + rejet propre si illisible (rien d'écrasé) ; validateProposition610 local |
| Qualité / fiabilité | haute : e2e-610 n°135–143 (1 appel compté, cache 0 appel, non destructif, freeze partition, strict+local) |
| Potentiel d'exploitation | atelier d'édition/validation v6.2.0 ; génération incrémentale par stratégie |
| Recommandations | v6.2.0 — atelier interactif sur ce socle |
| Traçabilité (liens GitHub) | [AssistRH-v6_1_1.html](https://github.com/FFF3347/EAP/blob/main/AssistRH-v6_1_1.html) |

### D68 — Paramètres de génération persistés 'eap_gen610' (exercice cible, nb 3/5/7, stratégies, ambition, contexte libre) 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `GEN_KEY610='eap_gen610' ; params610/paramsSave610 (readLocal410/writeLocal410) ; UI #gen-exercice610/#gen-nb610/#gen-amb610/#gen-strat-*/#gen-ctx610` |
| Description / finalité | Paramétrage compact de l'espace Entretien ; exercice cible proposé auto (année courante) et modifiable ; libellés adaptés à la perspective (Salarié/Manager). 0 appel IA à la modification. |
| Source | navigateur-localStorage — Navigateur — localStorage |
| Emplacement dans le dépôt | app — initGen610 ; onglet 'analyser' #sec-gen610 |
| Type | objet JSON |
| Format / unité | localStorage |
| Valeurs possibles / contraintes | nb ∈ {3,5,7} (défaut 5) ; ambition ∈ consolidation/equilibree/renforcee ; strategies ⊆ 4 |
| Fréquence d'actualisation | persistés à chaque changement (input/change) |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | générateur (D67) ; cache paramsHash (D69) |
| Relations avec d'autres données | D67 ; D69 ; D60 |
| Règles de transformation / calcul | paramsSave610 sur input/change uniquement (0 appel IA) ; majLabelRole610 selon currentRole |
| Qualité / fiabilité | bonne : persistance testée (e2e-610 n°135), purgée par « Tout effacer » (liste known) |
| Potentiel d'exploitation | plus de curseurs (pondération manuelle, priorités) si règles métier documentées |
| Recommandations | v6.2.0 : reprise des paramètres du dernier exercice |
| Traçabilité (liens GitHub) | [AssistRH-v6_1_1.html](https://github.com/FFF3347/EAP/blob/main/AssistRH-v6_1_1.html) |

### D69 — Cache des générations + métriques (generations[] : paramsHash, appels, octetsContexte, octets, dureeMs, contexte figé, nonAnalyses) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `data.generations (plafonné 5) ; paramsHash = sigHash553(sig+role+rpc+params) ; affiché dans #gen-metriques610 ; alerteParametres600 si RPC changé` |
| Description / finalité | Cache par dossier × perspective × RPC × paramètres : hit = 0 appel IA à la consultation/navigation ; réaffichage au boot sans appel. Métriques stockées (appels, volumes, délais) — simulées en CI, réelles en production. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — data.generations ; #gen-metriques610 ; benchmark-v610.md |
| Type | objets JSON |
| Format / unité | localStorage (dans eap_objectifs600) |
| Valeurs possibles / contraintes | paramsHash ; appels=1 ; nonAnalyses listés |
| Fréquence d'actualisation | à chaque génération |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | générateur (D67) ; benchmark (docs) ; tests |
| Relations avec d'autres données | D60 ; D67 |
| Règles de transformation / calcul | paramsHash = empreinte contexte+params ; alerte si rpc a changé depuis l'enregistrement |
| Qualité / fiabilité | haute : testée (cache hit 0 appel n°135, persistance reload n°142) |
| Potentiel d'exploitation | tableau de bord annuel des générations (v6.2+) |
| Recommandations | v6.2.0 — dashboard annuel branché sur generations[] |
| Traçabilité (liens GitHub) | [AssistRH-v6_1_1.html](https://github.com/FFF3347/EAP/blob/main/AssistRH-v6_1_1.html) · [benchmark-v610.md](https://github.com/FFF3347/EAP/blob/main/docs/objectifs-smart/benchmark-v610.md) |

### D70 — Cartes de propositions + actions conserver/écarter (conservee, statut ecartee) + journal suppressions[] 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `rendrePropositions610 (cartes compactes + <details> sources/moyens/variantes/SMART) ; délégation clic data-act keep/drop (0 appel IA) ; supprimerObjectif600/supprimerProposition600 → data.suppressions (plafonné 20)` |
| Description / finalité | Présentation compacte : intitulé, indicateur principal, cible, échéance, justification, points à confirmer, dépliable détails ; conserver/écarter persistés ; effacements journalisés. Atelier complet d'édition en v6.2.0. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — #proplist610 ; module 600/610 |
| Type | HTML généré + store |
| Format / unité | localStorage (dans eap_objectifs600) |
| Valeurs possibles / contraintes | statut + ecartee ; conservee bool |
| Fréquence d'actualisation | à chaque action (0 appel IA) |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | générateur (D67) ; effacement global (wipeAllDevice593) |
| Relations avec d'autres données | D60 ; D67 ; D69 |
| Règles de transformation / calcul | rendu cartes depuis le store (0 appel IA) ; suppressions journalisées |
| Qualité / fiabilité | bonne : testée (n°135 conserver puis régénérer, n°139 suppressions + wipe) |
| Potentiel d'exploitation | édition inline de la cible/échéance (v6.2.0) ; comparaison de variantes côte à côte |
| Recommandations | v6.2.0 — atelier interactif complet |
| Traçabilité (liens GitHub) | [AssistRH-v6_1_1.html](https://github.com/FFF3347/EAP/blob/main/AssistRH-v6_1_1.html) |


## F10 — Opportunités interprojets V6/V7 (NON implémenté — cadrage documentaire)

Sources complémentaires du propriétaire (dépôts FFF3347) cartographiées comme opportunités FUTURES : aucun de ces items n'existe dans l'app v6.1.0 (exploitation = missing ou toQualify, jamais 'exploited'). Cadrage : docs/strategic-v6v7/ (branche vibe/roadmap-v6v7-docs-04aa88). Règles : licences à valider avant toute reprise de contenu (CapsulesQFPourTous et CartoBasOP publics sans LICENSE ; MoulinetteRetraiteIEG CC BY-NC 4.0 ; APA_Cockpit/Temp-Perso/CartoBase privés = à valider, contenu non publiable) ; données médicales/handicap/familiales exclues du générateur d'objectifs ; quiz ≠ habilitation ; aucune dépendance réseau inter-dépôts ; pas de fusion d'apps.

### D71 — Référentiel GPEC 10 compétences métier + 10 transverses (APA_Cockpit) 🟣 ★

| Champ | Valeur |
|---|---|
| Nom technique | `futur competences[].referentiel = 'gpec-10x10' (schéma v1.2, non appliqué)` |
| Description / finalité | Référentiel de compétences communiqué par le propriétaire (dépôt privé APA_Cockpit : shared/apa-gpec.js, shared/apa-data.js, projets/Referentiels.html, docs/ARCHITECTURE_DONNEES_v21.md). NON importé : dépôt privé, référentiel non officiel tant que non validé — à ne jamais présenter comme officiel ni compléter en inventant des compétences. |
| Source | depot-git — Dépôt Git (code, docs, CI) |
| Emplacement dans le dépôt | source externe : github.com/FFF3347/APA_Cockpit (privé — 404 public/API le 2026-12-17) ; doc : docs/strategic-v6v7/01…md §A |
| Type | référentiel JSON (prévu) |
| Format / unité | JSON versionné {id, famille, niveau, echelle, campagneId, statutValidation, source} |
| Valeurs possibles / contraintes | 10 métier + 10 transverses |
| Fréquence d'actualisation | à la validation du référentiel |
| Niveau d'exploitation | 🟣 Manquante |
| Criticité | ★ stratégique · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | futur enrichissement de la GPEC existante (D33) — 6.1.1 |
| Relations avec d'autres données | D33 ; D82 |
| Règles de transformation / calcul | import manuel d'un JSON versionné (jamais de fetch réseau) |
| Qualité / fiabilité | inconnu — contenu privé non audité ; à valider par le propriétaire et les référents métier |
| Potentiel d'exploitation | base du futur lien compétences↔objectifs SMART (carte 03) |
| Recommandations | 6.1.1 avec garde-fou : référentiel interne éditable par défaut ; 10+10 uniquement si validation écrite [À VALIDER] |
| Traçabilité (liens GitHub) | [01-audit-sources-complementaires.md](https://github.com/FFF3347/EAP/blob/vibe/roadmap-v6v7-docs-04aa88/docs/strategic-v6v7/01-audit-sources-complementaires.md) · [APA_Cockpit](https://github.com/FFF3347/APA_Cockpit) |

### D72 — Historisation des campagnes GPEC + échelle de maîtrise 🟣

| Champ | Valeur |
|---|---|
| Nom technique | `futur competences[].historique[] {campagneId, niveau, dateEvaluation}` |
| Description / finalité | Historisation des campagnes/évaluations et échelle de maîtrise (APA_Cockpit, éléments communiqués). Côté EAP : D33 (auto-évaluations GPEC) existe sans courbe d'évolution (déjà listé QW8 dans data-roadmap.md). |
| Source | depot-git — Dépôt Git (code, docs, CI) |
| Emplacement dans le dépôt | source externe : APA_Cockpit (privé) ; côté app : D33 |
| Type | données d'évaluation |
| Format / unité | JSON |
| Valeurs possibles / contraintes | niveaux 1..N selon échelle |
| Fréquence d'actualisation | par campagne annuelle |
| Niveau d'exploitation | 🟣 Manquante |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | GPEC existante (D33) — enrichir, ne pas dupliquer |
| Relations avec d'autres données | D33 ; D71 |
| Règles de transformation / calcul | courbe d'évolution locale (calcul-local) |
| Qualité / fiabilité | D33 fiable en local ; l'historisation externe reste à valider |
| Potentiel d'exploitation | courbe d'évolution des niveaux par compétence (QW-F) |
| Recommandations | 6.1.1 : migrer D33 vers competences[] avec historique (migration non destructive) |
| Traçabilité (liens GitHub) | [01-audit-sources-complementaires.md](https://github.com/FFF3347/EAP/blob/vibe/roadmap-v6v7-docs-04aa88/docs/strategic-v6v7/01-audit-sources-complementaires.md) · [04-feuille-de-route-v6-v7.md](https://github.com/FFF3347/EAP/blob/vibe/roadmap-v6v7-docs-04aa88/docs/strategic-v6v7/04-feuille-de-route-v6-v7.md) |

### D73 — 24 capsules pédagogiques QF + matrice pédagogique + simulateurs A–E + quiz 🟣 ★

| Champ | Valeur |
|---|---|
| Nom technique | `futur ressources[] (schéma v1.3, non appliqué) — ex. RES-QF-02` |
| Description / finalité | 24 capsules QF_capsule1..24_*.html + docs/MATRICE_PEDAGOGIQUE.md (capsule→objectifs→activités→évaluation, simulateurs A–E, méga-quiz 21 q, bilan 64 q, diagnostic 11 situations) dans CapsulesQFPourTous (public, poussé 2026-12-16, SANS LICENSE). Quiz ≠ habilitation (avertissements présents dans bilan-avance.html / diagnostic.html). |
| Source | depot-git — Dépôt Git (code, docs, CI) |
| Emplacement dans le dépôt | source externe : github.com/FFF3347/CapsulesQFPourTous (public, sans LICENSE) |
| Type | contenus HTML pédagogiques |
| Format / unité | HTML + quiz JSON |
| Valeurs possibles / contraintes | capsules 1–24 ; simulateurs A,B,C,D,E ; quiz 1–21 q |
| Fréquence d'actualisation | selon versions du dépôt source (V2.2 RC1 constatée) |
| Niveau d'exploitation | 🟣 Manquante |
| Criticité | ★ stratégique · sensibilité : public — Publique |
| Fonctionnalités utilisatrices | future bibliothèque de professionnalisation 6.6.0/6.7.0 |
| Relations avec d'autres données | D74 ; D82 |
| Règles de transformation / calcul | import manuel ; quiz stocké avec mention 'quiz ≠ habilitation' |
| Qualité / fiabilité | contenu public mais qualité éditoriale à valider (V01–V12) ; LICENSE absente |
| Potentiel d'exploitation | ressources reliées aux compétences et objectifs SMART (carte 03) |
| Recommandations | 6.6.0/6.7.0 — BLOQUÉ tant que licence/autorisation écrite absente [À VALIDER] |
| Traçabilité (liens GitHub) | [01-audit-sources-complementaires.md](https://github.com/FFF3347/EAP/blob/vibe/roadmap-v6v7-docs-04aa88/docs/strategic-v6v7/01-audit-sources-complementaires.md) · [MATRICE_PEDAGOGIQUE.md](https://github.com/FFF3347/CapsulesQFPourTous/blob/main/docs/MATRICE_PEDAGOGIQUE.md) |

### D74 — Référentiel métier QF versionné (qf-referentiel.json v2.2) ⚪

| Champ | Valeur |
|---|---|
| Nom technique | `futur referentiels[] — ex. regles[18] {id, value, unit, scope, source, validation.status} + params[14] + sources_officielles[20]` |
| Description / finalité | src/data/qf-referentiel.json du dépôt public CapsulesQFPourTous : version 2.2, dateVerification 2026-12-13, 18 règles avec statut 'vérifié sur source officielle' / 'à valider', 14 paramètres (plage BT 207–253 V, CTB<1 s, CB 1 s–3 min, creux Ur 1–90 %, indemnisation tranches 5 h plafond 40, barème 2/3,5 €/kVA…), 20 sources officielles (Légifrance…). Format déjà versionné, réutilisable tel quel EN LOGIQUE. |
| Source | depot-git — Dépôt Git (code, docs, CI) |
| Emplacement dans le dépôt | source externe : github.com/FFF3347/CapsulesQFPourTous/blob/main/src/data/qf-referentiel.json |
| Type | référentiel de règles JSON |
| Format / unité | JSON (version 2.2) |
| Valeurs possibles / contraintes | statuts : vérifié / à valider |
| Fréquence d'actualisation | dateVerification 2026-12-13 côté source |
| Niveau d'exploitation | ⚪ À qualifier |
| Criticité | standard · sensibilité : public — Publique |
| Fonctionnalités utilisatrices | futurs indicateurs[].sourceMesure, propositions[].justification |
| Relations avec d'autres données | D73 ; D75 |
| Règles de transformation / calcul | aucune — import manuel du JSON local |
| Qualité / fiabilité | haute côté source (dates de vérification par règle) ; LICENSE absente → contenu non réutilisable sans autorisation |
| Potentiel d'exploitation | alimenter sourceMesure/formule des indicateurs SMART QF |
| Recommandations | quick win QW-C : import manuel du JSON avec statuts affichés (logique seule d'abord) |
| Traçabilité (liens GitHub) | [01-audit-sources-complementaires.md](https://github.com/FFF3347/EAP/blob/vibe/roadmap-v6v7-docs-04aa88/docs/strategic-v6v7/01-audit-sources-complementaires.md) · [qf-referentiel.json](https://github.com/FFF3347/CapsulesQFPourTous/blob/main/src/data/qf-referentiel.json) |

### D75 — Points de validation métier QF V01–V12 (« à valider ») ⚪

| Champ | Valeur |
|---|---|
| Nom technique | `futur ressources[].statutValidation / referentiels[].validation.status` |
| Description / finalité | docs/VALIDATION_METIER.md (CapsulesQFPourTous) : 12 points V01–V12 explicitement 'à valider' (élagage, délais coupures, équipes internes ACIS/AARC/MOAD, seuils CMA, barème indemnisation, TURPE, directive UE 2024/2853, logos, données Linky/CNIL…). Règle source : aucun point présenté comme validé sans confirmation écrite. |
| Source | depot-git — Dépôt Git (code, docs, CI) |
| Emplacement dans le dépôt | source externe : github.com/FFF3347/CapsulesQFPourTous/blob/main/docs/VALIDATION_METIER.md |
| Type | liste de validations en attente |
| Format / unité | Markdown + fiches (DOSSIER_VALIDATION_METIER.md) |
| Valeurs possibles / contraintes | V01–V12, tous 'à valider' |
| Fréquence d'actualisation | à chaque campagne de validation |
| Niveau d'exploitation | ⚪ À qualifier |
| Criticité | standard · sensibilité : public — Publique |
| Fonctionnalités utilisatrices | gouvernance des contenus importés (6.6.0) |
| Relations avec d'autres données | D73 ; D74 |
| Règles de transformation / calcul | aucune |
| Qualité / fiabilité | fiable comme liste d'attente ; aucune décision renseignée à ce jour |
| Potentiel d'exploitation | garde-fou : statuts jamais surclassés automatiquement |
| Recommandations | afficher tel quel dans l'UI à l'import ; validation humaine requise |
| Traçabilité (liens GitHub) | [01-audit-sources-complementaires.md](https://github.com/FFF3347/EAP/blob/vibe/roadmap-v6v7-docs-04aa88/docs/strategic-v6v7/01-audit-sources-complementaires.md) |

### D76 — Modèle de données retraite IEG (schéma donnees-ieg/0.1) — pattern provenance/confiance 🟣 ★

| Champ | Valeur |
|---|---|
| Nom technique | `futur champs {valeur, provenance, confiance} sur objectifs[].sources[] (v1.2) ; personne.numero_secu = 'NE_JAMAIS_STOCKER'` |
| Description / finalité | data/modele-donnees.json de MoulinetteRetraiteIEG (public, LICENSE CC BY-NC 4.0) : schéma 'donnees-ieg/0.1', chaque champ extrait porte {valeur, provenance, confiance} (ex. date_naissance provenance 'c01' confiance 'haute') ; _regles_de_confidentialite : aucun envoi réseau, NNI/n° sécu masqués dès l'extraction et jamais exportés ; controle.alertes_extraction. |
| Source | depot-git — Dépôt Git (code, docs, CI) |
| Emplacement dans le dépôt | source externe : github.com/FFF3347/MoulinetteRetraiteIEG/blob/main/data/modele-donnees.json |
| Type | schéma JSON + règles de confidentialité |
| Format / unité | JSON schéma 'donnees-ieg/0.1' |
| Valeurs possibles / contraintes | confiance : haute/moyenne/basse |
| Fréquence d'actualisation | à chaque version du dépôt source (v3.3.6 constatée) |
| Niveau d'exploitation | 🟣 Manquante |
| Criticité | ★ stratégique · sensibilité : public — Publique |
| Fonctionnalités utilisatrices | renforcement de la traçabilité des extractions SMART v6 (D59/D60) ; futur bloc IEG isolé (7.0.0) |
| Relations avec d'autres données | D59 ; D60 ; D82 |
| Règles de transformation / calcul | application du pattern aux extractions existantes (migration non destructive) |
| Qualité / fiabilité | exemplaire côté source ; réutilisation soumise à CC BY-NC 4.0 (usage interne entreprise à arbitrer) |
| Potentiel d'exploitation | provenance/confiance sur toutes les extractions ; NE_JAMAIS_STOCKER pour les identifiants sensibles |
| Recommandations | quick wins QW-A/QW-D en 6.1.1 (filtre dur + provenance/confiance) ; bloc IEG isolé en 7.0.0 |
| Traçabilité (liens GitHub) | [01-audit-sources-complementaires.md](https://github.com/FFF3347/EAP/blob/vibe/roadmap-v6v7-docs-04aa88/docs/strategic-v6v7/01-audit-sources-complementaires.md) · [modele-donnees.json](https://github.com/FFF3347/MoulinetteRetraiteIEG/blob/main/data/modele-donnees.json) |

### D77 — Règles de calcul retraite IEG (rules-ieg/0.1, 24 sources, verifie true/false) 🟣

| Champ | Valeur |
|---|---|
| Nom technique | `futur store eap_ieg_* (séparé, opt-in) — jamais dans eap_objectifs600 ni le coffre` |
| Description / finalité | data/rules.json de MoulinetteRetraiteIEG : schéma 'rules-ieg/0.1', avertissement 'outil non officiel, seule la CNIEG fait foi', 24 sources, sections (age_legal, carriere_longue, services_actifs, handicap, parent, decote_surcote, cet…), périmètre régime spécial IEG (embauches avant 2023-09-01), âges en mois, chaque règle avec source + verifie. |
| Source | depot-git — Dépôt Git (code, docs, CI) |
| Emplacement dans le dépôt | source externe : github.com/FFF3347/MoulinetteRetraiteIEG/blob/main/data/rules.json |
| Type | règles métiers JSON |
| Format / unité | JSON schéma 'rules-ieg/0.1' |
| Valeurs possibles / contraintes | verifie: true/false par règle |
| Fréquence d'actualisation | selon mises à jour CNIEG |
| Niveau d'exploitation | 🟣 Manquante |
| Criticité | standard · sensibilité : public — Publique |
| Fonctionnalités utilisatrices | future passerelle retraite facultative (7.0.0) |
| Relations avec d'autres données | D76 ; D78 |
| Règles de transformation / calcul | aucune dans le périmètre EAP (bloc IEG isolé) |
| Qualité / fiabilité | fiable côté source avec drapeaux verifie ; CC BY-NC 4.0 |
| Potentiel d'exploitation | simulation retraite en module isolé, 'CNIEG fait foi' affiché |
| Recommandations | 7.0.0 — après arbitrage juridique CC BY-NC (usage interne) [À VALIDER] |
| Traçabilité (liens GitHub) | [01-audit-sources-complementaires.md](https://github.com/FFF3347/EAP/blob/vibe/roadmap-v6v7-docs-04aa88/docs/strategic-v6v7/01-audit-sources-complementaires.md) · [rules.json](https://github.com/FFF3347/MoulinetteRetraiteIEG/blob/main/data/rules.json) |

### D78 — Extracteurs documentaires C01/CRI/CET/MDPH + projection NR (logique mutualisable) 🟣

| Champ | Valeur |
|---|---|
| Nom technique | `futur : réutilisation de logique d'auto-type PDF/OCR ; C01 déjà importé dans EAP (D01)` |
| Description / finalité | index.html de MoulinetteRetraiteIEG : import PDF auto-typé (C01 une par contrat AA/AB/AC…, relevé de carrière, CRI extrait GTA, CET, MDPH facultatif), OCR scans, contrôles de cohérence inter-documents, courbe NR (toutes C01) + projection linéaire 60/62/64 ans, simulateur de scénarios, export A4 anonymisé. MDPH exclu du périmètre EAP (donnée handicap). |
| Source | depot-git — Dépôt Git (code, docs, CI) |
| Emplacement dans le dépôt | source externe : github.com/FFF3347/MoulinetteRetraiteIEG/blob/main/index.html ; côté EAP : D01 (C01 déjà auto-détecté avec ack) |
| Type | logique d'extraction (code) |
| Format / unité | HTML/JS mono-fichier |
| Valeurs possibles / contraintes | types : C01, relevé, CRI, CET, MDPH |
| Fréquence d'actualisation | selon versions du dépôt source |
| Niveau d'exploitation | 🟣 Manquante |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | C01 déjà exploité (D01) ; CRI/CET non exploités ; passerelle 7.0.0 |
| Relations avec d'autres données | D01 ; D76 ; D77 |
| Règles de transformation / calcul | aucune donnée réelle transférée ; logique seule |
| Qualité / fiabilité | extracteurs éprouvés côté source ; MDPH à exclure strictement ici |
| Potentiel d'exploitation | cohérence inter-documents dans EAP ; projection NR en 7.0.0 |
| Recommandations | mutualiser la logique C01/CRI/CET (pas de dépendance réseau) ; jamais de données médicales/handicap/familiales |
| Traçabilité (liens GitHub) | [01-audit-sources-complementaires.md](https://github.com/FFF3347/EAP/blob/vibe/roadmap-v6v7-docs-04aa88/docs/strategic-v6v7/01-audit-sources-complementaires.md) |

### D79 — Indicateurs génériques CartoBasOP (ratios par agent, avant/après, OSRM, vallées/cols) 🟣

| Champ | Valeur |
|---|---|
| Nom technique | `futur logique de calcul avant/après sur indicateurs SMART (exercice N vs N+1)` |
| Description / finalité | cartobasop-standalone.html (public, sans LICENSE, ~7,3 Mo) : ratios 'Ch./agent' et 'Inc./agent' avant/après (dégradé PDF), effectifs par BO, délais OSRM, vallées/cols +20 min, étude auto 'Proposer' mode limitrophe, import auto-typé (Chantiers/BO/Incidents/GeoJSON). Seule la LOGIQUE est visée — aucune donnée opérationnelle réelle transférée. |
| Source | depot-git — Dépôt Git (code, docs, CI) |
| Emplacement dans le dépôt | source externe : github.com/FFF3347/CartoBasOP (public, sans LICENSE) |
| Type | logique de calcul d'indicateurs |
| Format / unité | JS (logique) |
| Valeurs possibles / contraintes | avant/après, ratios, pénalité vallée +20 min (réglable) |
| Fréquence d'actualisation | n/a (logique) |
| Niveau d'exploitation | 🟣 Manquante |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | futurs indicateurs SMART avant/après (6.3.0/6.4.0) |
| Relations avec d'autres données | D62 ; D82 |
| Règles de transformation / calcul | calcul local avant/après ; OSRM = externe → bloqué en hors ligne strict |
| Qualité / fiabilité | logique fiable côté source ; LICENSE absente pour le code ; données opérationnelles JAMAIS transférées |
| Potentiel d'exploitation | comparaison exercice N/N+1, équilibre des ressources (générique) |
| Recommandations | quick win QW-E (logique seule, S) ; contenu/code après licence [À VALIDER] |
| Traçabilité (liens GitHub) | [01-audit-sources-complementaires.md](https://github.com/FFF3347/EAP/blob/vibe/roadmap-v6v7-docs-04aa88/docs/strategic-v6v7/01-audit-sources-complementaires.md) · [CartoBasOP](https://github.com/FFF3347/CartoBasOP) |

### D80 — Fiches métiers / parcours (opérateur, programmeur, programmeur sénior) — Temp-Perso 🟣

| Champ | Valeur |
|---|---|
| Nom technique | `futur metiers[] / parcours[] (schéma v1.4, non appliqué)` |
| Description / finalité | Dépôt privé Temp-Perso (404 public/API le 2026-12-17) : 'Livret accueil & APA tour v4 déc 2026 - diapo 12 complétée.pptx' — descriptions GÉNÉRIQUES des métiers + parcours d'immersion (éléments communiqués par le propriétaire). Aucune donnée nominative ni info organisationnelle confidentielle à reprendre. |
| Source | depot-git — Dépôt Git (code, docs, CI) |
| Emplacement dans le dépôt | source externe : github.com/FFF3347/Temp-Perso (privé — non audité, à valider) |
| Type | contenu documentaire PPTX (générique) |
| Format / unité | PPTX → extraction manuelle |
| Valeurs possibles / contraintes | 3+ fiches métiers génériques |
| Fréquence d'actualisation | selon versions du livret |
| Niveau d'exploitation | 🟣 Manquante |
| Criticité | standard · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | futures fiches métiers, parcours de découverte/mobilité, modèles d'objectifs par emploi (6.6.0/6.7.0) |
| Relations avec d'autres données | D71 ; D82 |
| Règles de transformation / calcul | extraction manuelle, jamais automatique |
| Qualité / fiabilité | inconnu — privé ; à valider par le propriétaire (contenu générique uniquement) |
| Potentiel d'exploitation | profil métier paramétrable du générateur (QW-H) |
| Recommandations | 6.6.0/6.7.0 — après validation du contenu [À VALIDER] |
| Traçabilité (liens GitHub) | [01-audit-sources-complementaires.md](https://github.com/FFF3347/EAP/blob/vibe/roadmap-v6v7-docs-04aa88/docs/strategic-v6v7/01-audit-sources-complementaires.md) |

### D81 — CartoBase (dépôt privé — à rapprocher de CartoBasOP) ⚪

| Champ | Valeur |
|---|---|
| Nom technique | `n/a — audit à réaliser par le propriétaire` |
| Description / finalité | Dépôt privé (404 public/API le 2026-12-17). Aucune information de contenu disponible ; documenté uniquement comme 'source privée à valider'. |
| Source | depot-git — Dépôt Git (code, docs, CI) |
| Emplacement dans le dépôt | github.com/FFF3347/CartoBase (privé) |
| Type | inconnu |
| Format / unité | inconnu |
| Valeurs possibles / contraintes | — |
| Fréquence d'actualisation | — |
| Niveau d'exploitation | ⚪ À qualifier |
| Criticité | standard · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | aucun |
| Relations avec d'autres données | D79 |
| Règles de transformation / calcul | aucune |
| Qualité / fiabilité | inconnu — non audité (privé) |
| Potentiel d'exploitation | à qualifier après audit propriétaire |
| Recommandations | audit par le propriétaire [À VALIDER] ; ne rien publier |
| Traçabilité (liens GitHub) | [01-audit-sources-complementaires.md](https://github.com/FFF3347/EAP/blob/vibe/roadmap-v6v7-docs-04aa88/docs/strategic-v6v7/01-audit-sources-complementaires.md) |

### D82 — Architecture cible d'interconnexions (JSON versionnés, ids stables, provenance, validation humaine) ⚪ ★

| Champ | Valeur |
|---|---|
| Nom technique | `proposition : docs/strategic-v6v7/03-carte-interconnexions.mermaid.md + schéma v1.2+ (05) — NON appliquée à la v6.1.0` |
| Description / finalité | Proposition d'architecture cible : Métier↔Compétences↔Objectifs SMART↔Indicateurs↔Actions↔Formations↔Résultats↔Mobilité, relations multiples sans duplication, ids stables, référentiels JSON versionnés, provenance/confiance, compatibilité ascendante, migrations non destructives, validation humaine systématique, filtre dur données sensibles. |
| Source | depot-git — Dépôt Git (code, docs, CI) |
| Emplacement dans le dépôt | docs/strategic-v6v7/ (branche vibe/roadmap-v6v7-docs-04aa88) |
| Type | spécification documentaire |
| Format / unité | Markdown + Mermaid + JSON (aperçu) |
| Valeurs possibles / contraintes | entités MET/CPT/OBJ/IND/ACT/FOR/RES/MOB/IEG |
| Fréquence d'actualisation | à chaque version V6/V7 |
| Niveau d'exploitation | ⚪ À qualifier |
| Criticité | ★ stratégique · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | toutes les futures versions 6.1.1 → 7.0.0 |
| Relations avec d'autres données | D59 ; D60 ; D67 ; D71 ; D73 ; D76 ; D79 ; D80 |
| Règles de transformation / calcul | migrations non destructives (pattern migrerData600) |
| Qualité / fiabilité | proposition documentée, non implémentée — à valider par le propriétaire |
| Potentiel d'exploitation | graphe interprojets sans duplication (carte 03) |
| Recommandations | valider l'architecture cible avant 6.1.1 [À VALIDER] |
| Traçabilité (liens GitHub) | [03-carte-interconnexions.mermaid.md](https://github.com/FFF3347/EAP/blob/vibe/roadmap-v6v7-docs-04aa88/docs/strategic-v6v7/03-carte-interconnexions.mermaid.md) · [04-feuille-de-route-v6-v7.md](https://github.com/FFF3347/EAP/blob/vibe/roadmap-v6v7-docs-04aa88/docs/strategic-v6v7/04-feuille-de-route-v6-v7.md) · [01-audit-sources-complementaires.md](https://github.com/FFF3347/EAP/blob/vibe/roadmap-v6v7-docs-04aa88/docs/strategic-v6v7/01-audit-sources-complementaires.md) |


## F11 — GPEC & compétences (v6.1.1)

Module __EAP611 : enrichit la GPEC existante (D33) sans second module — référentiel interne éditable 10+10 (fictif, non officiel), évaluations historisées isolées dossier × perspective, lien competences[] avec le schéma SMART v1.2.0, radar 4 séries. Contre-audit Phase 1 intégré (minimisation IA, isolation eap_gen610, purge assitrh_*).

### D83 — Évaluations GPEC par compétence, isolées dossier × perspective 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `store localStorage 'eap_competences611' = {sigHash:{employee|manager:{campagne,dateEvaluation,provenance,evaluations:{cptId:{requis,auto,manager,cible,justificatifs[],statutValidation,historique[]}}}}}` |
| Description / finalité | Évaluations historisées par campagne (niveaux requis/auto/manager/cible, échelle 0–4 avec 0 = non renseigné distinct du niveau 1). Jamais dans le coffre ; purgé par « Tout effacer ». |
| Source | navigateur-localStorage — Navigateur — localStorage |
| Emplacement dans le dépôt | app — module __EAP611 (compLoad611/compSave611), branche vibe/gpec-competences-611-04aa88 |
| Type | JSON localStorage |
| Format / unité | JSON schéma implicite v1.0.0 |
| Valeurs possibles / contraintes | niveaux 0–4 (0=non renseigné) ; statut a_valider/valide_humain/interne-non-officiel |
| Fréquence d'actualisation | à chaque campagne enregistrée |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | module GPEC 611 (radar, grille) ; générateur SMART (sélection explicite) |
| Relations avec d'autres données | D84 ; D85 ; D60 ; D68 |
| Règles de transformation / calcul | historisation par campagne (push + plafond 30) ; moyennes/radar excluent les 0 |
| Qualité / fiabilité | haute : partition sigHash × rôle, retour d'écriture vérifié (writeLocal410 false = échec tracé) |
| Potentiel d'exploitation | croisement avec objectifs SMART (competences[]) |
| Recommandations | 611 : persistance OK ; ne jamais rattacher automatiquement des données legacy à un autre salarié |
| Traçabilité (liens GitHub) | [AssistRH-v6_1_1.html](https://github.com/FFF3347/EAP/blob/vibe/gpec-competences-611-04aa88/AssistRH-v6_1_1.html) |

### D84 — Référentiel de compétences interne éditable (10+10 fictif) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `store localStorage 'eap_refcomps611' = {schemaVersion,echelle{min:0,max:4,zero},statutValidation,source,competences[{id,label,type}],metiers[],bibliotheques{}}` |
| Description / finalité | Bibliothèque GLOBALE (pas de données perso) : 10 transverses + 10 métier par défaut, exemples FICTIFS, statut 'interne-non-officiel' (le 10+10 APA privé n'est ni repris ni validé). Édition, ajout/suppression, import/export JSON local, ids stables CPT-… |
| Source | navigateur-localStorage — Navigateur — localStorage |
| Emplacement dans le dépôt | app — module __EAP611 (refLoad611/refSave611/refDefault611) |
| Type | JSON localStorage |
| Format / unité | JSON schéma v1.0.0 |
| Valeurs possibles / contraintes | 20 compétences par défaut ; type transverse/metier |
| Fréquence d'actualisation | à chaque édition/import |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | grille évaluations ; radar ; générateur SMART (liens competences[]) |
| Relations avec d'autres données | D83 ; D85 |
| Règles de transformation / calcul | validation import (competences[] requis, echelle max=4) ; export JSON téléchargeable |
| Qualité / fiabilité | haute : schéma versionné, import validé, statut affiché |
| Potentiel d'exploitation | bibliothèques par métier (APA/QF — voir F10, à valider) |
| Recommandations | ne jamais présenter un référentiel non validé comme officiel ; quiz ≠ habilitation |
| Traçabilité (liens GitHub) | [AssistRH-v6_1_1.html](https://github.com/FFF3347/EAP/blob/vibe/gpec-competences-611-04aa88/AssistRH-v6_1_1.html) |

### D85 — Lien compétences ↔ objectifs/propositions SMART 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `champ competences[] (ids CPT-…) sur objectif et proposition — schéma SMART v1.2.0` |
| Description / finalité | Lien multiple sans duplication entre le graphe GPEC (D83/D84) et les objectifs SMART. L'IA propose des liens, jamais des niveaux de maîtrise ; compétence ≠ habilitation. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — schema-v1.2.0.json + migrerData600 (ajout non destructif) |
| Type | tableau d'ids |
| Format / unité | JSON |
| Valeurs possibles / contraintes | ids CPT-* du référentiel |
| Fréquence d'actualisation | à chaque sauvegarde |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | cartes propositions (lien affiché) ; générateur (justification) |
| Relations avec d'autres données | D83 ; D84 ; D59 |
| Règles de transformation / calcul | migration v1.1.0→v1.2.0 : competences:[] ajouté si absent |
| Qualité / fiabilité | haute : schéma versionné, migration non destructive testée (n°156) |
| Potentiel d'exploitation | atelier SMART v6.2.0 (édition des liens) |
| Recommandations | valider les ids contre le référentiel (warning si inconnu) |
| Traçabilité (liens GitHub) | [schema-v1.2.0.json](https://github.com/FFF3347/EAP/blob/vibe/gpec-competences-611-04aa88/docs/objectifs-smart/schema-v1.2.0.json) |

### D86 — Sélection explicite « compétences » du générateur 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `params.comps {poste,ecarts,besoins,maintenir,aspirations} dans eap_gen610[sig][role]` |
| Description / finalité | Cases à cocher dans #sec-gen610 : seules les cases cochées alimentent le bloc COMPÉTENCES du prompt (0 appel IA au changement). Par défaut : aucune. |
| Source | navigateur-localStorage — Navigateur — localStorage |
| Emplacement dans le dépôt | app — params610/save + compsPrompt611 |
| Type | JSON (dans eap_gen610) |
| Format / unité | 5 booléens |
| Valeurs possibles / contraintes | défaut tout false |
| Fréquence d'actualisation | au changement de case (persisté, 0 appel IA) |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | promptPropositions610 (bloc conditionnel minimisé) |
| Relations avec d'autres données | D68 ; D83 |
| Règles de transformation / calcul | minimiserInline600 appliqué au bloc prompt |
| Qualité / fiabilité | haute : isolé dossier × perspective (contre-audit Phase 1) |
| Potentiel d'exploitation | étendre à d'autres dimensions explicites |
| Recommandations | 0 appel IA au changement testé (n°155) |
| Traçabilité (liens GitHub) | [AssistRH-v6_1_1.html](https://github.com/FFF3347/EAP/blob/vibe/gpec-competences-611-04aa88/AssistRH-v6_1_1.html) |

### D87 — Migration manuelle des données GPEC legacy 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `bannière #gpec-legacy611 + compMigrerLegacy611 (bouton 'Réaffecter vers CE dossier')` |
| Description / finalité | Anciennes données globales assitrh_autoeval501 (propriétaire non identifiable) : proposées à la réaffectation MANUELLE vers le dossier courant (provenance 'legacy-manuelle', clé legacy supprimée après), JAMAIS rattachées automatiquement à un autre salarié. |
| Source | navigateur-localStorage — Navigateur — localStorage |
| Emplacement dans le dépôt | app — init611/compMigrerLegacy611 + clé legacy assitrh_autoeval501 |
| Type | JSON localStorage |
| Format / unité | JSON |
| Valeurs possibles / contraintes | — |
| Fréquence d'actualisation | à l'init si legacy présente et partition vide |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | module GPEC 611 |
| Relations avec d'autres données | D33 ; D83 |
| Règles de transformation / calcul | copie tracée + suppression de la clé legacy après réaffectation manuelle |
| Qualité / fiabilité | haute : bouton explicite, jamais automatique (testé n°154) |
| Potentiel d'exploitation | — |
| Recommandations | ne jamais auto-attacher des données à un autre salarié |
| Traçabilité (liens GitHub) | [AssistRH-v6_1_1.html](https://github.com/FFF3347/EAP/blob/vibe/gpec-competences-611-04aa88/AssistRH-v6_1_1.html) |

### D88 — Radar GPEC enrichi (4 séries, vues transverse/métier) 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `renderRadar611 — SVG requis/auto/manager/cible` |
| Description / finalité | Radar avec niveaux actuel (auto), requis, manager, cible ; vues transverse et métier distinctes ; les compétences non renseignées (0) ne sont pas tracées et sont exclues des moyennes affichées. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — renderRadar611 (#gpec-radar-host611) |
| Type | SVG généré |
| Format / unité | SVG |
| Valeurs possibles / contraintes | 0–4 par axe |
| Fréquence d'actualisation | à chaque rendu (0 appel IA) |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | module GPEC 611 (onglet Radar) |
| Relations avec d'autres données | D83 ; D84 |
| Règles de transformation / calcul | radarPath611 : les 0 créent un trou (pas de point au centre) |
| Qualité / fiabilité | haute : 0 exclu des moyennes (testé n°153/n°157) |
| Potentiel d'exploitation | évolution temporelle (historique[]) en courbe |
| Recommandations | une compétence non renseignée ne déforme jamais le radar ni la moyenne |
| Traçabilité (liens GitHub) | [AssistRH-v6_1_1.html](https://github.com/FFF3347/EAP/blob/vibe/gpec-competences-611-04aa88/AssistRH-v6_1_1.html) |


## F12 — Plan d'action annuel & exports (v6.3.0)

Module __EAP630 (dérivé, 0 appel IA) : plan annuel = objectifs confirmés (validee_manuellement, pas à reconfirer) triés par échéance ; valeurInitialeSource (documentée/saisie/à confirmer) ; devMoyens facultatifs (prépare les bibliothèques v6.6.0) ; export A4/PDF (popup + impression). Structure prête v6.4.0 (suivi) / v6.5.0 (bilan) / v6.6.0 (bibliothèques) sans les développer. Stockage : aucun nouveau — tout est dans eap_objectifs600 (isolation dossier × perspective × exercice conservée) ou dérivé à la volée.

### D89 — Source de la valeur initiale d'un indicateur (valeurInitialeSource) 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `champ valeurInitialeSource sur indicateurs[0] : 'documentee' | 'saisie_manuelle' | 'a_confirmer' (v6.3.0)` |
| Description / finalité | Distingue une valeur historique réellement retrouvée dans les documents transmis (virgule française normalisée 99,1 == 99.1), une valeur saisie manuellement dans l'atelier, et une valeur restant à confirmer. repere620 n'affiche « dernière valeur connue » que si documentée, « valeur de référence (saisie) » si saisie, « valeur de départ à confirmer » sinon — jamais d'écart ni d'ambition sur une référence non vérifiée. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — validateProposition610 / atelierSave620 / repere620 (eap_objectifs600) |
| Type | énumération |
| Format / unité | texte |
| Valeurs possibles / contraintes | documentee / saisie_manuelle / a_confirmer |
| Fréquence d'actualisation | à chaque sauvegarde de proposition |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | repère local (carte) ; plan annuel ; export A4/PDF |
| Relations avec d'autres données | D59 ; D92 |
| Règles de transformation / calcul | posée à la validation IA (documentée si retrouvée dans les docs transmis), 'saisie_manuelle' sur édition manuelle, défaut 'a_confirmer' |
| Qualité / fiabilité | haute : testée n°196 (3 sources + rejet écart sur a_confirmer) |
| Potentiel d'exploitation | v6.4.0 : suivi avec valeur constatée |
| Recommandations | ne jamais calculer d'écart sur a_confirmer |

### D90 — Moyens de développement d'une compétence (devMoyens) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `champ devMoyens sur proposition : {formation, accompagnement, 'mise en pratique', immersion, autre} — booléens + texte libre facultatif` |
| Description / finalité | Moyens de professionnalisation facultatifs et modifiables par objectif confirmé (Phase 3 v6.3.0) : formation / accompagnement / mise en pratique / immersion / autre. Prépare la compatibilité avec les futures bibliothèques métiers v6.6.0 sans inventer de ressources (aucune bibliothèque n'est prédéfinie). |
| Source | utilisateur-local — Saisie / import utilisateur (fichiers locaux) |
| Emplacement dans le dépôt | app — plan annuel (eap_objectifs600, champ p.devMoyens) |
| Type | objet facultatif |
| Format / unité | JSON |
| Valeurs possibles / contraintes | clés fixes + 'autre' texte libre ; tout absent = non renseigné |
| Fréquence d'actualisation | à chaque modification dans le plan |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | plan annuel (zone repliée) ; export A4/PDF (colonne actions/moyens) |
| Relations avec d'autres données | D85 ; D92 ; D93 |
| Règles de transformation / calcul | persistance par délégation change/input sur #planannuel630 |
| Qualité / fiabilité | haute : persisté et re-rendu (n°200), 0 appel IA |
| Potentiel d'exploitation | v6.6.0 : bibliothèques métiers (ressources référencées) |
| Recommandations | rester facultatif ; ne jamais pré-cocher |

### D91 — Dédoublonnage des régénérations (doublons) 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `generations[].doublons + clé intitule normalisé|cible|unité|échéance (cle630) dans genererPropositions610` |
| Description / finalité | Toute régénération ignore les propositions identiques déjà actives (doublons comptés dans le rapport de génération) ; les propositions modifiées/conservées/confirmées ne sont jamais écrasées ; les écartées sont regroupées dans un historique replié. Le message de statut n'affiche plus de hash de cache. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — genererPropositions610 / rendrePropositions610 (eap_objectifs600.generations) |
| Type | compteur + clé de hachage métier |
| Format / unité | JSON |
| Valeurs possibles / contraintes | doublons: entier ; statut 'ecartee' pour l'historique |
| Fréquence d'actualisation | à chaque génération |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : interne — Interne projet (pas de données RH) |
| Fonctionnalités utilisatrices | rapport de génération ; historique des écartées (UI) |
| Relations avec d'autres données | D59 ; D92 |
| Règles de transformation / calcul | clé calculée sur intitule normalisé + cible + unité + échéance |
| Qualité / fiabilité | haute : testée n°135 (4 doublons, 0 ajout) et n°198 |
| Potentiel d'exploitation | — |
| Recommandations | ne jamais compter les écartées comme des actives en double |

### D92 — Plan d'action annuel (dérivé, non stocké) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `planObjectifs630() = propositions statut='validee_manuellement' && !aReconfirmer, triées par échéance — calculé à la volée depuis eap_objectifs600` |
| Description / finalité | « Mon plan annuel » : synthèse automatique des objectifs confirmés localement (validation utilisateur, pas un engagement RH officiel), triés par échéance, ids existants réutilisés, aucune ressaisie. Un objectif modifié après confirmation (editee + aReconfirmer) en est exclu jusqu'à re-confirmation. 0 appel IA. Structure compatible v6.4.0 (suivi au fil de l'année) / v6.5.0 (bilan) / v6.6.0 (bibliothèques) : les champs attendus (suivi, bilan, ressources bibliothèque) sont réservés sans être développés. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — planObjectifs630 / renderPlan630 / planExportHtml630 (__EAP630) |
| Type | vue dérivée |
| Format / unité | JSON (en mémoire) |
| Valeurs possibles / contraintes | sous-ensemble des propositions confirmées |
| Fréquence d'actualisation | à chaque ouverture du plan |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | bouton « Mon plan annuel » ; export A4/PDF |
| Relations avec d'autres données | D59 ; D89 ; D90 ; D93 |
| Règles de transformation / calcul | aucune écriture dédiée : dérivé du store existant |
| Qualité / fiabilité | haute : testée n°199 (tri, exclusion après modif, réintégration après re-confirmation, 0 appel IA) |
| Potentiel d'exploitation | v6.4.0 : suivi périodique ; v6.5.0 : bilan de fin d'année |
| Recommandations | toujours exclure aReconfirmer ; ne jamais dupliquer les ids |

### D93 — Export annuel A4/PDF (document généré à la demande) 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `planExportHtml630(annexe) + planExport630() — popup window.open + window.print(), moteur d'export existant du rapport` |
| Description / finalité | Document A4 imprimable / enregistrable en PDF : objectifs confirmés uniquement (jamais de propositions écartées, ni données sensibles, ni infos techniques IA), en-tête « validation locale — pas un engagement RH officiel — 0 appel IA », annexe sources facultative (case jamais cochée par défaut) avec seules les justifications vérifiées. Aucun appel IA. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — planExport630 (__EAP630) ; document généré dans une popup, non stocké |
| Type | document imprimable |
| Format / unité | HTML → PDF (A4) |
| Valeurs possibles / contraintes | tableau A4 : n°, objectif, résultat attendu, indicateur, valeur de réf, cible, échéance, actions/moyens, compétences |
| Fréquence d'actualisation | à chaque export demandé |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | bouton « Exporter le plan (A4/PDF) » ; impression navigateur |
| Relations avec d'autres données | D92 ; D89 ; D90 |
| Règles de transformation / calcul | annexe off par défaut ; justifications filtrées verifie!==false |
| Qualité / fiabilité | haute : testée n°201 (contenu, annexe on/off, popup + impression auto, 0 appel IA) + exemple PDF dans docs/captures-v630/ |
| Potentiel d'exploitation | v6.5.0 : bilan exporté avec le plan |
| Recommandations | ne jamais exporter les écartées ni les métadonnées IA |


## F13 — Suivi annuel des objectifs (v6.4.0)

Module __EAP640 (dérivé du plan v6.3.0, 0 appel IA) : mesures constatées par objectif et par indicateur (p.suivi), correction explicite traçée (remplace/remplacePar, jamais d'écrasement), avancement vers la cible calculé localement (jamais présenté comme une note de performance), action « Mettre à jour » par objectif, historique replié. Stockage dans eap_objectifs600 (isolation dossier × perspective × exercice). Structure prête pour le bilan v6.5.0.

### D94 — Mesures constatées d'un objectif (suivi[]) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `champ p.suivi[] : {id, at (date), ind (index indicateur), valeur (nombre|null), commentaire, difficulte, provenance:'saisie', remplace, remplacePar}` |
| Description / finalité | Historisation des mesures successives par objectif confirmé et par indicateur : date (préremplie au jour courant), mesure ou constat (qualitatif = valeur null, pas de nombre artificiel), commentaire facultatif, difficulté/besoin d'accompagnement. Ajout uniquement — jamais d'écrasement ; correction explicite traçée (remplace/remplacePar). La saisie d'une mesure ne modifie JAMAIS le statut ni aReconfirmer. 0 appel IA. |
| Source | utilisateur-local — Saisie / import utilisateur (fichiers locaux) |
| Emplacement dans le dépôt | app — suiviAjouter640 / plan annuel (eap_objectifs600, champ p.suivi) |
| Type | tableau d'objets horodatés |
| Format / unité | JSON |
| Valeurs possibles / contraintes | valeur nombre ou null (constat) ; ind = index dans indicateurs[] |
| Fréquence d'actualisation | à chaque mesure enregistrée |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | carte plan (dernière mesure + historique replié) ; export A4/PDF (ligne « Dernière mesure ») |
| Relations avec d'autres données | D59 ; D92 ; D89 ; D90 |
| Règles de transformation / calcul | migration non destructive : props sans suivi = liste vide (n°218) |
| Qualité / fiabilité | haute : testée n°211 (UI), n°213 (correction traçable), n°217 (échec save = false, 0 perte), n°220 (qualitatif) |
| Potentiel d'exploitation | v6.5.0 : bilan de fin d'année alimenté par ces mesures |
| Recommandations | ne jamais écraser ; correction = nouvelle entrée tracée |

### D95 — Avancement vers la cible (calculé, non stocké) 🟢 ★

| Champ | Valeur |
|---|---|
| Nom technique | `progression640(p, indIdx) : taux 0–100 % depuis valeurInitiale (source vérifiée uniquement), dernière mesure, cible, sens hausse/baisse ; v0=0 géré ; multi-indicateurs ; recalculé sur changement de cible` |
| Description / finalité | Taux d'avancement vers la cible, distinct d'une variation de l'indicateur et JAMAIS présenté comme une note de performance du salarié (libellé explicite). Aucun calcul sur référence non vérifiée (a_confirmer), sans mesure, ou objectif qualitatif/plage. Barre visuelle compacte dans la carte plan. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — progression640 (__EAP640), affiché dans le plan ; résumé dans l'export |
| Type | indicateur calculé |
| Format / unité | pourcentage 0–100 ou null |
| Valeurs possibles / contraintes | 0–100 % ou absent |
| Fréquence d'actualisation | à chaque rendu du plan |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | ★ stratégique · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | carte plan (barre + libellé) ; export A4/PDF (ligne avancement) |
| Relations avec d'autres données | D94 ; D89 ; D92 |
| Règles de transformation / calcul | borné [0,100] ; null si données insuffisantes |
| Qualité / fiabilité | haute : testée n°212 (hausse/baisse/v0=0/multi/cible changée/manquants/incertains/qualitatif) |
| Potentiel d'exploitation | v6.5.0 : trajectoire d'avancement sur l'année |
| Recommandations | toujours accompagner du libellé « pas une évaluation de performance » en UI |

### D96 — Correction traçable des mesures 🟢

| Champ | Valeur |
|---|---|
| Nom technique | `champs remplace / remplacePar sur les entrées de p.suivi[]` |
| Description / finalité | Toute correction de mesure crée une NOUVELLE entrée avec remplace=<id ancien> et marque l'ancienne remplacePar=<id nouveau> — l'historique complet est conservé et consultable (replié), aucune mesure n'est jamais supprimée. |
| Source | calcul-local — Calcul local (JS, sans appel externe) |
| Emplacement dans le dépôt | app — suiviAjouter640 (champ corriger) + historique UI |
| Type | lien entre entrées |
| Format / unité | JSON |
| Valeurs possibles / contraintes | ids de mesures M… |
| Fréquence d'actualisation | à chaque correction |
| Niveau d'exploitation | 🟢 Exploitée |
| Criticité | standard · sensibilité : confidential — Confidentielle (données RH / identifiants) |
| Fonctionnalités utilisatrices | historique des mesures (bouton Corriger) |
| Relations avec d'autres données | D94 |
| Règles de transformation / calcul | la mesure active = dernière sans remplacePar |
| Qualité / fiabilité | haute : testée n°213 (2 entrées conservées, lien bidirectionnel, active = corrigée) |
| Potentiel d'exploitation | v6.5.0 : audit des corrections |
| Recommandations | jamais de suppression même corrigée |


---

## Flux cartographiés (résumé — détails Mermaid dans `data-flows.md`)

- **FL1 — Import → extraction → persistance → indexation** : D01 fichiers importés (handleFiles L2779) → D02/D03 extraction texte (readPdf L2705) + OCR local (D22) → cache L1 IDB (D13) → D29 indexation (buildIndex L3132) : chunks (splitChunks L3114) → note par chunk (Gemini Flash-Lite D18 ou moteur local D21, 0 cloud en local v5.7.1) → docIndex + records v2 → consommateurs : analyses D23, recherche, visualisations D31
- **FL2 — Analyse IA (cloud ou local) → rapport → historique → exports** : D17 prompts + extraits (D02) + contexte (D07/D35) → D18 routeGemini (multi-clés D19) ou D21 moteur local → réponse → normalizeReport L1006 → chapitre (chapterOutput433 L1267, rpcOutput433 L2228) → thread (D23) → historyRecord L4581 → D24 ; fiche A4 → D25 (cache L3) → exports D26 (PDF/Word/HTML, 0 appel IA) ; coffre D27 (AES-GCM, clés exclues) ; passeport D28
- **FL3 — Préparation hors ligne → utilisation hors ligne (mode local / strict)** : tools/fetch-libs.sh → lib/ (D48) ; premier « Charger le modèle » → poids HF/miroir (D55) → cache IDB webllm (D15) → pré-test WebGPU (L2500) avant tout téléchargement → utilisation : garde D42 bloque tout externe (compteur __EAP_NET571) ; offlineDiag571 L8153 liste les prérequis ; verdict « HORS LIGNE OPÉRATIONNEL » seulement si tous réunis
- **FL4 — Persistance navigateur → restauration au boot → purge** : UI/actions → localStorage (D10/D16) + sessionStorage (D11) + IDB (D13/D14/D15) → boot → restauration (docs IDB, réglages, launch mode D16 ; boot toujours sur Accueil depuis v5.9.3) → purge : « Effacer de cet appareil » (dossier) ou « Tout effacer (cet appareil) » (wipeAllDevice593 L7639 : préfixes eap_/eap-/moulinette-/assistrh_ + pattern IDB, clés étrangères conservées, double confirmation, rechargement)
- **FL5 — Dépôt → CI → Pages (patrimoine projet)** : commit/PR → ci.yml check-html (blocs JS, ids, routeur) + e2e.yml playwright (125 tests, artefacts shots) → merge squash main (GraphQL ; branches supprimées après) → push main → Pages rebuild (~1–2 min) → FFF3347.github.io/EAP (landing + app + docs + data-map)
- **FL6 — Vérifications externes ponctuelles (version, modèles)** : D44 checkVersion428 L2424 → api.github.com README main (manuel, bloqué en strict) → D20 loadModels L4333 → GET /v1beta/models (cache 1 h eap_models561) → sélecteur gmodel → D52 appels generateContent à chaque action IA

## Risques & anomalies (résumé — détails dans `data-audit.md`)

- **R01** [risque · haute] Stockage navigateur en clair (documents, historique, clés mémo opt-in) — atténué par mode discret (D39), coffre chiffré (D27), « Tout effacer » (D10) ; chiffrement au repos absent (M08). — *preuve : localStorage/IDB non chiffrés (L1065, L3090) ; PRIVACY.md*
- **R02** [risque · haute] Transmission du contenu documentaire à Google en mode Gemini (C01 = PDF intégral/images non masqués, ack obligatoire v5.7.1) ; conditions EEE/hors-EEE documentées ; aucune conformité RGPD revendiquée. — *preuve : warn UI L707, PRIVACY.md §3, ack-c01, tests E2E n°75-81*
- **R03** [risque · moyenne] Dépendance quota/disponibilité API Gemini (429/503 le soir) — mitigations : multi-clés, relais, cooldown, caches L2/L3 (0 réindexation), mode local (D21). — *preuve : friendly L3269, keyBlacklist439, BENCH560*
- **R04** [risque · moyenne] Dépendance CDN si lib/ absent (hors ligne strict indisponible) ; pas de SRI sur les secours CDN (à vérifier) — QW6. — *preuve : webllmCandidates570 L2462, fetch-libs.sh, .gitignore*
- **R05** [anomalie · moyenne] Encodage mixte du fichier app (UTF-8 réel + séquences \uXXXX littérales selon les régions) — risque de casse lors des patchs ; mitigé par check-html + tests + backups. — *preuve : mesuré le 2026-12-16 : 174 séquences littérales \u00e9 vs 3356 caractères é réels dans le fichier*
- **R06** [anomalie · faible] Clés API factices dans les tests — remplacées par un format non détectable (v5.9.0) ; alerte secret-scanning résiduelle cosmétique. — *preuve : tests/*.spec.js*
- **R07** [anomalie · faible] Historique Git contient des traces « Enedis » / « Pers. 946 » — assumé, dépôt public (visibles via git log -p). — *preuve : git log*
- **R08** [risque · moyenne] WebGPU / inférence locale jamais testée en CI (pas de GPU headless) — test manuel documenté ; messages d'erreur ciblés (v5.8.2 / v5.9.0). — *preuve : docs/audit-v571.md §5-6, tests/e2e-582.spec.js*
- **R09** [risque · moyenne] Perte de données si purge navigateur sans coffre ni snapshot ; la restauration IDB au boot dépend de l'intégrité du navigateur. — *preuve : wipeAllDevice593 L7639, snapshots D04, FAQ*
- **R10** [anomalie · faible] Branche main non protégée (issue #24) + description/homepage du dépôt vides — réglages UI manuels restants. — *preuve : gh api repos/FFF3347/EAP (2026-12-16)*
- **R11** [risque · faible] file:// : modules ESM / worker OCR bloqués → le mode local/hors ligne nécessite un serveur local (documenté FAQ + README). — *preuve : FAQ L727, README §Lancer*
- **R12** [risque · faible] Licence CC BY-NC-SA 4.0 (NonCommercial) : à valider juridiquement avant usage interne en entreprise. — *preuve : LICENSE*

