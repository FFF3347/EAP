# Assist'RH v6.5.1 — rapport de correction & recette

**Branche** : `vibe/fiabilisation-bilan-651-04aa88` (base `main` @ `f1fbf49` = v6.5.0 en ligne) · **PR** : brouillon, aucun merge sans « GO PROD ».
**Fichier** : `AssistRH-v6_5_1.html` (`APP_VERSION='6.5.1'`). **Tests** : `tests/e2e-651.spec.js` n°235–243 (9/9) + suite complète.
Toutes les données de test sont **fictives** ; 0 appel IA pour le bilan, les restitutions et la persistance des orientations.

## 1. Confidentialité (contre-audit v6.5.0)

| Anomalie | Correctif | Test |
|---|---|---|
| `faitsDossier650()` parcourait tous les documents, même non sélectionnés | Le socle de faits utilise désormais `pick()` (sélection documentaire stricte : filtre années + empreintes) ; `restitutionHtml650` idem pour la liste des documents | n°236, n°240 |
| Passages exportés non protégés au-delà des identifiants | `_texteSur650()` applique les protections existantes à **tout** texte restitué/exporté : lignes sensibles exclues entières, valeurs sensibles → `[exclu]`, NNI/email/tél → `[NNI]`/`[identifiant]` — **dans tous les modes, y compris local** ; appliqué aussi dans `planExportHtml630` (export plan) et à l'extraction des faits (`extraireFaitsDoc650` masque le texte avant segmentation) | n°236 (`_texteSur650` direct), n°240 (3 niveaux, commentaire de mesure sensible → `[ligne exclue…]`, aucun NNI/email/médical en clair) |
| Restitutions avec données sensibles fictives | 3 niveaux générés depuis un dossier fictif contenant NNI + ligne médicale + email : aucun en clair, marqueurs de protection présents | n°240 + PDF de recette `docs/captures-v651/` |

## 2. Fiabilité du bilan

| Anomalie | Correctif | Test |
|---|---|---|
| Statut global = `Math.max` des avancements (1 atteint + 1 non atteint = « atteint ») | Agrégation explicite : « atteint » seulement si **tous** les indicateurs évaluables sont ≥ 100 % ; sinon partiel / non atteint / non évaluable | n°238 (multi-indicateurs : [100, 0] → `partiellement_atteint`) |
| Dates de clôture ignorées | `clotureExercice650(ex)` (param facultatif `cloture` AAAA-MM-JJ ou JJ/MM/AAAA, défaut 31/12/exercice, champ facultatif replié dans le panneau bilan) ; `derniereMesure640`/`progression640` prennent un 3ᵉ argument `avant` ; le bilan exclut les mesures post-clôture et les compte (`postCloture`), historique intact | n°239 (mesure post-clôture exclue, `postCloture=1`, statut `non_evaluable` quand plus rien dans le périmètre) |
| Cible plage 90-95 % déclarée atteinte avec une mesure de 100 % | Plage **impérative** : atteinte = DANS la plage ; dépassement = `horsPlage:true`, taux 0, « non atteinte » (hausse et baisse) | n°222 (rejoué) : 92 → 100, 93 → 100, 85 → 0, **100 → 0 + horsPlage** ; n°238 (bilan : hors plage → `non_atteint`) |
| Historique / constats qualitatifs | Conservés : mesures jamais écrasées, constats qualitatifs restitués (`mesuresQual`), corrections traçables | n°239 (historique = 2 mesures conservées), n°230 (rejoué) |

## 3. Fiabilité documentaire

- `contradictions650()` compare désormais uniquement des valeurs de **même nature et même unité** (`_nature650` : date / pourcentage / montant / nombre+unité / texte ; `_normVal650` : dates → ISO, `90 %` = `90`, virgule → point). Dates, montants, pourcentages et événements distincts ne produisent plus de fausses contradictions. n°237 (+ n°229 rejoué avec valeurs normalisées).
- Le socle de faits (`faitsDossier650`) est réutilisé par le bilan, la liste « À clarifier » et les 3 niveaux de restitution — toujours sans second modèle parallèle ni appel IA. Sources, incertitudes et distinction faits/propositions préservées (`provenance` extrait / saisie / proposition).

## 4. Qualité réelle des trois rapports

