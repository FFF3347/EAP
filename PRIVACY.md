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

## 4. Bibliothèques externes (CDN)

Si le dossier `lib/` n’est pas présent (non « vendangé »), le navigateur charge à la demande :
`pdf.js`, `xlsx`, `jszip` (cdnjs.cloudflare.com) et `tesseract.js` / `web-llm` (cdn.jsdelivr.net).
La police **Plus Jakarta Sans** est chargée depuis `fonts.googleapis.com` à chaque chargement en ligne
(aucune donnée envoyée, mais l’IP est visible de ce CDN) ; pour éviter cet appel, remplacer le `<link>`
de police par une police locale ou `system-ui`.
**Aucune donnée de document n’est envoyée à ces CDN** (ce sont de simples requêtes de bibliothèques ; l’IP est
visible du CDN, comme pour toute ressource web). Pour un fonctionnement **100 % sans CDN** : exécuter
`tools/fetch-libs.sh` puis valider le dossier `lib/` dans le dépôt.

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
