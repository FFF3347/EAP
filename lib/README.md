# lib/ — librairies locales (optionnel)

L'application charge d'abord `lib/pdf.min.js`, `lib/pdf.worker.min.js`,
`lib/xlsx.full.min.js` et `lib/jszip.min.js` (lecture des .docx) si présents ; sinon elle retombe automatiquement sur le CDN
(cdnjs.cloudflare.com), donc **ce dossier est optionnel**.

Depuis la v5.7.0 : `lib/web-llm-0.2.79.mjs` (bundle ESM du mode IA 100 % local WebLLM/WebGPU).
Depuis la v5.7.1 : `lib/ocr/` (tesseract.js + worker + cœurs wasm + langue `fra`), pour un OCR 100 % local.

Pour la remplir (une fois, depuis une machine en ligne — ou via un miroir interne) :

```bash
./tools/fetch-libs.sh
```

Avantages avec `lib/` présent : chargement plus rapide, fonctionnement hors ligne,
aucune requête externe vers le CDN. En `file://` (double-clic), les modules ESM/worker/OCR
locaux sont bloqués par le navigateur : sers le dossier en local, ex.
`python -m http.server 8000 --bind 127.0.0.1` puis `http://localhost:8000/`.
La CI (`tests/check-html.js`) signale en warning
si les fichiers manquent (sans échouer).
