#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Relais CORS local pour l'API NVIDIA NIM (build.nvidia.com / integrate.api.nvidia.com).

Pourquoi ce relais ?
  integrate.api.nvidia.com ne renvoie AUCUN en-tête CORS (Access-Control-Allow-Origin),
  ni au preflight OPTIONS ni aux réponses : un navigateur ne peut donc JAMAIS l'appeler
  directement, quelle que soit l'origine (GitHub Pages, localhost, file://).
  Ce relais écoute UNIQUEMENT sur 127.0.0.1, répond au preflight OPTIONS avec les
  en-têtes CORS, et retransmet vers l'amont en forwardant l'en-tête Authorization reçu.
  Il ne journalise JAMAIS le contenu des requêtes (chemin + statut + tailles uniquement).

Utilisation :
  python3 tools/nvidia-relay.py                        # port 8787 par défaut
  PORT=9000 python3 tools/nvidia-relay.py              # port personnalisé
  NVIDIA_UPSTREAM=https://integrate.api.nvidia.com python3 tools/nvidia-relay.py

Dans Assist'RH (v6.1.2+) :
  Réglages -> Fournisseur d'IA -> « Endpoint OpenAI-compatible perso »
  - Base URL  : http://127.0.0.1:8787/v1
  - Modèle    : nvidia/nemotron-3.5-lightning-30b-a3b
  - Clé API   : ta clé nvapi-… (elle transite 127.0.0.1 -> NVIDIA uniquement)

Confidentialité :
  - Le relais écoute sur 127.0.0.1 uniquement : aucune autre machine ne peut l'utiliser.
  - Ne JAMAIS passer par un proxy CORS tiers/public : il verrait la clé et les documents.
  - Version d'essai NVIDIA : entrées ET sorties journalisées par NVIDIA (Trial Terms §3.3)
    -> documents FICTIFS uniquement, jamais de vraies données RH.
  - Ne PAS utiliser ce relais en mode « hors ligne strict » d'Assist'RH : le relais
    contacte NVIDIA à ta place (le garde-fou navigateur ne voit pas cette sortie).
"""
import http.server
import os
import sys
import urllib.error
import urllib.request

PORT = int(os.environ.get("PORT", "8787"))
UPSTREAM = os.environ.get("NVIDIA_UPSTREAM", "https://integrate.api.nvidia.com").rstrip("/")


class Relay(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "authorization, content-type")
        self.send_header("Access-Control-Max-Age", "600")

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def _forward(self, method):
        length = int(self.headers.get("Content-Length") or 0)
        body = self.rfile.read(length) if length else None
        req = urllib.request.Request(UPSTREAM + self.path, data=body, method=method)
        for h in ("Authorization", "Content-Type"):
            v = self.headers.get(h)
            if v:
                req.add_header(h, v)
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                data, status, hdrs = r.read(), r.status, r.headers
        except urllib.error.HTTPError as e:
            data, status, hdrs = e.read(), e.code, e.headers
        except Exception as e:
            data = ("relais: amont injoignable: %s" % e).encode("utf-8", "replace")
            status, hdrs = 502, {}
        self.send_response(status)
        self._cors()
        self.send_header("Content-Type", (hdrs.get("Content-Type") if hdrs else None) or "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)
        # journal minimal : chemin + statut + tailles, JAMAIS le contenu ni la clé
        sys.stderr.write("[relay] %s %s -> HTTP %s (%d o -> %d o, contenu non journalisé)\n"
                         % (method, self.path, status, length, len(data)))

    def do_GET(self):
        self._forward("GET")

    def do_POST(self):
        self._forward("POST")

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Relay)
    print("Relais NVIDIA local : http://127.0.0.1:%d/v1 -> %s/v1" % (PORT, UPSTREAM))
    print("Dans Assist'RH : fournisseur « Endpoint OpenAI-compatible perso », base URL = http://127.0.0.1:%d/v1" % PORT)
    print("Écoute 127.0.0.1 uniquement, aucun contenu journalisé. Ctrl+C pour arrêter.")
    srv.serve_forever()
