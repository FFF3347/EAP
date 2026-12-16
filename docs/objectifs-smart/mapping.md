# Matrice de correspondance — Socle Objectifs & SMART v6.0.0 ↔ patrimoine de données existant

Références : `docs/data-map/data-map.json` (items D01–D58, M01–M08) et code de `AssistRH-v6_0_0.html` (numéros de ligne au commit de la branche v6.0.0).

## 1. Correspondance avec les données existantes (réutilisation, aucune duplication)

| Nouveau (v6.0.0) | S'appuie sur | Mécanisme de réutilisation | Ce qui est NEUF |
|---|---|---|---|
| `eap_objectifs600` — documents sources (`sources[].doc`) | **D01** documents importés (`docs[]`, IDB `moulinette-eap-index-v2`) | ids internes `docs[].id` réutilisés tels quels ; `objectifsSourcesCassees600()` détecte les sources pointant vers un document supprimé | le typage « objectif » et la validation |
| Contexte d'extraction (`contexteExtraction600()`) | **D01** + **D29** index (`docIndex`) + relevés | `pick()` sur les documents **déjà parsés en mémoire** — aucun re-parse, aucune relecture fichier, **0 appel IA à la navigation** | le prompt extracteur `promptObjectifs600()` (1 appel IA **explicite** uniquement) |
| Règle exercice évalué (`exerciceEvalue600`) | **D35** CERNE/RPC (`payKey432='moulinette-eap-v432-pay'`, `payOptions432()` L2297) | `rpc !== false` (défaut true depuis v5.9.4) → `exerciceEvalue = anneeEntretien - 1` ; validé dans `validateObjectif600` | le champ `exerciceEvalue` distinct de `anneeEntretien` |
| Séparation dossier × perspective | **D02/D04** signature de dossier (`dossierSignature()` L4471, `sigHash553()` L4479) + **D46**-style séparation `employee`/`manager` (`currentRole` L2291) | store imbriqué `{sigHash: {employee, manager}}` | le schéma versionné des objectifs |
| Persistance navigateur | **D10/D11** (`readLocal410` L1095 / `writeLocal410` L1098) | clé racine `eap_objectifs600` (const `OBJ_KEY600` L3665) | — |
| Purge « Tout effacer » | **wipeAllDevice593** (L7990) — purge par préfixes `eap_`, `eap-`, `moulinette-`, `assistrh_` | `eap_objectifs600` est automatiquement purgée (ajoutée explicitement à la liste `known` L7995) | — |
| Citations / cache IA | politique de citations D29/evidencePolicy430 (relevés factuels) | `sources:[{doc, extrait}]` même granularité que les citations existantes ; `extractions[]` = journal local (pas de cache IA supplémentaire) | — |
| Appel IA (1, explicite) | **D23/D57/D58** traitements IA multi-fournisseurs (`routeGemini`, `trackReq439`, `geminiIndexOnce`, dispatch `isOaic595()`) | `extraireObjectifs600()` L3789 : local → `engine.chat.completions.create` ; en ligne → `routeGemini('objectifs600', …)` ; compatible Gemini, NVIDIA NIM, endpoint perso | le job `objectifs600` et le parsing/validation strict |
| Hors ligne strict | **v5.7.1** `strictOffline571()` + garde réseau `__EAP_NET571` | extraction bloquée avec message explicite ; données déjà extraites restent lisibles localement | — |
| Propositions SMART | chapitre existant « 🎯 Objectifs / Critique des objectifs » + prompt ACTIONS « Préparer le prochain EAP » (L2376) + note d'audit L5817 | **réutilisé tel quel** ; le socle ajoute seulement le modèle de données `proposition` (origine, statut, engagement=false si IA, justifications, critères SMART individuels) | le modèle `proposition` versionné |

## 2. Flux

```
Documents (D01, déjà parsés)
   │  pick() — mémoire uniquement, 0 re-lecture, 0 appel IA à la navigation
   ▼
contexteExtraction600() ──► promptObjectifs600() ──► [1 appel IA explicite, job 'objectifs600']
   │                                                        │ routeGemini (gemini/nvidia/custom) ou engine local
   ▼                                                        ▼
JSON brut ──► validateObjectif600 / validateIndicateur600 ──► store eap_objectifs600[sigHash][perspective]
                                                              │  (jamais de valeur inventée : missing[])
                                                              ▼
                                              analyseHistorique600() ──► récurrents, évolutions, contradictions…
                                              objectifsSourcesCassees600() ──► sources vers documents supprimés
```

## 3. Ce qui est volontairement ABSENT (reporté aux versions suivantes)

Générateur intelligent de propositions, atelier interactif, tableau de bord annuel : **non construits en v6.0.0** (couche données uniquement), mais le modèle `proposition` est déjà prévu pour les alimenter.
