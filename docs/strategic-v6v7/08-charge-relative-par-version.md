# 8️⃣ Charge relative estimée par version (V6/V7)

⚠️ Estimations **relatives** (S / M / L / XL), pas des jours calendaires — à affiner en début de version. Hypothèses [PROPOSITION] : 1 développeur (le propriétaire), rythme actuel constaté (v6.0.0 ≈ 1 session de livraison complète ; v6.1.0 ≈ 1 session + 40 correctifs d'audit), tests E2E obligatoires à chaque version (pattern v6.0.0/v6.1.0 [FAIT]), doc + data-map à jour à chaque version [FAIT], PR brouillon + CI verte avant tout GO PROD [FAIT].

| Version | Périmètre | Charge relative | Principales tâches | Hypothèses/risques |
|---|---|---|---|---|
| 6.0.0 | Socle données SMART | **M** (fait — PR #89) | schéma v1.0.0, store, extraction 1 appel IA, validation, tests n°123–131 | — livrée en revue |
| 6.1.0 | Générateur intelligent | **L** (fait — PR #90) | module 610, 4 stratégies, variantes, cache, 40 correctifs, tests n°132–143, captures, benchmark | — en finalisation ; ne pas interrompre [FAIT] |
| 6.1.1 | GPEC enrichie (historisation D33, échelle de maîtrise) + bibliothèque 10+10 (si validée) + filtre dur données sensibles + provenance/confiance (v1.2) | **M** | schéma v1.2 + migration, UI référentiel éditable, QW-A/D/F | Si 10+10 non validé [À VALIDER] → référentiel interne éditable (ne bloque pas la version) |
| 6.2.0 | Atelier interactif SMART | **L** | édition non destructive des propositions, validation manuelle, journal des versions | Dépend de 6.1.0 mergée ; garder « proposition IA ≠ engagement » [FAIT] |
| 6.3.0 | Plan annuel + exports | **M** | vues annuelles, export A4/PDF/CSV dédiés, avant/après (QW-E) | Jamais de données SMART dans le coffre [FAIT] |
| 6.4.0 | Tableau de bord de suivi | **M** | suivi jalons, 0 appel IA à la navigation, alertes échues | Cache/paramsHash pattern [FAIT] |
| 6.5.0 | Bilan de fin d'année | **M** | réutilise `analyseHistorique600` + résultats de 6.4.0 | Absence de résultat ≠ échec [FAIT] |
| 6.6.0 | Bibliothèques métiers APA / QF / Agences Interventions | **L à XL** | import référentiels versionnés, capsules/quiz, statuts validation, licences | **Bloqué tant que licences/validations absentes** [À VALIDER] ; démarrer par la logique (QW-C/G) = S |
| 6.7.0 | Parcours personnalisés de professionnalisation | **XL** | graphe compétences↔besoins↔ressources↔objectifs (carte 03), profils métiers | Dépend de 6.1.1 + 6.6.0 ; Temp-Perso privé [À VALIDER] |
| 6.8.0 | Audit global & stabilisation | **M** | 40-points-style audit, suite E2E complète, data-map rescan, correctifs | Pattern corrections-audit-v610 [FAIT] |
| 7.0.0 | Vision carrière étendue + passerelle retraite IEG facultative | **XL** | module isolé `eap_ieg_*`, extracteurs C01/CRI/CET, projection NR, « CNIEG fait foi » | CC BY-NC 4.0 → arbitrage juridique [À VALIDER] ; opt-in, jamais de fusion d'apps [FAIT] |

## Répartition indicative de la charge totale V6/V7 [PROPOSITION]

- **Data layer & schéma** (6.1.1, évolutions 05) : ~15 %
- **UI ateliers & tableaux de bord** (6.2.0–6.5.0) : ~45 %
- **Bibliothèques & contenus externes** (6.6.0–6.7.0) : ~25 % (dont validations/licences en temps métier, pas dev)
- **Passerelle IEG** (7.0.0) : ~10 %
- **Audit/stabilisation** (6.8.0) : ~5 %

Aucun chiffrage en jours : à calibrer après 6.1.1. Rappel : chaque version = branche `vibe/<slug>-04aa88`, PR **brouillon**, CI verte, **pas de merge sans GO PROD** [FAIT = processus acté].
