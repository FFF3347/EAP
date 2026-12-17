# Cartographie des flux de données — Assist'RH v6.0.0

Analyse du **2026-12-16** — commit `f382824ab335f60c8be9f6be40712a859f13b04e`.
Les ID (D01…D56, M01…M08, FL1…FL6, R01…R12) renvoient à `data-map.json` / `data-dictionary.md`.
Diagrammes **Mermaid** (compatibles GitHub) : chaîne Source → Acquisition → Validation → Transformation → Stockage → Exploitation → Restitution, avec ruptures et points de défaillance.

## FL1 — Import → extraction → persistance → indexation

```mermaid
flowchart LR
  U[Utilisateur : dépose PDF/TXT/MD/XLSX/CSV/DOCX<br/>accept L511/L786] --> HF[handleFiles L2779<br/>validation : type + année auto-détectés]
  HF --> EXT[Extraction texte readPdf L2705<br/>PDF natif / JSZip DOCX / SheetJS XLSX-CSV<br/>OCR tesseract local D22 si scan]
  EXT --> L1[(Cache L1 IDB 'moulinette-eap-index-v2'<br/>store records — clé = empreinte contenu v2)]
  EXT --> DOCS[(IDB store docs<br/>documents restaurés au boot)]
  L1 --> IDX[Indexation buildIndex L3132<br/>chunks splitChunks L3114 → note/chunk 850 tokens]
  IDX -->|Gemini Flash-Lite| CLOUD[API generativelanguage.googleapis.com D52<br/>contenu documentaire transmis]
  IDX -->|mode local| LOCAL[WebLLM engine D21<br/>0 appel cloud v5.7.1]
  CLOUD --> DI[(docIndex mémoire + records v2<br/>DOCKEY_V2 eap-docindex-v2)]
  LOCAL --> DI
  DI --> USE[Exploitation : analyses D23, recherche, visualisations D31]
```

**Ruptures & risques** : `file://` bloque worker OCR / modules ESM (CDN requis, FAQ L727) · contexte non sécurisé (IP LAN) = pas de WebCrypto → coffre indisponible, hash FNV de secours · 429/503 Gemini le soir → cooldown/relais D19 · GPU ancien → `Invalid ShaderModule` (message ciblé v5.8.2, pré-test WebGPU v5.9.0 L2500) · doublons ignorés par empreinte (compteur affiché).

## FL2 — Analyse IA → rapport → historique → exports

```mermaid
flowchart LR
  P[Prompts embarqués D17<br/>ACTIONS L2337 + contexte facts D07 + CERNE/RPC D35] --> R{Routeur routeGemini L3489<br/>multi-clés D19, blacklist 10 min}
  R -->|en ligne| G[API Gemini D18/D52<br/>masquage optionnel eap_anon571<br/>C01 : PDF intégral UNIQUEMENT après ack D36]
  R -->|local| L[WebLLM D21 — 0 appel cloud]
  G --> N[normalizeReport L1006 → chapitre<br/>chapterOutput433 L1267 / rpcOutput433 L2228<br/>citations [type · l. n]]
  L --> N
  N --> T[Thread D23 : rapports scopés dossier+perspective<br/>batch moulinette-eap-v400-batch, reprise sans regénérer]
  T --> H[(Historique localStorage D24<br/>moulinette-eap-v400-reports, sig = hash)]
  T --> F[Fiche A4 D25 : brouillons + cache L3 IDB<br/>0 appel en relance si même empreinte]
  T --> E[Exports D26 PDF/Word/HTML — 0 appel IA<br/>bandeau RAPPORT PARTIEL si incomplet]
  T --> V[Coffre chiffré D27 AES-GCM PBKDF2 120k<br/>clés API JAMAIS incluses] --> X[Autre poste : vaultImport435 L6719]
  T --> PAS[Passeport carrière D28]
```

**Ruptures & risques** : troncature MAX_TOKENS → scission du lot en 2 (v5.9.0) · anti-double-lancement `runStarting560` · lot interrompu → `batch.incomplete` → « Reprendre » · C01 non tenté en mode local (note calme v5.9.1) · exports non chiffrés (.doc/.html en clair) → recommandation : préférer le coffre.

## FL3 — Préparation hors ligne → utilisation hors ligne (mode local / strict)

