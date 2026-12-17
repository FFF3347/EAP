# 9️⃣ Prérequis, arbitrages et validations nécessaires

Liste des points à traiter **avant** ou **pendant** les versions V6/V7. Rien de marqué [À VALIDER] ne doit être considéré comme acquis. Aucun merge/déploiement sans « GO PROD » explicite [FAIT = règle permanente].

## A. Licences et droits de réutilisation [À VALIDER]

| Élément | État constaté [FAIT, 2026-12-17] | Action requise |
|---|---|---|
| `CapsulesQFPourTous` (public) | **pas de fichier LICENSE** | Ajouter une licence au dépôt source OU obtenir autorisation écrite du propriétaire avant toute reprise de contenu dans EAP (public, CC BY-NC-SA) |
| `CartoBasOP` (public) | **pas de fichier LICENSE** | Idem |
| `MoulinetteRetraiteIEG` (public) | `LICENSE` = **CC BY-NC 4.0** (attribution, non commercial) | Arbitrage juridique : l'usage interne en entreprise est-il « commercial » au sens NC ? À défaut : ne reprendre que la **logique** avec attribution |
| `APA_Cockpit`, `Temp-Perso`, `CartoBase` (**privés**, 404 public + API) | visibilité/licence inconnues côté contenu | Validation du propriétaire requise avant **toute publication ou reprise de contenu** ; en attendant, documentés comme « source privée à valider » (01) |
| EAP lui-même | CC BY-NC-SA 4.0 (badge README) | Rappeler le caractère non commercial dans tout contenu repris |

## B. Validations métier des référentiels [À VALIDER]

- **QF** : les 12 points **V01–V12** de `docs/VALIDATION_METIER.md` restent « à valider » ; aucun ne doit être présenté comme validé sans confirmation écrite [FAIT sur la source]. Conserver `statutValidation` + `dateVerification` à l'import.
- **APA 10+10** : référentiel **non officiel** tant que non validé par les référents métier ; ne jamais inventer les compétences manquantes [FAIT = exigence]. Prévoir un référentiel interne éditable comme socle (6.1.1).
- **Retraite IEG** : « **seule la CNIEG fait foi** » [FAIT] ; règles avec `verifie: false` à confirmer ; périmètre = régime spécial IEG (embauches avant 2023-09-01) [FAIT].

## C. Exclusions de confidentialité (règles dures) [FAIT = exigences actées]

1. **Données médicales, de handicap (MDPH/RQTH) et de situation familiale exclues** du générateur d'objectifs et de toute évaluation professionnelle — filtre dur (QW-A), pattern `NE_JAMAIS_STOCKER`.
2. **Aucune donnée RH réelle** envoyée vers un service externe (règles fournisseurs : NVIDIA trial = données synthétiques uniquement ; fournisseurs US = synthétiques) [FAIT = règles existantes].
3. **Clés API jamais stockées/exportées** (coffre `vaultExport435` exclut déjà les clés et les stores `eap_*` SMART [FAIT — testé]). Le futur bloc IEG (`eap_ieg_*`) suivra la même règle.
4. **Aucun contenu de dépôt privé publié** sans validation du propriétaire.
5. **Quiz ≠ habilitation ≠ validation de compétence** — mention affichée (QW-B).
6. **Proposition IA ≠ engagement acté** (`engagement=false` si origine IA) [FAIT — v6.0.0] ; diagnostic SMART = qualité de formulation, jamais performance du salarié [FAIT — v6.1.0].

## D. Arbitrages d'architecture [PROPOSITION à valider par le propriétaire]

1. **Autonomie** : aucune dépendance réseau entre dépôts ; mutualisation = fichiers JSON versionnés importés manuellement + logique copiée avec attribution. Pas de fetch cross-repo dans l'app.
2. **Pas de fusion d'apps** : Assist'RH reste mono-fichier autonome ; passerelle retraite = module **facultatif, opt-in, store isolé** (`eap_ieg_*`), jamais mélangé au dossier EAP.
3. **Stockage local + hors ligne strict** conservés ; séparation dossier (`sigHash`) × perspective (employee/manager) conservée [FAIT — v6.0.0].
4. **Migrations non destructives** obligatoires (pattern `migrerData600`) ; ids stables ; compatibilité ascendante.
5. **Validation humaine systématique** : aucun lien automatique IA → compétence validée / habilitation / engagement.

## E. Prérequis techniques [PROPOSITION]

- Suite E2E complète à chaque version (169 tests à date v6.1.0 [FAIT]) + `node tests/check-html.js` + `inventory-data.py --check` en CI [FAIT].
- data-map : famille F10 ajoutée (opportunités V6/V7, `missing`/`toQualify`) — rescan à chaque version [PROPOSITION faite dans cette branche].
- Captures d'écran 2 perspectives et benchmark à chaque version générateur (pattern v6.1.0 [FAIT]).
- WebGPU jamais testé en CI (pas de GPU headless) — test manuel documenté [FAIT — audit-v571].

## F. Décisions en attente du propriétaire

| # | Décision | Options |
|---|---|---|
| D1 | Licence à poser sur CapsulesQFPourTous / CartoBasOP (ou autorisation écrite) | CC BY-NC-SA 4.0 (cohérent EAP) / MIT / autre / rien (contenu non repris) |
| D2 | CC BY-NC 4.0 de MoulinetteRetraiteIEG : usage interne entreprise OK ? | avis juridique / DPO [À VALIDER] |
| D3 | Publication éventuelle de tout ou partie d'APA_Cockpit / Temp-Perso / CartoBase | non (recommandé) / oui avec validation contenu |
| D4 | GO PROD des PR #89 / #90 / (à venir) PR docs V6/V7 | merge squash GraphQL quand CI verte + « GO PROD » |
| D5 | Ordre V6/V7 | hypothèse 04 retenue telle quelle, ou réordonnancement justifié |
| D6 | Protection de `main` + description/homepage du dépôt | UI manuelle (issue #24 ouverte [FAIT]) |

## G. Hors périmètre (rappel) [FAIT = exigences]

- Aucun développement de nouvelle fonctionnalité dans la v6.1.0 au titre de cette mission (cette branche est 100 % documentaire).
- Aucune donnée opérationnelle réelle de CartoBasOP/CartoBase transférée.
- Aucune donnée nominative ou information organisationnelle confidentielle de Temp-Perso reprise.
