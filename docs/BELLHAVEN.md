# Bellhaven · Saison d’essai 0.2.0

Dans la file, Martin peut gagner quelques secondes en dépliant son coude. Un passager peut aussi gagner une excellente vidéo. Au supermarché, un agent qui a vu la vidéo regarde la balance d’un peu plus près.

## Dix propositions jouables

| Nº | Proposition | Comment l’essayer |
| --- | --- | --- |
| 1 | Relier trois lieux | Choisir le pont, le bureau ou le magasin dans le menu illustré. À la fin du pont, sélectionner **Suite** pour ouvrir le bureau. La reprise est indépendante dans chaque lieu. |
| 2 | Conduire au pas | Avancer à la main au feu ou suivre le guide, relâcher pour freiner, garder ses distances derrière la voiture rouge. À l’insertion, remercier le conducteur ou passer directement. |
| 3 | Piloter Martin au volant | Couper les balais pour laisser les gouttes masquer la route. Regarder la vitre latérale et le rétroviseur, changer le siège et laisser monter la barrière avant de sortir. |
| 4 | Trouver comment atteindre le ticket | Avancer le siège, viser à la pince ou utiliser le coude. Un ticket manqué à la pince ouvre une quatrième issue. Le voisin le récupère et Piko s’en souvient au bureau. |
| 5 | Faire les courses en 3D | Parcourir neuf présentoirs, rejoindre les trois produits de la fête du port, puis chercher la boîte qui décolle parmi vingt exemplaires. Trouver la caisse ou bifurquer vers le froid. |
| 6 | Répartir le poids | Placer 1 kg de gobelets, 2 kg de bananes et 1 kg de fanions des deux côtés du chariot. En déplacement manuel, observer la dérive. Utiliser **Appui** pour la corriger. |
| 7 | Dissimuler l’apesanteur | Faire une pyramide avec Nora, retirer l’anneau dans la réserve ou vendre la masse négative avec le lot en caisse. Chaque voie finit par un ticket. |
| 8 | Coordonner les pilotes | Appeler Bulle quand la pince est sortie pour la stabiliser. Contacter Zia dans la réserve pour modifier la jauge de précision. Au bureau, demander à Piko de recevoir un salut. |
| 9 | Conserver les preuves entre les lieux | Se faire filmer à la borne, puis choisir le coupon sur la balance négative. Comparer les réactions du magasin avec une partie sans filature. Présenter une explication à Lane dans le carnet. |
| 10 | Suivre les réussites | Ouvrir le bilan, vérifier les meilleurs temps des dix issues, compléter les neuf défis et rejouer les essais ratés. Une explication refusée par Lane peut être corrigée. |

[Le pont et le péage](PARKING.md) · [Le bureau et le conseil](M03.md) · [Les courses et la caisse](MARCHE.md)

## Lire le carnet

Une vidéo conservée au bilan ajoute deux points et une fiche de lieu. Le dossier contient au maximum une pièce par lieu. Une nouvelle visite sans caméra ne supprime pas une pièce antérieure. Il faut donner une explication recevable à Lane, dans le carnet ou lors de l’entretien du bureau pour l’image du hall. Le dossier en cours de mission distingue les preuves antérieures de l’incident de la partie en cours.

| Points | Intervention dans cette version |
| --- | --- |
| 0 | Milo reste sous couverture. |
| 2 | Filature. Au retour sur le pont, le rétroviseur le signale et la marge de dissimulation se resserre. Au magasin, le coupon mal utilisé peut attirer l’attention. |
| 4 | Le bilan propose directement l’épreuve de Lane sur une pièce du dossier. |
| 6 | Le bilan propose un entretien. Expliquer les incidents successivement retire deux points par preuve classée. |

Les interrogatoires de campagne utilisent des choix de dialogue. Les témoins à un point et les saisies de pièces mécaniques à trois points sont encore au stade de la [bible](../BIBLE.md). La filature se manifeste par les indices et les règles de jeu. Aucun véhicule autonome ne poursuit le joueur à travers la ville.

