# Confidentialité & RGPD — Assist’RH

Dernière mise à jour : v6.1.2 (v6.1.2 : relais CORS local NVIDIA `tools/nvidia-relay.py` + libellés dynamiques selon le fournisseur ; générateur intelligent de propositions SMART : 1 appel IA explicite, cache local dossier × perspective × paramètres ; v6.0.0 : socle de données Objectifs & Indicateurs SMART : stockage local `eap_objectifs600`, purgé par « Tout effacer », jamais dans l’export coffre ; extraction = 1 appel IA explicite, 0 appel à la navigation ; v5.9.6 : endpoint OpenAI-compatible personnalisé Groq/OpenRouter/Cloudflare/OVHcloud/Scaleway/Cerebras… ; v5.9.5 : NVIDIA NIM + avertissement journalisation essai ; v5.7.1 : hors ligne strict, confidentialité Gemini corrigée, ressources locales).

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
| Objectifs & indicateurs SMART extraits + propositions (v6.0.0/v6.1.0, `eap_objectifs600`) + paramètres de génération (`eap_gen610`) | localStorage, isolé par dossier × perspective | non (jamais dans l’export coffre ; purgé par « Tout effacer ») |
| Clés API | sessionStorage par défaut ; localStorage **uniquement** si tu coches « Mémoriser » (opt-in) | jamais exportées (le coffre chiffré n’inclut pas les clés) |

**Suppression / droit à l’effacement** : vider les « données de site » du navigateur pour `FFF3347.github.io`
(ou le fichier local) efface tout. **Portabilité** : l’export « coffre » (AES-GCM, mot de passe) emporte tes documents
et réglages **sans les clés API**.

## 3. Quels transferts vers l’extérieur ?

**Stockage local.** Documents, résultats, caches (index, OCR, modèles), réglages, historique : uniquement dans **ton navigateur** (IndexedDB/localStorage), sur cet appareil. Rien n’est envoyé ailleurs que ce qui est décrit ci-dessous.

**Transmissions de contenu documentaire vers Google (Gemini).** Un seul flux de *contenu* sortant : vers l’API **Google Gemini** (`generativelanguage.googleapis.com`), avec **ta** clé API personnelle, et uniquement quand **tu** lances une action IA en mode Gemini (analyse, indexation, relevés, lecture C01). Sont alors transmis :

- les **textes extraits** de tes documents (passages originaux, fiches d’indexation, relevés factuels) — masqués si l’option est cochée (voir ci-dessous) ;
- pour la **lecture C01** : le **PDF intégral** (`inlineData application/pdf`) ou les **images PNG des pages choisies** — avec leur mise en page, **non masquées** : l’appli affiche un avertissement et exige une case de confirmation avant chaque envoi ;
- les **noms de fichiers** figurent dans certains prompts (indexation).

**Transmissions de contenu documentaire vers NVIDIA (build.nvidia.com — fournisseur « NVIDIA NIM » depuis v5.9.5).** Même principe que Gemini : uniquement quand **tu** lances une action IA en mode NVIDIA, avec **ta** clé `nvapi-…`, vers `https://integrate.api.nvidia.com/v1` (`/chat/completions` + `/models`). **Version d’essai : les entrées ET les sorties sont journalisées par NVIDIA** pour améliorer ses produits (Trial Terms §3.3 : « Do not upload any confidential information or personal data ») → **ne jamais y envoyer de vraies données RH** : réservé aux tests avec documents fictifs. Les poids sont ouverts sous licence **OpenMDW-1.1** (usage commercial autorisé) : un self-host NIM/vLLM sur ton propre serveur GPU NVIDIA (≥ 24 Go) reste possible hors appli. En production SaaS NVIDIA, licence AI Enterprise payante.

**Appel depuis un navigateur (CORS) — relais local (v6.1.2).** `integrate.api.nvidia.com` ne renvoie **aucun en-tête CORS** : un navigateur ne peut donc jamais l’appeler directement (GitHub Pages, localhost ou `file://`). Assist’RH fournit `tools/nvidia-relay.py`, un relais qui écoute **uniquement sur 127.0.0.1**, répond au preflight `OPTIONS` avec les en-têtes CORS et forward vers NVIDIA en transmettant l’en-tête `Authorization` reçu ; il **ne journalise jamais le contenu** (chemin + statut + tailles uniquement). La clé `nvapi-…` transite donc uniquement `127.0.0.1 → NVIDIA`. **Ne jamais utiliser de proxy CORS tiers/public** : il verrait la clé et les documents. En mode « hors ligne strict », ne pas lancer le relais : il contacterait NVIDIA à ta place (le garde-fou navigateur ne voit pas cette sortie).

