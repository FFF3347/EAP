# Charte UX permanente — Assist'RH

Adoptée en **v6.1.3** (contre-audit « stabilisation, fiabilisation et simplification UX »).
Cette charte s'applique à **toute version future** ; chaque PR doit comporter le contrôle
« charte UX » de la §3 dans ses conditions de recette.

## 1. Principe directeur

**Assist'RH doit devenir plus simple à utiliser à chaque version, même quand ses
fonctionnalités s'enrichissent.** Aucun ajout de complexité sans justification mesurable
(valeur utilisateur apportée vs complexité ajoutée, mesurée : voir `docs/audit-ux-v613.md`
pour la méthode et les chiffres de référence).

**Complément acté le 2026-12-18 (retour utilisateur réel v6.2.1, 33 documents — voir
`docs/strategic-v6v7/10-retour-utilisateur-v621.md`) : *plus Assist'RH exploite de données,
plus sa restitution doit être simple.* La richesse analytique (v6.2.1 : 22→29 pages,
6→14 objectifs analysés) est conservée, mais la restitution (rapport, exports, PDF) doit
devenir sensiblement plus rapide à lire : socle commun de faits, anti-répétition, 3 niveaux
de restitution, pagination propre — sans nouvel appel IA.

## 2. Principes permanents

1. **Simplicité par défaut** — l'interface par défaut montre l'essentiel ; la puissance
   fonctionnelle reste accessible **à la demande** (divulgation progressive, repliée
   dans des `<details>` nommés, jamais supprimée).
2. **Réduction de la charge cognitive** — une action principale clairement identifiable
   par étape (un bouton principal, de classe `primary`).
3. **Réduction des clics et des ressaisies** — jamais demander deux fois la même
   information ; les paramètres sont persistés par partition (dossier × perspective)
   et **jamais hérités d'une autre partition** (règle C01).
