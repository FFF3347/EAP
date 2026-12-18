# Rapport v6.1.3 — stabilisation, fiabilisation, simplification UX (recette + correctifs)

Branche `vibe/stabilisation-ux-613-04aa88` (base `main` @ `a6915ab`, v6.1.2). PR dédiée en **brouillon** — aucun merge sans « GO PROD ».
Fichier renommé `AssistRH-v6_1_3.html`, `APP_VERSION='6.1.3'`. Tests : `tests/e2e-613.spec.js` n°165–172 + non-régression complète.

## 1. Correctifs obligatoires C01–C04 (contre-audit indépendant)

### C01 — Isolation des anciens paramètres SMART (`ctx` jamais hérité)
- `params610()` force `ctx=''` sauf si la partition courante (dossier × perspective) le contient explicitement : **aucun héritage automatique** du texte libre legacy (`__defaut` ou ancien format plat), y compris pour une autre perspective ou un autre dossier.
- Les anciens contenus restent **récupérables par réaffectation manuelle explicite** : `ctxLegacy613()` + sélecteur « Réaffecter un ancien contexte » dans l'UI (le choix recopie la valeur dans le champ contexte de la partition courante et la persiste là).
- Test : n°165 (e2e-613) + n°146 mis à jour (e2e-611-audit).

### C02 — Confidentialité du contexte IA (minimisation structurelle renforcée)
- `masquerLignesSensibles600()` v2 : **ligne sensible = exclue ENTIÈRE** ; de plus, si un libellé sensible reste suivi d'une valeur (« Diagnostic : X »), la paire libellé+valeur est remplacée par `[exclu]` ; si un mot-clé sensible survit (doute) → ligne exclue. **La valeur ne survit plus après le libellé.**
- Exclusion dans **tous les modes, y compris l'IA locale** (médical/handicap/famille/identifiant ne doivent pas influencer les objectifs, même hors ligne) ; identifiants (e-mails/tél/NNI/matricules) masqués **uniquement en ligne** (en local rien ne quitte l'appareil).
- **Alias neutres** pour les noms de fichiers côté IA (`aliasDoc613` : alias saisi ou « Document DOCn ») dans `contexteDetail600`.
- **Aperçu facultatif de l'envoi** (`apercuEnvoi610()` + bouton « 👁 Aperçu de l'envoi » + `<pre id="gen-apercu610">`) : contenu réellement transmis (minimisé + alias + filet de sécurité `minimiserInline600`), **sans aucun envoi**, avec compteurs d'exclusion.
- Le filtrage imparfait n'est jamais présenté comme une anonymisation garantie (PRIVACY.md §9/§10, avertissements visibles conservés).
- Tests : n°166 (e2e-613), n°144–145 mis à jour (e2e-611-audit).

### C03 — Migration GPEC legacy non destructive (sécurisation définitive, contre-expertise PR #95)
- `compMigrerLegacy611()` : réf + évaluations + **archive** écrites **puis relues et vérifiées** (archive relue à l'identique + parsée + comparée) ; **l'original `assitrh_autoeval501` n'est supprimé qu'après validation complète** — un échec d'archivage après réussite des autres écritures laisse l'original intact (test n°173 : `setItem` en erreur sur la clé archive → `false`, legacy conservée, retry → archive vérifiée, 0 doublon).
- Intégrité réelle des valeurs relues (requis/auto exactement égaux, clampés 0–4), évaluations existantes et métadonnées préservées (anti-doublon), migration réversible et réexécutable.
- Test : n°173 (e2e-613) + n°167 + n°154 (toujours verts).

### C04 — Fiabilité documentaire des propositions SMART (vérification contextualisée, contre-expertise PR #95)
- `compMigrerLegacy611()` réécrite : écriture (`compSave611`/`refSave611` retournent le booléen réel de `writeLocal410`) → **relecture + contrôle d'intégrité** (chaque compétence legacy présente avec `statutValidation='a_valider'`) → **puis seulement** archivage réversible dans `eap_competences611_archive` et suppression de la clé legacy. En cas d'échec : **rien n'est supprimé**, message explicite.
- Réexécutable sans doublon ni écrasement (anti-doublon sur id ; les annotations existantes sont conservées). Intérêts métiers conservés. Jamais d'auto-attachement à un autre salarié (bouton manuel uniquement).
- Test : n°167 (e2e-613) + n°154 (e2e-611, inchangé, toujours vert).

### C04 — Fiabilité des citations (contrôle des valeurs)
- `extraitDetail600()` v2 : ratio de mots significatifs ≥ 60 % **+ contrôle des nombres/unités/dates/pourcentages** (`_nums600`) : toute valeur numérique de l'extrait doit exister dans la source, sinon **rejet** (« 90 % » cité pour une source à « 10 % » = rejet, aucune validation silencieuse d'une contradiction). Distinction `exacte` / `reformulee` / `non_verifiable` ; `validateProposition610` signale les valeurs absentes.
- `_nums600` : unité reconnue seulement collée au nombre ou symbole espacé (`%`, `€`…) ; ponctuation de fin de mot retirée (« 98 %, » → « 98 % »).
- **`extraitDetail600` v2 (contextualisée)** : au-delà du ratio de mots ≥ 60 %, chaque valeur numérique de l'extrait (nombre, **signe**, décimale, **unité espacée ou collée**, date) doit exister dans la source **avec un contexte compatible** (mot de contenu adjacent identique) — « délais de 90 % » citée pour « délais de 10 %, satisfaction 90 % » = **rejet** (`contexteKO`), « 10 jours » vs « 10 h » = rejet, date/décimale/signe différents = rejet. Doute → `non_verifiable`. Citation **exacte** = passage réellement présent après normalisation typographique, distinguée de la **reformulation**.
- **`validateProposition610`** : justification sans extrait/vide → rejetée ; doc inexistant, non sélectionné ou inaccessible → rejeté ; proposition rejetée si **aucune preuve documentaire valide** ne subsiste. Références limitées aux documents **sélectionnés/transmis** (`pick()`). `valeurInitiale` non retrouvée dans les documents transmis → avertissement « résultat historique NON documenté, à confirmer (jamais inventé) ». **0 appel IA** pour ces contrôles (n°177).
- Tests : n°168, n°173–177 (e2e-613), n°150–151 (e2e-611-audit), n°140 (e2e-610) — tous verts.