**Transmissions vers tout endpoint OpenAI-compatible personnalisé (depuis v5.9.6).** Le fournisseur « Endpoint perso » envoie la liste des modèles (`GET {base}/models`) et les contenus documentaires (`POST {base}/chat/completions`, Bearer) vers la **base URL que tu as saisie** (pré-réglages : Groq, OpenRouter, Cloudflare Workers AI, OVHcloud AI Endpoints, Scaleway Generative APIs, Cerebras, NVIDIA NIM). La confidentialité dépend donc entièrement du fournisseur choisi : 🇫🇷 **OVHcloud AI Endpoints** et **Scaleway** (UE) annoncent zéro rétention et aucun entraînement ; les fournisseurs US (Groq : logs d’abus ≤ 30 j aux US ; OpenRouter : politiques variables selon le modèle amont, certains « stealth » journalisent ; Cloudflare : pas d’entraînement annoncé ; Cerebras : pas de rétention ni entraînement annoncé) traitent les données côté US. **Règle** : jamais de vraies données RH vers un endpoint sans validation SI/RSSI/DPO ; l’avertissement `#custom-warn596` s’affiche en permanence dans ce mode.

**Appels techniques** (distincts des contenus) : liste des modèles Gemini (`GET /v1beta/models`, au démarrage si une clé est mémorisée et mode Gemini, ou au clic sur ↻), vérification de version en ligne (`api.github.com`, uniquement si un PAT GitHub optionnel est enregistré), téléchargement de ressources (voir §4). Aucun contenu de document n’y est transmis.

**Clé API.** Par défaut, la clé ne vit que dans l’onglet (sessionStorage) et n’est jamais écrite dans un fichier. La case **« Mémoriser »** (opt-in) la conserve dans le localStorage **de cet appareil uniquement** ; elle est **jamais exportée** (le coffre chiffré AES-GCM exclut les clés) et supprimable via « Effacer de cet appareil » / les données de site du navigateur.

**Masquage ≠ anonymisation complète.** L’option « masquer e-mails, téléphones et matricules » (cochée par défaut, **tout fournisseur en ligne : Gemini et NVIDIA**) remplace ces motifs dans les textes envoyés. Elle ne couvre **pas** : les noms propres, le texte libre, les montants, ni surtout les **PDF/images envoyés en intégral** (C01), où rien n’est masqué. Ce n’est donc pas une anonymisation au sens RGPD.

