# 3️⃣ Carte mentale des interconnexions cibles (V6/V7)

Architecture cible des relations **Métier ↔ Compétences ↔ Objectifs SMART ↔ Indicateurs ↔ Actions de développement ↔ Formations ↔ Résultats ↔ Mobilité**, sans duplication des données.

Principes [PROPOSITION, cohérents avec l'architecture actuelle d'Assist'RH — stockage local, hors ligne strict, séparation dossier × perspective] :

- **Identifiants stables** pour chaque entité (ex. `MET-xxx`, `CPT-xxx`, `OBJ-xxx`, `IND-xxx`, `ACT-xxx`, `FOR-xxx`, `RES-xxx`, `MOB-xxx`) — jamais de libellé comme clé.
- **Référentiels versionnés en JSON** (`schema` + `version` + `dateVerification` + `statutValidation` + `source`), importés manuellement, jamais de fetch réseau cross-repo.
- **Relations multiples sans duplication** : une compétence peut alimenter plusieurs objectifs ; un objectif peut avoir plusieurs indicateurs, plusieurs actions, plusieurs formations ; un résultat peut valider plusieurs compétences (mais **jamais automatiquement** — validation humaine requise).
- **Provenance + confiance** sur chaque champ extrait (pattern `donnees-ieg/0.1` de MoulinetteRetraiteIEG) [PROPOSITION v1.2].
- **Compatibilité ascendante + migrations non destructives** (pattern `migrerData600` v1.0.0→v1.1.0).
- **Validation humaine systématique** : aucun lien IA → compétence validée / habilitation / engagement acté.
- **Filtre dur** : données médicales, handicap, situation familiale **hors de tout ce graphe** (jamais chargées dans les modules objectifs/évaluation).

## Vue d'ensemble (flowchart)

```mermaid
flowchart TB
    subgraph MET["💼 Métier / Emploi (metiers[] — futur v1.4)"]
        MET1["Fiche métier<br/>(source: Temp-Perso livret APA — À VALIDER)"]
        MET2["Missions & activités<br/>(fiche de poste, annonce — D01)"]
        MET3["Profil GPEC 10+10<br/>(APA_Cockpit — À VALIDER, enrichit D33)"]
    end

    subgraph CPT["🧩 Compétences (competences[] — futur v1.2)"]
        CPT1["Compétence métier CPT-xxx<br/>{niveau, echelle, campagneId,<br/>provenance, dateEvaluation, statutValidation}"]
        CPT2["Compétence transverse CPT-xxx"]
        CPT3["Auto-évaluation GPEC existante (D33)"]
    end

    subgraph OBJ["🎯 Objectifs SMART (objectifs[] — EXISTANT v1.1.0)"]
        OBJ1["Objectif historique OBJ-xxx<br/>(exercice ≠ année d'entretien, RPC)"]
        OBJ2["Proposition IA OBJ-xxx<br/>(engagement=false, statut 'proposition')"]
        OBJ3["Objectif convenu/validé<br/>(validation humaine obligatoire)"]
    end

    subgraph IND["📏 Indicateurs (indicateurs[] — EXISTANT v1.1.0)"]
        IND1["6 types × 5 sens<br/>{valeurInitiale, cible, resultat, unite, formule, sourceMesure, frequence, jalons}"]
    end

    subgraph ACT["🛠️ Actions de développement (actions[] — futur v1.3)"]
        ACT1["Action ACT-xxx<br/>{type: formation|immersion|mentorat, moyens, dépendances, échéance}"]
    end

    subgraph FOR["📚 Formations & ressources (ressources[] — futur v1.3, ex. capsules QF)"]
        FOR1["Capsule / simulateur / quiz<br/>{ressourceId, statutValidation, source, dateVerification}"]
        FOR2["Quiz: score + date + mention<br/>« quiz ≠ habilitation ≠ compétence validée »"]
    end

    subgraph RES["📈 Résultats (resultats[] — EXISTANT via objectifs[].indicateurs[].resultat)"]
        RES1["Résultat constaté<br/>(jamais inventé; absence ≠ échec)"]
    end

    subgraph MOB["🔀 Mobilité & parcours (parcours[] — futur v1.4)"]
        MOB1["Parcours MOB-xxx<br/>{type: découverte|immersion|mobilité, metierCible}"]
    end

    MET1 --> CPT1 & CPT2
    MET2 --> OBJ1 & OBJ2
    MET3 --> CPT1 & CPT2 & CPT3
    CPT3 --> CPT1
    CPT1 & CPT2 --> OBJ2
    OBJ1 --> OBJ2
    OBJ2 --> OBJ3
    OBJ1 & OBJ3 --> IND1
    IND1 --> RES1
    OBJ2 & OBJ3 --> ACT1
    CPT1 & CPT2 --> ACT1
    ACT1 --> FOR1
    FOR1 --> FOR2
    FOR2 -. "jamais automatique" .-> CPT1
    RES1 --> OBJ2
    RES1 --> CPT1
    MET1 --> MOB1
    CPT1 --> MOB1
    MOB1 --> MET1
```

## Relations « multiples sans duplication » (exemples concrets)

```mermaid
flowchart LR
    A["CPT-007<br/>conduite HTA"] --> O1["OBJ-2027-03<br/>réduire les CL sur la zone X"]
    A --> O2["OBJ-2027-05<br/>animer 2 formations internes"]
    O1 --> I1["IND: nb CL (baisse souhaitée)"]
    O1 --> I2["IND: délai de remise en service (baisse)"]
    O2 --> I3["IND: nb agents formés (hausse)"]
    O1 --> AC1["ACT: mentorat conduite HTA"]
    AC1 --> F1["FOR: capsule QF n°2 (coupures)"]
    F1 --> Q1["quiz 3 q + simulateur D<br/>(score ≠ habilitation)"]
    I1 --> R1["résultat constaté 2027"]
    R1 --> A
    R1 --> O1
```

## Règles de gouvernance du graphe [PROPOSITION]

| Règle | Détail |
|---|---|
| Stockage | Un seul store par domaine, isolé par `sigHash` × perspective (comme `eap_objectifs600`) ; le futur bloc retraite IEG (`eap_ieg_*`) est **séparé**, jamais dans le coffre, jamais envoyé à l'IA avec le dossier EAP |
| Identifiants | stables, préfixés par entité ; jamais de renommage destructif (migrations non destructives) |
| Provenance | chaque champ extrait porte `provenance` + `confiance` (pattern `donnees-ieg/0.1`) |
| Validation | `statutValidation` obligatoire sur tout référentiel externe ; « à valider » affiché tel quel (V01–V12 du dépôt QF) |
| Humaine | aucun lien du graphe ne produit automatiquement une habilitation, une compétence validée ou un engagement |
| Confidentialité | filtre dur hors graphe : médical, handicap, situation familiale ; aucune donnée RH réelle transmise ; aucune dépendance réseau inter-dépôts |

## Sources des entités [FAIT / À VALIDER]

| Entité | Source identifiée | Statut |
|---|---|---|
| Métier / fiches métiers | `Temp-Perso` (privé) — livret APA v4 | [À VALIDER] contenu privé, générique uniquement |
| GPEC 10+10 | `APA_Cockpit` (privé) + D33 existant dans EAP | [À VALIDER] référentiel non officiel |
| Ressources pédagogiques QF | `CapsulesQFPourTous` (public, **sans LICENSE**) | [À VALIDER] licence requise |
| Référentiel règles QF | `src/data/qf-referentiel.json` v2.2 (2026-12-13) | [À VALIDER] licence + statuts V01–V12 |
| Provenance/confiance, règles IEG | `MoulinetteRetraiteIEG` (public, CC BY-NC 4.0) | [À VALIDER] usage interne entreprise (NC) |
| Indicateurs avant/après | `CartoBasOP` (public, **sans LICENSE**) | [À VALIDER] licence ; logique seule |
