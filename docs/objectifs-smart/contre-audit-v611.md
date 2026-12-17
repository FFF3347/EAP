# Contre-audit v6.1.0 → correctifs appliqués (branche `vibe/contre-audit-611-04aa88`)

Date : 2026-12-17 — commit de référence audité : `2dc727c` (tête de `vibe/generateur-smart-610-04aa88`, PR #90).
Méthode : inspection directe du code + tests E2E dédiés (`tests/e2e-611-audit.spec.js`, n°144–151), **données exclusivement fictives**.
Légende : **[FAIT]** constaté dans le code à `2dc727c` · **[CORRIGÉ]** patch appliqué · **[TEST]** n° de test de non-régression.

## 1. Confidentialité — minimisation AVANT transmission aux fournisseurs IA

| # | Point d'audit | Constat [FAIT] | Correction [CORRIGÉ] | Test |
|---|---|---|---|---|
| C1 | `contexteDetail600` contournait `anon()` | `contexteDetail600()` envoyait `d.text` BRUT (seul `context()` appliquait `anon()`) ; `promptPropositions610` incluait l'historique JSON et le `ctx` saisi en clair ; `geminiIndexOnce`/`nvidiaIndexOnce595` ne masquaient rien | `contexteDetail600()` applique désormais `minimiser600()` (masquage identifiants + **exclusion ligne entière** des données sensibles) avant même l'extraction des fenêtres ; `hist` et `ctx` passent par `minimiserInline600` ; filet de sécurité `minimiserInline600` ajouté dans `geminiIndexOnce` et `nvidiaIndexOnce595` (chemin cloud uniquement) | n°144 |
| C2 | `anon()` ne masquait pas le n° sécu complet en clair | regex « NNI » seulement avec libellé | ajout du motif NNI complet (15 chiffres) → `[NNI]` dans `anon()` (bénéfice global) et dans `RX_ID600` | n°144 |
| C3 | Données médicales/handicap/familiales non exclues | aucune exclusion structurelle (seule une consigne prompt) | `masquerLignesSensibles600()` : lignes entières remplacées par `[ligne exclue — donnée <catégorie> non transmise à l'IA]` (catégories : medical, handicap, famille, identifiant) — **pas une liste de mots-clés dans le prompt** ; compteurs par catégorie = **prévisualisation** (rapport `minimisation` + métriques UI « masquage: X ligne(s) exclue(s), Y id. masqué(s) ») | n°144 |
| C4 | Sélection explicite des données professionnelles | — | seules les lignes non sensibles sont transmises ; le pro (ex. « Résultat constaté 99,1 % ») est conservé — vérifié au test | n°144 (`proConserve`) |
| C5 | Mode local / hors ligne strict | — | aucun masquage en local (rien ne quitte l'appareil, 0 appel cloud) — vérifié : payload local intégral + `routeGemini` jamais appelé | n°145 |
| C6 | Case « anon » décochée | masquage désactivé partout | dans les traitements SMART, `minimiser600` s'applique pour **tout fournisseur en ligne même si la case est décochée** (la case reste le réglage du reste de l'app) | n°144 (anon décoché) |

Règle conservée : en mode IA locale, aucun masquage (intégrité du texte), aucun appel réseau. Hors ligne strict : inchangé (cloud bloqué, local autorisé).

## 2. Isolation et persistance

| # | Point | Constat [FAIT] | Correction | Test |
|---|---|---|---|---|
| I1 | `eap_gen610` (champ `ctx`) global, non isolé | `params610()` lisait une clé plate globale | store imbriqué `{__defaut, [sigHash]:{[role]:{…}}}` ; migration non destructive de l'ancien format plat vers `__defaut` ; `paramsSave610` retourne le succès réel de `writeLocal410` ; UI rechargée à chaque changement de perspective (`majParamsUI610`) | n°146 |
| I2 | Changement dossier/perspective pendant un appel → affichage de la partition d'origine | `rendrePropositions610(data.propositions…)` affichait les données du snapshot | rendu TOUJOURS depuis la partition courante (`objLoad600(currentRole, objSig600())`) ; sauvegarde toujours dans la partition d'origine ; alerte « ORIGINE » étendue au changement de perspective | n°147 |
| I3 | `objSave600` : `writeLocal410` renvoie `false` sans lever d'exception | le `catch` ne se déclenchait jamais → `{ok:true}` fallacieux | vérification explicite du retour : `{ok:false}` + `window.__errStockage600` + toast ; tous les appels (extraction, génération, suppressions) vérifient le retour | n°148 |
| I4 | `wipeAllDevice593` : clé historique `assitrh_autoeval501` | **jamais purgée** : le préfixe était « assistrh_ » (coquille avec un « s » en trop — 11 clés `assistrh_*` et 8 clés `assitrh_*` coexistent dans l'historique) et la comparaison était sensible à la casse | `assitrh_autoeval501` ajoutée explicitement à `known[]` ; préfixes de purge = `eap_ eap- moulinette- assitrh_ assistrh_` (les deux orthographes) en insensible à la casse ; `appKey` (mode discret) couvre désormais les deux (`assis?trh`) | n°149 |

## 3. Fiabilité documentaire

| # | Point | Constat [FAIT] | Correction | Test |
|---|---|---|---|---|
| D1 | `validateProposition610` trop lâche | pas de justification obligatoire, extrait non vérifié, pas de contrôle exercice/nb | signature `validateProposition610(p, idsDocs, params, docsById)` : **≥1 justification documentaire obligatoire** (doc existant dans le contexte analysé + **extrait vérifiable** `extraitVerifiable600` ≥60 % de mots significatifs présents dans la source), justification textuelle requise, citation inexistante → rejet (`INEXISTANT`), extrait inventé → rejet (`non vérifiable`), avertissement tracé si `exerciceCible ≠ demandé` ; `genererPropositions610` **normalise `exerciceCible`** sur la valeur demandée (écart tracé `ecartsExercice`) et **tronque au nb demandé** (`nbTronque` tracé) | n°150, n°151 |
| D2 | Diagnostic SMART périmé après affectation échéance/jalons | `p.smart` calculé dans `nouvelleProposition600` AVANT l'affectation de `echeance`/`jalons`, et `smartBadges610` préférait ce cache (`p.smart||…`) | recalcul systématique : `smartCritere600(p)` après affectation dans `genererPropositions610` + `smartBadges610` recalcule toujours à l'affichage | n°151 |

## 4. Non-régression

- `node tests/check-html.js` → ALL CHECKS PASSED.
- `tests/e2e-600.spec.js` + `tests/e2e-610.spec.js` : 21/21 (le n°135 a été adapté au nouveau store imbriqué de `eap_gen610` — changement voulu, assertion équivalente sur la partition courante).
- Nouveaux tests contre-audit : n°144–151 (voir `tests/e2e-611-audit.spec.js`).
- Aucune donnée réelle utilisée ; clés fictives au format non détectable.

## 5. Limites résiduelles

- Le masquage par lignes est volontairement ciblé (mots-clés précis : mdph, rqth, handicap, maladie, diagnostic, congés familiaux, situation familiale, enfants à charge, domicile…) ; une donnée sensible formulée hors de ces motifs resterait transmise — d'où la **prévisualisation** (compteurs affichés) et la règle « en cas de doute, ne pas importer le passage concerné » côté utilisateur. Le filtre n'est pas une anonymisation complète (noms visibles), comme documenté dans PRIVACY.md.
- `params` de génération : rechargés à l'initialisation et au changement de perspective ; un changement de **dossier** sans rechargement affiche les paramètres du dernier dossier ouvert jusqu'au prochain rechargement (les valeurs enregistrées restent bien isolées par dossier ; aucune fuite de `ctx` dans un autre dossier au niveau du stockage ni de la génération, qui lit toujours la partition courante).