**Conditions officielles de l’API Gemini** ([ai.google.dev/gemini-api/terms](https://ai.google.dev/gemini-api/terms), Additional Terms en vigueur au 23/03/2026) :

- **En France / EEA / Suisse / UK** : même le **palier gratuit** est traité selon les termes « Paid Services » — Google **n’utilise pas** tes contenus envoyés (prompts, fichiers, PDF, images) pour améliorer ses produits et il n’y a **pas de relecture humaine du contenu** ; un traitement selon le DPA (sous-traitant) s’applique, avec une journalisation limitée à la détection d’abus.
- **Hors EEA** : le **palier gratuit** (« Unpaid Services ») peut utiliser les contenus envoyés **et les réponses** pour améliorer les produits Google, avec **relecture/annotation humaine possible** (contenu déconnecté de ta clé/compte avant relecture) — « do not submit sensitive, confidential, or personal information ».
- **Palier payant** (compte Cloud avec facturation) : contenus non utilisés pour l’entraînement, traitement sous DPA, journalisation limitée.

**Aucune conformité RGPD n’est revendiquée automatiquement** par Assist’RH : l’éditeur de l’API est responsable de ses propres bases légales ; **toi**, tu dois respecter la politique SI/RSSI/DPO de ton employeur avant d’analyser des données RH professionnelles (voir §6).

## 4. Ressources externes : téléchargements (jamais de contenu documentaire) vs mode hors ligne strict

Deux flux **distincts** :

- **Contenu de tes documents** : voir §3 — uniquement vers l’API du fournisseur en ligne choisi (Gemini, NVIDIA NIM ou endpoint OpenAI-compatible perso), sur action explicite, jamais en mode hors ligne strict.
- **Téléchargements de ressources** (bibliothèques, cœur wasm, poids de modèles, langue OCR) : aucun contenu de document n’y est transmis (seule l’IP de la requête est visible du serveur) :
  - **au démarrage** : plus **aucune police distante** depuis v5.7.1 (pile de polices système) ; si `lib/` est absent, repli CDN pour `pdf.js`, `xlsx`, `jszip` (cdnjs.cloudflare.com) ;
  - **à la demande** : `tesseract.js` + worker + cœurs wasm + langue `fra` depuis `cdn.jsdelivr.net` — **vendangés dans `lib/ocr/`** par `tools/fetch-libs.sh` depuis v5.7.1 (OCR 100 % local une fois `lib/` servi en local) ;
  - **mode IA 100 % local (v5.7.0/v5.7.1)** : `web-llm` est **vendangé dans `lib/web-llm-0.2.79.mjs`** par `tools/fetch-libs.sh` et chargé localement d’abord (CDN uniquement en secours) ; les **poids du modèle** viennent de Hugging Face **ou d’un miroir interne** (champ « Miroir de poids »), puis sont mis en cache (IndexedDB, `useIndexedDBCache`) : ensuite le mode local fonctionne **hors-ligne** ;
  - **vérification de version** : `api.github.com` uniquement si un PAT optionnel est enregistré (jamais de contenu).

**Deux méthodes de démarrage** : (1) **double-clic** sur le fichier HTML (`file://`) — lecture des documents et Gemini en ligne fonctionnent, mais les modules ESM locaux (web-llm), le worker OCR local et certaines sondes sont bloqués par le navigateur en `file://` ; (2) **recommandé pour le local/hors ligne** : depuis le dossier complet, `python -m http.server 8000 --bind 127.0.0.1` puis `http://localhost:8000/` — avec `tools/fetch-libs.sh` exécuté une fois (machine en ligne, ou miroir interne), `lib/` rend l’appli autonome.

**Mode « hors ligne strict » (v5.7.1, case dans Réglages).** Une garde réseau (installée avant tout chargement, sur `fetch`, `XMLHttpRequest`, `sendBeacon`) bloque et compte **toute requête vers un hôte externe** (tout ce qui n’est pas localhost/127.0.0.1 ou same-origin) : **0 appel Gemini ni NVIDIA NIM** — y compris le catalogue des modèles, même avec une clé mémorisée — 0 appel CDN, 0 appel GitHub, et **aucun basculement automatique vers une IA cloud** (en mode IA locale sans modèle chargé, l’appli affiche une erreur explicite au lieu d’appeler Gemini). Les fonctionnalités incompatibles sont désactivées avec un message explicatif (lecture C01, liste des modèles, vérification de version, repli CDN de web-llm/OCR). La **préparation** (téléchargement initial : `tools/fetch-libs.sh` + premier « Charger le modèle », éventuellement via le miroir interne) reste distincte de la **phase d’utilisation hors ligne**.

**Diagnostic « État hors ligne »** (Réglages → bouton « Vérifier la capacité hors ligne ») : liste WebGPU/adaptateur, présence des libs `lib/`, poids du modèle en cache IndexedDB, protocole — et n’affiche **« HORS LIGNE OPÉRATIONNEL » que si tous les prérequis sont réunis** ; sinon « NON hors ligne opérationnel » + la liste des prérequis manquants.

**Limites réelles des modèles locaux (WebLLM/WebGPU)** : qualité inférieure aux modèles cloud de pointe, vitesse très dépendante du GPU (VRAM ; adaptateur « fallback » = calcul logiciel très lent), **contexte court** (4 096–16 384 tokens selon le réglage — les documents longs sont tronqués, à ajouter un par un), et chargement initial de ~1 à 2 Go de poids. Le mode hors ligne strict **ne s’affiche jamais comme opérationnel** si l’un de ces prérequis manque.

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

**Aucune conformité RGPD automatique** : Assist’RH est un outil local sans certification ; c’est à l’employeur (DPO/RSSI) et à toi de définir la base légale et les mesures appropriées (voir §3 pour les conditions Google applicables selon le palier et la zone EEE/hors-EEE).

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

## 9. Minimisation avant envoi IA (v6.1.1, contre-audit) et données GPEC/compétences

Depuis la v6.1.1 (contre-audit de la v6.1.0), les traitements **Objectifs & SMART** appliquent une **minimisation structurelle avant toute transmission à un fournisseur IA en ligne**, même si la case « masquer e-mails/téléphones/matricules » est décochée :

- **lignes entières exclues** (remplacées par un marqueur) : données médicales, de handicap (MDPH/RQTH…), de situation familiale (congés familiaux, enfants à charge, domicile…) et identifiants (n° de sécurité sociale/NNI complet, etc.) — ce n'est ni une consigne dans le prompt ni une simple liste de mots-clés côté IA : la donnée ne quitte jamais l'appareil ;
- **identifiants masqués** : e-mails, téléphones, NNI, matricules → `[identifiant]` / `[NNI]` ;
- **prévisualisation** : compteurs affichés (rapport + métriques « masquage : X ligne(s) exclue(s), Y id. masqué(s) ») pour voir ce qui a été exclu ;
- **en mode IA locale (WebLLM) et hors ligne strict**, aucun masquage n'est appliqué (rien ne quitte l'appareil) et aucun appel cloud n'est tenté.

Le masquage n'est **pas une anonymisation complète** (les noms restent visibles) : ne transmets que ce qui est nécessaire et pertinent, conformément à la politique SI/RSSI/DPO de ton employeur.

**GPEC & compétences (v6.1.1)** : le référentiel (`eap_refcomps611`) et les évaluations (`eap_competences611`) restent **100 % locaux**, isolés par dossier × perspective, purgés par « Tout effacer », **jamais exportés dans le coffre** et jamais envoyés à l'IA hors du bloc « compétences » explicitement sélectionné (lui-même minimisé). Les données médicales/handicap/familiales restent exclues des objectifs et de toute évaluation professionnelle. Une compétence n'est jamais une habilitation ; un quiz non plus ; l'IA n'attribue jamais de niveau de maîtrise.

## 10. Renforts v6.1.3 (contre-audit C02/C03) : valeurs sensibles, alias de documents, aperçu de l’envoi, archive GPEC

La minimisation d'avant-envoi (v6.1.1, §9) est renforcée en v6.1.3 :

- **les valeurs sensibles ne survivent plus après leur libellé** : une ligne du type « Diagnostic : X » (ou MDPH, RQTH, situation familiale, NNI…) voit **la ligne entière exclue** — la valeur X ne part jamais. En cas de doute, le passage entier est exclu (« exclusion prudente »). Cela s'applique dans **tous les modes, y compris l’IA locale** (les données médicales, familiales et de handicap ne doivent pas influencer les objectifs ni l’évaluation professionnelle, même hors ligne) ; seuls les identifiants (e-mails, téléphones, NNI, matricules) restent en clair **en mode local** puisque rien ne quitte alors l’appareil.
- **les noms de fichiers réels sont remplacés par des alias neutres** (« Document DOC1 » ou l’alias saisi) dans tout contenu transmis à l’IA ; les alias restent cliquables localement pour retrouver le document.
- **aperçu facultatif de l’envoi** (« 👁 Aperçu de l’envoi » dans le générateur d’objectifs) : montre localement, **sans aucun envoi**, le contenu réellement transmis (minimisé + alias), avec les compteurs d’exclusion.
- le masquage imparfait n’est **jamais présenté comme une anonymisation garantie** : les noms et le texte libre restent visibles côté fournisseur en ligne ; la sélection des données professionnelles pertinentes reste de la responsabilité de l’utilisateur (aperçu + exclusions structurelles).
- **migration GPEC legacy non destructive (C03)** : les anciennes données `assitrh_autoeval501` ne sont supprimées qu’**après** une écriture vérifiée (relecture + contrôle d’intégrité), sont archivées de façon **réversible** dans `eap_competences611_archive`, restent récupérables par réaffectation **manuelle** uniquement (jamais auto-attachées à un autre salarié), et la migration est réexécutable sans doublon ni écrasement.
- **citations (C04)** : toute valeur numérique, unité, date ou pourcentage citée par l’IA doit exister dans le document source analysé — une contradiction (« 90 % » cité pour une source à « 10 % ») est **rejetée**, jamais validée silencieusement ; les citations exactes sont distinguées des reformulations.


## 11. Bibliothèques métiers locales (v6.6.0)

- Les bibliothèques métiers (APA, Qualité de Fourniture, Agences Interventions) sont stockées **uniquement en local** (clé `eap_biblio660`), importées depuis un **fichier JSON choisi par l’utilisateur** : **aucun appel réseau**, aucune dépendance, aucune obligation (l’app fonctionne normalement sans bibliothèque installée ; des exemples 100 % fictifs, statut `exemple-fictif-non-officiel`, sont intégrés).
- **Validation stricte à l’import** : schéma `1.0.0`, famille connue, ids stables uniques, métadonnées complètes (version, date, périmètre, statut de validation, conditions de réutilisation) ; une source marquée « privé / confidentiel / secret » est **refusée** — aucun contenu privé ou non autorisé n’est jamais importé ; le réimport d’un même id remplace la bibliothèque (jamais de doublon).
- La consultation (détection des familles dans le dossier, liste des ressources) est **100 % locale : 0 appel IA**.
- Les contenus **fictifs/exemples de test ne sont jamais transmis** à l’IA hors « mode démonstration » explicite (case dédiée, panneau avancé) : démo et fixtures de recette uniquement.
- Seules les ressources des familles **cochées et réellement transmises** peuvent être citées (`biblioRefs` filtrées), avec leur **version conservée** (`biblioRefsDetail`) ; une validation technique du JSON ne vaut **pas** autorisation métier : un statut « officiel/validé métier » exige `meta.autorisationEcrite`.
- La provenance d’origine (`source`) est conservée à l’import, distincte du nom du fichier (`fichierImport`) ; l’écriture est vérifiée par relecture et l’ancienne bibliothèque restaurée en cas d’échec.
- Si l’utilisateur coche une famille, un bloc « Bibliothèques métiers » est ajouté au prompt de génération **uniquement sur cette sélection explicite**, et il est **minimisé ligne à ligne avant tout envoi** : identifiants (NNI, e-mails, téléphones) masqués **en ligne** (`[NNI]`/`[identifiant]`) pour que l’id de ressource reste citable, lignes médicales/handicap/familiales exclues entières, **jamais de texte brut en cas d’échec de la protection**. Aucun transfert automatique de ressource vers une IA externe n’existe hors ce bloc explicite.
- Les `biblioRefs` enregistrées sur une proposition sont filtrées aux ressources réellement présentes localement (jamais de référence inventée). Un quiz/ressource pédagogique n’est ni une habilitation ni une validation de compétence.
- L’export de bibliothèques (`biblioExporter660`) ne concerne que les bibliothèques importées localement — il ne contient **aucune clé API** (coffre inchangé).

## 12. Parcours de professionnalisation (v6.7.0)

- Le calcul des pistes est **100 % local et déterministe** : **0 appel IA** à la navigation, la consultation, la validation (retenir/écarter) ou l’export. Les recommandations s’appuient uniquement sur des données déjà présentes (documents sélectionnés, GPEC, bilan, bibliothèques **validées non fictives**, contexte saisi).
- Aucune donnée médicale, de handicap ou de situation familiale n’alimente les recommandations (les protections d’avant-envoi s’appliquent de toute façon).
- La personnalisation IA n’intervient **que sur clic explicite** (1 appel), avec un prompt **minimisé ligne à ligne** (identifiants masqués en ligne, lignes sensibles exclues, jamais de brut en cas d’échec) ; les suggestions IA sont validées localement (types autorisés uniquement) et l’IA n’attribue **jamais** de niveau de compétence.
- Stockage local isolé par dossier × perspective (`eap_parcours670`, vidé avec les autres clés `eap_`) ; suggestions et décisions de l’utilisateur distinctes ; aucune note de performance, aucun classement, aucune décision RH automatisée.

## 13. Socle stratégique public — alignement Enedis PIH 2030 (v6.8.0)

- Le socle embarqué (`stratSocle680`) et `docs/objectifs-smart/fixtures/enedis-pih2030-v1.1.0.json` ne contiennent que des **orientations publiques** citées depuis des pages publiques d'enedis.fr (`sourceUrl` par ressource, date de consultation, périmètre, version). **Aucun appel réseau** n'est jamais fait vers ces domaines : ce sont des références textuelles.
- Le rattachement stratégique est calculé **100 % en local** (mots-clés de l'orientation présents dans le texte du dossier) : seules les orientations pertinentes (≤ 3) sont retenues ; **aucun rattachement artificiel** quand rien ne correspond.
- Seules ces orientations publiques pertinentes alimentent le **même** appel IA de génération des objectifs (0 appel supplémentaire), minimisées ligne à ligne avant envoi. Les bibliothèques « strategie » **importées** ne partent que sur sélection explicite (case famille), et les contenus fictifs restent exclus hors mode démonstration.
- Règles absolues intégrées au prompt : ne **jamais** transposer directement une ambition nationale en objectif individuel (déclinaisons adaptées au poste, mesurables et maîtrisables uniquement) ; en sécurité, seules la **prévention** et la **transparence des remontées** sont valorisées — **jamais** la sous-déclaration d'événements.
- Les **orientations officielles (publiques)** sont distinguées des **exemples de déclinaison proposés par Assist'RH (non officiels)** ; version, date et source de chaque orientation utilisée sont conservées (`stratRefsDetail`) pour la traçabilité historique.
- **Mise à jour sans refonte** : remplacer le fichier JSON (version/dateMaj) et le réimporter localement (même id = remplacement) ; aucune donnée personnelle n'est stockée avec le socle (aucune nouvelle clé).
