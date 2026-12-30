# Space Baby in Disguise

**Six bébés aux commandes. Premier jour de travail.**

Dans la tête de Martin, Milo pilote deux bras, un sourire et une tasse de café qui penche dangereusement. Une collègue lui tend la main. Le directeur lui souffle une idée par radio. Le directeur aussi est un bébé.

![La cabine de Martin et les pilotes en liaison pendant la pause café](assets/art/02-cockpit.png)

## Jouer à Bellhaven · 0.2.0

[Télécharger le jeu en un fichier HTML](https://github.com/darknigthmare/Space-Baby-In-Disguise/raw/refs/heads/main/index.html) · [Dépôt complet en ZIP](https://github.com/darknigthmare/Space-Baby-In-Disguise/archive/refs/heads/main.zip) · [Les dix nouveautés et les commandes](docs/BELLHAVEN.md)

Ouvre le fichier téléchargé dans un navigateur récent compatible WebGL 2. Choisis un lieu et sélectionne **Entrer dans le cockpit**. Le jeu et la bible sont intégrés dans le fichier. Aucun compte ni serveur requis.

| Lieu | Première décision | Effet possible |
| --- | --- | --- |
| [02 · Embouteillages](docs/PARKING.md) | Se rapprocher, appeler Bulle pour la pince ou allonger le bras | Un voisin te rapporte le ticket ou filme ton coude. |
| [03 · Bureau](docs/M03.md) | Offrir un café, saluer Piko ou demander de l’aide | June te confie le projecteur, le micro ou la régie. |
| [08–09 · Supermarché](docs/MARCHE.md) | Empiler les boîtes, aller dans le froid ou passer à la caisse | La boîte de lait flotte. Nora ou Zia peut t’aider à cacher l’anneau. |

Appuie sur **G** ou touche l’objectif pour suivre le guide. **F** effectue la première action. **R** appelle le pilote en liaison. **V** ouvre le dossier. Le **bilan de campagne** conserve neuf défis et dix issues. Les vidéos du FBI suivent le joueur entre les lieux, même si une nouvelle tentative se déroule sans accroc.

La version 0.2.0 est un prototype solo en vue subjective. Les trois lieux sont accessibles dès le départ. Les deux épisodes du supermarché sont regroupés. Les autres missions et la coopération sont décrites dans la bible.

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

Les [sources des trois lieux](game) utilisent Three.js r170 en local. Pour les essayer, lance `python3 -m http.server 8000` à la racine du dépôt puis ouvre [la mission en développement](http://localhost:8000/game/play.html). Le fichier [index.html](index.html) est généré. Modifie les sources puis reconstruis-le avec Node.js 18 ou ultérieur.

```sh
npm ci
npm test
npm run build
npm run web
```

[Le guide du prototype](docs/BELLHAVEN.md) décrit les modèles Blender et les tests en navigateur. La [configuration Vercel](vercel.json) produit un site autonome dans `dist/web`. Le projet [space-baby-in-disguise](https://vercel.com/darknigthmares-projects/space-baby-in-disguise) est lié au dépôt. Les [contrôles du niveau et du rendu](docs/SKILLS.md) expliquent les liens vers les deux dépôts de conception partagés.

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