## 2. Audit UX + simplification (§3–§5 de la demande)

Voir `docs/audit-ux-v613.md` (état des lieux + mesures AVANT/APRÈS : onglet Entretien 22→12 contrôles −45 %, bloc générateur 15→5 −67 %, réglages 21→15 −29 %, libellés versionnés 3→0) et `docs/UX_PRINCIPLES.md` (charte permanente + contrôle recette obligatoire).
- Un seul espace « 🧩 Mes compétences » (onglet « 🚀 Mon évolution »), visible par défaut ; référentiel/campagnes/imports en repli « avancé ».
- Générateur : exercice + précision libre + 1 bouton principal ; « Personnaliser mes objectifs » replié ; « Régénérer » uniquement si des propositions existent (n°171 : 0 appel IA à la navigation).
- Onglets/libellés orientés utilisateur (« Mes documents », « Préparer mon entretien », « Mon évolution » ; manager : « Ses documents », « Préparer son entretien », « Son évolution »), plus de versions internes visibles (n°169).
- Titre de section fournisseur dynamique aussi en mode local (« IA locale dans le navigateur ») — corrige le résidu « Google » signalé en capture.
- Mobile 390 px : 0 débordement horizontal sur les 5 onglets + clavier (n°170) ; CSS `@media (max-width:480px)` renforcé.
- Réglages techniques IA (modèle local, hors ligne, diagnostic) regroupés dans un `<details>` ; avertissements confidentialité toujours visibles.

## 3. Recette

- `node tests/check-html.js` → **ALL CHECKS PASSED**.
- `tests/e2e-613.spec.js` → **13/13** (n°165–177, dont C03 renforcé n°173 et C04 contextuel n°174–177).
- Suite complète (tous les specs) → voir CI de la PR (cible : 100 % verte ; run local : 116/117 sur le sous-ensemble impacté puis campagne complète).
- Non-régression v6.0.0/6.1.0/6.1.1/6.1.2 : e2e-600/610/611/611-audit/612/595/596/580/570/593/e2e.spec.js retouchés uniquement sur les libellés/versions attendus (onglets, APP_VERSION) — tous verts.
- check-html + harness routeur OK ; 0 IA à la navigation (n°171) ; hors ligne strict inchangé (n°138 e2e-610) ; wipe inchangé (e2e-593).

## 4. Limites restantes (synthèse honnête)

- Le masquage/minimisation n'est **pas une anonymisation garantie** (noms et texte libre visibles en ligne) — documenté, aperçu de l'envoi disponible.
- WebGPU/IA locale jamais testée sur GPU réel en CI (pas de runner GPU) — inchangé.
- Clavier : onglets/boutons natifs OK ; palette Ctrl+K partiellement pilotable — suivi v6.2.0.
- L'atelier interactif SMART v6.2.0 n'est **pas** anticipé (hors périmètre v6.1.3).
- Les captures « avant » v6.1.2 sont reproductibles via `git show` + mesure statique (méthode §4 de l'audit).

## 5. Fichiers livrés

- `AssistRH-v6_1_3.html` (renommé depuis v6_1_2 ; C01–C04 + UX + CSS mobile + libellés dynamiques).
- `tests/e2e-613.spec.js` (n°165–172) ; mises à jour ciblées e2e.spec.js / e2e-610 / e2e-611 / e2e-611-audit / e2e-612.
- `index.html`, `README.md`, `docs/flyer-a4-recto-verso.html` + `.pdf` régénéré (v6.1.3).
- `docs/UX_PRINCIPLES.md` (charte permanente), `docs/audit-ux-v613.md`, `docs/rapport-v613.md` (ce fichier), `docs/ordre-integration-pr.md` (ordre + branche), `PRIVACY.md` §10.
- data-map : rescan `tools/inventory-data.py --update --docs` (appVersion/appFile v6.1.3).
