# 🏥 CyberCare – Kit de cybersécurité pour les hôpitaux

Application web installable (**PWA**) qui aide le personnel hospitalier à **se préparer à une cyberattaque et à y réagir**, sans compétences techniques.

🔗 **Démo en ligne : [adm95560.github.io/CyberCare](https://adm95560.github.io/CyberCare/)**

Projet réalisé en équipe à l'**EFREI Paris** (octobre 2025).

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black) ![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=flat&logo=pwa&logoColor=white)

## Le problème

Les hôpitaux sont des cibles fréquentes des rançongiciels. Quand le système d'information tombe, les soignants doivent continuer à travailler sans outils numériques, et souvent sans procédure claire.

## La solution

- **Kits de crise** en trois niveaux : mesures préventives, réaction rapide, continuité des soins
- **Formation du personnel** aux bons réflexes
- **Fiches papier imprimables** de secours, utilisables quand tout le réseau est coupé
- **Fonctionne hors ligne** et s'installe sur téléphone ou ordinateur grâce au service worker

## Structure

| Fichier | Rôle |
|---|---|
| `cybercare.html` | Application (interface, contenus, styles et scripts) |
| `manifest.json` | Manifeste de la PWA (nom, couleurs, icônes) |
| `sw.js` | Service worker pour le mode hors ligne |
| `icon-*.png` | Icônes de l'application |

## Lancer en local

Ouvrir `cybercare.html` dans un navigateur, ou servir le dossier :

```bash
python3 -m http.server 8000
# puis http://localhost:8000/cybercare.html
```
