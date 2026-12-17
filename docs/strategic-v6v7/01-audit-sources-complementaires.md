# 1️⃣ Audit des sources complémentaires (autres dépôts du propriétaire FFF3347)

Date d'audit : **2026-12-17** — branche `vibe/roadmap-v6v7-docs-04aa88` (référence app : v6.1.0, tête `2dc727c`).
Méthode : API GitHub (visibilité, licence, date de push) + clones superficiels des dépôts publics en lecture seule + inspection directe des fichiers cités. Les dépôts privés sont documentés **uniquement** à partir des éléments communiqués par le propriétaire dans sa demande — leur contenu n'a pas été consulté (inaccessible) et **ne doit rien publier sans validation** [À VALIDER].

Légende : **[FAIT]** vérifié · **[PROPOSITION]** recommandation · **[À VALIDER]** validation requise.

---

## A. `APA_Cockpit` — priorité très haute — **DÉPÔT PRIVÉ**

- **Visibilité** : 404 en accès public ET 404 via API authentifiée le 2026-12-17 → privé ou non accessible à l'app installée [FAIT]. **Aucun contenu n'est reproduit ni publié ici** [À VALIDER : autorisation du propriétaire requise avant toute référence publique au contenu].
- **Fichiers cités par le propriétaire** (à auditer sur place, par le propriétaire) : `shared/apa-gpec.js`, `shared/apa-data.js`, `projets/APA_CAPACITE.html`, `projets/Referentiels.html`, `projets/Moi_Aussi.html`, `docs/INDICATEURS.md`, `docs/ARCHITECTURE_DONNEES_v21.md`, `RECETTE_V3/`.
- **Éléments d'intérêt communiqués** [FAIT = listés par le propriétaire] : référentiel GPEC **10 compétences métier + 10 compétences transverses** ; historisation des campagnes et évaluations ; échelle de maîtrise ; référentiels métiers ; indicateurs de performance ; traçabilité (provenance + fraîcheur) ; gestion des irritants et actions d'amélioration continue.
- **Correspondance Assist'RH** : la fonctionnalité GPEC existe déjà dans Assist'RH (item **D33** de `docs/data-map/` — auto-évaluations GPEC) [FAIT]. **Ne pas créer de fonctionnalité redondante** : l'enjeu est l'enrichissement du référentiel et l'historisation, pas un nouvel outil [PROPOSITION].
- **Risques** : contenu privé (ne jamais publier sans validation) ; référentiel 10+10 **non officiel** tant qu'il n'est pas validé — ne jamais le présenter comme officiel et ne jamais inventer les compétences manquantes [À VALIDER : référents métier].
- **Conditions de réutilisation** : licence inconnue (dépôt privé) → **à valider** (licence + autorisation de réutilisation du code/logique dans EAP, dépôt public CC BY-NC-SA).

## B. `CapsulesQFPourTous` — priorité très haute — **public, SANS LICENSE**

