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
echo "Librairies téléchargées dans lib/ :"
ls -la lib/
