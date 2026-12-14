#!/usr/bin/env bash
# Télécharge les librairies dans lib/ (à exécuter UNE FOIS, depuis une machine avec accès à Internet).
# Sans lib/, l'application retombe automatiquement sur le CDN (voir les blocs <script> du HTML).
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p lib
curl -fL --retry 3 -o lib/pdf.min.js        https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js
curl -fL --retry 3 -o lib/pdf.worker.min.js https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js
curl -fL --retry 3 -o lib/xlsx.full.min.js   https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js
curl -fL --retry 3 -o lib/jszip.min.js       https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js
# v5.7.0 : bundle ESM de web-llm (mode IA 100 % local) — un seul fichier, wasm embarqué
curl -fL --retry 3 -o lib/web-llm-0.2.79.mjs  https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.79/+esm
# v5.7.1 : composants OCR 100 % locaux (tesseract.js + worker + cœurs wasm + langue fra)
# -> l'OCR fonctionne hors ligne une fois lib/ servi en local (python -m http.server)
mkdir -p lib/ocr/core lib/ocr/lang/4.0.0_best_int lib/ocr/lang/4.0.0
curl -fL --retry 3 -o lib/ocr/tesseract.min.js        https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js
curl -fL --retry 3 -o lib/ocr/tesseract-worker.min.js https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js
for v in tesseract-core tesseract-core-simd tesseract-core-lstm tesseract-core-simd-lstm; do
  curl -fL --retry 3 -o lib/ocr/core/$v.wasm.js https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1/$v.wasm.js
  curl -fL --retry 3 -o lib/ocr/core/$v.wasm    https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1/$v.wasm
done
curl -fL --retry 3 -o lib/ocr/lang/4.0.0_best_int/fra.traineddata.gz https://cdn.jsdelivr.net/npm/@tesseract.js-data/fra@1.0.0/4.0.0_best_int/fra.traineddata.gz
curl -fL --retry 3 -o lib/ocr/lang/4.0.0/fra.traineddata.gz        https://cdn.jsdelivr.net/npm/@tesseract.js-data/fra@1.0.0/4.0.0/fra.traineddata.gz
echo "Librairies téléchargées dans lib/ :"
ls -la lib/ lib/ocr/