- **Visibilité/licence** : public, poussé le 2026-12-16 ; **aucun fichier LICENSE** → droits de réutilisation non définis [FAIT] → **[À VALIDER]** : ajouter une licence ou obtenir une autorisation écrite avant toute reprise de contenu dans EAP (public).
- **Contenu audité** [FAIT] :
  - 24 capsules pédagogiques `QF_capsule1_…` à `QF_capsule24_…html` (qualité de fourniture électrique) ;
  - `docs/MATRICE_PEDAGOGIQUE.md` : table capsule → objectifs pédagogiques → activités → évaluation ; **simulateurs A–E** (chute de tension, ondes/THD, kW/kVA VE, durée×profondeur, effacement fenêtre) ; méga-quiz 21 questions + cas fil rouge (capsule 8) ; **bilan avancé 64 questions** (score par famille) dans `bilan-avance.html` ; **Diagnostic QF** (11 situations) dans `diagnostic.html` ;
  - `docs/REFERENTIEL_METIER.md` : règles avec valeur, unité, périmètre, source et **statut de validation** (« vérifié sur source officielle » / « à valider ») — ex. plage BT 207–253 V (NF EN 50160 + arrêté 24/12/2007), CTB < 1 s / CB 1 s–3 min / CL > 3 min, creux Ur 1–90 %, seuils CMA, barème indemnisation 2 €/3,5 € par kVA (délibération CRE 2025-78, TURPE 7) ;
  - `src/data/qf-referentiel.json` : `{projet, version: "2.2", dateVerification: "2026-12-13", regles: [18] (id, label, value, unit, scope, source{title, reference, url, effectiveDate, checkedDate}, validation{status, notes}), params: [14] (bt_plage 207–253 V, ctb_max_ms 1000, cb_max_ms 180000, creux_ur 1–90 %, indem tranches 5 h, plafond 40 tranches, barème 2/3,5 €/kVA, seuil 36 kVA…), sources_officielles: [20] (ex. Légifrance, Code de l'énergie art. D. 322-1 à D. 322-10)} — **format JSON versionné, idéalement réutilisable tel quel** [PROPOSITION] ;
  - `docs/VALIDATION_METIER.md` : **12 points V01–V12 explicitement « à valider »**, avec la règle « aucun point ne doit être présenté comme validé sans confirmation écrite » ; fiches de validation individuelles dans `docs/DOSSIER_VALIDATION_METIER.md` + `dossier-validation-metier.html` (réservé aux responsables) ;
  - `bilan-avance.html` / `diagnostic.html` contiennent des avertissements « habilitation » [FAIT] : **un résultat de quiz ne constitue ni une habilitation ni une validation automatique de compétence** — à conserver tel quel dans toute reprise.
- **Données** : disponibles = référentiel JSON + matrice pédagogique + 24 capsules + quiz/simulateurs ; exploitées dans Assist'RH = **aucune à ce jour** ; potentielles = bibliothèque de professionnalisation QF (voir livrables 04/06).
- **Doublons** : aucun avec EAP [FAIT — EAP n'a pas de contenu QF]. Correspondance schéma SMART v1.1.0 : les objectifs pédagogiques des capsules sont un bon candidat de mapping vers `propositions[].justification` et futures `ressources[]` (voir 05).
- **Risques confidentialité** : contenu public, mais V11 (logos/illustrations du support interne 03/2025) et V12 (données Linky, CNIL/DPO) sont des points **à valider** avant diffusion [FAIT]. Aucune donnée personnelle dans le dépôt (consigne de ne jamais y déposer de documents personnels) [FAIT].
- **Conditions de réutilisation** : **[À VALIDER]** licence manquante ; statuts de validation à conserver ; quiz ≠ habilitation à afficher.

## C. `MoulinetteRetraiteIEG` — priorité haute — **public, LICENSE CC BY-NC 4.0**

- **Visibilité/licence** : public ; `LICENSE` = **CC BY-NC 4.0** (API : NOASSERTION) [FAIT]. Réutilisation **non commerciale** avec attribution ; l'usage interne en entreprise reste à arbitrer juridiquement (caractère « NonCommercial ») [À VALIDER].
- **Contenu audité** [FAIT] :
  - App 100 % client-side, « **outil non officiel : seule la CNIEG fait foi** » ; rien n'est envoyé ni enregistré ; export A4/JSON **anonymisé** (sans nom ni n° de sécurité sociale) ;
  - import PDF **auto-typé** : fiche **C01** (une par contrat : AA, AB, AC…), relevé de carrière, **CRI** (extrait GTA), **CET**, **MDPH** (facultatif), OCR pour les scans ;
  - `data/modele-donnees.json` : schéma **`donnees-ieg/0.1`** — **chaque champ extrait porte `{valeur, provenance, confiance}`** (ex. `date_naissance = {valeur, provenance: "c01", confiance: "haute"}`) ; `personne.numero_secu = "NE_JAMAIS_STOCKER"` ; `_regles_de_confidentialite` : aucun envoi réseau, NNI/n° sécu masqués dès l'extraction et **jamais exportés** ; `controle.alertes_extraction`, `controle.valeurs_validees_par_utilisateur` ;
  - `data/rules.json` : schéma **`rules-ieg/0.1`**, avertissement « outil non officiel », **24 sources**, sections (age_legal, carriere_longue, services_actifs, handicap, parent, decote_surcote, cet_et_conges, veille…), périmètre **régime spécial IEG** (embauches avant le 2023-09-01), âges en mois, chaque règle avec source + `verifie: true/false` ;
  - courbe du **NR** (toutes les C01 enchaînées) avec **projection linéaire à 60/62/64 ans** ; simulateur de scénarios (service actif 100 %/50 %, handicap, trimestres enfants) ; contrôles de cohérence inter-documents ;
  - limites affichées : pas de calcul du montant de pension ni de la décote ; certaines règles « à confirmer » auprès de la CNIEG/RH [FAIT].
- **Correspondance Assist'RH** : la fiche **C01 est déjà importée** dans Assist'RH (auto-détection, ack obligatoire `ack-c01`, item D01) [FAIT] ; le **pattern provenance/confiance** est directement réutilisable pour renforcer les extractions SMART v6 (schéma v1.1.0) [PROPOSITION — voir 05] ; les extracteurs C01/CRI/CET sont mutualisables en **logique** (pas de dépendance réseau) [PROPOSITION].
- **Doublons** : aucun fonctionnel (pas de simulation retraite dans EAP) ; **ne pas fusionner les deux applications** [FAIT = exigence du propriétaire].
- **Risques confidentialité** : modèle exemplaire à suivre — **exclure impérativement les données médicales, de handicap (MDPH/RQTH) et de situation familiale** du générateur d'objectifs et de toute évaluation professionnelle [FAIT = exigence + bonne pratique du dépôt source]. Le bloc IEG futur doit rester dans un **store séparé**, jamais mélangé au dossier EAP, jamais exporté dans le coffre, jamais envoyé à l'IA avec le dossier [PROPOSITION].
- **Conditions de réutilisation** : CC BY-NC 4.0 (attribution, non commercial) → [À VALIDER] usage interne entreprise ; conserver l'avertissement « seule la CNIEG fait foi ».

## D. `Temp-Perso` — priorité haute — **DÉPÔT PRIVÉ**

- **Visibilité** : 404 public + 404 API [FAIT] → privé. Document à auditer : `Livret accueil & APA tour v4 déc 2026 - diapo 12 complétée.pptx`.
- **Éléments d'intérêt communiqués** [FAIT = listés par le propriétaire] : descriptions **génériques** des métiers d'opérateur, de programmateur et de programmateur sénior ; parcours d'immersion ; activités métier. Cible : fiches métiers, parcours de découverte/mobilité, bibliothèque de compétences, situations professionnelles types, modèles d'objectifs SMART adaptés aux emplois.
- **Règles** : **aucune donnée nominative ni information organisationnelle confidentielle** [FAIT = exigence du propriétaire] ; contenu privé → **[À VALIDER]** avant toute publication ou reprise dans EAP public.

## E. `CartoBasOP` et `CartoBase` — priorité complémentaire — CartoBasOP **public sans LICENSE**, CartoBase **privé**

- **CartoBasOP** [FAIT] : single-file `cartobasop-standalone.html` (~7,3 Mo), utilisable hors ligne ; cartographie/reventilation des **Bases Opérationnelles** par commune (code INSEE) ; chantiers et **incidents HTA géolocalisés** (rattachement par périmètre puis proximité < 2 km) ; étude automatique « Proposer » avec mode **limitrophe** ; **vallées/cols** (+20 min de pénalité, seuil 5 km, réglables) appliqués aussi aux temps **OSRM** ; onglet EFFECTIFS : ratios **« Ch./agent » et « Inc./agent » avant/après** (dégradé vert→orange dans l'export PDF) ; dossier PDF (histogrammes, tableaux avant/après par BO/AI, délais de route, cartes) ; **import auto-typé** (Chantiers / Bases Op. / Incidents / GeoJSON) ; « aucune donnée métier n'est embarquée ni committée ».
- **CartoBase** : privé (404 public + API) [FAIT] → **[À VALIDER]**, à rapprocher de CartoBasOP (version antérieure ?) — audit à faire par le propriétaire.
- **Indicateurs génériques réutilisables** [PROPOSITION] : charge d'activité, **ratios d'activité par agent**, évolution pluriannuelle, équilibre des ressources, **comparaison avant/après**, optimisation des déplacements — applicables dans Assist'RH sous forme de **logique de calcul** (ex. « avant/après par exercice » sur les indicateurs SMART), **sans transférer aucune donnée opérationnelle réelle** [FAIT = exigence].
- **Licence** : CartoBasOP sans LICENSE → **[À VALIDER]** avant reprise de code/contenu.

---

## Synthèse des conditions de réutilisation [À VALIDER]

| Source | Visibilité | Licence | Réutilisation dans EAP (public, CC BY-NC-SA) |
|---|---|---|---|
| CapsulesQFPourTous | public | **aucune** | ❌ bloquée tant que pas de licence/autorisation écrite |
| MoulinetteRetraiteIEG | public | CC BY-NC 4.0 | ⚠️ attribution + non commercial ; usage interne entreprise à arbitrer juridiquement |
| CartoBasOP | public | **aucune** | ❌ idem |
| APA_Cockpit / Temp-Perso / CartoBase | **privés** | inconnue | ❌ aucun contenu publiable sans validation du propriétaire |

**Règle d'or** [PROPOSITION] : tant qu'une source n'a pas de licence explicite autorisant la réutilisation, on ne reprend que la **logique/méthode** (patterns d'architecture), jamais le contenu — et on documente la source comme « à valider » (c'est le cas des items F10 du data-map).