Les records et les défis sont mémorisés séparément. Un meilleur temps reste acquis même si le dernier parcours est plus long. Le temps affiché est celui de la simulation, limité à un pas de 100 ms pour chaque image. Un navigateur lent allonge donc le temps réel. Les données restent locales au navigateur et à l’adresse du jeu. La sauvegarde du bureau de la version 0.1.0 utilise la même clé. Les anciens temps sont importés sans inventer des réussites ou des preuves.

## Commandes communes

| Geste | Clavier | Manette | Tactile |
| --- | --- | --- | --- |
| Changer de lieu au menu | Flèches gauche et droite | Croix gauche et droite | Nom du lieu |
| Se déplacer | ZQSD ou WASD | Stick gauche | Disque à gauche |
| Regarder | Flèches ou glisser | Stick droit | Glisser sur la vue |
| Guidage | G | Y | Objectif en haut |
| Choix | F ou 1, 2, 3 | A, X, B | Boutons centraux |
| Liaison et stabilité | R et Espace | RB et LB | Nom du pilote et Appui |
| Dossier | V | Vue au péage et au magasin | Voyant caméra |
| Pause | P ou Échap | Menu | Ⅱ |

À la manette, **A** ouvre la dernière sauvegarde du lieu si elle existe. **Y** ouvre le bilan depuis le menu. La croix déplace le focus entre les choix des dialogues. Dans le bureau, le bouton Vue conserve le bras télescopique. Les options de confort restent accessibles dans les trois missions. Le son synthétise notamment les balais et le roulement du chariot. Les dialogues sont écrits.

## Construire les deux éditions

- `npm run build` regroupe le jeu, les modèles et la bible compacte dans le fichier autonome [index.html](../index.html).
- `npm run web` produit le site dans `dist/web`. Le site charge les illustrations JPEG et le fichier GLB du lieu choisi. La bible illustrée reste dans sa propre page. Les fichiers de développement et les archives ne sont pas publiés dans cette sortie.
- [vercel.json](../vercel.json) installe les dépendances, exécute les tests Node et construit le site. La racine du dépôt est celle du projet. Les liens directs acceptent `?mission=parking`, `?mission=office` et `?mission=market`.
- [mission_props.py](../scripts/mission_props.py) génère les deux objets dans Blender 4.3 avec Pillow. Le modèle de [voiture](../game/assets/car.glb) contient 7 404 triangles et neuf primitives. La [boîte de lait](../game/assets/milk.glb) en contient 2 524 et six primitives. Les textures et le voilier de l’étiquette sont intégrés aux fichiers.

Depuis la racine du dépôt, après installation des outils décrits dans [le guide du bureau](M03.md), les commandes suivantes contrôlent la simulation et les parcours. Pour la dernière commande, servir le répertoire `dist/web` sur le port 8000, par exemple avec `python3 -m http.server 8000 --directory dist/web` dans un second terminal.

```sh
npm ci
npm test
npm run build
npm run web
python3 tests/check_controls.py
python3 tests/check_offline.py
python3 tests/check_campaign.py
python3 tests/check_campaign.py --portrait --url http://127.0.0.1:8000/
```

Le parcours automatisé reprend une sauvegarde à la borne, obtient une vidéo, ouvre le bureau puis le supermarché, provoque une deuxième preuve et vérifie le classement des deux affaires après rechargement. Le contrôle utilise Chromium et un rendu logiciel. Le test tactile émule un écran de 390 × 844. Les performances GPU, les téléphones physiques et les manettes réelles restent à mesurer.

La version 0.2.0 réunit des séquences courtes en solo. Les épisodes 08 et 09 sont joués à la suite dans un seul magasin. Les changements de lieu passent par le menu ou les bilans. La ville en circulation libre, la campagne complète et le jeu en réseau restent à développer.