4. **Aucun prérequis technique** pour les utilisateurs ordinaires (clé API facultative :
   l'IA locale fonctionne sans).
5. **Fonctionnalités avancées conservées** — accessibles, mais regroupées dans les
   réglages avancés ; les avertissements de confidentialité et les erreurs nécessitant
   une action restent **toujours visibles**.
6. **Libellés orientés utilisateur** — pas de numéros de version internes, d'identifiants
   de données (`D33`, `eap_*`) ni de commentaires de développement dans l'interface visible.
   Formulations type : « Préparer mon entretien », « Mes documents », « Définir mes
   objectifs », « Mes compétences », « Mon évolution ».
7. **Sélection explicite des données transmises à l'IA** — jamais d'activation automatique
   d'une transmission de données supplémentaires pour « simplifier » l'interface.
8. **Accessibilité & mobile** — navigation clavier opérationnelle (onglets atteignables
   au Tab, activables à Entrée), aucun débordement horizontal à **390 px**, textes
   lisibles, contrastes conservés.
9. **0 appel IA à la simple navigation** — toute action IA est explicite (bouton) et
   comptée ; le cache local évite les appels répétés.
10. **Ne pas atteindre artificiellement les objectifs UX** en masquant des fonctions
    essentielles ou des avertissements nécessaires.

## 3. Contrôle « charte UX » obligatoire dans chaque PR (conditions de recette)

Pour chaque PR, documenter dans son rapport :

- **Valeur utilisateur apportée** (quoi de nouveau pour l'utilisateur ?).
- **Complexité ajoutée** (nouveaux contrôles visibles par défaut, nouveaux écrans).
- **Complexité supprimée** (contrôles repliés/supprimés, ressaisies évitées).
- **Impact sur les parcours existants** (liste des parcours mesurés : première
  utilisation, import documentaire, analyse, consultation des résultats, préparation
  de l'entretien, génération des objectifs, auto-évaluation/compétences, mobilité,
  réglages & confidentialité — avec nombre de clics et de champs visibles).
- **Compatibilité avec les trois modes** (Ultra simple / Assisté / Normal) — vérifier
  leur réelle différenciation.
- **Impact mobile et accessibilité** (0 débordement à 390 px, clavier, contraste).

Méthode de mesure reproductible : compte des contrôles interactifs **visibles** par onglet
(élments `button/input/select/textarea/summary` non masqués : hors `[hidden]`, hors
`<details>` fermé, hors classes `adv520/adv439` quand les options avancées sont off)
— script de référence : mesure statique du HTML (voir `docs/audit-ux-v613.md` §4).

## 4. Objectifs mesurables indicatifs (à confronter à l'existant, jamais en masquant)

- Réduction d'environ **30 % des contrôles visibles simultanément** sur les écrans
  complexes (ex. v6.1.3 : onglet Entretien 22 → 12 contrôles, −45 %).
- Réduction d'environ **20 % des clics** sur les parcours principaux quand c'est
  possible.
- Aucune nouvelle saisie obligatoire injustifiée ; aucun doublon fonctionnel ; aucune
  perte de fonctionnalité.

## 5. Références

- Audit avant/après v6.1.3 : `docs/audit-ux-v613.md` (méthode + mesures + captures).
- Bilan v6.2.0 (atelier SMART) : mesures avant/après dans `docs/objectifs-smart/rapport-v620.md` § mesures UX + captures `docs/captures-v620/` ; contrôle : 3 temps, 1 action principale par étape, 0 appel IA hors génération, 0 débordement 390 px, clavier OK.
- Bilan v6.2.1 (fiabilisation atelier) : comparatif v6.2.0/v6.2.1 dans `docs/objectifs-smart/rapport-v621.md` + captures `docs/captures-v621/` — à périmètre égal (4 cartes) : 39 → 17 commandes visibles (−56 %, objectif ≤ 24 atteint), hauteur de carte 712 → 448 px, 2 actions visibles par carte, replis réels, bouton principal contextuel ; principe permanent renforcé : **toute version doit réduire ou maintenir la charge visible** (la v6.2.0 avait augmenté 24→29 — corrigé en v6.2.1).
- Bilan v6.3.0 (plan annuel & exports) : mesures dans `docs/objectifs-smart/rapport-v630.md` + captures `docs/captures-v630/` — à périmètre égal (2 objectifs confirmés, plan ouvert) : **22 commandes visibles** dans `#sec-gen610` (v6.2.1 : 17 avec 4 cartes ; +2 boutons plan +1 case annexe, objectif ≤ 24 maintenu), 0 débordement horizontal à 390 px, boutons plan focusables au clavier, replis du plan fermés par défaut, aucun nouvel onglet, devise « Le passé est utile pour éclairer l'avenir » conservée, 0 appel IA pour consulter/modifier/exporter le plan.
- Bilan v6.4.0 (suivi annuel) : mesures dans `docs/objectifs-smart/rapport-v640.md` + `docs/captures-v640/mesures-ux.json` — atelier inchangé (**≤ 24 commandes visibles**, n°219), plan ouvert avec suivi replié : **≤ 26** (2 cartes × 2 replis suivi/historique), 0 débordement 390 px plan+suivi ouverts, barre d'avancement compacte avec libellé « pas une évaluation de performance », 0 appel IA pour consulter/saisir/corriger, 1 action principale « Mettre à jour » par objectif.
- Retour utilisateur réel v6.2.1 (comparaison v6.1.3/v6.2.1 + 9 priorités 6.4.0/6.5.0) :
  `docs/strategic-v6v7/10-retour-utilisateur-v621.md`.
- Bilan v6.5.0 (bilan annuel + 3 niveaux de restitution) : mesures dans `docs/objectifs-smart/rapport-v650.md` — atelier/plan inchangés (≤ 26 commandes visibles avec bilan ouvert), 1 bouton bilan + select niveau + 1 bouton export, détails repliés (« À clarifier », « Préparer le prochain EAP »), 0 nouvel onglet, 0 débordement 390 px, 0 appel IA pour consulter/exporter le bilan.
- Rapport de recette v6.1.3 : `docs/rapport-v613.md`.
- Contre-audit v6.1.0 (correctifs confidentialité/isolation) : `docs/objectifs-smart/contre-audit-v611.md`.
