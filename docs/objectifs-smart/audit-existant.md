# Audit de l'existant — Objectifs & indicateurs (avant v6.0.0)

Légende : 🟢 exploité · 🟠 sous-exploité · 🔴 non exploité · 🟣 manquant · ⚪ à qualifier. Numéros de ligne : `AssistRH-v6_0_0.html` (branche v6.0.0).

## 1. Chapitre « Préparer le prochain EAP »

- 🟢 **ACTIONS « Préparer le prochain EAP »** (L2376) : prompt demandant 3 à 5 objectifs SMART proposés, demandes de formation/mobilité argumentées, points à soulever, 5 questions difficiles anticipées. **Sous-exploité** : les objectifs proposés par l'IA restent du texte libre, non structurés, non persistés, non reliés à l'historique.
- 🟢 **Chapitre « 🎯 Objectifs / Critique des objectifs »** (roleCards L5276) : analyse textuelle des objectifs passés. **Sous-exploité** : pas de modèle de données derrière — l'analyse historique repose sur la mémoire du modèle, sans citations structurées ni persistance.
- 🟢 **`smartContext`** (L3214) : contexte SMART injecté dans les prompts.
- 🟢 **Note d'audit embarquée** (L5817) : « Les cibles chiffrées proposées pour un prochain EAP ne sont pas des objectifs actés. » — règle déjà affichée à l'utilisateur ; le socle v6.0.0 la rend **structurelle** (`engagement=false` forcé pour toute origine `ia`).

## 2. Relevés factuels communs, RPC/CERNE, EA/EP/EAP, fiches de poste

- 🟢 **D01** documents importés + types auto-détectés (EA, EP, Fiche C01, PIF, CERNE, Historique RPC, Fiche de poste…) — **source documentaire** des objectifs, réutilisée telle quelle par `contexteExtraction600()` (documents déjà parsés, tronqués à 6000 caractères/doc).
- 🟢 **D35** CERNE/RPC (`payOptions432()` L2297, `payKey432`) : règle « l'entretien de l'année N porte sur l'exercice N-1 » cochée par défaut depuis v5.9.4 (`rpc !== false`). Réutilisée telle quelle par `exerciceEvalue600()` (L3686).
- 🟠 **Index documentaire D29** (`docIndex`, `buildIndex` L541) : résumés par chunk avec citations — réutilisé comme cache ; l'extraction d'objectifs ne re-indexe pas (0 appel IA à la navigation).
- 🟠 **Relevés communs (evidencePolicy430)** : politique « ne pas déduire qu'une action non tracée n'a pas eu lieu » reprise dans le prompt extracteur (règle 3 : absence de résultat ≠ échec).

## 3. Citations, cache, isolation des dossiers

- 🟢 **Citations** : même granularité `{doc, extrait}` que les citations de rapports → `sources[]` des objectifs ; `objectifsSourcesCassees600()` signale les sources dont le document a été supprimé.
- 🟢 **Isolation dossier × perspective** : `dossierSignature()` (L4471) + `sigHash553` (L4479) + `currentRole` (L2291) → store `eap_objectifs600[sigHash][employee|manager]`.
- 🟢 **Cache** : pas de nouveau cache IA ; persistance du résultat d'extraction dans `eap_objectifs600` + journal `extractions[]` (plafond 10).
- 🟢 **Purge** : « Tout effacer » (`wipeAllDevice593` L7990) couvre `eap_objectifs600` (préfixe `eap_` + liste explicite L7995).

## 4. Manquants (🟣) comblés par v6.0.0

- Modèle de données versionné des **objectifs historiques** (20 champs, schéma v1.0.0).
- Modèle des **indicateurs** (6 types, 5 sens, définition/unité/formule/source/fréquence/valeur initiale/cible).
- **Analyse historique structurée** (récurrents, reconduits, évolutions, contradictions, sans indicateur, sans cible, sans résultat documenté — ≠ échec).
- Modèle distinct des **propositions futures** (origine ia/utilisateur, statuts, `engagement=false` si IA, justifications documentaires, critères SMART individuels avec état `inconnu`).
- Distinction **année d'entretien ≠ exercice évalué** (règle RPC), **jamais de valeur inventée** (`missing[]` + rejet des contradictions).
- Mécanisme d'**extraction** : 1 appel IA explicite, réutilisation des documents parsés, 0 appel à la navigation, compatible tous fournisseurs + hors ligne strict.

## 5. Hors périmètre v6.0.0 (volontairement)

Générateur intelligent de propositions, atelier interactif, tableau de bord annuel → versions suivantes. Le socle de données est conçu pour les accueillir sans migration.
