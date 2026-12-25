# Assist'RH (EAP) — flyer et mode opératoire (index synchronisé)

> **Brouillon à valider par Fred — ne pas diffuser, ne pas fusionner avant validation.**
> Index créé le 2026-12-25 pour synchroniser les références flyer / modop et proposer une référence unique.
> Aucun document existant n'est supprimé ni déplacé par cette proposition. Aucune donnée personnelle n'est contenue dans ce document.

## Références actuelles (état vérifié sur `main` le 2026-12-25)

Application : **v7.1.2** (`AssistRH-v7_1_2.html`, d'après le README).

| Support | Version annoncée | Lien |
| --- | --- | --- |
| Portail / page publique | — | https://FFF3347.github.io/EAP/ |
| Application en ligne | v7.1.2 | https://FFF3347.github.io/EAP/AssistRH-v7_1_2.html |
| Flyer A4 recto-verso HTML (Pages) | **v7.1.2** | https://fff3347.github.io/EAP/docs/flyer-a4-recto-verso.html |
| Flyer A4 recto-verso PDF (`docs/`) | v7.1.1 d'après le README | [flyer-a4-recto-verso.pdf](flyer-a4-recto-verso.pdf) |
| Flyer A4 communication PDF (`docs/communication/`) | kit v7.1.x, préparé à partir de v7.1.1 | [communication/AssistRH_Flyer_A4.pdf](communication/AssistRH_Flyer_A4.pdf) |
| Flyer communication PNG | kit v7.1.x | [communication/AssistRH_Flyer_A4.png](communication/AssistRH_Flyer_A4.png) |
| Mode opératoire PDF (`docs/communication/`) | kit v7.1.x, 3 pages | [communication/AssistRH_Mode_Operatoire.pdf](communication/AssistRH_Mode_Operatoire.pdf) |
| Kit de communication (index) | v7.1.x | [communication/README.md](communication/README.md) |
| Version texte du flyer | synchronisée 2026-12-25 | [flyer.md](flyer.md) |
| Version texte du modop | synchronisée 2026-12-25 | [modop.md](modop.md) |

## ⚠️ Doublon flyer `docs/` / `docs/communication/` — référence unique proposée

Deux flyers coexistent, avec des versions annoncées différentes :

1. `docs/flyer-a4-recto-verso.html` + `.pdf` : flyer technique A4 recto-verso (2 pages). Le HTML annonce **v7.1.2** ; le README annonce le PDF comme « édition PDF technique de référence **v7.1.1** ». À noter aussi : le pied de page du recto HTML mentionne encore « Assist'RH v6.1.1 » alors que le titre annonce v7.1.2 — incohérence à corriger avant diffusion.
2. `docs/communication/AssistRH_Flyer_A4.pdf` (+ PNG) : flyer A4 1 page du kit de communication, préparé le 20 décembre 2026 à partir d'Assist'RH **v7.1.1** (gamme v7.1.x), destiné à la recette pilote d'après `docs/communication/README.md`.

**Proposition (à valider par Fred, rien n'est supprimé) :**

- **Référence flyer unique : `docs/flyer-a4-recto-verso.html`** (v7.1.2, recto-verso, source HTML maintenable), avec son PDF régénéré dans la même version comme déclinaison imprimable.
- Le flyer 1 page de `docs/communication/` devient une **déclinaison secondaire** (messagerie / publication), explicitement rattachée à la référence unique et à sa version, ou est retiré des liens de diffusion — au choix de Fred.
- **Référence modop unique : `docs/communication/AssistRH_Mode_Operatoire.pdf`** (seul mode opératoire existant), complété par la version texte [modop.md](modop.md).
- Avant toute diffusion : aligner les mentions de version (application v7.1.2 / flyer HTML v7.1.2 / PDF annoncé v7.1.1 / kit v7.1.x préparé depuis v7.1.1) et corriger le pied de page « v6.1.1 » du flyer HTML.

## Règle de synchronisation proposée

À chaque nouvelle version de l'application : mettre à jour ensemble le flyer de référence, le modop, le kit de communication et cet index, avec le même numéro de version, puis faire valider avant diffusion. Relire les règles de confidentialité avant toute diffusion élargie (rappel déjà présent dans `docs/communication/README.md`).
