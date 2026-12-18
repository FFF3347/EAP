# 🗺️ Cartographie du patrimoine de données — Assist'RH

Outil de pilotage du patrimoine de données du projet, **100 % local et autonome** (aucun compte, aucun envoi, aucune dépendance externe).

- **Version analysée** : v6.1.0 — branche `vibe/generateur-smart-610-04aa88` (PR v6.1.0, stackée sur la PR #89) — analyse du 2026-12-17 ; rescan F10 le 2026-12-17 sur la branche documentaire `vibe/roadmap-v6v7-docs-04aa88`.
- **En ligne (après merge sur `main`)** : https://FFF3347.github.io/EAP/docs/data-map/
- **En local** : depuis la racine du dépôt, `python -m http.server 8000 --bind 127.0.0.1` puis ouvrir `http://localhost:8000/docs/data-map/` (en `file://`, le navigateur bloque le chargement relatif de `data-map.json` : un bandeau l'explique).

> ⚠️ Confidentialité : cette cartographie ne contient **aucun secret, aucune clé API, aucune donnée personnelle** (vérifié par test E2E — aucun pattern `AIza…`). Elle ne décrit que des *structures* (noms de clés de stockage, schémas, flux), déjà visibles dans le fichier app public. Ne publiez rien de plus ici sans validation.

## Contenu

| Fichier | Rôle |
|---|---|
| `index.html` + `styles.css` + `app.js` | Interface interactive de la carte (séparation données / logique / présentation) |
| `data-map.json` | **Source de vérité** : méta, 13 familles (F1–F9 produit + F10 opportunités V6/V7 non implémentées + F11 GPEC v6.1.1 + F12 plan annuel & exports v6.3.0 + F13 suivi annuel v6.4.0), 103 items, 6 flux, 12 risques |
| `data-dictionary.md` / `.csv` | Dictionnaire des données (généré depuis le JSON — ne pas éditer à la main) |
| `data-flows.md` | Flux Source → … → Restitution en diagrammes Mermaid + sources de vérité + désynchronisations |
| `data-audit.md` | Audit qualité & gouvernance (anomalies avérées vs risques, preuves) |
| `data-roadmap.md` | Opportunités évaluées, Quick Wins, feuille de route priorisée + pérennisation |

> 📊 **Double taux d'exploitation** : le tableau de bord distingue le taux global (87,9 % — inclut les items F10 « non implémentés ») du **taux produit réel (92,2 %, hors F10)** pour éviter une baisse artificielle de l'indicateur.

> 🎯 **Cadrage stratégique V6/V7** (branche `vibe/roadmap-v6v7-docs-04aa88`, mission du 2026-12-17) : la famille **F10** de `data-map.json` (items D71–D82, tous `missing`/`toQualify`) distingue les **fonctionnalités actuelles** (F1–F9) des **opportunités futures** issues des autres dépôts du propriétaire — audit complet dans [`docs/strategic-v6v7/`](../strategic-v6v7/README.md) (audit des sources, matrice de correspondance, carte d'interconnexions, feuille de route V6/V7, évolutions de schéma v1.2+, matrice valeur/complexité/risque, quick wins, charge, prérequis/validations). Aucun contenu de dépôt privé n'y est publié.

## Utiliser la carte (`index.html`)

- **Zoom / déplacement** : molette (zoom au curseur), glisser-déposer, boutons `+` `−` `⤾`, slider implicite, raccourcis `+`/`-`/`0`, flèches.
- **Replier / déplier** : clic sur une famille (ou bouton « ⇅ Replier » pour tout) ; la recherche déplie automatiquement les familles concernées.
- **Recherche** : champ en haut (insensible aux accents), `Entrée` centre sur le 1ᵉʳ résultat ; les non-correspondants sont estompés.
- **Filtres** : niveau d'exploitation (🟢🟠🔴🟣⚪), source, famille (isole une famille), « ★ stratégiques seulement ».
- **Relations** : arêtes pointillées entre données liées ; au clic, le panneau de détail les liste (cliquables) et les met en évidence.
- **Panneau de détail** (clic sur une donnée) : tous les champs du dictionnaire + liens GitHub + « Isoler la famille » + « Centrer ».
- **Légende permanente** en bas à gauche ; infobulles au survol (titres natifs SVG).
- **Export** : `⬇ SVG` / `⬇ PNG` (2×) de la vue courante ; `⛶` plein écran.
- **Tableau de bord** (`📊`) : indicateurs calculés **uniquement** depuis `data-map.json`, avec la règle de calcul affichée à côté de chacun (aucun indicateur estimé présenté comme vérifié).
- Accessibilité : navigation clavier (Tab sur les nœuds, `Entrée`/`Espace`), focus visible, `aria-label`, contraste AA, `prefers-reduced-motion` respecté, responsive (panneau détail en bas sur mobile).

## Régénérer / vérifier (pérennisation)

```bash
python3 tools/inventory-data.py --update   # rescane le dépôt → met à jour meta.auto + meta.history (annotations métier préservées)
python3 tools/inventory-data.py --check    # mode CI : exit 1 si dérive (clé/URL/version non référencée)
python3 tools/inventory-data.py --docs     # régénère data-dictionary.md/.csv depuis data-map.json
```

- **Détectable automatiquement** : clés localStorage/sessionStorage, noms de bases/stores IndexedDB, domaines & endpoints externes, formats `accept=`, noms de téléchargements, `APP_VERSION`, commit courant (`git rev-parse HEAD`).
- **Qualification manuelle requise** (préservée à la régénération, fusion par `id`) : niveau d'exploitation, criticité, sensibilité, consommateurs, relations, potentiels, recommandations.
- Historique des évolutions : `meta.history[]` dans `data-map.json` (append-only : date, commit, version, note).

### Intégration CI (proposée, NON activée — à valider)

Ajouter dans `.github/workflows/ci.yml` :

```yaml
      - name: Cartographie des données à jour
        run: python3 tools/inventory-data.py --check
```

## Tests

`tests/e2e-datamap.spec.js` (Playwright, exécuté en CI avec le reste de la suite) vérifie : syntaxe `app.js` (`node --check`), validité du JSON (schéma, relations, familles, aucun pattern de clé API), chargement de la carte, recherche, filtres, panneau de détail, isolement de famille, export SVG, et calcul du tableau de bord.
