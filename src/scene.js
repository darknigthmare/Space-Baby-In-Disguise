
(function(){
"use strict";
const box=document.getElementById("radio"),scene=box.querySelector("#r-scene"),buttons=box.querySelector("#r-buttons"),counter=box.querySelector("#r-counter");
let incident,approach;
function line(str,style="r-line"){
 const node=document.createElement("div");node.className=style;node.textContent=str;scene.append(node);return node;
}
function say(who,str){
 const p=who==="Piko",n=line("« "+str+" »",p?"r-talk r-piko":"r-talk");
 const tag=document.createElement("span");tag.className="r-name";tag.textContent=p?"PIKO   /   CANAL PRIVÉ":"JUNE   /   ACCUEIL";n.prepend(tag);
}
function choice(str,action){
 const b=document.createElement("button"),k=document.createElement("span");
 b.type="button";b.className="r-btn";k.className="r-key";k.setAttribute("aria-hidden","true");k.textContent=String(buttons.childElementCount+1).padStart(2,"0");
 b.append(k,document.createTextNode(str));b.addEventListener("click",function(){action();scene.focus({preventScroll:true});box.scrollIntoView({block:"nearest",behavior:"instant"});});buttons.append(b);
}
function frame(n){
 scene.replaceChildren();buttons.replaceChildren();counter.textContent=n===4?"SUITE   /   M04":"GESTE   "+n+"   /   3";
}
function start(){
 incident=approach="";frame(1);
 say("June","Vous devez être Martin. Vous avez fait bon voyage ?");
 line("June vous tend la main. Vous avez un café dans chaque main. En essayant de hocher la tête, vous levez le coude droit. Le couvercle se soulève.");
 say("Piko","Je te vois depuis la sortie de secours. La caméra au-dessus de la table aussi.");
 choice("Caler le coude droit sur le comptoir",()=>steady("rest"));
 choice("Serrer le gobelet droit pour le retenir",()=>steady("spill"));
 choice("Allonger le bras de deux mètres pour poser le café sur la table",()=>steady("tape"));
}
function steady(v){
 incident=v;frame(2);
 line({rest:"Le café se stabilise. Vous posez le gobelet sur le comptoir. Votre main droite remonte toute seule jusqu’à votre oreille.",spill:"Le carton se plie en deux. June déverrouille le placard d’entretien et vous tend une éponge. Vous la prenez bien trop haut.",tape:"Le café se pose sans une goutte. La caméra filme les trois sections de votre avant-bras qui se rétractent. Votre main finit à hauteur du front."}[v]);
 say("Piko","Encore un peu plus haut. Voilà. Maintenant, c’est à moi que tu dis bonjour.");
 line("June suit votre regard. Votre café de gauche est encore intact.");
 choice("Saluer Piko et attendre qu’il réponde",()=>greet("wave"));
 choice("Offrir le café de gauche à June",()=>greet("gift"));
 choice("Montrer la porte et demander à June de la tenir",()=>greet("door"));
}
function greet(v){
 approach=v;frame(3);
 if(v==="wave"){
  line(incident==="spill"?"Vous agitez l’éponge. Le directeur vous répond avec sa pochette de costume. June éclate de rire.":"Sous le panneau de secours, le directeur vous rend votre salut avec les deux mains. June se retourne juste à temps.");
  say("June","Vous connaissez déjà Bernard ? Formidable. C’est vous qui allez le présenter.");
  say("Piko","Je sais faire la première phrase. Après « bonjour », je ferme les yeux.");
  choice("Avouer à June que vous n’avez rien préparé",()=>finish("notes"));
  choice("Demander à Piko de garder sa pose de réflexion",()=>finish("silence"));
 }else if(v==="gift"){
  line("June prend la tasse. Vous découvrez votre étiquette « Martin » sur le couvercle. Elle y ajoute « Merci » au stylo.");
  say("June","Vous avez une main libre ! Vous pouvez m’aider à installer le projecteur ?");
  say("Piko","Je vois la prise sous le pupitre. Il y a quelqu’un qui dort dessous. Ah. C’est mon reflet.");
  choice("Demander à June de guider le câble",()=>finish("pair"));
  choice("Confier à Piko la surveillance du voyant",()=>finish("lamp"));
 }else{
  line("June retient la porte avec sa hanche. Son badge déverrouille aussi le local des objets trouvés. Sur le seuil, un chariot de matériel bloque le passage.");
  say("June","Vous pouvez prendre le projecteur ? Moi, j’ai la porte.");
  say("Piko","Je peux coincer la roue avec mon pied. Tu me dis lequel.");
  choice("Demander à Piko de bloquer la roue gauche",()=>finish("cart"));
  choice("Proposer à June de pousser le chariot à deux",()=>finish("team"));
 }
}
function finish(key){
 frame(4);
 const endings={
 notes:["Deux mots sur une fiche","June vous glisse une fiche. Elle a écrit « Bernard Hale » en lettres énormes. Pour la première fois depuis votre atterrissage, quelqu’un vous souffle la bonne réponse sans passer par la radio.","June","Je serai au premier rang. Regardez-moi si vous perdez le fil."],
 silence:["Une minute de réflexion","Piko cale le menton du directeur sur son poing. Ses paupières se ferment. Vous proposez que chacun prépare une idée en silence. June distribue quinze feuilles.","Piko","Réveille-moi quand ils auront inventé quelque chose."],
 pair:["Sous le pupitre","June passe le câble sous la table. Vous le récupérez du premier coup. Elle vous garde une place à ses côtés, juste à portée de la prise.","June","Si le directeur parle trop longtemps, je vous fais signe."],
 lamp:["Le voyant du directeur","Piko devient votre guetteur officiel. Quand le voyant vert s’allume, il lève le pouce. La salle entière lui répond.","Piko","Ça marche aussi avec le petit doigt ?"],
 cart:["Un pied dans la réunion","Le chariot s’arrête. Vous posez le dernier café à portée de main et installez le projecteur. Le directeur reste en appui sur la roue.","Piko","Tu pourras me rendre mon pied avant le discours ?"],
 team:["Une place au premier rang","Vous retenez la porte avec le dos. June guide le chariot et vous laisse choisir sa place. Vous installez le projecteur juste à côté de la sonnette de réunion.","June","Vous l’entendez aussi, ce petit grelot ?"]
 };
 const [title,story,who,quote]=endings[key];
 line(title,"r-fin");line(story);say(who,quote);
 line(approach==="wave"?"À 10 h, vous présenterez Bernard devant quinze personnes.":"À 10 h, vous serez responsable du projecteur.");
 line({rest:"Le café est resté sur le comptoir. La caméra a filmé un coude parfaitement ordinaire. Le dossier fédéral reste inchangé.",spill:"Le placard d’entretien reste ouvert. Vous pourrez y emprunter un chiffon pour la lentille. Un café renversé ne fournit aucune preuve au FBI.",tape:"La caméra a gardé le déploiement du bras. Le FBI reçoit une vidéo nette, soit 2 points. Une filature commence dans le quartier."}[incident],"r-record");
 choice("Rejouer depuis le premier café",start);
}
start();
})();