```mermaid
flowchart LR
  S[tools/fetch-libs.sh] --> LIB[lib/ D48 : pdf.js, jszip, xlsx, web-llm, tesseract+wasm+fra]
  S --> W[Poids modèle : huggingface.co D55<br/>ou miroir interne eap_lmirror570]
  W --> PRE[Pré-test WebGPU webgpuPreflight590 L2500<br/>échec en 2 s si shaders rejetés]
  PRE -->|OK| CACHE[(Cache IDB webllm D15 ~1–2 Go)]
  LIB --> DIAG[Diagnostic hors ligne offlineDiag571 L8153<br/>prérequis : serveur local + WebGPU + lib/ + poids en cache]
  CACHE --> DIAG
  DIAG -->|tous réunis| VERDICT[offlineVerdict571 L8143<br/>« HORS LIGNE OPÉRATIONNEL »]
  VERDICT --> USE[Mode strict D42 : garde réseau __EAP_NET571<br/>fetch/XHR/beacon bloqués, 0 appel externe]
  USE --> INF[Inférence 100 % locale D21]
```

**Ruptures & risques** : `lib/` absent + strict → OCR/web-llm indisponibles (le diagnostic le liste) · poids non en cache + hors ligne → modèle inutilisable · espace navigateur 1–2 Go sans purge sélective (M07) · `file://` → ESM/worker bloqués, servir en `python -m http.server`.

## FL4 — Persistance navigateur → restauration au boot → purge

```mermaid
flowchart LR
  A[Actions UI] --> LS[(localStorage D10/D16<br/>~30 clés, préfixes eap_/moulinette-/assistrh_)]
  A --> SS[(sessionStorage D11 : clés API en session par défaut)]
  A --> IDB[(IndexedDB D13/D14/D15 : records, docs, snapshots, OCR, poids webllm)]
  LS --> BOOT[Restauration au boot : docs, réglages, launch mode D16<br/>boot toujours sur Accueil depuis v5.9.3]
  SS --> BOOT
  IDB --> BOOT
  BOOT --> APP[App prête]
  APP -->|« Effacer de cet appareil »| PURGE1[Purge dossier]
  APP -->|« Tout effacer (cet appareil) » D10| PURGE2[wipeAllDevice593 L7639<br/>préfixes + pattern IDB, clés étrangères conservées<br/>double confirmation → rechargement]
  APP -->|mode discret D39| PURGE3[purge à pagehide L7694]
  APP -->|coffre D27| VAULT[Fichier chiffré hors navigateur]
```

**Ruptures & risques** : stockage en clair (M08) · perte si purge navigateur sans coffre ni snapshot (D04 atténue) · clés mémo en clair si « Mémoriser » (opt-in D12).

## FL5 — Dépôt → CI → Pages (patrimoine projet)

```mermaid
flowchart LR
  C[commit / PR] --> CI1[ci.yml : node tests/check-html.js<br/>blocs JS inline + ids + harnais routeur]
  C --> CI2[e2e.yml : playwright 125 tests + artefacts shots/]
  CI1 --> M[Merge squash sur main (GraphQL)<br/>branche head supprimée après]
  CI2 --> M
  M --> P[Pages rebuild ~1–2 min → FFF3347.github.io/EAP<br/>landing + app + docs/ + docs/data-map/]
```

**Ruptures & risques** : branche `main` non protégée (issue #24, réglage UI manuel) · description/homepage vides · secret-scanning : clés de test factices au format non détectable (v5.9.0, cosmétique).

## FL6 — Vérifications externes ponctuelles

```mermaid
flowchart LR
  B1[Bouton 🔓 checkVersion428 L2424] --> GH[api.github.com README main D53<br/>rate limit anonyme 60/h, bloqué en strict D42]
  B2[Changement de clé / ↻ loadModels L4333] --> GM[GET /v1beta/models D20<br/>cache 1 h eap_models561, empreinte des clés]
  A1[Action IA explicite] --> GC[POST /v1beta/models/&lt;m&gt;:generateContent D52<br/>quota palier gratuit, 429/503 le soir]
```

## Sources de vérité de référence

| Domaine | Source de vérité | Où |
|---|---|---|
| Documents RH | fichiers importés par l'utilisateur (D01) | IDB `docs` + mémoire `docs[]` |
| Texte extrait | cache L1 par empreinte (D02) | IDB `records` v2 |
| Index sémantique | `docIndex` + records v2 (D29) | mémoire + IDB |
| Résultats | thread + historique (D23/D24) | DOM + localStorage `moulinette-eap-v400-reports` |
| Réglages métier dossier | `moulinette-eap-v432-pay` (D35) | localStorage, clé = empreinte dossier |
| Version du projet | `APP_VERSION` dans le fichier app (L2233) + README sur main | dépôt |
| Poids modèle / libs | `lib/` (fetch-libs.sh) puis CDN/HF | disque local |

**Risques de désynchronisation** : cache v1/v2 (migration non destructive, repli v1) · lot batch vs historique (validation unifiée par chapitre v5.6.0, jamais le seul id de lot) · version en ligne (Pages) vs fichier local (délai de rebuild ~1–2 min, vérifié via `?query` anti-cache) · profil de dossier vs dossier courant (profils manuels D38).
