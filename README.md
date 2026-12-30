# Space Baby in Disguise

**Six bébés aux commandes. Premier jour de travail.**

Dans la tête de Martin, Milo pilote deux bras, un sourire et une tasse de café qui penche dangereusement. Une collègue lui tend la main. Le directeur lui souffle une idée par radio. Le directeur aussi est un bébé.

![La cabine de Martin et les pilotes en liaison pendant la pause café](assets/art/02-cockpit.png)

## Jouer à Deux cafés pour June

[Télécharger le jeu en un fichier HTML](https://github.com/darknigthmare/Space-Baby-In-Disguise/raw/refs/heads/main/index.html) · [Dépôt complet en ZIP](https://github.com/darknigthmare/Space-Baby-In-Disguise/archive/refs/heads/main.zip) · [Les dix améliorations et les commandes](docs/M03.md)

Ouvre le fichier téléchargé dans un navigateur récent compatible WebGL 2. Sélectionne **Entrer dans le cockpit**. Le jeu, le modèle de la machine, les polices et la bible interactive sont intégrés dans le fichier. Aucun compte ni serveur requis.

1. Appuie sur **G** ou touche l’objectif en haut. Lance le service avec **F** et coupe le débit dans le vert. Refais le geste pour l’autre tasse.
2. Cale tes coudes avec **Appui**, puis rejoins June. Offre un café, appelle Piko et salue-le, ou demande un coup de main. Chacune des trois réponses change ton travail dans la salle du conseil.
3. Pour prendre un raccourci, essaie **X** dès le départ. Le bras de Martin attrape le badge. Ouvre le dossier avec **V** et regarde ce que la caméra a vu.

La version 0.1.0 est un prototype solo en vue subjective. Elle rend jouable le bureau de la mission 03 et une courte suite en salle du conseil. Les autres lieux, la campagne complète et la coopération sont décrits dans la bible.

## Lire la bible ou essayer la scène à choix

- [Lire la bible directement sur GitHub](BIBLE.md)
- [Consulter les 40 pages du PDF illustré](editions/Space-Baby-in-Disguise.pdf)
- [Télécharger la bible interactive seule](https://raw.githubusercontent.com/darknigthmare/Space-Baby-In-Disguise/main/editions/Space-Baby-in-Disguise.html)
- [Parcourir les six illustrations originales](assets/art)

Dans la bible, choisis **Jouer la scène**. Trois décisions donnent 18 parcours et six conclusions. Le bouton **42 missions** permet de filtrer la campagne et les histoires facultatives par journée, lieu ou personnage. L’édition fonctionne hors ligne.

## La semaine de Bellhaven

| Jour | Missions | Situation |
| --- | --- | --- |
| [Lundi](BIBLE.md#p18) | 01–06 | Se faire embaucher, passer le parking et présenter un directeur endormi. |
| [Mardi](BIBLE.md#p20) | 07–12 | Suivre une boîte de lait en apesanteur des caisses à la laverie. |
| [Mercredi](BIBLE.md#p22) | 13–18 | Retrouver un prisme dans un bouquet de mariée. |
| [Jeudi](BIBLE.md#p24) | 19–24 | Faire d’un hoquet retransmis dans tout le stade un appel de détresse. |
| [Vendredi](BIBLE.md#p26) | 25–30 | Décider à quel adulte révéler le secret avant le départ. |

## Travailler sur les sources

### Jeu 3D

Les [sources de la mission](game) utilisent Three.js r170 en local. Pour les essayer, lance `python3 -m http.server 8000` à la racine du dépôt puis ouvre [la mission en développement](http://localhost:8000/game/play.html). Le fichier [index.html](index.html) est généré. Modifie les sources puis reconstruis-le avec Node.js 18 ou ultérieur.

```sh
npm ci
npm test
npm run build
```

[Le guide du prototype](docs/M03.md) décrit le modèle Blender et les tests en navigateur. Les [contrôles du niveau et du rendu](docs/SKILLS.md) expliquent les liens vers les deux dépôts de conception partagés.

### Bible du jeu

La source de lecture reste dans [bible.html](bible.html). Les feuilles de style et les scripts sont dans [src](src). Les [polices](assets/fonts) sont accompagnées de leurs licences. Le texte des pages et les fiches de mission se trouvent dans le HTML. La version Markdown est une copie de lecture de l’édition 01.

Les [éditions légères](editions) conservent les textes, les liens et les dimensions des illustrations. Les images y sont compressées en JPEG. Les PNG originaux restent disponibles dans le dépôt.

### Récupérer les deux fichiers originaux

Depuis la racine du dépôt, avec Python 3, cette commande produit les originaux dans `dist/` et vérifie leurs empreintes SHA-256.

```sh
python3 scripts/export.py --verify
```

Le script réintègre les images, les polices et les scripts dans le HTML et assemble les dix parties du PDF d’origine. Pour exporter le HTML après modification des sources, utilise `python3 scripts/export.py` sans l’option de vérification. Le PDF restauré correspond toujours à l’édition 01.

### Vérifier la scène interactive

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/check_interactive.py bible.html
python3 tests/check_interactive.py editions/Space-Baby-in-Disguise.html
```

Les tests couvrent les 42 fiches, les filtres, la recherche sans accents, les 18 parcours au clavier et trois largeurs d’écran.
