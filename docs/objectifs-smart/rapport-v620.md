# Rapport v6.2.0 — atelier interactif SMART (recette)

Branche `vibe/atelier-smart-620-04aa88` (base = tête de la PR #95, branche `vibe/stabilisation-ux-613-04aa88` @ `2b671db`, v6.1.3 corrigée). PR dédiée en **brouillon** — aucun merge sans « GO PROD ».
Fichier renommé `AssistRH-v6_2_0.html`, `APP_VERSION='6.2.0'`. Tests : `tests/e2e-620.spec.js` n°178–184 + non-régression complète (toutes les specs, cf. §4).

> Phase 1 de la demande (finaliser v6.1.3 : C03/C04 renforcés) est livrée dans la **PR #95** (`docs/rapport-v613.md`, tests n°173–177, suite 203/203) ; cette branche part de cette tête, la PR #96 ne contient donc que la Phase 2 (v6.2.0). Ordre d'intégration : #95 puis #96 — voir `docs/ordre-integration-pr.md`.

## 1. Parcours en 3 temps (demande §1)

`#sec-gen610` est désormais organisé en trois temps, sans nouvel onglet ni tableau de bord :

1. **« 1 · Comprendre mon historique »** (`<details id="gen-hist610">` replié par défaut) — résumé local rempli par `majHistResume610()` : nb objectifs documentés, extractions, propositions, résultats (atteint/partiel/non atteint/non documenté), reconduits sur plusieurs exercices, lien « voir le détail dans « Mon évolution » ». **0 appel IA**.
2. **« 2 · Préparer mes futurs objectifs »** — zone inchangée (exercice cible, précision libre facultative, bouton principal « 🎯 Proposer mes objectifs », « Régénérer » uniquement si des propositions existent, « Personnaliser mes objectifs » replié).
3. **« 3 · Construire mes objectifs »** — devise exacte et sobre dans un simple `<span id="gen-motto620">` : **« Le passé est utile pour éclairer l’avenir »** (pas de bandeau, pas de fenêtre, pas d'animation) + liste des propositions (`#proplist610`).

Test n°178 : version/fichier, 3 temps, devise exacte au caractère près, ids historiques tous conservés, `window.__EAP620` exposé, aucun libellé interne (version/id) visible dans la section.

## 2. Atelier de construction (demande §2)

Chaque carte proposition propose désormais 4 actions locales : **✎ Modifier · ✔ Confirmer · ✔ Conserver · ✖ Écarter**.

- **Modifier** ouvre un formulaire dans la carte (`editForm620`) : intitulé de l'objectif, résultat attendu, indicateur + unité, **valeur de référence (si connue — sinon vide, jamais inventée)**, cible, échéance. Les informations complémentaires (moyens, jalons, dépendances, risques, compétences mobilisées, justification et **sources historiques**) restent dans une zone facultative dépliable, éditable en texte libre.
- **Enregistrer le brouillon** (`atelierSave620`) : aucune saisie obligatoire (un brouillon se sauvegarde même vide), persistance via `objSave600` avec vérification du retour, `historiqueModifs[]` journalisé (avant/après, borné à 20), diagnostic SMART **recalculé localement** (`p.smart = smartCritere600(p)`).
- **Confirmer** (`atelierConfirm620`) : `statut='validee_manuellement'` + `dateValidation` + conservée. **Toute modification substantielle d'un objectif confirmé repasse `editee` + `aReconfirmer=true`** (nouvelle confirmation humaine requise) — test n°181.
- **↺ Proposition initiale** (`atelierRestore620`) : restaure `iaOriginal` (copie profonde conservée à la génération), trace « restauration » dans l'historique — test n°182.
- **Jamais d'appel IA** pour aucune de ces actions (compteur `window.__calls` inchangé — tests n°180/181/182/183).

## 3. Intelligence discrète (demande §3)

`repere620(p)` — calcul **100 % local**, affiché en une ligne discrète par carte (📍) :

- dernière valeur connue (si documentée) ou « valeur de départ à confirmer » (jamais inventée) ;
- cible proposée + unité ; écart signé ; « cible particulièrement ambitieuse » si |écart| > 20 % de la valeur de référence ;
- échéance.

Aucun graphique, compteur, badge, score ou couleur ajouté ; aucun classement, aucune notation, aucune décision RH automatisée. Test n°179 (écart +0,4 % non « ambitieuse ») et n°183 (valeur absente → « à confirmer », jamais de chiffre inventé).

## 4. Diagnostic SMART actionnable (demande §4)

`smartActionnable620(p)` traduit le diagnostic SMART existant en formulations directement exploitables, affichées en priorité sur la carte (« À préciser : … », max 3) :

- T non ok → « Précisez la date de réalisation. »
- M non ok → « Comment mesurerez-vous ce résultat ? »
- S non ok → « Décrivez l’action et le résultat attendu. »
- valeur de référence absente → « La valeur de départ reste à confirmer. »

Recalcul **automatique à chaque modification, sans nouvel appel IA** (n°180 : renseigner une échéance fait repasser T à « ok »). Les badges SMART détaillés restent masqués dans le `<details>` existant. Test n°183.

## 5. Maîtrise humaine & isolation (demande §5)

- Original IA conservé (`iaOriginal`), origine (`origine:'ia'`, `engagement=false` — une proposition IA n'est jamais un engagement), références documentaires (`justifications[]`) et historique des modifications (`historiqueModifs[]`) préservés.
- Isolation dossier × perspective inchangée (toute l'écriture passe par `objLoad600/objSave600` sur la partition courante ; test n°136 toujours vert).

## 6. Mesures UX avant/après (demande §8 + `docs/UX_PRINCIPLES.md`)

Mesures automatisées (script Playwright, dossier fictif 4 documents, génération stubée) — `docs/captures-v620/mesures-ux.json` :

| Mesure | avant (v6.1.3) | après (v6.2.0) |
|---|---|---|
| Contrôles visibles dans `#sec-gen610` (boutons+champs+replis) | 24 | 29 |
| — boutons | 7 | 11 |
| — champs de saisie | 14 | 14 (inchangé) |
| — replis (`<details>`) | 3 | 4 |
| Hauteur section (2 propositions, desktop 1440 px) | 2168 px | 2400 px |

Lecture honnête : **+5 contrôles visibles** (+4 boutons d'atelier × par carte : Modifier/Confirmer, en plus de Conserver/Écarter existants ; +1 repli « historique »), **+0 champ de saisie** (la personnalisation reste repliée), +1 repli. Aucun doublon fonctionnel, aucune saisie obligatoire ajoutée. **Actions pour construire et confirmer un objectif** : avant = génération seule (pas d'édition ni de confirmation possibles) ; après = 4 clics (Proposer → Modifier → Enregistrer le brouillon → Confirmer), tous locaux, 0 appel IA hors la génération explicite.

Captures (données 100 % fictives) : `docs/captures-v620/` — `avant-desktop-sec-gen610.png`, `apres-desktop-sec-gen610.png`, `apres-desktop-edition.png`, `avant-mobile-sec-gen610.png`, `apres-mobile-sec-gen610-edition.png` (+ pages entières desktop).

## 7. Recette

- `node tests/check-html.js` → **ALL CHECKS PASSED**.
- `tests/e2e-620.spec.js` → **7/7** (n°178 structure+devise, n°179 génération+repère+iaOriginal, n°180 brouillon 0 appel + recalcul SMART, n°181 confirmation puis re-confirmation, n°182 restauration, n°183 SMART actionnable + repère non inventé, n°184 mobile 390 px + clavier).
- Suite complète `npx playwright test` → **210/210** (203 non-régression v6.1.3 + 7 nouveaux), cf. log CI de la PR.
- `python3 tools/inventory-data.py --check` → OK après `--update` (version/fichier seuls changés ; aucune nouvelle clé de stockage : l'atelier réutilise `eap_objectifs600`).

## 8. Limites restantes connues

- Le repère synthétique compare la cible à la **valeur de référence de l'indicateur principal uniquement** ; les indicateurs secondaires ne sont pas agrégés (volontairement : pas de score).
- « Cible particulièrement ambitieuse » est un seuil heuristique fixe (20 %) — informatif, jamais une évaluation de performance.
- L'historique des modifications est borné à 20 entrées par proposition (choix de quota local).
- WebGPU jamais testé sur GPU réel en CI (inchangé, voir rapport v6.1.3).
- Les PR #95/#96 restent en brouillon : la version en ligne (GitHub Pages) sert toujours `main` = v6.1.2 tant qu'aucun « GO PROD » n'est donné.
