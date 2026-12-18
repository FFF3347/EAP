# Audit UX v6.1.3 — état des lieux des parcours + comparaison AVANT/APRÈS mesurée

Contre-audit demandé en v6.1.3 (§3 « Audit UX global » + §5 « Objectifs UX mesurables »).
Méthode reproductible : mesure **statique** du HTML (script `mesure` bs4 : compte des
éléments `button/input/select/textarea/summary` **visibles** par onglet — hors
`[hidden]`, hors `<details>` fermé, hors classes `adv520/adv439` quand « options
avancées » est off), complétée par les tests E2E (`tests/e2e-613.spec.js` n°169–170 :
libellés, 0 débordement à 390 px, clavier).
AVANT = `AssistRH-v6_1_2.html` (HEAD, squash `a6915ab`) ; APRÈS = `AssistRH-v6_1_3.html`.

## 1. État des lieux des parcours (v6.1.2, avant)

| Parcours | Écran(s) | Clics (avant) | Champs/contrôles visibles (avant) | Difficultés identifiées |
|---|---|---|---|---|
| Première utilisation | Accueil | 1 (choisir mode) | 11 contrôles | OK ; modes Ultra simple/Assisté/Normal présents |
| Import documentaire | Onglet « Dossier » | 1 (bouton Dossier…) | 14 contrôles | OK |
| Analyse du dossier | Onglet « Pr\u00e9parer mon entretien » | 2 (mode + « Tout analyser ») | 22 contrôles | Trop de contrôles simultanés (générateur SMART : 15 contrôles visibles dont 4 stratégies + 5 compétences + nb + ambition + contexte) ; titres avec n° de version (« (v6.1.0) ») |
| Consultation des résultats | Même onglet | 0 (résultats dans le fil) | — | OK |
| Préparation de l'entretien / objectifs SMART | Onglet Entretien, bloc générateur | 3 (onglet + exercice + « Proposer ») | 15 contrôles dans le bloc | Nb/ambition/stratégies/compétences toujours visibles = décisions superflues ; « Régénérer » visible même sans proposition ; pas d'aperçu de ce qui part à l'IA |
| Auto-évaluation & compétences | Onglet « Ma carrière » | 2 (onglet + « Options avancées ») | section GPEC **cachée par défaut** (adv520) | Deux modules (auto-éval + GPEC) dans des zones « avancées » ; échelle et statut peu visibles |
| Mobilité professionnelle | Onglet « Ma carrière » | 1 | 12 contrôles | OK |
| Réglages & confidentialité | Onglet « Réglages » | 1 | 21 contrôles | Bloc IA locale/hors ligne toujours déployé ; titres avec versions (« (v5.6.0) ») |

## 2. Ce qui a changé en v6.1.3 (APRÈS)

- **Générateur SMART simplifié** : en standard, « Exercice cible » + « Précision libre » +
  1 bouton principal **« 🎯 Proposer mes objectifs »** + « 👁 Aperçu de l'envoi » (C02) +
  sélecteur « Réaffecter un ancien contexte » (C01, manuel explicite). Nb/ambition/
  orientations/compétences regroupés sous **« ⚙ Personnaliser mes objectifs »**
  (replié). **« Régénérer » n'apparaît que si des propositions existent déjà**.
- **Un seul espace « 🧩 Mes compétences »** (onglet « 🚀 Mon évolution »), visible par
  défaut : onglets internes « ⭐ Mes niveaux », « 📈 Mon évolution », « 📚 Référentiel
  (avancé) » ; la gestion du référentiel (ajouter/exporter/importer) est repliée.
  L'ancienne auto-évaluation (souhaits de métiers) reste au-dessus, clairement
  distincte (intérêt ≠ maîtrise).
- **Onglets renommés** : « 📁 Mes documents », « ▶ Préparer mon entretien », « 🚀 Mon
  évolution » (perspective manager : « Ses documents », « Préparer son entretien »,
  « Son évolution »). Cartes d'accueil manager alignées (« Ses documents », « Son
  évolution »). Plus aucun n° de version / identifiant de données dans les libellés
  visibles (3 → 0).
- **Réglages techniques regroupés** : bloc « 🖥️ IA locale & hors ligne » replié dans un
  `<details>` ; avertissements de confidentialité (NVIDIA, fournisseur perso, « Ce que
  Google voit ») **restent visibles** selon le fournisseur actif ; titre de section dynamique
  (« IA locale dans le navigateur » en mode local — plus de « Google Gemini » parasite).
- **Mobile 390 px** : aucun débordement horizontal sur les 5 onglets (mesuré E2E n°170,
  `scrollWidth ≤ clientWidth`), onglets atteignables au clavier (Tab + Entrée).

## 3. Mesures AVANT/APRÈS (contrôles interactifs visibles, options avancées OFF)

| Écran | AVANT v6.1.2 | APRÈS v6.1.3 | Évolution |
|---|---|---|---|
| Accueil | 11 | 11 | = (inchangé, déjà simple) |
| Mes documents | 14 | 14 | = |
| Préparer mon entretien (analyser) | **22** | **12** | **−45 %** (objectif −30 % atteint) |
| … dont bloc générateur d'objectifs | 15 | **5** | **−67 %** |
| Mon évolution (evopro) | 12 (GPEC cachée) | 15 (GPEC visible, 3 onglets) | +3 = unification « Mes compétences » visible par défaut (pas de complexité ajoutée : boutons d'onglets internes) |
| Réglages | 21 | 15 | **−29 %** (bloc IA locale/hors ligne replié) |
| Libellés avec n° de version interne | 3 | **0** | supprimés de l'UI |

Parcours « Définir mes objectifs » : clics identiques (3 : onglet → exercice →
« Proposer mes objectifs »), mais **décisions superflues supprimées** (nb/ambition/
stratégies/compétences repliées, non supprimées) et **0 ressaisie** (params persistés
par dossier × perspective, jamais hérités d'ailleurs — C01).

## 4. Méthode de mesure (reproductible)

Script bs4 : pour chaque `data-tabpane`, compter `button/input/select/textarea/summary`
dont aucun ancêtre n'a `hidden`, n'est un `<details>` sans `open`, ni une classe
`adv520`/`adv439` (options avancées off). Fichiers comparés : `git show HEAD~:…`
(avant) vs fichier courant (après). Les captures E2E (390 px, clavier) sont dans
`tests/e2e-613.spec.js` n°170 ; captures écran v6.1.3 : `docs/objectifs-smart/captures/v613-accueil-1920.png`,
`v613-objectifs-1920.png`, `v613-competences-1920.png`, `v613-mobile-390.png`.

## 5. Limites restantes connues (honnêtes)

- L'onglet « Mon évolution » gagne 3 contrôles visibles (GPEC en premier niveau) :
  c'est un choix de **visibilité** (un seul espace compétences), pas une complexification.
- Le mode « Ultra simple » masque déjà les sections secondaires ; la v6.1.3 ne change pas
  la logique des 3 modes (vérifiée, différenciation conservée — e2e-580).
- Le clavier fonctionne sur les onglets et boutons natifs ; les listes déroulables
  custom (ex. palette Ctrl+K) restent utilisables mais ne sont pas encore entièrement
  pilotables au clavier — suivi v6.2.0.
- WebGPU (IA locale) jamais testé sur GPU réel en CI (pas de GPU runner) — inchangé.
