# M03 · Contrôles de conception du bureau

Le [chapitre de la bible](../BIBLE.md#p30) prévoit une séquence de quinze minutes. Ce chiffre reste une cible de conception. Les calculs ci-dessous mesurent des distances de parcours sur un modèle. Un essai avec de nouveaux joueurs est nécessaire pour connaître le temps de découverte.

## Deux guides partagés

| Guide et révision examinée | Entrées du projet | Usage dans le bureau |
| --- | --- | --- |
| [Level Design Master · 9152722](https://github.com/darknigthmare/Skills-LevelDesignMaster/tree/9152722b1e9949e9b0beed80fcf79d127e9e0e2e/.agents/skills/level-design-master) | [Codex](../.agents/skills/level-design-master/SKILL.md) · [Claude Code](../.claude/skills/level-design-master/SKILL.md) | Distinguer une cible visible d’une commande accessible, vérifier la circulation et le retour après un café perdu. |
| [NextGen Contextual Tech · 4ff1d67](https://github.com/darknigthmare/Skills-NextGenContextualTech/tree/4ff1d67b0d054446acb82fdd6aeb3db45e062199/nextgen-contextual-tech) | [Codex](../.agents/skills/nextgen-contextual-tech/SKILL.md) · [Claude Code](../.claude/skills/nextgen-contextual-tech/SKILL.md) | Examiner le rendu de la pièce, le modèle Blender et les réglages sur les profils web, première personne et mobile. |

Les renvois locaux permettent à chaque agent de consulter la révision courante du guide central. Le premier provient de la distribution liée de Level Design Master. Le second est propre au projet et pointe vers le dossier complet de NextGen. Les outils restent hors du jeu. Le chargement automatique dans chaque client dépend de sa configuration.

## De l’ascenseur à la salle du conseil

Le [plan de portée](../skills/m03-sightlines.json) est un relevé de conception sur les axes X et Z. Il fixe dix points de vue d’essai, une ouverture horizontale de 90° et une portée de 1,80 à 2,20 m selon le geste. La vue initiale distingue la machine à 2,62 m et le badge à 2,52 m. Pour les utiliser avec un geste ordinaire, il faut s’approcher. Depuis June, le salut à Piko demande de regarder vers la gauche.

Les trois routes de référence passent par la machine, June, le badge puis le lecteur. Déployer le bras dès le départ permet de sauter le détour du badge. La grille vérifie séparément le passage de la porte ouverte jusqu’au poste spécifique. Un pas mesure 25 cm. Le rayon de contrôle de 35 cm est appliqué une fois autour du mobilier. Il laisse une marge de 4 cm sur le rayon du jeu. Chaque trajet se termine à portée de l’objet et non en son centre.

| Intention | Poste final | Longueur modélisée |
| --- | --- | --- |
| Offrir un café | Projecteur | 20,00 m |
| Saluer Piko | Micro | 20,25 m |
| Demander de l’aide | Câble puis projecteur | 29,00 m |
| Revenir de June à la machine | Service du café | 5,25 m |

Le micro et le projecteur sont espacés de 1,26 m. Le contrôle `interface` confirme que les deux commandes sont simultanément à portée au point X = 0,50 m, Z = −4,25 m. Pour vérifier que la proximité seule ne donne pas la mauvaise issue, tester les deux rôles au même endroit. Contrôler aussi les conséquences d’un café renversé et d’une extension filmée en faisant ensuite le même salut.

Les pas orthogonaux, les positions arrondies et l’enveloppe des personnages sont des hypothèses. Les calculs n’évaluent ni les prérequis du scénario, ni les diagonales du contrôleur, ni les occultations en hauteur. Actualiser le relevé en cas de déplacement des interactions.

## Rendu et contrôles

Le rapport sur les fichiers sources croise 91 règles de lecture statique et 21 pistes de travail. La priorité est de garder les deux mains, les repères et les mêmes choix en mode économique. Le [modèle de la machine](../game/assets/dual-03.glb) contient 29 208 triangles répartis en huit primitives pour 1 114 784 octets. L’[outil de contrôle](../skills/check_m03.py) relit son en-tête et ses compteurs à chaque passage.

Pendant la construction du décor dans Chromium, Three.js r170 a produit 30 obstacles et 1 407 instances réparties en 33 groupes. Les quatre trajets conservent les mêmes longueurs avec les obstacles exportés par le décor. Le rapport associe aussi `InstancedMesh` au mot-clé `lod`. Le code examiné regroupe des objets répétés sans apporter de preuve de changement de détail avec la distance.

Comparer la même approche de l’îlot en mode économique et normal, avec une caméra identique. Pour chaque configuration, relever les temps d’image après préchauffage sur trois passages. Les performances GPU, la chauffe sur téléphone et l’objectif de 60 images par seconde restent à mesurer sur les appareils visés.

## Reproduire les contrôles

Exécuter les commandes depuis la racine du jeu avec Python 3.10+ et deux copies locales des dépôts placées à côté du projet. Les liens du tableau permettent de retrouver les versions examinées. Vérifier les scripts de chaque nouvelle révision avant de les lancer.

```sh
python3 skills/check_m03.py ../Skills-LevelDesignMaster ../Skills-NextGenContextualTech
python3 skills/check_m03.py ../Skills-LevelDesignMaster ../Skills-NextGenContextualTech --scene
```

Le premier passage utilise les volumes de conception. Le second requiert Playwright et Chromium pour construire le [décor](../game/office.js) hors réseau et lire ses obstacles. La variable `CHROMIUM_PATH` permet d’utiliser un Chromium local. Les deux commandes utilisent les scripts de contrôle des deux guides sans modifier les sources du jeu.

## Extension aux trajets de Bellhaven

La révision 9152722 du guide de conception et la révision 4ff1d67 du guide technique ont été utilisées pour les deux nouveaux lieux. Les [tests du pont](../tests/parking.test.js) vérifient les distances d’arrêt et la reprise à plusieurs cadences. Les [tests du marché](../tests/market.test.js) suivent chaque chemin jusqu’au ticket et contrôlent les zones de collision. Les distances et limites figurent dans les fiches du [péage](PARKING.md) et du [magasin](MARCHE.md).

Le site sépare les modèles de scène et les charge selon le lieu choisi. La version autonome les embarque. Un même moteur de rendu réutilise le contexte WebGL. Les scènes du pont et du magasin libèrent leurs ressources graphiques lors d’un changement de lieu. Le bureau est conservé après sa première visite. Les essais dans Chromium, y compris les changements de scène, valident le chargement et les interactions. Ils ne mesurent pas de gain de cadence ni de consommation sur appareil réel.
