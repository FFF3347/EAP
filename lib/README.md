# lib/ — librairies locales (optionnel)

L'application charge d'abord `lib/pdf.min.js`, `lib/pdf.worker.min.js`,
`lib/xlsx.full.min.js` et `lib/jszip.min.js` (lecture des .docx) si présents ; sinon elle retombe automatiquement sur le CDN
(cdnjs.cloudflare.com), donc **ce dossier est optionnel**.

Pour la remplir (une fois, depuis une machine en ligne) :

```bash
./tools/fetch-libs.sh
```

Avantages avec `lib/` présent : chargement plus rapide, fonctionnement hors ligne,
aucune requête externe vers le CDN. La CI (`tests/check-html.js`) signale en warning
si les fichiers manquent (sans échouer).
