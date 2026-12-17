# 5️⃣ Évolutions futures du modèle de données (aperçu — NON appliqué à la v6.1.0)

⚠️ **Aucune de ces évolutions n'est appliquée au code de la v6.1.0.** Ce document est un aperçu de cadrage pour les versions V6/V7 (voir 04). Le schéma actuel reste **`docs/objectifs-smart/schema-v1.1.0.json`** (store `eap_objectifs600[sigHash][employee|manager]`, params `eap_gen610`), avec migration non destructive `migrerData600` [FAIT].

Légende : **[FAIT]** · **[PROPOSITION]** · **[À VALIDER]**.

## Principes directeurs [PROPOSITION, ancrés sur des patterns existants FAIT]

1. **Versionnement explicite** du schéma (`schemaVersion`, ex. `1.2.0`) + **migrations non destructives** (pattern `migrerData600` v1.0.0→v1.1.0).
2. **Compatibilité ascendante** : une ancienne version de l'app doit pouvoir relire un store plus récent (au pire en lecture seule avec avertissement).
3. **Ids stables** par entité, préfixés (`OBJ-`, `IND-`, `CPT-`, `RES-`, `MET-`, `MOB-`, `IEG-`…).
4. **Provenance + confiance** sur chaque champ extrait : pattern `{valeur, provenance, confiance}` du schéma `donnees-ieg/0.1` de MoulinetteRetraiteIEG [FAIT sur la source].
5. **Statut de validation obligatoire** sur tout référentiel externe : `statutValidation` ∈ {`verifie-source-officielle`, `a-valider`, `interne-non-officiel`} — jamais présenté comme officiel si `a-valider` (règle V01–V12 du dépôt QF [FAIT]).
6. **Filtre dur de confidentialité** : champs médicaux/handicap/situation familiale (`rqth`, `mdph`, `enfants`…) = `NE_JAMAIS_STOCKER` dans les modules objectifs/évaluation (pattern `personne.numero_secu = "NE_JAMAIS_STOCKER"` [FAIT sur la source] + exigence du propriétaire).
7. **Séparation des stores** : dossier EAP (`eap_objectifs600`, `eap_gen610`) **vs** futur bloc retraite IEG (`eap_ieg_*`) — jamais mélangés, le bloc IEG jamais dans le coffre (`vaultExport435` exclut déjà les clés `eap_*` [FAIT]) et jamais envoyé à l'IA avec le dossier.
8. **0 appel IA à la navigation** ; 1 appel IA explicite par génération (règles v6.0.0/v6.1.0 [FAIT]).

## Aperçu des versions de schéma proposées

### v1.2.0 — Compétences & provenance [PROPOSITION] (cible 6.1.1)

```json
{
  "schemaVersion": "1.2.0",
  "competences": [
    {
      "id": "CPT-001",
      "referentiel": "gpec-10x10",
      "referentielStatut": "interne-non-officiel | a-valider | verifie-source-officielle",
      "famille": "metier | transverse",
      "niveau": 3,
      "echelle": { "min": 0, "max": 4, "zero": "non_renseigne", "libelles": ["— (non renseigné)", "notions", "occasionnel", "régulier", "expert/référent"] }, // échelle RÉELLE de l'app (D33) : 0 = non renseigné, distinct du niveau 1
      "campagneId": "2026",
      "provenance": "auto-evaluation | manager | document:<docId>",
      "confiance": "haute | moyenne | basse",
      "dateEvaluation": "2026-12-17",
      "historique": [{ "campagneId": "2025", "niveau": 2 }]
    }
  ],
  "objectifs": [ "… v1.1.0 inchangé + champ optionnel competences[]: [\"CPT-001\"]" ]
}
```
- Source : référentiel 10+10 d'APA_Cockpit [À VALIDER — privé/non officiel] ; à défaut, référentiel interne éditable. Ne pas dupliquer D33 : migrer D33 dans `competences[]` [PROPOSITION].
- Ajout de `provenance`/`confiance` sur `objectifs[].sources[]` (pattern IEG) [PROPOSITION].

