# M02 · Encore deux centimètres

**Pont de Bellhaven, lundi à 8 h 12.** Le siège de Martin n’avance pas assez. Le conducteur qui te laisse passer peut devenir ton témoin, ton complice ou les deux. [Intention du jeu](../BIBLE.md#p31).

## Premier trajet

* Avance avec le stick ou les touches de marche. Relâche pour freiner. Le bouton **Avancer** ou le guidage prend le relais. Les essuie-glaces dégagent le pare-brise et les commandes de regard permettent de suivre le véhicule voisin. Sur le pont, le frein automatique garde ses distances même quand le feu passe au vert.
* À l’arrêt, remercie le conducteur qui te cède la place ou file sans un signe. Choisis **Rejoindre la borne**. Le guidage cadre la vitre à l’approche du ticket. En conduite manuelle tu peux tourner le regard ou toucher l’objectif.
* Prends le ticket selon l’une des méthodes du tableau. La barrière monte après validation. Appuie sur **Sortir du parking** ou reprends la conduite pour passer sous le portique.

| Méthode | Geste | Conséquence |
| --- | --- | --- |
| Siège | Referme la vitre, rapproche la voiture et tends la main | Le réglage prend un instant, la prise est sûre. |
| Pince | Saisis dans le vert ou appelle Bulle avec la radio | Il peut stabiliser la pince. Sinon une rafale emporte le ticket en cas de raté. Le voisin le récupère et le trajet continue. |
| Coude | Masque le bras avec le montant, puis déploie-le dans le vert | Un geste découvert ou mal synchronisé laisse une vidéo et deux points au dossier. Une enquête déjà ouverte réduit la fenêtre sûre. |

Le salut, l’absence d’incident et la discrétion constituent trois défis indépendants. Toucher la bande sonore compte un incident par contact. Le guidage, la marche lente et la précision assistée permettent d’éviter les écarts. Une vidéo peut exister même après un trajet sans accroc.

## Parcours et limites

| Repère | Distance depuis le départ | Décision |
| --- | --- | --- |
| File à l’arrêt | 0 m | Essuie-glaces, guidage ou conduite manuelle |
| Insertion | 7,5 m | Salut à la voiture de droite |
| Borne | 19,2 m | Siège, pince ou extension |
| Sortie | 26,5 m | Passage après ouverture complète du chemin |

La conduite est limitée à un couloir de 92 cm de débattement latéral et une vitesse maximale de 2,9 m/s, ou 1,27 m/s sur appui. La simulation utilise des distances longitudinales pour le freinage et des bornes latérales pour les contacts. Le rétroviseur est une représentation stylisée avec un signal de filature. La détection du reflet dépend de la position du bras et de la jauge. La pluie utilise des traits en 3D et des gouttes procédurales sur le pare-brise. Le profil économique affiche 225 traits sur 760. Les décors rigides partagent des lots de géométries par support et matériau.

Les [règles](../game/parking.js) et la [scène](../game/parking-world.js) sont séparées. Exécuter `node --test tests/parking.test.js` pour contrôler les distances de sécurité, trois cadences de simulation, les quatre résultats, la reprise et la conduite manuelle. Les mesures de simulation ne donnent pas la fluidité sur une carte graphique ou un téléphone.
