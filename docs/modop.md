# Assist'RH — mode opératoire (version texte)

> **Brouillon à valider par Fred — ne pas diffuser avant validation.**
> Version texte synchronisée le 2026-12-25 avec le README v7.1.2 et le flyer A4 recto-verso v7.1.2. Elle complète, sans le remplacer, le [mode opératoire PDF](communication/AssistRH_Mode_Operatoire.pdf) du kit de communication v7.1.x (3 pages : démarrage, entretien et objectifs SMART, simulateur GF/NR et mobilité, d'après `docs/communication/README.md`). Aucune fonction nouvelle n'est décrite ici. Voir l'index [FLYER-MODOP.md](FLYER-MODOP.md).

## Principe

Assist'RH prépare ton entretien annuel (EA / EP / EAP) et ta vision 360° de carrière dans un seul fichier HTML autonome, en stockage local, sans compte, avec IA au choix : Gemini en ligne sur action explicite, ou IA exécutée dans le navigateur, ou mode hors ligne strict.

Version concernée : **v7.1.2** (`AssistRH-v7_1_2.html`). Page publique : https://FFF3347.github.io/EAP/

## 1. Démarrer

Deux façons d'ouvrir l'application :

1. **Ouverture directe** : double-clic sur `AssistRH-v7_1_2.html` (`file://`), aucune installation. Lecture PDF/DOCX/XLSX et Gemini en ligne fonctionnent ; le mode IA locale / hors ligne strict y est limité (modules locaux bloqués par le navigateur, repli réseau possible).
2. **Exécution locale recommandée** (mode local et hors ligne complets) : depuis le dossier complet de l'application, lance `python -m http.server 8000 --bind 127.0.0.1` puis ouvre `http://localhost:8000/`. Avec `tools/fetch-libs.sh` exécuté une fois, les librairies et l'OCR sont locaux, sans appel CDN au démarrage.

À chaque ouverture, la page d'accueil propose trois modes de lancement : **Normal / Assisté / Ultra simple** (en ultra simple, seuls 3 gros boutons : importer, analyser, voir mes rapports).

## 2. Choisir le mode d'IA

- **Gemini en ligne** : colle ta clé API gratuite (obtenue sur `aistudio.google.com/apikey`) dans **Réglages** ; elle reste sur cet appareil. Quand tu lances une analyse en mode Gemini, le contenu documentaire est transmis à Google (voir section Confidentialité).
- **IA dans le navigateur** (WebLLM/WebGPU, Chrome/Edge récents) : zéro clé, zéro envoi vers le cloud ; le modèle tourne sur ton poste. Préparation une fois en ligne (ou miroir interne), puis utilisation hors ligne avec les poids en cache.
- **Hors ligne strict** : bloque toute requête externe (Gemini, CDN, GitHub) ; le diagnostic « État hors ligne » n'affiche « hors ligne opérationnel » que si tous les prérequis sont réunis.

## 3. Importer tes documents

Dépose tes documents d'un coup (.pdf, .docx, .xlsx, .txt… ; OCR automatique sur les PDF scannés). Vérifie le statut d'import (par exemple « 36/36 importé(s) »), corrige type/année si besoin, puis lance l'analyse. Le cache incrémental par empreinte de contenu évite de réindexer ce qui n'a pas changé : relancer, renommer ou ajouter une pièce ne refait pas le travail déjà fait.

## 4. Analyser

Trois modes d'analyse, avec reprise sans rien refaire et résultats progressifs (chaque chapitre validé lisible immédiatement) :

- **Express** : premier jet rapide, 2 à 3 chapitres essentiels, fiche A4 comprise.
- **Standard (défaut)** : rapport complet usuel, 5 à 6 chapitres.
- **Approfondi** : tous les chapitres, trajectoire carrière et fiche A4.

Le rapport est structuré par chapitre, chaque fait cité et traçable vers la pièce source. La fiche A4 générée reste éditable et n'est jamais écrasée. Exports PDF / Word / HTML, complets ou partiels.

Fonctions complémentaires décrites dans le README et le flyer : simulation d'entretien (mode jury + grille), vision 360° carrière (trajectoire Nexus, passeport, mobilité, formation), historique local, objectifs SMART et parcours pro.

## 5. Confidentialité — à lire avant usage professionnel

- **Stockage local** : documents, résultats, caches, réglages et historique dans ton navigateur uniquement (IndexedDB/localStorage). Pas de compte, pas de cookie, pas d'analytics, pas de serveur.
- **Transmissions explicites** : en mode Gemini (ou autre fournisseur en ligne choisi), le contenu documentaire est transmis au fournisseur quand tu lances une analyse/indexation ; certaines lectures envoient le PDF intégral ou les images des pages, non masquées, avec avertissement et confirmation obligatoires avant envoi.
- **Masquage** : e-mails/téléphones/matricules masqués par défaut, mais ce n'est pas une anonymisation complète (noms propres et texte libre restent visibles).
- **Employeur** : avant d'analyser des données RH professionnelles avec une API externe, vérifie la politique SI/RGPD de ton employeur (autorisation RSSI/DPO). Détail complet : [PRIVACY.md](../PRIVACY.md) et [SECURITY.md](../SECURITY.md).
- **Effacement** : « Effacer de cet appareil » purge les données locales.

## 6. Dépannage express (d'après le flyer v7.1.2)

- Bannière « clé absente » : colle ta clé dans Réglages ; le tag en haut doit afficher v7.1.2.
- Un fichier n'apparaît pas : vérifie le statut d'import et la liste des fichiers non lus ; laisse l'OCR finir sur les PDF scannés, re-dépose si besoin.
- Rapport interrompu : « Reprendre les analyses interrompues » ne refait que les chapitres manquants.
- Quotas du palier gratuit : mode Auto recommandé (relais entre modèles en cas de surcharge), éviter les heures de pointe, laisser des pauses entre analyses.

## Références

- Flyer de référence proposé : [flyer-a4-recto-verso.html](https://fff3347.github.io/EAP/docs/flyer-a4-recto-verso.html) · [version texte](flyer.md)
- Mode opératoire PDF (kit v7.1.x) : [communication/AssistRH_Mode_Operatoire.pdf](communication/AssistRH_Mode_Operatoire.pdf)
- Kit de communication : [communication/README.md](communication/README.md)
- Index, doublon et référence unique proposée : [FLYER-MODOP.md](FLYER-MODOP.md)