### v1.3.0 — Ressources pédagogiques & actions [PROPOSITION] (cible 6.6.0/6.7.0)

```json
{
  "schemaVersion": "1.3.0",
  "ressources": [
    {
      "id": "RES-QF-02",
      "type": "capsule | simulateur | quiz | fiche",
      "titre": "Coupures et perturbations",
      "source": { "depot": "CapsulesQFPourTous", "fichier": "QF_capsule2_coupures_perturbations.html",
                  "licence": "AUCUNE — À VALIDER", "statutValidation": "a-valider (V-points)",
                  "dateVerification": "2026-12-13" },
      "contenuLocal": "…copié manuellement, jamais de fetch réseau…",
      "quiz": { "score": 3, "max": 3, "date": "…", "mention": "quiz ≠ habilitation ≠ compétence validée" }
    }
  ],
  "actions": [
    { "id": "ACT-001", "type": "formation | immersion | mentorat",
      "ressourceId": "RES-QF-02", "objectifId": "OBJ-2027-03",
      "moyens": "…", "dependances": "…", "echeance": "2027-06-30", "statut": "propose | engage | realise" }
  ]
}
```
- Sources : capsules QF (public, sans LICENSE [À VALIDER]) ; matrice pédagogique [FAIT].

### v1.4.0 — Métiers & parcours [PROPOSITION] (cible 6.6.0/6.7.0)

```json
{
  "schemaVersion": "1.4.0",
  "metiers": [
    { "id": "MET-OP", "titre": "Opérateur", "famille": "agence-intervention",
      "ficheSource": "Temp-Perso livret APA v4 (privé — À VALIDER, générique uniquement)",
      "competencesRequises": ["CPT-…"], "objectifsTypes": ["…"] }
  ],
  "parcours": [
    { "id": "MOB-001", "type": "decouverte | immersion | mobilite",
      "metierCibleId": "MET-PROG", "situationsTypes": ["…"], "duree": "…" }
  ]
}
```

### v1.5.0 — Bloc retraite IEG isolé [PROPOSITION] (cible 7.0.0, facultatif)

- Store **séparé** `eap_ieg_*` (jamais dans `eap_objectifs600`, jamais dans le coffre, jamais envoyé à l'IA avec le dossier EAP).
- Réutilisation du schéma `donnees-ieg/0.1` et de `rules-ieg/0.1` (CC BY-NC 4.0, attribution ; « seule la CNIEG fait foi ») [FAIT sur les sources] + `provenance/confiance` natifs [FAIT].
- `perimetre: "regime-special-IEG-avant-2023-09-01"`, règles avec `source` + `verifie: true/false` [FAIT].
- Exclusion stricte : `rqth`, `mdph`, `enfants`, `numero_secu` = `NE_JAMAIS_STOCKER` hors bloc IEG ; **jamais** dans le générateur d'objectifs [FAIT = exigence].

## Matrice de compatibilité

| Changement | v1.1.0 lecteur | Migration | Destructif ? |
|---|---|---|---|
| + `competences[]` (v1.2) | champs inconnus ignorés (lecteur tolerant requis [PROPOSITION]) | `migrerData600`-like : D33 → `competences[]` avec `provenance: auto-evaluation` | Non |
| + `provenance/confiance` sur sources | ignoré | défaut `confiance: "non-renseignee"` | Non |
| + `ressources[]`, `actions[]` (v1.3) | ignoré | tables vides | Non |
| + `metiers[]`, `parcours[]` (v1.4) | ignoré | tables vides | Non |
| + store `eap_ieg_*` (v1.5) | n'existe pas | création à la volée, opt-in | Non |

Règle : **aucune suppression de champ, aucun renommage** ; dépréciation par `deprecated: true` + note, jamais de perte de données (pattern v6.1.0 : fusion non destructive, contradictions conservées [FAIT]).