- **Niveau 2 (synthétique)** : la « synthèse du parcours » est une **vraie synthèse** (`_syntheseParcours650`) : nb de documents par année/type, progression indiciaire GF/NR (sources à vérifier), primes, résultats collectifs non individualisés, réalisations — plus de simple liste de fichiers. n°241.
- **Niveau 3 (complet)** : conserve les **chapitres analytiques existants** (`_chapitresRapport650` réutilise `reportEntries`, éléments interactifs retirés du PDF, note explicite si aucune analyse) **en complément du plan annuel, du bilan et du socle de faits**. n°242.
- **Pagination** : plus aucun saut de page forcé (`.page` sans effet, `page-break-after:always` supprimé du CSS d'impression) → plus de pages quasi vides. n°241 (`sautForce=false`) ; test v6.5.0 n°232 rejoué OK.
- **3 PDF de recette** produits depuis un dossier fictif représentatif (8 documents, 4 objectifs confirmés, mesures diverses) : `docs/captures-v651/exemple-restitution-niveau{1,2,3}-v651.pdf` (+ HTML) — **1 p. / 2 p. / 4 p.**, aucune donnée sensible en clair, 0 appel IA.

## 5. Préparation du prochain EAP

- La validation d'une orientation (case « Préparer le prochain EAP ») est désormais **enregistrée** (`p.orientation650 = {orientation, validee, date, validePar:'humain', exerciceSource}`), réaffichée cochée, listée dans l'atelier (`#gen-orient650`) et recopiable **manuellement** dans la précision libre (`#gen-orient-reuse650`). n°243 (0 appel IA). La devise exacte « Le passé est utile pour éclairer l’avenir » est conservée (n°235, n°241).

## 6. Ergonomie & recette

- Aucun nouvel onglet (5 onglets inchangés, n°235), aucun nouveau paramétrage obligatoire (clôture facultative et repliée), hors ligne et isolation dossier × perspective × exercice préservées (n°234 rejoué).
- `node tests/check-html.js` : **ALL CHECKS PASSED**. Suite E2E complète : **272 passés / 2 échecs** = uniquement `e2e-datamap` (data-map pas encore rescannée) et `e2e-docs` (README) — corrigés ensuite (`inventory --update/--docs`, README v6.5.1) puis re-joués au vert avec les specs 640/650/651 (voir CI de la PR).
- Data-map : rescan auto v6.5.1 (`--check` OK) ; aucun nouveau stockage (les orientations vivent dans `eap_objectifs600`, la clôture dans `eap_gen610`).
- Flyer PDF régénéré (511 Ko) ; README (badge, liens, roadmap, changelog, version en ligne v6.5.0) ; feuille de route v6/v7 (ligne 6.5.1) ; `docs/ordre-integration-pr.md` (état post-GO PROD + ligne 13).

## Limites restantes

- Niveau 3 : si aucune analyse n'a été lancée, une note explicite invite à lancer « Tout analyser » (les chapitres sont alors embarqués tels quels, 0 appel IA à l'export).
- La clôture par défaut est le 31/12 de l'exercice cible ; une clôture RH réelle différente se renseigne dans les options repliées du bilan (facultatif).
- Les mesures post-clôture restent visibles dans l'historique du suivi mais sont exclues du bilan de l'exercice.

## 7. Correctifs contre-audit (2e passe, tests n°247–249)

- **Confidentialité HTML** : `_htmlSur650()` protège désormais le **bloc sémantique entier** (p/li/div/tr/td/h1-h6/…) quand un libellé sensible y est détecté — y compris quand la valeur est dans un **autre nœud** (`<b>Diagnostic</b> : X`) — en franchissant les balises inline (balises conservées, lisibilité préservée) ; identifiants masqués ; **replis supprimés** : `_texteSur650`, `_passageSur650`, `extraireFaitsDoc650` renvoient `[protection indisponible — contenu masqué]` en cas d'échec, **jamais de brut** ; `faitsDossier650()` ne repli pas sur les documents non sélectionnés en cas d'erreur (liste vide). n°247.
- **Bilan** : chaque indicateur a un **état explicite** (`atteint` / `non_atteint` / `constate` / `a_evaluer` / `a_confirmer`) ; un **constat qualitatif n'est jamais interprété comme une réussite** (seule une négation explicite « pas réalisé / non atteint / pas encore… » compte comme non atteint) ; 100 % + constat « pas réalisé » → **partiellement atteint**, jamais « atteint » ; réf non confirmée → aucun calcul. n°248. Non-régression 3 restitutions + bilan UI : n°249.
