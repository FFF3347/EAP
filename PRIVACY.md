# Confidentialité & RGPD — Assist’RH

Dernière mise à jour : v5.2.1 (préparation au passage du dépôt en public).

## 1. Principe général

**Assist’RH est une application 100 % côté client** : un seul fichier HTML (`AssistRH-*.html`) qui s’exécute
dans ton navigateur. Il n’y a **pas de compte, pas de serveur applicatif, pas de base de données centrale**,
**pas de cookie, pas d’analytics, pas de télémétrie, pas de tracker** dans l’application.

## 2. Où sont stockées tes données ?

Uniquement **dans ton navigateur** (profil utilisateur) :

| Donnée | Stockage | Sortie de l’appareil ? |
|---|---|---|
| Documents importés (PDF/texte…) | mémoire + cache IndexedDB | non (sauf analyse, §3) |
| Cache OCR / index documentaire | IndexedDB | non (sauf ré-indexation, §3) |
| Réglages, identité, échéances, historique, snapshots | localStorage | non |
| Clés API | sessionStorage par défaut ; localStorage **uniquement** si tu coches « Mémoriser » (opt-in) | jamais exportées (le coffre chiffré n’inclut pas les clés) |

**Suppression / droit à l’effacement** : vider les « données de site » du navigateur pour `FFF3347.github.io`
(ou le fichier local) efface tout. **Portabilité** : l’export « coffre » (AES-GCM, mot de passe) emporte tes documents
et réglages **sans les clés API**.

## 3. Quels transferts vers l’extérieur ?

Un seul : **vers l’API Google Gemini** (`generativelanguage.googleapis.com`), et uniquement quand **tu** lances
une indexation ou une analyse, avec **ta** clé API personnelle. Le contenu envoyé est celui des documents
sélectionnés. L’**anonymisation** (e-mails, téléphones, matricules) est **activée par défaut** ; les noms propres
ne sont pas masqués — relis-toi avant envoi.

Le bouton « 🔍 Vérifier la version » peut appeler l’API REST GitHub (`api.github.com`) si un token GitHub (PAT)
optionnel est enregistré sur l’appareil ; aucun document n’est transmis dans ce cas.

## 4. Ressources externes : téléchargements vs envois de contenu

Deux flux **distincts** :

- **Contenu de tes documents** : envoyé **uniquement** à l’API Google Gemini, avec **ta** clé, lors d’une
  indexation/analyse (cf. §3). Aucune donnée de document n’est envoyée ailleurs.
- **Téléchargements de ressources** (bibliothèques, police, modèles) : aucun contenu de document n’y est
  transmis (seule l’IP de la requête est visible du CDN) :
  - au **démarrage** : la police Plus Jakarta Sans (`fonts.googleapis.com`) ;
  - si `lib/` est absent : `pdf.js`, `xlsx`, `jszip` (cdnjs.cloudflare.com) — `tools/fetch-libs.sh`
    les « vendange » dans `lib/` pour supprimer ces appels au démarrage ;
  - **à la demande** : `tesseract.js` (OCR des PDF scannés) depuis `cdn.jsdelivr.net` ;
  - **mode IA 100 % local (v5.7.0)** : `web-llm` est **vendangé dans `lib/web-llm-0.2.79.mjs`** par
    `tools/fetch-libs.sh` et chargé localement d'abord (CDN uniquement en secours) ; les **poids du modèle**
    proviennent de Hugging Face **ou d'un miroir interne** (champ « Miroir de poids »), puis sont mis en cache
    (IndexedDB) : ensuite le mode local fonctionne **hors-ligne**. Aucun contenu de document n'est transmis
    à ces ressources (seule l'IP de la requête est visible). En `file://`, les modules ESM locaux étant bloqués
    par le navigateur, servez l'app en local (`python -m http.server`) pour profiter de `lib/`.

**Promesse « 100 % sans CDN / hors ligne »** : elle n’est tenue que si, **réseau externe bloqué** (hors localhost) :
le démarrage de l’app, l’OCR d’un PDF scanné et le chargement du modèle local fonctionnent tous. À ce jour ce
n’est **pas** le cas (la police, tesseract.js et web-llm restent externes) : ne pas présenter l’application comme
« 100 % sans CDN » tant que ces trois ressources ne sont pas vendangées et testées dans ces conditions.

## 5. Hébergement du site (GitHub Pages)

Ce dépôt public est servi en statique par **GitHub Pages** (`https://FFF3347.github.io/EAP/`).
L’application elle-même ne transmet **aucune donnée à GitHub** ; GitHub peut toutefois journaliser les accès
serveur (adresse IP, user-agent, horodatage) conformément à sa propre déclaration de confidentialité :
<https://docs.github.com/fr/site-policy/privacy-policies/github-privacy-statement>.
L’utilisation de GitHub (compte, dépôt) est soumise aux conditions de GitHub.

## 6. Utilisation professionnelle / employeur

Assist’RH traite des **données personnelles professionnelles** (entretiens, évaluations, rémunération…).
Avant d’analyser des documents RH professionnels :

- vérifie la **politique SI / RGPD de ton employeur** — certains interdisent d’envoyer des données RH
  à un service externe (API cloud) ;
- garde l’**anonymisation activée** ;
- sur un poste professionnel, les données restent dans le profil navigateur du poste : pense à la politique
  de ton employeur sur les données stockées localement et sur l’usage d’outils personnels au travail.

L’auteur du projet n’est pas responsable de l’usage fait des données de tiers.

## 7. Contact

Signaler une question de confidentialité : ouvrir une issue sur <https://github.com/FFF3347/EAP/issues>
(ou via l’onglet Security → « Report a vulnerability » pour un problème de sécurité — voir `SECURITY.md`).

## 8. Mode discret & consentements (poste professionnel)

Depuis la v5.2.2, l’app propose dans **Réglages** :

- **🕶 Mode discret** : rien n’est persisté sur le poste — clés API en session uniquement (« Mémoriser » désactivé),
  aucune écriture localStorage/IndexedDB, effacement complet à la fermeture de l’onglet. Cela protège **tes données**
  sur un poste partagé ; cela ne masque pas l’utilisation de l’outil auprès du SI de l’employeur.
- **✅ Consentements** : journal **local** des autorisations — accord écrit de l’employeur (RSSI/DPO) pour l’usage
  d’une IA externe sur des données pro, et consentements des collègues sélectionnés avec lesquels tu partages
  des éléments (privilégier l’export « dossier démo anonymisé »).

**Shadow IA** : si la politique de ton employeur interdit les IA « shadow », aucune fonctionnalité de l’app ne permet
de contourner cette règle ; recueille d’abord l’autorisation écrite, puis utilise l’outil dans ce périmètre.
