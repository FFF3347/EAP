# 4️⃣ Feuille de route V6/V7 actualisée et priorisée

Confrontation de **l'hypothèse de travail du propriétaire** (message `312ce3d6-…`) avec la **feuille de route réelle du dépôt** (README, branche v6.1.0) et le travail déjà effectué (PR #89 v6.0.0, PR #90 v6.1.0 — toutes deux en brouillon, non mergées).

Légende : **[FAIT]** vérifié · **[PROPOSITION]** · **[À VALIDER]**.

## État réel constaté [FAIT]

- `main` = v5.9.6 (`0ec3f02`, PR #88 mergée). PR #89 (v6.0.0, socle SMART) et PR #90 (v6.1.0, générateur) : **brouillons, CI verte, non mergées**. Aucun merge sans « GO PROD ».
- La demande v6.0.0 actait explicitement : « Ne pas anticiper le générateur intelligent, l'atelier interactif ou le tableau de bord annuel. » ; la demande v6.1.0 : « Ne pas anticiper l'atelier interactif complet, le tableau de bord annuel ou le bilan de fin d'année. » → l'hypothèse V6/V7 respecte ces arbitrages.
- Roadmap README réelle à ce jour : v6.1.0 en cours, v6.0.0 en revue, puis v5.9.6 et antérieures livrées. **Aucun calendrier chiffré n'est acté** dans le dépôt.

## Hypothèse du propriétaire vs proposition ajustée

| Version | Hypothèse propriétaire | Proposition ajustée | Justification (valeur métier / dépendances / impact technique) |
|---|---|---|---|
| 6.0.0 | Socle de données SMART | ✅ **inchangé — en revue (PR #89)** | Livré ; ne pas toucher [FAIT] |
| 6.1.0 | Générateur intelligent d'objectifs | ✅ **inchangé — en finalisation (PR #90)** | Ne pas interrompre [FAIT = priorité absolue de la demande] |
| 6.1.1 | Enrichissement GPEC + bibliothèque 10+10 | ✅ conservé, **avec garde-fou** : référentiel 10+10 d'APA_Cockpit est privé/non validé → prévoir un **référentiel interne éditable** comme socle, enrichi quand la validation arrivera | Dépendance externe [À VALIDER] ; évite de bloquer la version sur une validation tierce. Ne jamais présenter le 10+10 comme officiel [FAIT = règle]. Ne pas dupliquer D33 : enrichir l'existant [PROPOSITION] |
| 6.2.0 | Atelier interactif SMART | ✅ conservé — **livré** — v6.1.3 PR #95 (`7772f64`), v6.2.0 PR #96 (`208a23c`), v6.2.1 PR #97 (`3808f25`) mergées dans `main` | Dépend du socle v6.0.0 + générateur v6.1.0 (édition des propositions conservées) ; l'ordre 6.1.0 → 6.2.0 est acté par la demande v6.1.0 [FAIT] ; v6.2.0 ajoute les 3 temps, l'édition simple + brouillon, la restauration, la confirmation manuelle, le repère local et le SMART actionnable — **simplicité UX inscrite comme critère permanent d'acceptation** (`docs/UX_PRINCIPLES.md`) |
| 6.3.0 | Plan annuel et exports | ✅ conservé — **en développement** (v6.3.0, branche `vibe/plan-annuel-630-04aa88`, PR #98 brouillon depuis `main` @ `3808f25`) : plan annuel auto depuis les objectifs confirmés + `devMoyens` + export A4/PDF, structure prête v6.4/v6.5/v6.6 | S'appuie sur l'atelier (6.2.0) ; exports A4/PDF existants à étendre, jamais de données SMART dans le coffre (règle v6.0.0 [FAIT]) |
| 6.4.0 | Tableau de bord de suivi | ✅ conservé — **en développement** (v6.4.0, branche `vibe/suivi-annuel-640-04aa88`, PR #99 brouillon, basée sur #98 corrigée) : suivi annuel du plan (mesures historisées `p.suivi`, correction traçable, avancement local jamais noté comme performance, 0 appel IA) **+ retour utilisateur 18/12 (doc 10) : exercice évalué/entretien/versement/cible distingué partout (prio 3), cohérence UI↔PDF des objectifs SMART (prio 6), pagination PDF propre sans indications interactives (prio 9)** | Nécessite résultats saisis au fil de l'eau (6.3.0) ; 0 appel IA à la navigation (règle v6.0.0 [FAIT]) |
| 6.5.0 | Bilan de fin d'année | ✅ conservé — **livré** (PR #101, squash `f1fbf49`, en ligne) **+ socle commun de faits documentés** (prio 1), **contrôle local des contradictions entre chapitres** (prio 2), **collectif vs individuel** (prio 4), **anti-répétition** (prio 5), **3 niveaux de restitution** A4/synthétique/détaillé (prio 7) — voir doc 10 | Ferme la boucle 6.0.0→6.4.0 (analyse historique existante, D64) ; restitution sur le socle commun, 0 appel IA (prio 8) |
| 6.5.1 | Fiabilisation bilan & restitutions (contre-audit v6.5.0) | ✅ **en développement** (branche `vibe/fiabilisation-bilan-651-04aa88`, **PR #102** brouillon depuis `main` @ `f1fbf49`, + contre-audit Phase 1 : confidentialité totale des exports, bilan multi-indicateurs strict, cohérence des restitutions) : sélection documentaire stricte + protections sur tous les passages exportés, statut bilan sans `Math.max`, clôture d'exercice, plages impératives, contradictions même nature/unité uniquement, synthèse réelle (niveau 2) et 10 chapitres (niveau 3), aucun saut de page forcé, orientations validées persistées et réutilisables dans l'atelier | Corrige les anomalies du contre-audit sans rien casser (suite 272/272 hors data-map/README, puis re-jouée) ; 0 appel IA ; tests n°235-243 + 3 PDF de recette `docs/captures-v651/` |
| 6.6.0 | Bibliothèques métiers (APA, QF, Agences Interventions) | ✅ **socle technique développé** (branche `vibe/bibliotheques-metiers-660-04aa88`, PR brouillon **dépendant de #102**) : 3 familles, ressources versionnées (id stable, provenance, statut de validation, conditions de réutilisation), exemples **fictifs** intégrés, import local JSON validé sans réseau ; **les contenus réels des sources externes restent bloqués tant que licences/validations non obtenues** (CapsulesQFPourTous & CartoBasOP sans LICENSE ; APA_Cockpit/CartoBase/Temp-Perso privés) [FAIT 01] — aucun contenu privé/non autorisé importé | La logique (validation, import, détection locale 0 IA, bloc prompt minimisé sur sélection explicite) avance indépendamment des autorisations ; réutilise le référentiel GPEC D33 (pas de second référentiel) |
| 6.7.0 | Parcours personnalisés de professionnalisation | ✅ **socle livré** (branche `vibe/parcours-pro-670-04aa88`, PR brouillon **dépendant de #103**) : moteur local déterministe 0 appel IA dans l’onglet « Mon évolution » (points forts / pistes max 3 / actions), justifications factuelles (GPEC + bilan + biblio validées + aspirations), retenir/écarter persistés, intégration 1 clic au plan/devMoyens, IA uniquement sur clic explicite (1 appel minimisé, whitelist de types) ; mobilité jamais imposée, rien d’inventé | Profils Temp-Perso toujours [À VALIDER] — le socle avance indépendamment des autorisations |
| 6.8.0 | Audit global et stabilisation | ✅ conservé | Avant toute montée en version majeure ; rejouer la suite E2E complète + audit data-map (pattern v6.1.0 : 40 correctifs) |
| 7.0.0 | Vision carrière étendue + passerelle retraite IEG **facultative** | ✅ conservé, **opt-in isolé** : module séparé (`eap_ieg_*`), jamais de fusion d'apps, jamais de données IEG dans le coffre EAP ni envoyées à l'IA avec le dossier ; « seule la CNIEG fait foi » affiché ; CC BY-NC 4.0 → usage interne à arbitrer [À VALIDER] | Respecte l'autonomie d'Assist'RH [FAIT = principe acté] ; passerelle = réutilisation de **logique** (extracteurs C01/CRI/CET, pattern provenance/confiance, projection NR), pas de dépendance réseau [PROPOSITION] |

## Retour utilisateur réel 2026-12-18 (v6.2.1, 33 documents) [FAIT = retour propriétaire]

Comparaison v6.1.3 → v6.2.1 : 22→29 pages, 9 439→15 841 mots, 6→14 lignes d'objectifs analysées (richesse et traçabilité en hausse [FAIT]), mais répétitions et incohérences entre chapitres. **Principe directeur permanent acté** : *plus Assist'RH exploite de données, plus sa restitution doit être simple* — détail et intégration des 9 priorités dans [10-retour-utilisateur-v621.md](10-retour-utilisateur-v621.md) : socle commun de faits (6.5.0), contrôle des contradictions (6.5.0), 4 exercices/années distincts (6.4.0+), collectif vs individuel (6.5.0), anti-répétition (6.5.0), cohérence UI↔PDF SMART (6.4.0), 3 niveaux de restitution (6.5.0), 0 appel IA pour restituer (règle permanente), pagination PDF propre (6.4.0). **Sans remettre en cause les développements en cours** (PR #98/#99).

## Ordre retenu [PROPOSITION]

**6.0.0 → 6.1.0 (en cours) → 6.1.1 → 6.2.0 → 6.3.0 → 6.4.0 → 6.5.0 → 6.6.0 → 6.7.0 → 6.8.0 → 7.0.0** — identique à l'hypothèse, aucune réorganisation majeure proposée. Seuls ajustements : (a) garde-fou licence/validation sur 6.1.1 et 6.6.0, (b) 6.6.0 peut démarrer en « logique seule » (quick wins 07) avant les contenus externes, (c) 7.0.0 en module isolé opt-in.

Toute modification ultérieure de cet ordre devra être justifiée par valeur métier, dépendances et impact technique — et par un « GO » explicite du propriétaire (aucun merge/déploiement sans GO PROD [FAIT = règle permanente]).

## Jalons de validation entre versions [PROPOSITION]

| Jalon | Critère de sortie |
|---|---|
| 6.1.0 → merge | PR #90 verte + GO PROD ; 0 régression (suite E2E complète) |
| 6.1.1 | Référentiel GPEC interne éditable opérationnel ; si 10+10 validé entre-temps, import avec `statutValidation` affiché [À VALIDER] |
| 6.2.0 | Atelier d'édition non destructif (conservations v6.1.0 préservées) |
| 6.6.0 | Licence/autorisation écrite pour chaque source externe [À VALIDER] ; statuts V01–V12 affichés ; quiz ≠ habilitation affiché |
| 7.0.0 | Arbitrage juridique CC BY-NC (usage interne) [À VALIDER] ; module désactivé par défaut ; test « aucune donnée IEG dans le coffre/dossier EAP » |
