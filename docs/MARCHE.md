# Article inattendu · M08 et M09

Mardi à Bellhaven. Le supermarché a reçu vingt boîtes de lait. La balance refuse obstinément d’en compter une.

La scène réunit [la liste de courses et le passage en caisse](../BIBLE.md#p20). L’[étude de la boîte flottante](../BIBLE.md#p32) propose trois solutions. Elles donnent chacune un résultat de campagne.

## Faire les courses

1. Rejoins les gobelets, les bananes puis les fanions. La flèche orange indique le rayon, le cercle au sol indique où arrêter le chariot. Tu peux te déplacer librement, sélectionner **Me guider** ou appuyer sur **G**. Un mouvement manuel reprend le contrôle.
2. Chaque article se charge à gauche ou à droite. Les gobelets pèsent 1 kg, les bananes 2 kg et les fanions 1 kg. Alterner les côtés répartit deux kilos sur chaque roue. Rappelle Zia pour savoir quel côté privilégier.
3. En conduite manuelle, le chariot dévie selon la charge. L’essieu tire légèrement à gauche même à vide. **Appui** verrouille l’essieu et réduit la vitesse. Le guide compense automatiquement la dérive.
4. Cherche le lot au rayon bébé. La boîte portant un anneau lumineux flotte au-dessus des autres. Choisis où intervenir.

| Parcours | Geste décisif | Risque et récupération |
| --- | --- | --- |
| La pyramide de Nora | Place une boîte à gauche et une à droite, puis pose la dernière au sommet. | Deux boîtes du même côté ou un sommet prématuré font tomber la pile. Appelle Nora avant la pose pour retenir la boîte. Elle intervient aussi après une première chute. |
| Sous le givre | Entre dans la réserve. Saisis l’anneau puis ferme le collier dans les deux zones successives du cadran. | En cas de raté, reprends la même étape. La radio ralentit le poignet et élargit la cible. Aucun témoin ne filme le geste dans cette pièce. |
| Un fruit pour la science | Scanne le lot, ajoute une banane de 180 g quand la balance indique −180 g et paie le fruit. | Retirer le sac expose l’anomalie. Un coupon échoue et laisse aussi une preuve si Lane suit déjà Martin. Tu peux finir la vente malgré l’incident. |

Chaque solution se conclut par le retrait du ticket à la caisse 03. Il indique où retrouver la bande de retour dans la suite prévue par la bible. La laverie reste à produire.

## Parcours et contrôles

- [La simulation](../game/market.js) expose l’état sérialisable, les obstacles, les actions et les décisions. [Le rendu](../game/market-world.js) lit ces données et le modèle [milk.glb](../game/assets/milk.glb). Dix-sept boîtes immobiles partagent leur géométrie. Les deux appuis et la boîte flottante ont leurs propres transformations.
- Le magasin mesure 16 m sur 16. Neuf présentoirs, trois personnages et les cloisons de la réserve encadrent la circulation. Le guidage avance sur une grille de 25 cm. L’enveloppe de collision du joueur et du chariot est simplifiée et élargit les volumes de 56 cm. Les quatre roues ne sont pas simulées séparément.
- Les voies Nora et caisse mesurent environ 23,8 m chacune en guidage. La réserve porte le trajet à 37,5 m. Ces distances ont été relevées dans la simulation avec un pas de 50 ms et sans détour. La vitesse nominale vaut 2,9 m/s, ou 1,85 m/s avec les appuis. La durée de découverte par un joueur reste à mesurer.
- Les tests couvrent les trois solutions, la chute avec ou sans l’aide de Nora, l’influence d’une enquête existante sur le coupon, la reprise, les appuis et le maintien de la pesée jusqu’au paiement. Un parcours de la réserve depuis le menu a également été vérifié dans Chromium avec rendu logiciel, jusqu’au bilan et aux trois défis. Ce contrôle ne mesure pas les performances sur téléphone.

Depuis la racine du jeu, exécuter `node --test tests/market.test.js`.
