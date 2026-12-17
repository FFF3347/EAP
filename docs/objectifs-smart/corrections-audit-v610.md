# Tableau des corrections d'audit v6.0.0 → v6.1.0

Chaque point de l'audit v6.0.0 est traité dans le code (`AssistRH-v6_1_0.html`) et couvert par un test E2E (`tests/e2e-610.spec.js`).

| # | Point d'audit | Correction v6.1.0 | Où | Test |
|---|---|---|---|---|
| C1 | Troncature silencieuse à 6 000 car./document | Fin de la troncature silencieuse : `extraitCible600()` = texte intégral ≤ 30 000 car., sinon **fenêtres mots-clés (objectifs/résultats/appréciations/engagements/missions…) + tête 4 000 + FIN 2 000 toujours incluse** (les objectifs sont souvent en fin de document) ; budget total 120 000 car. avec liste explicite | `contexteDetail600`, `CONTEXTE_MAX_DOC600`, `CONTEXTE_MAX_TOTAL600`, `MOTS_OBJETIFS600` | n°133 |
| C2 | Réutiliser relevés/index existants | Contexte construit depuis `pick()` (documents déjà parsés, 0 re-parse) + historique structuré v6.0.0 déjà indexé (objectifs + analyse) injecté dans le prompt | `promptPropositions610` | n°135, n°142 |
| C3 | Sections contenant objectifs/résultats/appréciations/engagements | Fenêtres centrées sur les mots-clés (C1) | `extraitCible600` | n°133 |
| C4 | Extraction ciblée des passages manquants | Si budget dépassé : documents restants listés dans `nonAnalyses` (jamais ignorés silencieusement) | `contexteDetail600` | n°133 |
| C5 | Objectifs en fin de document | `… + text.slice(-2000)` systématique quand tronqué | `extraitCible600` | n°133 |
| C6 | Documents/passages non analysés indiqués | `nonAnalyses[]` stocké dans chaque `extraction`/`generation` et affiché (métriques) | `contexteDetail600`, rapport IA | n°133, n°135 |
| C7 | Limites de contexte + réponses tronquées | Budget explicite (C1) + parsing JSON tolérant (fence ```json, extraction {…}) + rejet propre si illisible (**rien d'écrasé**) | `extraireObjectifs600`, `genererPropositions610` | n°137 |
| C8 | Document cité existe réellement | `verifierSources600` : `docsInexistants` + `objectifsSourcesCassees600` ; `fiabilite` → `a_verifier` | `verifierSources600` | n°134 |
| C9 | Extrait cité conforme au contenu source | `verifierSources600` compare l'extrait normalisé au texte du doc (`sourcesInverifiables`) | `verifierSources600` | n°134 |
| C10 | Provenance valeurs initiales/cibles/résultats | Prompt : `sources:[{doc,extrait}]` obligatoires ; validation : `validateObjectif600` (resultat requis si statut de résultat) | prompt + `validateObjectif600` | n°125 (v6.0.0), n°134 |
| C11 | Non justifié → rejeté ou « à vérifier » | Validation locale `validateProposition610` (citation de doc inexistant = rejet) ; `aConfirmer[]` pour l'incertain ; `fiabilite=a_verifier` | `validateProposition610` | n°135, n°134 |
| C12 | Contradictions non supprimées silencieusement | `analyseHistorique600().contradictions` conservées et affichées ; `fiabilite=a_verifier`, jamais de résolution auto | `analyseHistorique600`, `verifierSources600` | n°134 |
| C13 | Absente ≠ non extractible | `missing[]` (absente) vs `nonAnalyses` (non transmise à l'IA) — deux notions distinctes | schéma v1.1.0 | n°133 |
| C14 | Figiger signature/perspective/fournisseur/modèle/RPC au lancement | `snapshot={sig,role,rpc,provider,model,at}` capturé avant l'appel, stocké dans le rapport | `extraireObjectifs600`, `genererPropositions610` | n°136 |
| C15 | Jamais enregistrer dans un autre dossier | Sauvegarde sous `snapshot.sig` (param `sig` explicite de `objSave600`) ; si le dossier a changé pendant l'appel → avertissement « partition d'origine » | `objSave600(data,role,sig)` | n°136 |
| C16 | Double lancement | `window.__busy600` (anti double clic extraction/génération) | module 600/610 | n°135 |
| C17 | Interruptions / changements de contexte | `AbortError` → message « interrompu, précédentes conservées », rien d'écrasé ; changement de perspective → snapshot `role` | catch AbortError | n°136, n°137 |
| C18 | RPC dans la validité du cache | `parametres.rpc` stocké ; `alerteParametres600()` alerte si RPC changé ; `paramsHash` inclut rpc | `paramsHash`, `alerteParametres600` | n°132 |
| C19 | Historique valide jamais remplacé par extraction partielle/vide/invalide | `fusionObjectifs600` non destructive (complète les vides, ajoute les nouveaux ids, n'écrase rien) + si 0 valide et historique existant → note « CONSERVÉ » | `fusionObjectifs600` | n°137 |
| C20 | Mise à jour versionnée | `schemaVersion` 1.0.0 → 1.1.0 + `migrerData600` (champs ajoutés en défaut, rien supprimé) | `migrerData600`, `schema-v1.1.0.json` | n°132, n°140 |
| C21 | Propositions éditées/validées préservées | Régénération = AJOUT (`concat`), jamais d'écrasement ; `conservee`/`ecartee`/`editee`/`convenue`/`validee_manuellement` intacts | `genererPropositions610` | n°135 |
| C22 | Effacement individuel + global | `supprimerObjectif600`/`supprimerProposition600` (journal `suppressions`) ; global = « Tout effacer » purge `eap_objectifs600` + `eap_gen610` | module 600, `known[]` | n°139 |
| C23 | Compatibilité coffre + mode discret | Le coffre n'exporte que docs+settings+history (vérifié par test : payload capturé, aucune clé `eap_*` SMART) ; mode discret inchangé (les objectifs ne sont pas exportés) | test n°139 | n°139 |
| C24 | Erreurs de stockage | `objSave600` try/catch + `window.__errStockage600` + toast + message de statut | `objSave600` | n°137 (chemin) |
| C25 | S : précision réelle (pas longueur) | `VERBES600` (verbe d'action) + périmètre/résultat (indicateur ou cible) requis | `smartCritere600` | n°141 |
| C26 | M : quantitatif, jalon ou qualitatif vérifiable | `hasMesure` accepte cible, jalon, ou qualitatif avec définition | `smartCritere600` | n°141 |
| C27 | A/R restent « à confirmer » | `etat:'inconnu'` forcé | `smartCritere600` | n°126, n°135 |
| C28 | T exige échéance/jalon (année seule insuffisante) | `hasTemporel` = `echeance` ou jalon avec repère temporel ; sinon `ko` | `smartCritere600` | n°141 |
| C29 | Diagnostic SMART = formulation, jamais performance | Commentaire + libellé UI (« formulation uniquement, jamais performance ») | `smartCritere600`, `rendrePropositions610` | n°141 |
| C30 | Local autorisé en hors ligne strict | Garde modifiée : strict bloque l'IA **en ligne** ; `prov==='local'` + modèle chargé = autorisé ; aucun basculement auto cloud | `extraireObjectifs600`, `genererPropositions610` | n°138 |
| C31 | 1 appel IA pour toutes les propositions | job `propositions610`, réponse JSON unique, validation locale, pas d'appel par carte/critère | `genererPropositions610` | n°135 |
| C32 | 0 appel IA à la navigation/consultation | Cache `generations` par `paramsHash` ; réaffichage au boot sans appel ; test compteur | `genererPropositions610`, `initGen610` | n°135, n°142 |
| C33 | Paramètres sans appel IA | `paramsSave610` sur input/change uniquement | `initGen610` | n°135 |
| C34 | Métriques appels/contexte/délais | `appels`, `octetsContexte`, `octets`, `dureeMs` dans `generation` + affichage `#gen-metriques610` ; benchmark séparé mesures simulées vs réelles | rapport + `benchmark-v610.md` | n°135, n°143 |
| C35 | 4 stratégies, pas de répartition forcée | Prompt : stratégies au choix, « ne répartis pas artificiellement à parts égales », « jamais un objectif obsolète reconduit » | `promptPropositions610` | n°135 |
| C36 | Variantes d'ambition justifiées | `variantes[]` (3 niveaux) avec cible/justification/hypothèses/moyens/dépendances ; sinon « non justifiables » | `promptPropositions610`, carte | n°135 |
| C37 | « cible à définir » + méthode si pas de cible chiffrée | Prompt + affichage `à définir` | prompt, carte | n°135 |
| C38 | Qualitatifs = critères observables | Prompt règle 4 ; indicateur `qualitatif` avec `jalon` | prompt | n°135, n°141 |
| C39 | Salarié vs Manager | Libellés adaptés (`majLabelRole610`), prompt rôle différencié ; séparation store `employee`/`manager` | UI + prompt | n°142 |
| C40 | Cartes compactes + conserver/écarter, sans atelier v6.2 | `rendrePropositions610` : carte compacte (intitulé, indicateur, cible, échéance, justification, à confirmer) + `<details>` (sources/moyens/variantes/SMART) + boutons (0 appel IA) | `rendrePropositions610` | n°135 |

Hors périmètre v6.1.0 (volontairement) : atelier complet d'édition/validation (v6.2.0), tableau de bord annuel, bilan de fin d'année.
