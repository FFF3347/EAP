# Assist'RH — flyer (version texte)

> **Brouillon à valider par Fred — ne pas diffuser avant validation.**
> Version texte synchronisée le 2026-12-25 avec le flyer A4 recto-verso v7.1.2 ([HTML](https://fff3347.github.io/EAP/docs/flyer-a4-recto-verso.html)) et le README. Voir l'index [FLYER-MODOP.md](FLYER-MODOP.md) pour la référence unique proposée face au doublon `docs/` / `docs/communication/`.

## Assist'RH

Prépare ton entretien annuel (EA / EP / EAP) et ta vision 360° de carrière à partir de tes propres documents.

**Stockage local · Sans compte · IA au choix** — Gemini en ligne ou intelligence artificielle exécutée dans le navigateur.

v7.1.2 · un seul fichier HTML autonome · licence CC BY-NC-SA 4.0 · page publique : https://FFF3347.github.io/EAP/

## Démarrage en 3 étapes — 2 minutes

1. **Ouvre l'appli** : double-clic sur `AssistRH-v7_1_2.html` (Gemini en ligne OK, mode local/hors ligne limité), ou, recommandé, depuis le dossier complet avec un serveur local (`python -m http.server 8000 --bind 127.0.0.1` puis `http://localhost:8000/`, après `tools/fetch-libs.sh` exécuté une fois) pour les modes local et hors ligne complets. L'application est aussi accessible en ligne depuis la page publique.
2. **Ta clé API (ou mode local)** : clé Gemini gratuite collée dans Réglages, elle reste sur cet appareil. Sans cloud : mode « IA dans le navigateur » (WebGPU), zéro clé, zéro envoi.
3. **Dépose tes documents** : glisse tous tes fichiers d'un coup (.pdf, .docx, .xlsx, .txt… ; OCR automatique sur les PDF scannés), vérifie le statut d'import, corrige type/année si besoin, puis lance l'analyse.

## Trois modes d'analyse, un seul dossier

- **Express** : un premier jet rapide — 2 à 3 chapitres essentiels, fiche A4 comprise.
- **Standard (défaut)** : le rapport complet usuel — 5 à 6 chapitres (bilan, objectifs, compétences, accompagnement…).
- **Approfondi** : tout préparer en profondeur — tous les chapitres, trajectoire carrière (Nexus) et fiche A4.

Changer de mode ne refait jamais ce qui est déjà fait. Résultats progressifs : chaque chapitre validé est lisible immédiatement, exports partiels possibles en cours de route.

## IA 100 % locale et « hors ligne strict »

En mode « IA dans le navigateur » (WebLLM/WebGPU), le modèle tourne sur ton poste ; une fois les poids en cache, l'utilisation se fait hors ligne. Le mode « hors ligne strict » bloque tout appel externe : aucune donnée ne quitte le poste. Limites du mode local : qualité inférieure au cloud, vitesse selon le GPU, contexte court.

## Confidentialité

Documents, clé, quotas et historique restent dans ton navigateur (IndexedDB/localStorage), sans compte. En mode Gemini, le contenu documentaire est transmis à Google quand tu lances une analyse (avertissement et confirmation avant envoi pour les lectures intégrales). Le masquage des e-mails/téléphones/matricules, coché par défaut, n'est pas une anonymisation complète. Vérifie la politique SI/RSSI/DPO de ton employeur avant d'analyser des données RH professionnelles avec une API externe. Détail : [PRIVACY.md](../PRIVACY.md).

## Ce que tu obtiens

- **Rapport structuré** par chapitre, avec citations traçables vers tes pièces.
- **Fiche A4** générée puis éditable, jamais écrasée.
- **Exports PDF / Word / HTML**, rapport complet ou partiel.
- **Simulation d'entretien** : mode jury et grille d'évaluation.
- **Trajectoire carrière** : vision 360° (parcours, compétences, mobilité, formation, passeport carrière).
- **Historique local** : analyses consultables et réutilisables, reprise sans rien refaire.

## Pour aller plus loin

- Mode opératoire (PDF) : [communication/AssistRH_Mode_Operatoire.pdf](communication/AssistRH_Mode_Operatoire.pdf) · [version texte](modop.md)
- Kit de communication : [communication/README.md](communication/README.md)
- Index et référence unique proposée : [FLYER-MODOP.md](FLYER-MODOP.md)
